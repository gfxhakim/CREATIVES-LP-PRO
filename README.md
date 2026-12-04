# GooPub landing page

A one-page lead-capture site in Algerian Darija (RTL) for GooPub Creative Agency.

1. **Hero** with the offer and a start button that scrolls to the questions.
2. **Qualifying questions + lead form** (6 short steps). Leads go to a Google Sheet.
3. **Contact information** (WhatsApp, phone, email, socials).

It is plain HTML, CSS and JavaScript. There is nothing to build or install.

| File | What it is |
| --- | --- |
| `index.html` | The page and all the Darija copy |
| `styles.css` | Design. Brand colours are the variables at the top |
| `app.js` | Multi-step form, validation, sending the lead |
| `config.js` | **The file you edit**: Sheet URL, contact details, bonus numbers |
| `google-apps-script/Code.gs` | The script that writes leads into your Google Sheet |
| `assets/` | Logo files |

## Before going live

1. **Connect the Google Sheet** (steps below). Until you do, leads are not saved anywhere you can see.
2. **Edit `config.js`**: your real phone, WhatsApp, email, social links, address and hours.
3. **Check the bonus numbers** in `config.js` (`BONUS_TIERS`). The page tells the visitor how many free static ads and landing pages they get for each order size. The numbers in there are placeholders.
4. **Replace the proof placeholders** in `index.html` (search for `PROOF`): client logos, before/after examples and real client reviews. Delete any block you cannot fill yet, because empty placeholders hurt trust.

## Connect the Google Sheet (about 5 minutes)

The Google Sheet is the lead database. Every form submission becomes one row.

1. Go to [sheets.new](https://sheets.new) and name the sheet, for example `GooPub Leads`.
2. In the sheet, open **Extensions > Apps Script**.
3. Delete the code that is there and paste everything from `google-apps-script/Code.gs`.
4. Optional: put your email in `NOTIFY_EMAIL` at the top to get an email for every new lead.
5. Click **Save**, then choose the function `testAppend` in the toolbar and click **Run**. Google asks for permission the first time. Choose your account, then **Advanced > Go to project > Allow**. A `Leads` tab with a test row appears in your sheet. Delete that row.
6. Click **Deploy > New deployment**. Click the gear and pick **Web app**. Set:
   - **Execute as:** Me
   - **Who has access:** Anyone
7. Click **Deploy** and copy the **Web app URL**. It ends with `/exec`.
8. Paste it in `config.js`:
   ```js
   SHEET_WEBAPP_URL: "https://script.google.com/macros/s/XXXX/exec",
   ```
9. Open the page, fill the form with test details, and check that a new row appears in the sheet.

If you change `Code.gs` later, use **Deploy > Manage deployments > Edit > Version: New version**. That keeps the same URL.

Each row has a **Status** column that starts as `New`. Change it to `Called`, `Won` or `Lost` as you work the leads.

## Put the page online

Any static host works. The simplest is GitHub Pages:

1. In the repository, open **Settings > Pages**.
2. Under **Build and deployment**, choose **Deploy from a branch**, branch `main`, folder `/ (root)`, then **Save**.
3. After a minute the page is live at `https://gfxhakim.github.io/CREATIVES-LP-PRO/`.

Netlify, Vercel or Cloudflare Pages also work by pointing them at this repository with no build command.

## Tracking ads

The form fires a `Lead` event when someone submits, and `ViewContent` when they answer the first question, if a Meta Pixel, Google tag or TikTok pixel is on the page. Paste your pixel snippet just before `</head>` in `index.html`.

UTM tags in the ad link (`?utm_source=...&utm_campaign=...&utm_content=...`) are saved with each lead, so you can see which ad brought which client.

## Changing colours

Edit the variables at the top of `styles.css`. `--blue` is the logo blue (`#0050F8`).
