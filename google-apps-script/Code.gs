/**
 * GooPub leads -> Google Sheet.
 *
 * Paste this whole file into Extensions > Apps Script of your Google Sheet and run
 * testAppend once. First time: Deploy > New deployment > Web app (Execute as: Me,
 * Who has access: Anyone). After a change: Deploy > Manage deployments > edit >
 * Version: New version, so the URL stays the same. Full steps are in the README.
 */

var SHEET_NAME = 'Leads';

// Optional: put your email here to get a message for every new lead. Leave '' to turn it off.
var NOTIFY_EMAIL = '';

// Column order in the sheet. The first value is the field name the page sends.
var COLUMNS = [
  ['date',          'Date'],
  ['status',        'Status'],
  ['name',          'Name'],
  ['phone',         'Phone'],
  ['service',       'Service wanted'],
  ['quantity',      'Creatives per month'],
  ['bonus',         'Free bonus shown'],
  ['business_type', 'Business type'],
  ['ads_budget',    'Monthly ads budget'],
  ['start_when',    'When to start'],
  ['utm_source',    'UTM source'],
  ['utm_medium',    'UTM medium'],
  ['utm_campaign',  'UTM campaign'],
  ['utm_content',   'UTM content'],
  ['page',          'Landing page URL']
];

function doPost(e) {
  var lock = LockService.getScriptLock();
  try {
    lock.waitLock(20000);
    var p = (e && e.parameter) || {};

    // Spam trap: real visitors never fill the hidden "company_site" field.
    if (p.company_site) return json({ ok: true });
    if (!clean(p.phone)) return json({ ok: false, error: 'missing phone' });

    // The page may send the same lead twice if the first answer could not be read: keep only one.
    var cache = CacheService.getScriptCache();
    var id = clean(p.lead_id);
    if (id && cache.get('lead_' + id)) return json({ ok: true, duplicate: true });

    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var sheet = getSheet(ss);
    var now = Utilities.formatDate(new Date(), ss.getSpreadsheetTimeZone(), 'yyyy-MM-dd HH:mm');
    var values = COLUMNS.map(function (c) {
      if (c[0] === 'date') return now;
      if (c[0] === 'status') return 'New';
      return clean(p[c[0]]);
    });

    // Every cell is written as plain text, so a phone keeps its first 0
    // and an answer such as 1-5 is not turned into a date.
    var range = sheet.getRange(sheet.getLastRow() + 1, 1, 1, COLUMNS.length);
    range.setNumberFormat('@');
    range.setValues([values.map(asText)]);
    SpreadsheetApp.flush();
    if (id) cache.put('lead_' + id, '1', 21600);

    notify(values);
    return json({ ok: true });
  } catch (err) {
    console.error(err);
    return json({ ok: false, error: String(err) });
  } finally {
    try { lock.releaseLock(); } catch (ignore) {}
  }
}

// Opening the web app URL in a browser shows this. It is a quick way to check the deployment is live.
function doGet() {
  return json({ ok: true, message: 'GooPub lead endpoint is live.' });
}

function getSheet(ss) {
  var sheet = ss.getSheetByName(SHEET_NAME) || ss.insertSheet(SHEET_NAME);
  var header = COLUMNS.map(function (c) { return c[1]; });
  if (sheet.getLastRow() > 0) {
    var width = Math.max(sheet.getLastColumn(), header.length);
    var current = sheet.getRange(1, 1, 1, width).getValues()[0].join('|').replace(/\|+$/, '');
    if (current === header.join('|')) return sheet;
    if (sheet.getLastRow() === 1) {
      // Only an older header row, no leads yet: replace it with the current columns.
      sheet.clear();
    } else {
      // Leads saved under an older column layout: keep that tab untouched and start a fresh one.
      sheet.setName(SHEET_NAME + ' old ' + Utilities.formatDate(new Date(), ss.getSpreadsheetTimeZone(), 'yyyy-MM-dd HHmm'));
      sheet = ss.insertSheet(SHEET_NAME, 0);
    }
  }
  sheet.getRange(1, 1, 1, header.length)
    .setValues([header])
    .setFontWeight('bold').setBackground('#0050F8').setFontColor('#ffffff');
  sheet.setFrozenRows(1);
  return sheet;
}

// A failed email must never lose a lead that is already saved.
function notify(values) {
  if (!NOTIFY_EMAIL) return;
  try {
    MailApp.sendEmail(
      NOTIFY_EMAIL,
      'New GooPub lead: ' + values[2] + ' (' + values[3] + ')',
      COLUMNS.map(function (c, i) { return c[1] + ': ' + values[i]; }).join('\n')
    );
  } catch (err) {
    console.error('Lead saved, but the notification email failed: ' + err);
  }
}

// Trims and caps the length of whatever the page sent.
function clean(v) {
  return String(v == null ? '' : v).replace(/[\u0000-\u001f]/g, ' ').trim().slice(0, 300);
}

// Stops a value that starts with = + - or @ from being read as a formula.
function asText(s) {
  return /^[=+\-@]/.test(s) ? "'" + s : s;
}

function json(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

/**
 * Choose "testAppend" in the toolbar and click Run. It asks for permission the first time,
 * then adds one test row. If anything is wrong it stops with a red error message.
 */
function testAppend() {
  var out = doPost({ parameter: {
    name: 'Test Lead', phone: '0555000000', service: 'Creatives AI', quantity: '6-15',
    bonus: '5 static ads', business_type: 'E-commerce', ads_budget: 'Under 50,000 DA', start_when: 'This week'
  } }).getContent();
  console.log(out);
  if (JSON.parse(out).ok !== true) throw new Error('The test lead was NOT saved: ' + out);
}
