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
      peek.style.transform = "translate3d(" + px + "px," + py + "px,0)";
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
    requestAnimationFrame(function () { ticking = false; onScrollHeader(); draw(); });
  }, { passive: true });
  var rt;
  window.addEventListener("resize", function () { clearTimeout(rt); rt = setTimeout(build, 150); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(build);
  window.addEventListener("load", build);
  build();
  onScrollHeader();
})();
