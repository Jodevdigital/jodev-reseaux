(function () {
  "use strict";
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* header border on scroll */
  var top = document.getElementById("top");
  function onScrollHeader() { top.classList.toggle("is-scrolled", window.scrollY > 8); }

  /* mobile menu */
  var burger = document.querySelector(".burger");
  var menu = document.getElementById("menu");
  function setMenu(open) {
    burger.setAttribute("aria-expanded", open ? "true" : "false");
    burger.setAttribute("aria-label", open ? "Fermer le menu" : "Ouvrir le menu");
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
      note.textContent = "Cette adresse email ne semble pas complète. Vérifiez-la et réessayez.";
      note.classList.add("is-error");
      input.focus();
      return;
    }
    note.classList.remove("is-error");
    note.textContent = "Réponse par email sous 24 h, sans engagement.";
    document.getElementById("contact-email").value = input.value;
    document.getElementById("contact").scrollIntoView({ behavior: reduce ? "auto" : "smooth" });
    setTimeout(function () { document.querySelector(".form [name=name]").focus({ preventScroll: true }); }, reduce ? 0 : 700);
  });

  /* work list: floating preview that follows the pointer */
  var peek = document.getElementById("peek");
  var peekImg = peek.querySelector("img");
  var fine = window.matchMedia("(hover: hover) and (min-width: 901px)").matches;
  if (fine) {
    var px = 0, py = 0, tx = 0, ty = 0, raf = null;
    function loop() {
      px += (tx - px) * 0.16; py += (ty - py) * 0.16;
      peek.style.transform = "translate3d(" + px + "px," + py + "px,0) rotate(" + Math.max(-8, Math.min(8, (tx - px) * 0.12)).toFixed(2) + "deg)";
      raf = Math.abs(tx - px) + Math.abs(ty - py) > 0.5 ? requestAnimationFrame(loop) : null;
    }
    document.querySelectorAll("#work-list a").forEach(function (a) {
      a.addEventListener("mouseenter", function (e) {
        peekImg.src = a.getAttribute("data-img");
        tx = e.clientX + 28; ty = e.clientY - 110;
        if (!peek.classList.contains("is-on")) { px = tx; py = ty; }
        peek.classList.add("is-on");
        if (!raf) raf = requestAnimationFrame(loop);
      });
      a.addEventListener("mousemove", function (e) {
        tx = e.clientX + 28; ty = e.clientY - 110;
        if (!raf) raf = requestAnimationFrame(loop);
      });
      a.addEventListener("mouseleave", function () { peek.classList.remove("is-on"); });
    });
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
  window.addEventListener("scroll", function () {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function () { ticking = false; onScrollHeader(); heroHeader(); stageScroll(); chaptersScroll(); draw(); parallax(); openOffers(); lightQuote(); });
  }, { passive: true });
  var rt;
  window.addEventListener("resize", function () { clearTimeout(rt); rt = setTimeout(build, 150); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(build);
  window.addEventListener("load", build);
  build();
  onScrollHeader(); heroHeader(); stageScroll(); chaptersScroll(); openOffers(); lightQuote(); parallax();
})();
