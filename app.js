/* GooPub landing page: animations, logo strip, video portfolio, lead form, tracking. */
(function () {
  "use strict";

  var CFG = window.GOOPUB_CONFIG || {};
  var C = CFG.CONTACT || {};
  var root = document.documentElement;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var T = {};
  try { T = JSON.parse($("#i18n").textContent); } catch (e) {}
  var animated = root.classList.contains("js-anim");
  var isPhone = function () { return window.innerWidth < 760; };

  /* ------------------------------------------------------------------
     Tracking. Each call is a no-op until the matching pixel is installed.
     Meta Pixel: PageView fires in index.html; Lead, Contact and the custom
     QuizStart event fire from here.
  ------------------------------------------------------------------ */
  function track(name, data, custom) {
    try { if (window.fbq) window.fbq(custom ? "trackCustom" : "track", name, data || {}); } catch (e) {}
    try { if (window.gtag) window.gtag("event", name, data || {}); } catch (e) {}
    try { if (window.ttq && !custom) window.ttq.track(name, data || {}); } catch (e) {}
  }

  /* ---------- Contact details + WhatsApp links ---------- */
  function intl(v) {
    var d = String(v || "").replace(/\D/g, "");
    if (d.indexOf("00") === 0) d = d.slice(2);
    if (d.charAt(0) === "0") d = "213" + d.slice(1);
    return d;
  }
  var waNumber = intl(C.whatsapp);
  function waUrl(text) {
    return waNumber ? "https://wa.me/" + waNumber + "?text=" + encodeURIComponent(text || "") : "#contact";
  }
  if (C.phone && !C.phoneDisplay) C.phoneDisplay = String(C.phone).trim();
  $$("[data-val]").forEach(function (el) { el.textContent = C[el.getAttribute("data-val")] || ""; });
  // Anything left empty in config.js is not shown: no dead buttons, no made-up contact details.
  $$("[data-wa]").forEach(function (el) {
    if (!waNumber) { el.hidden = true; return; }
    el.href = waUrl(T.wa_prefill);
    el.addEventListener("click", function () { track("Contact", { content_name: "whatsapp", content_category: el.id || "contact_card" }); });
  });
  var links = { phone: C.phone ? "tel:+" + intl(C.phone) : "", email: C.email ? "mailto:" + C.email : "" };
  $$("[data-contact]").forEach(function (el) {
    var kind = el.getAttribute("data-contact");
    if (!links[kind]) { el.hidden = true; return; }
    el.href = links[kind];
    el.addEventListener("click", function () { track("Contact", { content_name: kind }); });
  });
  $$("[data-social]").forEach(function (el) {
    var href = C[el.getAttribute("data-social")];
    if (href) el.href = href; else el.hidden = true;
  });
  $$(".ccard--static").forEach(function (el) { if (!C.address && !C.hours) el.hidden = true; });
  var contactGrid = $(".contact__grid");
  if (contactGrid && !$(".ccard:not([hidden])", contactGrid)) {
    contactGrid.hidden = true;
    var contactSub = $("#contact .sec-sub");
    if (contactSub) contactSub.hidden = true;
  }
  $("#year").textContent = new Date().getFullYear();

  /* ---------- Smoothness: animations run only in what is on screen ---------- */
  if ("IntersectionObserver" in window) {
    var offIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { en.target.classList.toggle("anim-off", !en.isIntersecting); });
    }, { rootMargin: "120px 0px" });
    $$("main > section, .footer").forEach(function (s) { offIO.observe(s); });
  }
  /* Neon border: a gradient square that only rotates (GPU), clipped to a thin ring. */
  $$(".neon").forEach(function (el) {
    var ring = document.createElement("span");
    ring.className = "neon-ring";
    ring.setAttribute("aria-hidden", "true");
    ring.innerHTML = "<i></i>";
    el.insertBefore(ring, el.firstChild);
    var last = 0;
    function size() {
      var s = Math.ceil(Math.hypot(el.offsetWidth, el.offsetHeight) / 40) * 40 + 40;
      if (s !== last) { last = s; ring.firstChild.style.width = ring.firstChild.style.height = s + "px"; }
    }
    size();
    if (window.ResizeObserver) new ResizeObserver(size).observe(el); else window.addEventListener("resize", size);
  });

  /* ---------- Red underline that draws itself when its title scrolls into view ---------- */
  (function () {
    var lines = $$("[data-redline]");
    if (!lines.length) return;
    if (!("IntersectionObserver" in window)) { lines.forEach(function (l) { l.classList.add("is-drawn"); }); return; }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add("is-drawn"); io.unobserve(en.target); }
      });
    }, { threshold: 0.9 });
    lines.forEach(function (l) { io.observe(l); });
  })();

  /* ---------- Scroll reveal + word-by-word titles ---------- */
  if (animated) {
    var revealIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        var el = en.target;
        revealIO.unobserve(el);
        el.classList.add("is-in");
        if (el.hasAttribute("data-reveal")) {
          // when the entrance is over, hand the element back to its normal hover/press styles
          var delay = parseFloat(getComputedStyle(el).getPropertyValue("--d")) || 0;
          setTimeout(function () { el.removeAttribute("data-reveal"); el.classList.remove("is-in"); }, (delay + 0.9) * 1000);
        }
      });
    }, { rootMargin: "0px 0px -6% 0px", threshold: 0.1 });
    $$("[data-reveal], [data-split]").forEach(function (el) { revealIO.observe(el); });
  }
  window.__goopubReady = true;

  /* ---------- Hero: rotating end of the headline ---------- */
  (function () {
    var items = $$("#rotator .rotator__item");
    if (!animated || items.length < 2) return;
    var i = 0;
    setInterval(function () {
      if (document.hidden) return;
      var cur = items[i];
      i = (i + 1) % items.length;
      var next = items[i];
      cur.classList.remove("is-on"); cur.classList.add("is-out"); cur.setAttribute("aria-hidden", "true");
      next.classList.remove("is-out"); next.classList.add("is-on"); next.removeAttribute("aria-hidden");
      setTimeout(function () { cur.classList.remove("is-out"); }, 650);
    }, 2600);
  })();

  /* ---------- Top progress line + sticky bar + WhatsApp button state ---------- */
  var sticky = $("#sticky"), waFloat = $("#waFloat"), picks = $(".picks");
  var hideSticky = { form: false, contact: false };
  var ticking = false;
  sticky.hidden = false;
  function onScrollFrame() {
    ticking = false;
    if (pageMax < 0) pageMax = root.scrollHeight - window.innerHeight;
    var y = window.scrollY;
    var p = pageMax > 0 ? Math.min(1, y / pageMax).toFixed(3) : "0";
    if (p !== lastP) { lastP = p; root.style.setProperty("--p", p); }
    var phone = isPhone();
    var on = phone && pastPicks && !hideSticky.form && !hideSticky.contact;
    if (on !== lastOn) {
      lastOn = on;
      sticky.classList.toggle("is-on", on);
      sticky.setAttribute("aria-hidden", on ? "false" : "true");
      $$("a", sticky).forEach(function (a) { a.tabIndex = on ? 0 : -1; });
      document.body.classList.toggle("has-sticky", on);
    }
    var min = phone && (y > 240 || hideSticky.form);
    if (min !== lastMin) { lastMin = min; waFloat.classList.toggle("is-min", min); }
  }
  var pageMax = -1, lastP = null, lastOn = null, lastMin = null, pastPicks = false;
  function requestFrame() { if (!ticking) { ticking = true; requestAnimationFrame(onScrollFrame); } }
  window.addEventListener("scroll", requestFrame, { passive: true });
  window.addEventListener("resize", function () { pageMax = -1; requestFrame(); });
  window.addEventListener("load", function () { pageMax = -1; requestFrame(); });
  if (window.ResizeObserver) new ResizeObserver(function () { pageMax = -1; }).observe(document.body);
  if ("IntersectionObserver" in window && picks) {
    new IntersectionObserver(function (en) {
      pastPicks = !en[0].isIntersecting && en[0].boundingClientRect.top < 0;
      requestFrame();
    }).observe(picks);
  }
  if ("IntersectionObserver" in window) {
    var zoneIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        hideSticky[en.target.id === "qualify" ? "form" : "contact"] = en.isIntersecting;
      });
      requestFrame();
    }, { rootMargin: "-20% 0px -20% 0px" });
    zoneIO.observe($("#qualify"));
    zoneIO.observe($("#contact"));
  }
  onScrollFrame();

  /* ------------------------------------------------------------------
     Client logos: the strip keeps drifting left, moves faster while the
     visitor scrolls down, and every logo that leaves on the left comes
     back in from the right.
  ------------------------------------------------------------------ */
  (function () {
    var box = $("#marquee");
    if (!box) return;
    var trackEl = $(".marquee__track", box);
    if (!animated || !window.requestAnimationFrame) { box.classList.add("is-static"); return; }
    var originals = $$("li", trackEl);
    var setWidth = 0, x = 0, boost = 0, lastY = window.scrollY, lastT = 0, visible = false, raf = 0;
    var BASE = 34;   // px per second when idle
    function build() {
      $$("li[data-clone]", trackEl).forEach(function (n) { n.remove(); });
      var gap = parseFloat(getComputedStyle(trackEl).columnGap) || 0;
      setWidth = originals.reduce(function (w, li) { return w + li.getBoundingClientRect().width + gap; }, 0);
      if (!setWidth) return;
      var copies = Math.ceil(box.clientWidth / setWidth) + 1;
      for (var c = 0; c < copies; c++) {
        originals.forEach(function (li) {
          var clone = li.cloneNode(true);
          clone.setAttribute("data-clone", "");
          clone.setAttribute("aria-hidden", "true");
          trackEl.appendChild(clone);
        });
      }
    }
    function frame(t) {
      raf = 0;
      if (!visible) return;
      var dt = lastT ? Math.min(0.05, (t - lastT) / 1000) : 0;
      lastT = t;
      x -= BASE * dt + boost * 0.18;
      boost *= 0.82;
      if (setWidth && x <= -setWidth) x += setWidth;
      trackEl.style.transform = "translate3d(" + x.toFixed(2) + "px,0,0)";
      raf = requestAnimationFrame(frame);
    }
    window.addEventListener("scroll", function () {
      var y = window.scrollY, dy = y - lastY;
      lastY = y;
      if (dy > 0) boost = Math.min(90, boost + dy * 0.45);
    }, { passive: true });
    new IntersectionObserver(function (entries) {
      visible = entries[0].isIntersecting;
      lastT = 0;
      if (visible && !raf) raf = requestAnimationFrame(frame);
    }, { rootMargin: "80px 0px" }).observe(box);
    var resizeTimer;
    window.addEventListener("resize", function () { clearTimeout(resizeTimer); resizeTimer = setTimeout(build, 200); });
    window.addEventListener("load", build);
    build();
  })();

  /* ------------------------------------------------------------------
     Portfolio strip: drifts left slowly (slower than the logos) and loops.
     Hover (mouse) pauses it; a tap on a video holds it there so it can be
     watched, a second tap lets it move again. It can also be dragged.
  ------------------------------------------------------------------ */
  (function () {
    var box = $("#reel");
    if (!box) return;
    var track = $(".reel__track", box);
    if (!animated || !window.requestAnimationFrame) { box.classList.add("is-static"); return; }
    var originals = $$(".vid", track);
    var gap = parseFloat(getComputedStyle(track).columnGap) || 0;
    function measure() { return originals.reduce(function (w, f) { return w + f.getBoundingClientRect().width + gap; }, 0); }
    var setWidth = measure();
    if (!setWidth) { box.classList.add("is-static"); return; }
    var widest = Math.max(window.screen ? screen.width : 0, box.clientWidth, 1400);
    var copies = Math.ceil(widest / setWidth) + 1;
    for (var c = 0; c < copies; c++) {
      originals.forEach(function (f) {
        var clone = f.cloneNode(true);
        clone.setAttribute("data-clone", "");
        clone.setAttribute("aria-hidden", "true");
        $$("button", clone).forEach(function (b) { b.tabIndex = -1; });
        track.appendChild(clone);
      });
    }
    var BASE = 16;    // px per second (logos move at 34)
    var x = 0, boost = 0, lastY = window.scrollY, lastT = 0, visible = false, raf = 0;
    var hover = false, held = null, drag = null;
    window.__reelHold = function (fig) {         // used by the video code below
      if (held) held.classList.remove("is-held");
      held = fig && fig !== held ? fig : null;
      if (held) held.classList.add("is-held");
    };
    window.__reelHeld = function () { return held; };
    function wrapX() {
      if (x <= -setWidth) x += setWidth;
      if (x > 0) x -= setWidth;
    }
    function frame(t) {
      raf = 0;
      if (!visible) return;
      var dt = lastT ? Math.min(0.05, (t - lastT) / 1000) : 0;
      lastT = t;
      if (!hover && !held && !drag) x -= BASE * dt + boost * 0.12;
      boost *= 0.85;
      wrapX();
      track.style.transform = "translate3d(" + x.toFixed(2) + "px,0,0)";
      raf = requestAnimationFrame(frame);
    }
    window.addEventListener("scroll", function () {
      var y = window.scrollY, dy = y - lastY;
      lastY = y;
      if (dy > 0) boost = Math.min(60, boost + dy * 0.3);
    }, { passive: true });
    box.addEventListener("pointerenter", function (e) { if (e.pointerType === "mouse") hover = true; });
    box.addEventListener("pointerleave", function (e) { if (e.pointerType === "mouse") hover = false; });
    box.addEventListener("pointerdown", function (e) {
      if (e.button) return;
      drag = { x0: e.clientX, y0: e.clientY, start: x, moved: false, id: e.pointerId };
    });
    box.addEventListener("pointermove", function (e) {
      if (!drag || e.pointerId !== drag.id) return;
      var dx = e.clientX - drag.x0;
      if (!drag.moved && Math.abs(dx) > 8 && Math.abs(dx) > Math.abs(e.clientY - drag.y0)) {
        drag.moved = true;
        box.classList.add("is-dragging");
        try { box.setPointerCapture(e.pointerId); } catch (err) {}
      }
      if (drag.moved) { x = drag.start + dx; wrapX(); }
    });
    function endDrag() {
      if (!drag) return;
      var moved = drag.moved;
      drag = null;
      box.classList.remove("is-dragging");
      if (moved) box.__justDragged = Date.now();
    }
    box.addEventListener("pointerup", endDrag);
    box.addEventListener("pointercancel", endDrag);
    new IntersectionObserver(function (entries) {
      visible = entries[0].isIntersecting;
      lastT = 0;
      if (visible && !raf) raf = requestAnimationFrame(frame);
    }, { rootMargin: "80px 0px" }).observe(box);
    window.addEventListener("resize", function () { setWidth = measure() || setWidth; });
  })();

  /* ------------------------------------------------------------------
     Portfolio videos: each one loads and plays (muted) when it scrolls
     into view, and pauses when it leaves. A button turns the sound on.
  ------------------------------------------------------------------ */
  (function () {
    var vids = $$(".vid video");
    if (!vids.length) return;
    var saveData = !!(navigator.connection && navigator.connection.saveData);
    function wrap(v) { return v.closest(".vid"); }
    function load(v) { if (!v.getAttribute("src")) { v.src = v.getAttribute("data-src"); } }
    function play(v) {
      load(v);
      var p = v.play();
      if (p && p.then) p.then(function () { wrap(v).classList.remove("needs-tap"); }).catch(function () { wrap(v).classList.add("needs-tap"); });
    }
    function setSound(v, on) {
      v.muted = !on;
      var b = $(".vid__sound", wrap(v));
      b.setAttribute("aria-pressed", on ? "true" : "false");
      b.setAttribute("aria-label", on ? T.sound_off : T.sound_on);
      b.classList.toggle("is-sound", on);
    }
    vids.forEach(function (v) {
      v.muted = true;
      $(".vid__sound", wrap(v)).addEventListener("click", function () {
        var turnOn = v.muted;
        vids.forEach(function (o) { if (o !== v) setSound(o, false); });
        setSound(v, turnOn);
        if (turnOn) play(v);
        if (window.__reelHold) {
          var isHeld = window.__reelHeld() === wrap(v);
          if (turnOn !== isHeld) window.__reelHold(wrap(v));
        }
      });
      $(".vid__play", wrap(v)).addEventListener("click", function (e) { e.stopPropagation(); play(v); if (window.__reelHold && window.__reelHeld() !== wrap(v)) window.__reelHold(wrap(v)); });
      wrap(v).addEventListener("click", function (e) {
        if (!window.__reelHold || e.target.closest("button")) return;
        var box = $("#reel");
        if (box && box.__justDragged && Date.now() - box.__justDragged < 300) return;
        window.__reelHold(wrap(v));
        if (window.__reelHeld() === wrap(v)) play(v);
      });
    });
    if (!("IntersectionObserver" in window) || saveData) {
      vids.forEach(function (v) { wrap(v).classList.add("needs-tap"); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        var v = en.target;
        if (en.isIntersecting && en.intersectionRatio >= 0.55) { v.setAttribute("data-inview", ""); if (!document.hidden) play(v); }
        else { v.removeAttribute("data-inview"); if (!v.paused) v.pause(); if (!v.muted) setSound(v, false); }
      });
    }, { threshold: [0, 0.55, 0.9] });
    vids.forEach(function (v) { io.observe(v); });
    document.addEventListener("visibilitychange", function () {
      vids.forEach(function (v) {
        if (document.hidden) { if (!v.paused) v.pause(); }
        else if (v.hasAttribute("data-inview")) play(v);
      });
    });
  })();

  /* ------------------------------------------------------------------
     Lead form
  ------------------------------------------------------------------ */
  var form = $("#leadForm");
  var card = form.closest(".card");
  var steps = $$("fieldset.step", form);
  var paneDone = $('.step[data-step="done"]', form);
  var paneFallback = $('.step[data-step="fallback"]', form);
  var QUESTIONS = ["service", "quantity", "business_type", "ads_budget", "start_when"];
  var total = steps.length;                 // 5 questions + the contact step
  var current = 0;
  var backBtn = $("#backBtn"), nextBtn = $("#nextBtn"), nav = $("#stepNav");
  var bar = $("#progressBar"), barTxt = $("#progressTxt"), meterLabel = $("#meterLabel"), meterGift = $("#meterGift");
  var bonusBox = $("#bonusMsg"), submitBtn = $("#submitBtn");
  var submitLabel = submitBtn.innerHTML;
  var started = false, sending = false, leadTracked = false, lastPointer = 0, advanceTimer = 0;

  function answer(name) { var el = form.querySelector('input[name="' + name + '"]:checked'); return el ? el.value : ""; }
  function answeredCount() { return QUESTIONS.filter(answer).length; }
  function fmt(tpl, n) { return String(tpl || "").replace("{n}", n); }

  function bonusFor(qty) { return (CFG.BONUS_TIERS || {})[qty] || null; }
  function bonusHtml(tier) {
    if (!tier) return "";
    // A number promises an exact quantity; `true` shows the gift without a number.
    var html = tier.statics === true ? String(T.bonus_statics).replace("{n} ", "") : fmt(T.bonus_statics, tier.statics);
    if (tier.landings === true) html += String(T.bonus_landing_many).replace("{n} ", "");
    else if (tier.landings === 1) html += T.bonus_landing_one;
    else if (tier.landings > 1) html += fmt(T.bonus_landing_many, tier.landings);
    return html;
  }
  function bonusPlain(tier) {
    if (!tier) return "";
    var statics = tier.statics === true ? "static ads" : tier.statics + " static ads";
    if (tier.landings === true) return statics + " + landing pages";
    return statics + (tier.landings ? " + " + tier.landings + " landing page" + (tier.landings > 1 ? "s" : "") : "");
  }

  function updateMeter() {
    var n = answeredCount();
    var allDone = n === QUESTIONS.length;
    bar.style.width = Math.max(4, Math.round((n / QUESTIONS.length) * 100)) + "%";
    meterLabel.innerHTML = allDone ? T.gift_done : T.gift_label;
    meterGift.classList.toggle("is-open", allDone);
    var tier = bonusFor(answer("quantity"));
    if (tier) { bonusBox.innerHTML = bonusHtml(tier); bonusBox.hidden = false; } else { bonusBox.hidden = true; }
  }

  function show(i, opts) {
    opts = opts || {};
    clearTimeout(advanceTimer);
    current = i;
    steps.forEach(function (s, n) { s.classList.toggle("is-active", n === i); });
    paneDone.classList.remove("is-active");
    paneFallback.classList.remove("is-active");
    nav.hidden = false;
    var isLast = i === total - 1;
    backBtn.hidden = i === 0;
    nextBtn.hidden = isLast || !$("input[type=radio]:checked", steps[i]);
    barTxt.textContent = isLast ? T.progress_last : String(T.progress || "").replace("{i}", i + 1).replace("{n}", QUESTIONS.length);
    updateMeter();
    if (opts.focus) {
      var target = $("legend", steps[i]);
      if (target) { try { target.focus({ preventScroll: true }); } catch (e) { target.focus(); } }
    }
    if (opts.scroll !== false && opts.focus) {
      var r = card.getBoundingClientRect();
      if (r.top < 64 || r.top > window.innerHeight * 0.45) card.scrollIntoView({ behavior: animated ? "smooth" : "auto", block: "start" });
    }
  }

  function firstUnanswered() {
    for (var i = 0; i < QUESTIONS.length; i++) if (!answer(QUESTIONS[i])) return i;
    return -1;
  }
  function goNext() {
    if (current >= total - 1) return;
    if (!$("input[type=radio]:checked", steps[current])) return;
    show(current + 1, { focus: true });
  }

  form.addEventListener("pointerdown", function () { lastPointer = Date.now(); });
  form.addEventListener("change", function (e) {
    var t = e.target;
    if (t.type !== "radio") return;
    if (!started) { started = true; track("QuizStart", { content_name: "lead_form" }, true); }
    updateMeter();
    nextBtn.hidden = false;
    // Taps move on by themselves. Keyboard users choose with the arrow keys, then press the next button.
    if (Date.now() - lastPointer < 800) {
      var idx = current;
      var wait = t.name === "quantity" && bonusFor(t.value) ? 1300 : 320;
      clearTimeout(advanceTimer);
      advanceTimer = setTimeout(function () { if (current === idx) goNext(); }, wait);
    }
  });
  nextBtn.addEventListener("click", goNext);
  backBtn.addEventListener("click", function () { if (current > 0) show(current - 1, { focus: true }); });

  /* Hero cards: they answer question 1 and take the visitor straight into the form */
  $$("[data-pick]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var value = btn.getAttribute("data-pick") === "ai" ? "Creatives AI" : "Montage only";
      var input = form.querySelector('input[name="service"][value="' + value + '"]');
      if (input) input.checked = true;
      if (!started) { started = true; track("QuizStart", { content_name: "hero_" + btn.getAttribute("data-pick") }, true); }
      show(1, { scroll: false });
      $("#qualify").scrollIntoView({ behavior: animated ? "smooth" : "auto", block: "start" });
    });
  });

  /* ---------- Validation ---------- */
  function toLatinDigits(s) {
    return String(s || "").replace(/[٠-٩]/g, function (d) { return d.charCodeAt(0) - 0x0660; })
                          .replace(/[۰-۹]/g, function (d) { return d.charCodeAt(0) - 0x06F0; });
  }
  // Returns the number in local Algerian form (0XXXXXXXXX), or +country form for foreign numbers, or "" if invalid.
  function normPhone(v) {
    var raw = toLatinDigits(v).trim();
    var intl = /^(\+|00)/.test(raw);
    var d = raw.replace(/\D/g, "");
    if (intl && d.indexOf("00") === 0) d = d.slice(2);
    if (d.indexOf("213") === 0 && d.length >= 11) { d = d.slice(3); intl = false; if (d.charAt(0) === "0") d = d.slice(1); d = "0" + d; }
    if (intl) return d.length >= 8 && d.length <= 15 ? "+" + d : "";
    if (/^[567]\d{8}$/.test(d)) d = "0" + d;                 // typed without the leading 0
    if (/^0[567]\d{8}$/.test(d)) return d;                     // mobile
    if (/^0[234]\d{7}$/.test(d)) return d;                     // landline
    return "";
  }
  var fields = {
    name: { input: form.elements.name, ok: function (v) { return v.trim().length >= 2; } },
    phone: { input: form.elements.phone, ok: function (v) { return !!normPhone(v); } }
  };
  function setFieldState(key, ok) {
    var f = fields[key], box = f.input.closest(".field"), err = $(".field__err", box);
    box.classList.toggle("is-bad", !ok);
    err.hidden = ok;
    if (ok) f.input.removeAttribute("aria-invalid"); else f.input.setAttribute("aria-invalid", "true");
  }
  function validate() {
    var bad = [];
    Object.keys(fields).forEach(function (key) {
      var ok = fields[key].ok(fields[key].input.value);
      setFieldState(key, ok);
      if (!ok) bad.push(fields[key].input);
    });
    return bad;
  }
  Object.keys(fields).forEach(function (key) {
    fields[key].input.addEventListener("input", function () {
      // the red state clears only once the value is actually valid
      if (fields[key].input.closest(".field").classList.contains("is-bad") && fields[key].ok(fields[key].input.value)) setFieldState(key, true);
    });
  });

  /* ---------- Collect + send ---------- */
  function collect() {
    var q = new URLSearchParams(location.search);
    var qty = answer("quantity");
    return {
      name: form.elements.name.value.trim().slice(0, 80),
      phone: normPhone(form.elements.phone.value),
      service: answer("service"),
      quantity: qty,
      bonus: bonusPlain(bonusFor(qty)),
      business_type: answer("business_type"),
      ads_budget: answer("ads_budget"),
      start_when: answer("start_when"),
      utm_source: q.get("utm_source") || "",
      utm_medium: q.get("utm_medium") || "",
      utm_campaign: q.get("utm_campaign") || "",
      utm_content: q.get("utm_content") || "",
      page: location.href.split(/[?#]/)[0],
      lead_id: Date.now().toString(36) + Math.random().toString(36).slice(2, 8),
      company_site: form.elements.company_site.value      // spam trap, always empty for real visitors
    };
  }
  function backup(lead) {
    try {
      var all = JSON.parse(localStorage.getItem("goopub_leads") || "[]");
      var copy = {}; Object.keys(lead).forEach(function (k) { copy[k] = lead[k]; });
      copy.saved_at = new Date().toISOString();
      all.push(copy);
      localStorage.setItem("goopub_leads", JSON.stringify(all.slice(-20)));
    } catch (e) {}
  }
  // Resolves only when the Google Sheet confirms it stored the row.
  function send(lead) {
    var url = CFG.SHEET_WEBAPP_URL;
    if (!url) {
      console.warn("[GooPub] SHEET_WEBAPP_URL is empty in config.js. Leads are NOT being saved to the Google Sheet; the visitor is offered WhatsApp instead.");
      return Promise.reject(new Error("not configured"));
    }
    var ctrl = window.AbortController ? new AbortController() : null;
    var timer = setTimeout(function () { if (ctrl) ctrl.abort(); }, 15000);
    function blind() {
      // The script ignores a second copy with the same lead_id, so this can never double a row.
      return fetch(url, { method: "POST", mode: "no-cors", body: new URLSearchParams(lead), keepalive: true });
    }
    return fetch(url, { method: "POST", body: new URLSearchParams(lead), signal: ctrl ? ctrl.signal : undefined })
      .then(function (r) { return r.text(); })
      .then(function (txt) {
        clearTimeout(timer);
        var j = null;
        try { j = JSON.parse(txt); } catch (e) {}
        if (j && j.ok === true) return;
        if (j && j.ok === false) throw new Error(j.error || "not saved");
        return blind();                                    // answer was not JSON: send once more blindly
      }, function () { clearTimeout(timer); return blind(); });
  }
  function leadMessage(lead) {
    return [
      T.wa_lead_intro,
      "• " + lead.name + " / " + lead.phone,
      "• " + lead.service + " · " + lead.quantity + " creatives",
      "• " + lead.business_type + " · Ads: " + lead.ads_budget,
      "• " + lead.start_when
    ].join("\n");
  }
  function showPane(pane) {
    clearTimeout(advanceTimer);
    steps.forEach(function (s) { s.classList.remove("is-active"); });
    paneDone.classList.toggle("is-active", pane === paneDone);
    paneFallback.classList.toggle("is-active", pane === paneFallback);
    nav.hidden = true;
    var h = $("h3", pane);
    try { h.focus({ preventScroll: true }); } catch (e) {}
    card.scrollIntoView({ behavior: animated ? "smooth" : "auto", block: "start" });
  }

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    if (sending) return;
    if (current < total - 1) { goNext(); return; }            // Enter pressed on a question
    var missing = firstUnanswered();
    if (missing !== -1) { show(missing, { focus: true }); return; }
    var bad = validate();
    if (bad.length) { bad[0].focus(); return; }
    var lead = collect();
    if (lead.company_site) { showPane(paneDone); return; }     // bot: pretend it worked, send nothing
    sending = true;
    submitBtn.disabled = true;
    submitBtn.textContent = T.sending_btn;
    backup(lead);
    send(lead).then(function () {
      barTxt.textContent = T.progress_done;
      showPane(paneDone);
      if (!leadTracked) { leadTracked = true; track("Lead", { content_name: lead.service, content_category: lead.quantity }); }
    }).catch(function () {
      if (waNumber) $("#waFallback").href = waUrl(leadMessage(lead));
      showPane(paneFallback);
    }).then(function () {
      sending = false;
      submitBtn.disabled = false;
      submitBtn.innerHTML = submitLabel;
    });
  });
  $("#waFallback").addEventListener("click", function () { track("Contact", { content_name: "whatsapp", content_category: "lead_fallback" }); });
  $("#retryBtn").addEventListener("click", function () { show(total - 1, { focus: true }); });

  if (!waNumber) {
    $("#waFallback").hidden = true;
    $("h3", paneFallback).textContent = "صرا مشكل صغير 😕";
    $("p", paneFallback).textContent = "الطلب ما تسجّلش عندنا. عاود جرّب بعد لحظة.";
    $("p", paneDone).textContent = "واحد من الفريق تاعنا يعيّطلك قريب.";
  }

  show(0);
})();
