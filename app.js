(function () {
  "use strict";
  var CFG = window.GOOPUB_CONFIG || {};
  var C = CFG.CONTACT || {};
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  /* ---------- Contact section + WhatsApp links ---------- */
  var waText = encodeURIComponent("السلام عليكم، حاب نستفسر على الكرياتيفز 👋");
  var waLink = C.whatsapp ? "https://wa.me/" + C.whatsapp + "?text=" + waText : "#contact";
  $$("[data-val]").forEach(function (el) { el.textContent = C[el.getAttribute("data-val")] || ""; });
  var links = { whatsapp: waLink, phone: C.phone ? "tel:+" + C.phone : "", email: C.email ? "mailto:" + C.email : "" };
  $$("[data-contact]").forEach(function (el) {
    var href = links[el.getAttribute("data-contact")];
    if (href) el.href = href; else el.hidden = true;
  });
  $$("[data-social]").forEach(function (el) {
    var href = C[el.getAttribute("data-social")];
    if (href) el.href = href; else el.hidden = true;
  });
  $("#waFloat").href = waLink;
  $("#waAfter").href = waLink;
  $("#year").textContent = new Date().getFullYear();

  // Hide the floating WhatsApp button while the form is on screen so it never covers the form buttons.
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(function (entries) {
      $("#waFloat").classList.toggle("is-away", entries[0].isIntersecting);
    }, { rootMargin: "-40% 0px -10% 0px" }).observe($("#qualify"));
  }

  /* ---------- Multi-step form ---------- */
  var form = $("#leadForm");
  var steps = $$(".step[data-step]", form).filter(function (s) { return s.getAttribute("data-step") !== "done"; });
  var doneStep = $('.step[data-step="done"]', form);
  var total = steps.length;
  var current = 0;
  var backBtn = $("#backBtn"), nextBtn = $("#nextBtn"), nav = $("#stepNav");
  var bar = $("#progressBar"), barTxt = $("#progressTxt");
  var errBox = $("#formError"), submitBtn = $("#submitBtn");
  var startedTracked = false;

  function track(name, data) {
    try { if (window.fbq) window.fbq("track", name, data || {}); } catch (e) {}
    try { if (window.gtag) window.gtag("event", name, data || {}); } catch (e) {}
    try { if (window.ttq) window.ttq.track(name, data || {}); } catch (e) {}
  }

  function show(i) {
    current = i;
    steps.forEach(function (s, n) { s.classList.toggle("is-active", n === i); });
    var isLast = i === total - 1;
    backBtn.hidden = i === 0;
    var answered = !!$("input[type=radio]:checked", steps[i]);
    nextBtn.hidden = isLast || !answered;
    bar.style.width = Math.round(((i + 1) / total) * 100) + "%";
    barTxt.textContent = isLast ? "آخر خطوة 🎉" : "السؤال " + (i + 1) + " من " + total;
  }

  function showBonus(value) {
    var box = $("#bonusMsg");
    var tier = (CFG.BONUS_TIERS || {})[value];
    if (!tier) { box.hidden = true; return; }
    var txt = "🎁 بهاد العدد تدّي " + tier.statics + " ستاتيك آدز مجانية";
    if (tier.landings) txt += " + " + (tier.landings === 1 ? "لاندينغ بيج مجانية" : tier.landings + " لاندينغ بيجز مجانية");
    box.textContent = txt + "!";
    box.hidden = false;
  }

  form.addEventListener("change", function (e) {
    var t = e.target;
    if (t.type !== "radio") return;
    if (!startedTracked) { startedTracked = true; track("ViewContent", { content_name: "qualify_started" }); }
    if (t.name === "quantity") showBonus(t.value);
    var delay = t.name === "quantity" ? 1400 : 280; // let them read the bonus
    var idx = current;
    setTimeout(function () { if (current === idx && idx < total - 1) show(idx + 1); }, delay);
    nextBtn.hidden = false;
  });
  nextBtn.addEventListener("click", function () { if (current < total - 1) show(current + 1); });
  backBtn.addEventListener("click", function () { if (current > 0) show(current - 1); });

  /* ---------- Validation ---------- */
  function normPhone(v) {
    var d = String(v || "").replace(/[^\d+]/g, "");
    if (d.indexOf("+213") === 0) d = "0" + d.slice(4);
    else if (d.indexOf("00213") === 0) d = "0" + d.slice(5);
    else if (d.indexOf("213") === 0 && d.length >= 12) d = "0" + d.slice(3);
    return d;
  }
  function validate() {
    var bad = [];
    var f = form.elements;
    function mark(name, ok) {
      var field = f[name].closest(".field");
      field.classList.toggle("is-bad", !ok);
      if (!ok) bad.push(f[name]);
    }
    mark("name", f.name.value.trim().length >= 2);
    mark("phone", /^0[1-9]\d{7,8}$/.test(normPhone(f.phone.value)));
    mark("email", /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(f.email.value.trim()));
    mark("business", f.business.value.trim().length >= 2);
    mark("offers", f.offers.value.trim().length >= 3);
    return bad;
  }
  function fail(msg) { errBox.textContent = msg; errBox.hidden = false; }

  /* ---------- Submit ---------- */
  function collect() {
    var f = form.elements;
    var q = new URLSearchParams(location.search);
    var val = function (n) { var el = form.querySelector('input[name="' + n + '"]:checked'); return el ? el.value : ""; };
    var qty = val("quantity");
    var tier = (CFG.BONUS_TIERS || {})[qty];
    return {
      name: f.name.value.trim(),
      phone: normPhone(f.phone.value),
      email: f.email.value.trim(),
      business: f.business.value.trim(),
      offers: f.offers.value.trim(),
      page_link: f.page_link.value.trim(),
      service: val("service"),
      quantity: qty,
      business_type: val("business_type"),
      ads_budget: val("ads_budget"),
      start_when: val("start_when"),
      bonus: tier ? tier.statics + " static ads" + (tier.landings ? " + " + tier.landings + " landing page(s)" : "") : "",
      utm_source: q.get("utm_source") || "",
      utm_campaign: q.get("utm_campaign") || "",
      utm_content: q.get("utm_content") || "",
      page: location.href.split("#")[0],
      website: f.website.value // honeypot
    };
  }

  function backup(lead) {
    try {
      var all = JSON.parse(localStorage.getItem("goopub_leads") || "[]");
      lead.saved_at = new Date().toISOString();
      all.push(lead);
      localStorage.setItem("goopub_leads", JSON.stringify(all));
    } catch (e) {}
  }

  function send(lead) {
    var url = CFG.SHEET_WEBAPP_URL;
    if (!url) {
      console.warn("[GooPub] SHEET_WEBAPP_URL is empty in config.js, so this lead was NOT sent to the Google Sheet.");
      return Promise.resolve();
    }
    // Form-encoded + no-cors is the reliable way to post to a Google Apps Script web app from a browser.
    return fetch(url, { method: "POST", mode: "no-cors", body: new URLSearchParams(lead) });
  }

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    errBox.hidden = true;
    var bad = validate();
    if (bad.length) {
      fail("شوف الخانات اللي بالأحمر وصححهم من فضلك 🙏");
      bad[0].focus();
      return;
    }
    var lead = collect();
    submitBtn.disabled = true;
    var label = submitBtn.textContent;
    submitBtn.textContent = "راهي تتبعث…";
    backup(lead);
    send(lead).then(function () {
      steps.forEach(function (s) { s.classList.remove("is-active"); });
      doneStep.classList.add("is-active");
      nav.hidden = true;
      bar.style.width = "100%";
      barTxt.textContent = "تمّ ✅";
      track("Lead", { content_name: lead.service, value: 0, currency: "DZD" });
      $("#qualify").scrollIntoView({ behavior: "smooth" });
    }).catch(function () {
      submitBtn.disabled = false;
      submitBtn.textContent = label;
      fail("صرا مشكل ف الإرسال. عاود جرّب، ولا كلّمنا مباشرة على واتساب.");
    });
  });

  form.addEventListener("input", function (e) {
    var field = e.target.closest && e.target.closest(".field");
    if (field) field.classList.remove("is-bad");
  });

  show(0);
})();
