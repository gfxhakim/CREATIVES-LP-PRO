/**
 * GooPub leads -> Google Sheet.
 *
 * Paste this whole file into Extensions > Apps Script of your Google Sheet,
 * then Deploy > New deployment > Web app (Execute as: Me, Who has access: Anyone).
 * Full steps are in the README.
 */

var SHEET_NAME = 'Leads';

// Optional: put your email here to get a message for every new lead. Leave '' to turn it off.
var NOTIFY_EMAIL = '';

// Column order in the sheet. The keys match the field names the page sends.
var COLUMNS = [
  ['date',          'Date'],
  ['status',        'Status'],
  ['name',          'Name'],
  ['phone',         'Phone'],
  ['email',         'Email'],
  ['business',      'Business'],
  ['offers',        'What they sell / offers'],
  ['service',       'Service wanted'],
  ['quantity',      'Creatives per month'],
  ['bonus',         'Free bonus shown'],
  ['business_type', 'Business type'],
  ['ads_budget',    'Monthly ads budget'],
  ['start_when',    'When to start'],
  ['page_link',     'Page / website'],
  ['utm_source',    'UTM source'],
  ['utm_campaign',  'UTM campaign'],
  ['utm_content',   'UTM content'],
  ['page',          'Landing page URL']
];

function doPost(e) {
  var lock = LockService.getScriptLock();
  try {
    lock.waitLock(20000);
    var p = (e && e.parameter) || {};

    // Spam trap: real visitors never fill the hidden "website" field.
    if (p.website) return json({ ok: true });
    if (!p.phone && !p.email) return json({ ok: false, error: 'missing contact' });

    var sheet = getSheet();
    var row = COLUMNS.map(function (c) {
      if (c[0] === 'date') return new Date();
      if (c[0] === 'status') return 'New';
      return clean(p[c[0]]);
    });
    sheet.appendRow(row);

    if (NOTIFY_EMAIL) {
      MailApp.sendEmail(
        NOTIFY_EMAIL,
        'New GooPub lead: ' + clean(p.name) + ' (' + clean(p.business) + ')',
        COLUMNS.map(function (c, i) { return c[1] + ': ' + row[i]; }).join('\n')
      );
    }
    return json({ ok: true });
  } catch (err) {
    return json({ ok: false, error: String(err) });
  } finally {
    try { lock.releaseLock(); } catch (ignore) {}
  }
}

// Opening the web app URL in a browser shows this, which is a quick way to check the deployment.
function doGet() {
  return json({ ok: true, message: 'GooPub lead endpoint is live.' });
}

function getSheet() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = ss.getSheetByName(SHEET_NAME) || ss.insertSheet(SHEET_NAME);
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(COLUMNS.map(function (c) { return c[1]; }));
    sheet.getRange(1, 1, 1, COLUMNS.length).setFontWeight('bold').setBackground('#0050F8').setFontColor('#ffffff');
    sheet.setFrozenRows(1);
  }
  return sheet;
}

// Trims, caps length, and stops a value starting with = + - @ from running as a formula.
function clean(v) {
  var s = String(v == null ? '' : v).trim().slice(0, 2000);
  if (/^[=+\-@]/.test(s)) s = "'" + s;
  return s;
}

function json(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

// Run this once from the editor (Run > testAppend) to check the sheet and grant permissions.
function testAppend() {
  doPost({ parameter: { name: 'Test Lead', phone: '0555000000', email: 'test@example.com', business: 'Test Shop', offers: 'Test', service: 'AI', quantity: '6-15' } });
}
