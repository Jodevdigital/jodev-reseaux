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
  var d = document, reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  d.documentElement.classList.add("js");
  var top = d.getElementById("top"), hero = d.querySelector(".phero"), bar = d.getElementById("readbar");
  function onScroll() {
    top.classList.toggle("is-scrolled", window.scrollY > 8);
    if (hero) top.classList.toggle("is-dark", hero.getBoundingClientRect().bottom > top.offsetHeight);
    var max = d.documentElement.scrollHeight - window.innerHeight;
    if (bar) bar.style.transform = "scaleX(" + (max > 0 ? window.scrollY / max : 0).toFixed(4) + ")";
  }
  var ticking = false;
  window.addEventListener("scroll", function () { if (!ticking) { ticking = true; requestAnimationFrame(function () { ticking = false; onScroll(); }); } }, { passive: true });
  onScroll();

  var burger = d.querySelector(".burger"), menu = d.getElementById("menu");
  function setMenu(open) {
    burger.setAttribute("aria-expanded", open ? "true" : "false");
    burger.setAttribute("aria-label", open ? (EN ? "Close menu" : "Fermer le menu") : (EN ? "Open menu" : "Ouvrir le menu"));
    menu.hidden = !open; d.body.style.overflow = open ? "hidden" : "";
  }
  burger.addEventListener("click", function () { setMenu(menu.hidden); });
  menu.addEventListener("click", function (e) { if (e.target.closest("a")) setMenu(false); });
  d.addEventListener("keydown", function (e) { if (e.key === "Escape" && !menu.hidden) { setMenu(false); burger.focus(); } });

  var items = d.querySelectorAll(".case,.plan,.soft-card");
  if ("IntersectionObserver" in window && !reduce) {
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("is-in"); io.unobserve(e.target); } }); }, { threshold: 0.15, rootMargin: "0px 0px -8% 0px" });
    items.forEach(function (el) { io.observe(el); });
  } else items.forEach(function (el) { el.classList.add("is-in"); });

  if (!reduce && window.matchMedia("(pointer:fine)").matches) {
    d.querySelectorAll(".btn").forEach(function (b) {
      b.addEventListener("pointermove", function (e) { var r = b.getBoundingClientRect(); b.style.translate = ((e.clientX - r.left - r.width / 2) * 0.18).toFixed(1) + "px " + ((e.clientY - r.top - r.height / 2) * 0.28).toFixed(1) + "px"; });
      b.addEventListener("pointerleave", function () { b.style.translate = ""; });
    });
  }

  var clock = d.getElementById("clock"), txt = d.getElementById("clock-txt");
  function tick() {
    try {
      var p = new Intl.DateTimeFormat("fr-FR", { timeZone: "Europe/Paris", hour: "2-digit", minute: "2-digit", hour12: false }).formatToParts(new Date());
      var h = +p.find(function (x) { return x.type === "hour"; }).value % 24, m = p.find(function (x) { return x.type === "minute"; }).value, night = h >= 22 || h < 7;
      txt.textContent = EN ? ("It is " + h + ":" + m + " in Caudry, France. " + (night ? "Your message will be read first thing tomorrow." : "Email reply within 24 hours.")) : ("Il est " + h + " h " + m + " à Caudry. " + (night ? "Votre message sera lu dès demain matin." : "Réponse par email sous 24 h."));
      clock.classList.toggle("is-night", night); clock.hidden = false;
    } catch (e) {}
  }
  if (clock) { tick(); setInterval(tick, 30000); }

  /* carte d'audit : s'anime quand elle arrive à l'écran */
  var rep = d.querySelector(".report");
  if (rep) {
    var scan = d.createElement("span"); scan.className = "report-scan"; scan.setAttribute("aria-hidden", "true"); rep.appendChild(scan);
    var sc = rep.querySelector(".report-score strong"), end = sc ? +sc.textContent : 0;
    var go = function () {
      rep.classList.add("is-live");
      if (!sc || reduce) return;
      var t0 = performance.now() + 350;
      sc.textContent = "0";
      (function step(t) {
        var k = Math.max(0, Math.min(1, (t - t0) / 1700)), e = 1 - Math.pow(1 - k, 4);
        sc.textContent = Math.round(end * e);
        if (k < 1) requestAnimationFrame(step);
      })(performance.now());
    };
    if (reduce || !("IntersectionObserver" in window)) rep.classList.add("is-live");
    else { var ro = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { ro.disconnect(); go(); } }, { threshold: .45 }); ro.observe(rep); }
  }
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
