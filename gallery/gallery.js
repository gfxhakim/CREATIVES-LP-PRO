(function () {
  "use strict";
  window.__goopubReady = true;
  var G = window.GOOPUB_GALLERY || { NICHES: {}, TYPES: {}, ITEMS: [] };
  var CFG = window.GOOPUB_CONFIG || {};
  var C = CFG.CONTACT || {};
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  var yearEl = $("#year"); if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* WhatsApp button (same rules as the landing page: hidden without a number) */
  var d = String(C.whatsapp || "").replace(/\D/g, "");
  if (d.indexOf("00") === 0) d = d.slice(2);
  if (d.charAt(0) === "0") d = "213" + d.slice(1);
  $$("[data-wa]").forEach(function (el) {
    if (!d) { el.hidden = true; return; }
    el.href = "https://wa.me/" + d + "?text=" + encodeURIComponent("السلام عليكم، شفت الـ creatives تاعكم وحبّيت نسقسي على العرض.");
    el.addEventListener("click", function () { try { if (window.fbq) fbq("track", "Contact", { content_name: "whatsapp", content_category: "gallery" }); } catch (e) {} });
  });

  /* Filters */
  var state = { niche: "all", type: "all" };
  var params = new URLSearchParams(location.search);
  if (G.NICHES[params.get("niche")]) state.niche = params.get("niche");
  if (G.TYPES[params.get("type")]) state.type = params.get("type");
  function used(key, dict) {
    var keys = Object.keys(dict).filter(function (k) { return G.ITEMS.some(function (it) { return it[key] === k; }); });
    return keys;
  }
  function chips(box, key, dict) {
    var html = '<button type="button" class="chip" data-val="all">الكل</button>';
    used(key, dict).forEach(function (k) { html += '<button type="button" class="chip lat-chip" dir="ltr" data-val="' + k + '">' + dict[k] + '</button>'; });
    box.innerHTML = html;
    box.addEventListener("click", function (e) {
      var b = e.target.closest(".chip"); if (!b) return;
      state[key] = b.getAttribute("data-val");
      apply();
    });
  }
  chips($("#nicheChips"), "niche", G.NICHES);
  chips($("#typeChips"), "type", G.TYPES);

  /* Grid */
  var grid = $("#galGrid");
  G.ITEMS.forEach(function (it, i) {
    var isVideo = /\.(mp4|webm|mov)$/i.test(it.src);
    var fig = document.createElement("figure");
    fig.className = "gcard";
    fig.setAttribute("data-niche", it.niche);
    fig.setAttribute("data-type", it.type);
    var media = isVideo
      ? '<video muted loop playsinline preload="none"' + (it.poster ? ' poster="' + it.poster + '"' : "") + ' data-src="' + it.src + '"></video>' +
        '<button type="button" class="gcard__sound" aria-pressed="false" aria-label="شغّل الصوت"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5 6 9H3v6h3l5 4z"/><path class="off" d="m22 9-6 6M16 9l6 6"/><path class="on" d="M15.5 8.5a5 5 0 0 1 0 7M19 5a10 10 0 0 1 0 14"/></svg></button>'
      : '<img src="' + it.src + '" alt="" loading="lazy">';
    fig.innerHTML = '<div class="gcard__frame' + (isVideo ? "" : " gcard__frame--img") + '">' + media +
      '<span class="gcard__tags"><span class="tag" dir="ltr">' + (G.NICHES[it.niche] || "") + '</span><span class="tag tag--type" dir="ltr">' + (G.TYPES[it.type] || "") + '</span></span></div>';
    fig.style.setProperty("--i", i % 8);
    grid.appendChild(fig);
  });

  function apply() {
    $$(".chip", $("#nicheChips")).forEach(function (b) { b.setAttribute("aria-pressed", b.getAttribute("data-val") === state.niche ? "true" : "false"); });
    $$(".chip", $("#typeChips")).forEach(function (b) { b.setAttribute("aria-pressed", b.getAttribute("data-val") === state.type ? "true" : "false"); });
    var n = 0;
    $$(".gcard", grid).forEach(function (f) {
      var show = (state.niche === "all" || f.getAttribute("data-niche") === state.niche) && (state.type === "all" || f.getAttribute("data-type") === state.type);
      f.hidden = !show;
      if (show) n++;
      var v = $("video", f);
      if (!show && v && !v.paused) v.pause();
    });
    $("#galCount").textContent = n + " creatives";
    $("#galEmpty").hidden = n > 0;
    var q = new URLSearchParams();
    if (state.niche !== "all") q.set("niche", state.niche);
    if (state.type !== "all") q.set("type", state.type);
    try { history.replaceState(null, "", location.pathname + (q.toString() ? "?" + q : "")); } catch (e) {}
  }
  apply();

  /* Videos: play muted as soon as they are on screen, pause when they leave */
  var vids = $$("video", grid);
  function play(v) {
    if (!v.getAttribute("src")) v.src = v.getAttribute("data-src");
    var p = v.play();
    if (p && p.catch) p.catch(function () {});
  }
  function setSound(v, on) {
    v.muted = !on;
    var b = $(".gcard__sound", v.parentNode);
    b.setAttribute("aria-pressed", on ? "true" : "false");
    b.setAttribute("aria-label", on ? "طفّي الصوت" : "شغّل الصوت");
  }
  vids.forEach(function (v) {
    var b = $(".gcard__sound", v.parentNode);
    b.addEventListener("click", function () {
      var on = v.muted;
      vids.forEach(function (o) { if (o !== v) setSound(o, false); });
      setSound(v, on);
      if (on) play(v);
    });
    v.addEventListener("click", function () { if (v.paused) play(v); else v.pause(); });
  });
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        var v = en.target;
        if (en.isIntersecting && en.intersectionRatio >= 0.4) play(v);
        else { if (!v.paused) v.pause(); if (!v.muted) setSound(v, false); }
      });
    }, { threshold: [0, 0.4] });
    vids.forEach(function (v) { io.observe(v); });
  } else {
    vids.forEach(play);
  }
  document.addEventListener("visibilitychange", function () { if (document.hidden) vids.forEach(function (v) { if (!v.paused) v.pause(); }); });
})();
