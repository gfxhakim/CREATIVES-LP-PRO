/*
 * GooPub landing page — settings you edit.
 * Change the values below, save, and redeploy. No other file needs to change.
 */
window.GOOPUB_CONFIG = {
  // 1) Paste the Google Apps Script Web App URL here (see README, "Connect the Google Sheet").
  //    Leave it empty and the form still works, but leads are only kept in the visitor's browser.
  SHEET_WEBAPP_URL: "https://script.google.com/macros/s/AKfycbxpWRfSkheOD8LAAGIX1hSZ97gKWQ6CDS8E6r98-l3hkc69KA8Ucb8MtRyX5FgO0DLWLQ/exec",

  // 2) Contact details shown in section 3. Phone numbers in international format, digits only.
  CONTACT: {
    phone: "213555000000",          // TODO: your real number (213 + number without the leading 0)
    phoneDisplay: "0555 00 00 00",   // TODO: how the number is shown on the page
    whatsapp: "213555000000",       // TODO: WhatsApp number, digits only
    email: "contact@goopub.dz",     // TODO
    instagram: "https://instagram.com/goopub", // TODO
    facebook: "https://facebook.com/goopub",   // TODO
    tiktok: "",                     // optional
    address: "الجزائر العاصمة",       // TODO: city / address
    hours: "من السبت للخميس · 9:00 – 18:00" // TODO
  },

  // 3) Free bonuses per order size. The page shows these while the visitor answers.
  //    TODO: confirm these numbers match what you really give.
  BONUS_TIERS: {
    "1-5":   { statics: 2,  landings: 0 },
    "6-15":  { statics: 5,  landings: 0 },
    "16-30": { statics: 10, landings: 1 },
    "30+":   { statics: 15, landings: 2 }
  }
};
