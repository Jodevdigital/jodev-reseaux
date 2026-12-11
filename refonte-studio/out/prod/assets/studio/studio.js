(function () {
  "use strict";
  var d = document, EN = d.documentElement.lang === "en";
  d.documentElement.classList.add("js");

  /* Formulaire : champs anti-robot exigés par send-contact.php (heure d'ouverture + interaction humaine) */
  Array.prototype.forEach.call(d.querySelectorAll('form[action$="send-contact.php"]'), function (form) {
    function field(n, v) { var i = d.createElement("input"); i.type = "hidden"; i.name = n; i.value = v; form.appendChild(i); return i; }
    field("form_ts", String(Math.floor(Date.now() / 1000)));
    var human = field("human", "0");
    ["keydown", "pointerdown", "touchstart", "input"].forEach(function (t) {
      form.addEventListener(t, function () { human.value = "1"; }, { once: true, passive: true });
    });
  });

  /* Offre de Noël : le bandeau disparaît seul à partir du 1er janvier 2027 (heure de Paris) */
  try {
    var day = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Paris", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());
    var promo = d.getElementById("promo");
    if (promo && day >= "2027-01-01") promo.hidden = true;
  } catch (e) {}

  /* En-tête : filet au défilement */
  var top = d.getElementById("top");
  function onScroll() { if (top) top.classList.toggle("is-scrolled", window.scrollY > 4); }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* Menu mobile */
  var burger = d.querySelector(".burger"), menu = d.getElementById("menu");
  if (burger && menu) {
    var setMenu = function (open) {
      if (open) menu.style.setProperty("--menu-top", Math.max(0, top.getBoundingClientRect().bottom) + "px");
      burger.setAttribute("aria-expanded", open ? "true" : "false");
      burger.setAttribute("aria-label", open ? (EN ? "Close menu" : "Fermer le menu") : (EN ? "Open menu" : "Ouvrir le menu"));
      menu.hidden = !open;
      d.body.style.overflow = open ? "hidden" : "";
      if (open) { var f = menu.querySelector("a"); if (f) f.focus(); }
    };
    burger.addEventListener("click", function () { setMenu(menu.hidden); });
    menu.addEventListener("click", function (e) { if (e.target.closest("a")) setMenu(false); });
    d.addEventListener("keydown", function (e) { if (e.key === "Escape" && !menu.hidden) { setMenu(false); burger.focus(); } });
    window.addEventListener("resize", function () { if (window.innerWidth > 1080 && !menu.hidden) setMenu(false); });
  }

  /* Apparition sobre des images (une seule fois, rien si mouvement réduit) */
  var items = d.querySelectorAll(".rise");
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if ("IntersectionObserver" in window && !reduce) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("is-in"); io.unobserve(e.target); } });
    }, { threshold: 0.08, rootMargin: "0px 0px -4% 0px" });
    items.forEach(function (el) { io.observe(el); });
  } else items.forEach(function (el) { el.classList.add("is-in"); });

  /* ---------------- Mise en scène de l'accueil ---------------- */
  if (!d.body.classList.contains("home") || reduce) return;
  var R = d.documentElement;
  R.classList.add("fx");
  var vh = window.innerHeight;
  window.addEventListener("resize", function () { vh = window.innerHeight; });

  function splitWords(el, cls, inner) {
    var txt = el.textContent.replace(/\s+/g, " ").trim();
    el.setAttribute("aria-label", txt);
    el.textContent = "";
    txt.split(" ").forEach(function (w, i) {
      var o = d.createElement("span"); o.className = cls; o.setAttribute("aria-hidden", "true");
      if (inner) { var n = d.createElement("span"); n.className = inner; n.style.setProperty("--i", i); n.textContent = w; o.appendChild(n); }
      else o.textContent = w;
      el.appendChild(o); el.appendChild(d.createTextNode(" "));
    });
    return el.querySelectorAll("." + cls);
  }
  var h1 = d.querySelector(".hero h1");
  if (h1) splitWords(h1, "w", "wi");
  var go = function () { requestAnimationFrame(function () { requestAnimationFrame(function () { R.classList.add("go"); }); }); };
  if (d.fonts && d.fonts.ready) { var done = false; d.fonts.ready.then(function () { if (!done) { done = true; go(); } }); setTimeout(function () { if (!done) { done = true; go(); } }, 600); } else go();

  /* apparitions */
  var io2 = new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("is-in"); io2.unobserve(e.target); } });
  }, { threshold: 0.12 });
  d.querySelectorAll(".work, .svc-row, .sec-top").forEach(function (el) { io2.observe(el); });

  /* éléments liés au défilement */
  var imgs = Array.prototype.slice.call(d.querySelectorAll(".work .shot img"));
  var band = d.querySelector(".band"), track = band && band.querySelector(".band-track");
  var steps = d.querySelector(".steps"), stepItems = steps ? steps.querySelectorAll("li") : [];
  var scrub = d.querySelector(".scrub"), words = scrub ? splitWords(scrub, "sw") : [];
  function clamp(x) { return Math.max(0, Math.min(1, x)); }
  function frame() {
    imgs.forEach(function (im) {
      var r = im.parentNode.getBoundingClientRect();
      if (r.bottom < -50 || r.top > vh + 50) return;
      var p = (r.top + r.height / 2 - vh / 2) / vh;
      im.style.setProperty("--py", (p * -48).toFixed(1) + "px");
    });
    if (band) {
      var b = band.getBoundingClientRect();
      if (b.bottom > 0 && b.top < vh) track.style.setProperty("--bx", ((b.top - vh) * 0.55).toFixed(1) + "px");
    }
    if (steps) {
      var s = steps.getBoundingClientRect(), pr = clamp((vh * 0.8 - s.top) / (s.height + vh * 0.25));
      steps.style.setProperty("--prog", pr.toFixed(3));
      Array.prototype.forEach.call(stepItems, function (li, i) { li.classList.toggle("lit", pr >= i / stepItems.length + 0.02); });
    }
    if (scrub) {
      var q = scrub.getBoundingClientRect(), k = clamp((vh * 0.88 - q.top) / (q.height + vh * 0.3));
      var n = Math.round(k * words.length);
      Array.prototype.forEach.call(words, function (w, i) { w.classList.toggle("lit", i < n); });
    }
  }
  var tick = false;
  window.addEventListener("scroll", function () { if (!tick) { tick = true; requestAnimationFrame(function () { tick = false; frame(); }); } }, { passive: true });
  frame();

  /* curseur « Voir » et bouton magnétique : souris seulement */
  if (window.matchMedia("(pointer: fine)").matches) {
    var cur = d.createElement("div"); cur.className = "cursor"; cur.setAttribute("aria-hidden", "true"); d.body.appendChild(cur);
    R.classList.add("has-cursor");
    var tx = -200, ty = -200, cx = -200, cy = -200, moving = false;
    function loop() {
      cx += (tx - cx) * 0.2; cy += (ty - cy) * 0.2;
      cur.style.setProperty("--cx", cx.toFixed(1) + "px"); cur.style.setProperty("--cy", cy.toFixed(1) + "px");
      if (Math.abs(tx - cx) > 0.3 || Math.abs(ty - cy) > 0.3) requestAnimationFrame(loop); else moving = false;
    }
    d.addEventListener("pointermove", function (e) { tx = e.clientX; ty = e.clientY; if (!moving) { moving = true; requestAnimationFrame(loop); } }, { passive: true });
    d.querySelectorAll("[data-cursor]").forEach(function (el) {
      el.addEventListener("pointerenter", function (e) { tx = cx = e.clientX; ty = cy = e.clientY; cur.textContent = el.getAttribute("data-cursor"); cur.classList.add("on"); loop(); });
      el.addEventListener("pointerleave", function () { cur.classList.remove("on"); });
    });
    d.querySelectorAll(".hero .btn, .contact-home .btn").forEach(function (b) {
      b.classList.add("mag");
      b.addEventListener("pointermove", function (e) { var r = b.getBoundingClientRect(); b.style.translate = ((e.clientX - r.left - r.width / 2) * 0.25).toFixed(1) + "px " + ((e.clientY - r.top - r.height / 2) * 0.35).toFixed(1) + "px"; });
      b.addEventListener("pointerleave", function () { b.style.translate = ""; });
    });
  }
})();
