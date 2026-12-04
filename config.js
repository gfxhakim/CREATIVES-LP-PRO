/*
 * GooPub landing page: the settings you edit.
 * Change the values below, save (Commit changes), and the site redeploys. No other file needs to change.
 */
window.GOOPUB_CONFIG = {
  // 1) Google Sheet. The Apps Script Web App URL (see README, "Google Sheet").
  //    If it is empty or stops working, leads are NOT saved: the form sends the visitor to WhatsApp instead.
  SHEET_WEBAPP_URL: "https://script.google.com/macros/s/AKfycbxpWRfSkheOD8LAAGIX1hSZ97gKWQ6CDS8E6r98-l3hkc69KA8Ucb8MtRyX5FgO0DLWLQ/exec",

  // 2) Meta (Facebook) Pixel ID: the 15 or 16 digit number from Events Manager (see README, "Meta Pixel").
  //    While this is empty, no pixel loads.
  META_PIXEL_ID: "1713886677029093",

  // 3) Contact details. Anything left as "" is simply not shown on the page.
  //    Phone numbers in international format, digits only: 213 + the number without its first 0.
  //    Example: 0661 23 45 67 is written "213661234567".
  CONTACT: {
    whatsapp: "+213553518128",       // the WhatsApp number that receives the chats. Empty = no WhatsApp buttons at all.
    phone: "0553518128",          // the number people call
    phoneDisplay: "",   // how that number is written on the page, e.g. "0661 23 45 67"
    email: "overallwork16@gmail.com",
    instagram: "",      // full link, e.g. "https://instagram.com/yourpage"
    facebook: "",
    tiktok: "",
    address: "we work remotely",        // city or address, e.g. "الجزائر العاصمة"
    hours: "24h/7j"           // e.g. "من السبت للخميس · 9:00 – 18:00"
  },

  // 4) Free gifts shown in the form as soon as the visitor picks a quantity.
  //    true  = show the gift without a number ("static ads" / "landing pages").
  //    A number promises an exact quantity, e.g. { statics: 5, landings: 1 }.
  //    landings: false = no landing page for that order size.
  BONUS_TIERS: {
    "1-5":   { statics: true, landings: false },
    "6-15":  { statics: true, landings: false },
    "16-30": { statics: true, landings: true },
    "30+":   { statics: true, landings: true }
  },

  // 5) Animated logo (top bar and footer): how many seconds the finished logo rests before it plays again.
  //    0 = it plays once when the page opens (and after each restart), then stays still. No loop.
  LOGO_REST_SECONDS: 8
};
