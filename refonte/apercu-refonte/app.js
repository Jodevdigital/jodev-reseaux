(function () {
  "use strict";
  var EN = document.documentElement.lang === "en";

  /* anti-robot du formulaire (exigé par send-contact.php) : heure d'ouverture + preuve d'interaction humaine */
  Array.prototype.forEach.call(document.querySelectorAll('form[action$="send-contact.php"]'), function (form) {
    var opened = String(Math.floor(Date.now() / 1000));
    function field(n, v) { var i = document.createElement("input"); i.type = "hidden"; i.name = n; i.value = v; form.appendChild(i); return i; }
    field("form_ts", opened);
    var human = field("human", "0");
    ["keydown", "pointerdown", "touchstart", "input"].forEach(function (t) {
      form.addEventListener(t, function () { human.value = "1"; }, { once: true, passive: true });
    });
  });

  /* promo-fin : l'offre de Noël disparaît seule à partir du 1er janvier 2027 (heure de Paris) */
  try {
    var dp = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Paris", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());
    var pr = document.getElementById("promo");
    if (pr && dp >= "2027-01-01") pr.hidden = true;
  } catch (e) {}
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* header border on scroll */
  var top = document.getElementById("top");
  function onScrollHeader() { top.classList.toggle("is-scrolled", window.scrollY > 8); }

  /* mobile menu */
  var burger = document.querySelector(".burger");
  var menu = document.getElementById("menu");
  function setMenu(open) {
    burger.setAttribute("aria-expanded", open ? "true" : "false");
    burger.setAttribute("aria-label", open ? (EN ? "Close menu" : "Fermer le menu") : (EN ? "Open menu" : "Ouvrir le menu"));
    menu.hidden = !open;
    document.body.style.overflow = open ? "hidden" : "";
  }
  burger.addEventListener("click", function () { setMenu(menu.hidden); });
  menu.addEventListener("click", function (e) { if (e.target.closest("a")) setMenu(false); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !menu.hidden) { setMenu(false); burger.focus(); } });

  /* quick form: carry the email to the full form */
  var quick = document.getElementById("quick");
  quick.addEventListener("submit", function (e) {
    e.preventDefault();
    var input = document.getElementById("quick-email");
    var note = document.getElementById("quick-note");
    if (!input.checkValidity()) {
      note.textContent = (EN ? "This email address looks incomplete. Please check it and try again." : "Cette adresse email ne semble pas complète. Vérifiez-la et réessayez.");
      note.classList.add("is-error");
      input.focus();
      return;
    }
    note.classList.remove("is-error");
    note.textContent = (EN ? "Email reply within 24 hours, no commitment." : "Réponse par email sous 24 h, sans engagement.");
    document.getElementById("contact-email").value = input.value;
    document.getElementById("contact").scrollIntoView({ behavior: reduce ? "auto" : "smooth" });
    setTimeout(function () { document.querySelector(".form [name=name]").focus({ preventScroll: true }); }, reduce ? 0 : 700);
  });


  /* v4 : écrans qui changent dans la scène */
  document.querySelectorAll("[data-cycle]").forEach(function (box, n) {
    var imgs = box.querySelectorAll("img"), i = 0;
    var urls = (box.getAttribute("data-urls") || "").split("|");
    var urlEl = document.getElementById("web-url");
    if (imgs.length < 2 || reduce) return;
    setTimeout(function () {
      setInterval(function () {
        imgs[i].classList.remove("is-on");
        i = (i + 1) % imgs.length;
        imgs[i].classList.add("is-on");
        if (urls.length > 1 && urlEl) urlEl.textContent = urls[i];
      }, 3600);
    }, 2200 + n * 1800);
  });

  /* v4 : galerie horizontale épinglée */
  var work = document.getElementById("realisations");
  var gSticky = document.getElementById("g-sticky");
  var gTrack = document.getElementById("g-track");
  var gBar = document.getElementById("g-bar");
  var gOn = false, gDist = 0;
  function gSetup() {
    gOn = window.matchMedia("(min-width: 901px)").matches && !reduce;
    work.classList.toggle("is-pinned", gOn);
    if (!gOn) { work.style.height = ""; gTrack.style.transform = ""; return; }
    gDist = Math.max(0, gTrack.scrollWidth - gTrack.clientWidth);
    work.style.height = (window.innerHeight + gDist) + "px";
  }
  function gScroll() {
    if (!gOn) return;
    var r = work.getBoundingClientRect();
    var t = Math.min(1, Math.max(0, -r.top / Math.max(1, gDist)));
    gTrack.style.transform = "translate3d(" + (-t * gDist).toFixed(1) + "px,0,0)";
    gBar.style.transform = "scaleX(" + t.toFixed(3) + ")";
  }

  /* v4 : boutons aimantés */
  if (!reduce && window.matchMedia("(hover: hover)").matches) {
    document.querySelectorAll(".btn").forEach(function (b) {
      b.addEventListener("pointermove", function (e) {
        var r = b.getBoundingClientRect();
        b.style.translate = ((e.clientX - r.left - r.width / 2) * 0.18).toFixed(1) + "px " + ((e.clientY - r.top - r.height / 2) * 0.3).toFixed(1) + "px";
      });
      b.addEventListener("pointerleave", function () { b.style.translate = ""; });
    });
  }


  /* v5 : curseur « Voir » sur les projets */
  if (!reduce && window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
    var cur = document.createElement("div");
    cur.className = "cursor"; cur.setAttribute("aria-hidden", "true"); cur.textContent = EN ? "View" : "Voir";
    document.body.appendChild(cur);
    var cx = 0, cy = 0, kx = 0, ky = 0, craf = null;
    function cloop() {
      kx += (cx - kx) * 0.2; ky += (cy - ky) * 0.2;
      cur.style.transform = "translate3d(" + kx.toFixed(1) + "px," + ky.toFixed(1) + "px,0)";
      craf = Math.abs(cx - kx) + Math.abs(cy - ky) > 0.3 ? requestAnimationFrame(cloop) : null;
    }
    window.addEventListener("pointermove", function (e) { cx = e.clientX; cy = e.clientY; if (!craf) craf = requestAnimationFrame(cloop); }, { passive: true });
    document.querySelectorAll(".g-card:not(.g-end), .chapter .ch-img").forEach(function (el) {
      el.classList.add("cursor-zone");
      el.addEventListener("pointerenter", function (e) { kx = cx = e.clientX; ky = cy = e.clientY; cur.classList.add("is-on"); });
      el.addEventListener("pointerleave", function () { cur.classList.remove("is-on"); });
    });
  }

  /* v5 : frise de la méthode */
  var stepsEl = document.getElementById("steps");
  var stepItems = Array.prototype.slice.call(stepsEl.children);
  var stFill = document.getElementById("st-fill");
  function stepsScroll() {
    var r = stepsEl.getBoundingClientRect(), vh = window.innerHeight;
    var t = Math.min(1, Math.max(0, (vh * 0.85 - r.top) / (r.height + vh * 0.25)));
    if (!reduce) stFill.parentNode.style.setProperty("--sf", t.toFixed(3));
    stepItems.forEach(function (li, i) { li.classList.toggle("is-on", reduce || t > (i + 0.5) / stepItems.length - 0.15); });
  }


  /* v6 : barre de lecture + compteur des métiers */
  var readbar = document.getElementById("readbar");
  var tvN = document.getElementById("tv-n");
  function readScroll() {
    var max = document.documentElement.scrollHeight - window.innerHeight;
    readbar.style.transform = "scaleX(" + (max > 0 ? window.scrollY / max : 0).toFixed(4) + ")";
    if (tvN && current >= 0) tvN.textContent = String(current + 1);
  }

  /* v3 : en-tête sombre sur le hero */
  var hero = document.getElementById("hero");
  function heroHeader() {
    var b = hero.getBoundingClientRect().bottom;
    top.classList.toggle("is-dark", b > top.offsetHeight + 10);
  }

  /* v3 : scène 3D (souris + défilement) */
  var stageInner = document.getElementById("stage-inner");
  var stageWide = window.matchMedia("(min-width: 901px)").matches;
  if (!reduce && window.matchMedia("(hover: hover)").matches) {
    hero.addEventListener("pointermove", function (e) {
      var r = hero.getBoundingClientRect();
      var x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
      stageInner.style.setProperty("--mx", (x * 10).toFixed(2) + "deg");
      stageInner.style.setProperty("--my", (-y * 6).toFixed(2) + "deg");
      hero.style.setProperty("--gx", (50 + x * 60).toFixed(1) + "%");
      hero.style.setProperty("--gy", (50 + y * 60).toFixed(1) + "%");
    });
    hero.addEventListener("pointerleave", function () {
      stageInner.style.setProperty("--mx", "0deg"); stageInner.style.setProperty("--my", "0deg");
    });
  }
  function stageScroll() {
    if (reduce) return;
    var r = hero.getBoundingClientRect();
    var t = Math.min(1, Math.max(0, -r.top / (r.height * 0.6)));
    var k = stageWide ? 1 : 0.6;
    stageInner.style.setProperty("--sx", ((16 - 13 * t) * k).toFixed(2) + "deg");
    stageInner.style.setProperty("--sy", ((-16 + 13 * t) * k).toFixed(2) + "deg");
    stageInner.style.setProperty("--sz", ((3 - 3 * t) * k).toFixed(2) + "deg");
    stageInner.style.setProperty("--ss", (1 + 0.05 * t).toFixed(3));
  }

  /* v3 : chapitres et visuel collant */
  var chapters = Array.prototype.slice.call(document.querySelectorAll(".chapter"));
  var slides = Array.prototype.slice.call(document.querySelectorAll(".tv-slide"));
  var current = -1;
  function chaptersScroll() {
    var mid = window.innerHeight * 0.5, best = 0, bestD = Infinity;
    chapters.forEach(function (c, i) {
      var r = c.getBoundingClientRect();
      var d = Math.abs(r.top + r.height / 2 - mid);
      if (d < bestD) { bestD = d; best = i; }
    });
    if (best === current) return;
    current = best;
    chapters.forEach(function (c, i) { c.classList.toggle("is-on", i === best); });
    slides.forEach(function (s, i) { s.classList.toggle("is-on", i === best); });
  }

  /* v2 : vitrine en relief + parallaxe */
  var panes = Array.prototype.slice.call(document.querySelectorAll(".pane"));
  var bigScreen = window.matchMedia("(min-width: 901px)").matches;
  if (!reduce && bigScreen) {
    panes.forEach(function (p) {
      p.addEventListener("pointermove", function (e) {
        var r = p.getBoundingClientRect();
        var x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
        p.style.setProperty("--ry", (x * 7).toFixed(2) + "deg");
        p.style.setProperty("--rx", (-y * 6).toFixed(2) + "deg");
      });
      p.addEventListener("pointerleave", function () { p.style.setProperty("--ry", "0deg"); p.style.setProperty("--rx", "0deg"); });
    });
  }
  var speeds = [-0.05, 0.06, -0.02];
  function parallax() {
    if (reduce || !bigScreen) return;
    panes.forEach(function (p, i) { p.style.setProperty("--ty", (window.scrollY * (speeds[i] || 0)).toFixed(1) + "px"); });
  }

  /* v2 : la section offres s'ouvre en plein écran */
  var offers = document.getElementById("offres");
  function openOffers() {
    if (reduce) return;
    var r = offers.getBoundingClientRect(), vh = window.innerHeight;
    var t = Math.min(1, Math.max(0, (vh - r.top) / (vh * 0.7)));
    offers.style.setProperty("--o", (1 - (1 - Math.pow(1 - t, 3))).toFixed(3));
  }

  /* v2 : les mots de l'avis s'éclairent */
  var quote = document.getElementById("quote");
  var qp = quote.querySelector("p");
  var words = [];
  if (!reduce) {
    var txt = qp.textContent;
    qp.textContent = "";
    txt.split(/(\s+)/).forEach(function (w) {
      if (/^\s+$/.test(w)) { qp.appendChild(document.createTextNode(w)); return; }
      var sp = document.createElement("span"); sp.className = "qw"; sp.textContent = w; qp.appendChild(sp); words.push(sp);
    });
    quote.classList.add("split");
  }
  function lightQuote() {
    if (!words.length) return;
    var r = qp.getBoundingClientRect(), vh = window.innerHeight;
    var t = Math.min(1, Math.max(0, (vh * 0.85 - r.top) / (r.height + vh * 0.35)));
    var n = Math.round(t * words.length);
    words.forEach(function (w, i) { w.classList.toggle("on", i < n); });
  }

  /* the caramel thread: underlines each key phrase and links them down the page */
  var main = document.getElementById("contenu");
  var svg = document.getElementById("thread");
  var path = document.getElementById("thread-path");
  var samples = [], total = 0;

  function build() {
    var mb = main.getBoundingClientRect();
    var knots = Array.prototype.slice.call(document.querySelectorAll("[data-knot]"));
    var pts = knots.map(function (k) {
      var first = k.getClientRects()[0];
      var h = k.closest("h1,h2") || k;
      var hb = h.getBoundingClientRect();
      var fs = parseFloat(getComputedStyle(h).fontSize);
      return { x0: first.left - mb.left, x1: Math.min(first.right, hb.right) - mb.left, y: hb.bottom - mb.top + fs * 0.2 };
    });
    if (!pts.length) return;
    svg.setAttribute("viewBox", "0 0 " + mb.width + " " + main.scrollHeight);
    var gx = Math.max(8, pts[0].x0 - Math.min(44, pts[0].x0 * 0.5));
    var r = Math.min(18, (pts[0].x0 - gx) * 0.8);
    var d = "M " + gx + " 0";
    pts.forEach(function (p) {
      d += " L " + gx + " " + (p.y - r);
      d += " Q " + gx + " " + p.y + " " + (gx + r) + " " + p.y;
      d += " L " + p.x1 + " " + p.y;
      d += " L " + (gx + r) + " " + p.y;
      d += " Q " + gx + " " + p.y + " " + gx + " " + (p.y + r);
    });
    d += " L " + gx + " " + (main.scrollHeight - 40);
    path.setAttribute("d", d);
    total = path.getTotalLength();
    samples = [];
    var steps = 240;
    for (var s = 0; s <= steps; s++) {
      var l = total * s / steps;
      samples.push({ l: l, y: path.getPointAtLength(l).y });
    }
    path.style.strokeDasharray = total + " " + total;
    draw();
  }

  function draw() {
    if (!total) return;
    if (reduce) { path.style.strokeDashoffset = 0; return; }
    var mb = main.getBoundingClientRect();
    var frontY = window.innerHeight * 0.78 - mb.top;
    var len = 0;
    for (var i = 0; i < samples.length; i++) { if (samples[i].y <= frontY) len = samples[i].l; else break; }
    path.style.strokeDashoffset = total - len;
  }

  var ticking = false;

  /* v7 : section en cours dans le menu */
  var navLinks = Array.prototype.slice.call(document.querySelectorAll(".nav a[href^='#']"));
  var spySecs = navLinks.map(function (a) { return document.querySelector(a.getAttribute("href")); });
  function spyScroll() {
    var mid = window.innerHeight * 0.4, on = -1;
    spySecs.forEach(function (sec, i) { if (!sec) return; var r = sec.getBoundingClientRect(); if (r.top <= mid && r.bottom > mid) on = i; });
    navLinks.forEach(function (a, i) { a.classList.toggle("is-active", i === on); if (i === on) a.setAttribute("aria-current", "location"); else a.removeAttribute("aria-current"); });
  }

  /* v7 : chiffres qui défilent */
  var counts = document.querySelectorAll("[data-count]");
  function fmt(el, v) {
    var dec = +(el.getAttribute("data-dec") || 0), suf = el.getAttribute("data-suffix") || "";
    el.textContent = (EN ? v.toFixed(dec) : v.toFixed(dec).replace(".", ",")) + suf;
  }
  if ("IntersectionObserver" in window && !reduce) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        io.unobserve(e.target);
        var el = e.target, end = +el.getAttribute("data-count"), t0 = performance.now(), dur = 1400;
        (function step(t) {
          var k = Math.min(1, (t - t0) / dur), ease = 1 - Math.pow(1 - k, 4);
          fmt(el, end * ease);
          if (k < 1) requestAnimationFrame(step); else fmt(el, end);
        })(t0);
      });
    }, { threshold: 0.6 });
    counts.forEach(function (el) { fmt(el, 0); io.observe(el); });
  }

  /* v7 : heure à Caudry */
  var clock = document.getElementById("clock"), clockTxt = document.getElementById("clock-txt");
  function tick() {
    try {
      var parts = new Intl.DateTimeFormat("fr-FR", { timeZone: "Europe/Paris", hour: "2-digit", minute: "2-digit", hour12: false }).formatToParts(new Date());
      var h = +parts.find(function (p) { return p.type === "hour"; }).value % 24, m = parts.find(function (p) { return p.type === "minute"; }).value;
      var night = h >= 22 || h < 7;
      clockTxt.textContent = EN ? ("It is " + h + ":" + m + " in Caudry, France. " + (night ? "Your message will be read first thing tomorrow." : "Email reply within 24 hours.")) : ("Il est " + h + " h " + m + " à Caudry. " + (night ? "Votre message sera lu dès demain matin." : "Réponse par email sous 24 h."));
      clock.classList.toggle("is-night", night);
      clock.hidden = false;
    } catch (e) {}
  }
  if (clock) { tick(); setInterval(tick, 30000); }


  /* v8 : avis Google, « Lire la suite » */
  document.querySelectorAll(".review").forEach(function (r) {
    var t = r.querySelector(".r-text"), b = r.querySelector(".r-more");
    r.classList.add("is-clamped");
    if (t.scrollHeight > t.clientHeight + 4) {
      b.hidden = false;
      b.setAttribute("aria-expanded", "false");
      b.addEventListener("click", function () {
        var open = r.classList.toggle("is-clamped") === false;
        b.textContent = open ? (EN ? "Show less" : "Réduire") : (EN ? "Read more" : "Lire la suite");
        b.setAttribute("aria-expanded", open ? "true" : "false");
      });
    } else { r.classList.remove("is-clamped"); }
  });

  window.addEventListener("scroll", function () {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function () { ticking = false; onScrollHeader(); heroHeader(); stageScroll(); chaptersScroll(); gScroll(); stepsScroll(); readScroll(); spyScroll(); draw(); parallax(); openOffers(); lightQuote(); });
  }, { passive: true });
  var rt;
  window.addEventListener("resize", function () { clearTimeout(rt); rt = setTimeout(function () { gSetup(); gScroll(); build(); }, 150); });
  gSetup();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { gSetup(); build(); });
  window.addEventListener("load", function () { gSetup(); gScroll(); build(); });
  build();
  onScrollHeader(); heroHeader(); stageScroll(); chaptersScroll(); gScroll(); stepsScroll(); readScroll(); openOffers(); lightQuote(); parallax();
})();

/* poids réel de la page, mesuré par le navigateur (pied de page + bloc « sous le capot ») */
(function () {
  var EN = document.documentElement.lang === "en";
  function show() {
    try {
      var nav = performance.getEntriesByType("navigation")[0], res = performance.getEntriesByType("resource"), b = 0, n = 1;
      if (!nav) return;
      b += nav.encodedBodySize || nav.transferSize || 0;
      res.forEach(function (r) { b += r.encodedBodySize || r.transferSize || 0; n++; });
      if (!b) return;
      var kb = Math.round(b / 1024), ms = Math.max(1, Math.round(nav.loadEventEnd || nav.domContentLoadedEventEnd || 0)), sec = (ms / 1000).toFixed(1);
      if (!EN) sec = sec.replace(".", ",");
      var t = EN ? (kb + " KB, " + n + " files, loaded in " + sec + " s") : (kb + " Ko, " + n + " fichiers, chargée en " + sec + " s");
      var a = document.querySelector("[data-poids]"), f = document.querySelector("[data-poids-pied]");
      if (a) { a.textContent = t; a.parentNode.hidden = false; }
      if (f) f.textContent = (EN ? "This page: " : "Cette page : ") + t + ".";
    } catch (e) {}
  }
  if (document.readyState === "complete") setTimeout(show, 0); else addEventListener("load", function () { setTimeout(show, 0); });
})();
