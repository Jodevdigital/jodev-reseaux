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
})();
