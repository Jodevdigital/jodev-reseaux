/* JoDev Digital — effets de l'accueil « classique ». Rien ne bouge si l'utilisateur a demandé moins d'animations. */
(function () {
  var d = document, b = d.body;
  if (!b || !b.classList.contains("home-c")) return;
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduce) return;
  d.documentElement.classList.add("cfx");

  /* 1. Titres : mots qui montent un par un (le texte reste lisible par les lecteurs d'écran) */
  function split(el) {
    if (!el || el.dataset.split) return;
    el.dataset.split = "1";
    el.setAttribute("aria-label", el.textContent.replace(/\s+/g, " ").trim());
    var i = 0;
    (function walk(node) {
      Array.prototype.slice.call(node.childNodes).forEach(function (n) {
        if (n.nodeType === 3) {
          var frag = d.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach(function (part) {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.appendChild(d.createTextNode(part)); return; }
            var w = d.createElement("span"); w.className = "cw"; w.setAttribute("aria-hidden", "true");
            var s = d.createElement("span"); s.className = "cwi"; s.style.setProperty("--i", i++); s.textContent = part;
            w.appendChild(s); frag.appendChild(w);
          });
          n.parentNode.replaceChild(frag, n);
        } else if (n.nodeType === 1) walk(n);
      });
    })(el);
  }
  split(d.querySelector(".c-hero h1"));
  d.querySelectorAll(".c-head h2, .c-split-txt h2, .c-end h2").forEach(split);

  /* 2. Apparitions au défilement */
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
  }, { rootMargin: "0px 0px -12% 0px" });
  d.querySelectorAll(".c-head, .c-split-txt, .c-steps li, .c-proj, .c-rev, .c-end .wrap, .c-split-img, .c-card").forEach(function (el) { io.observe(el); });
  d.querySelectorAll(".c-steps li").forEach(function (li, k) { li.style.setProperty("--k", k); });
  d.querySelectorAll(".c-rev").forEach(function (r, k) { r.style.setProperty("--k", k); });

  /* 3. Défilement : photo d'ouverture, en-tête, photo du bureau, ligne des étapes */
  var hero = d.querySelector(".c-hero"), bg = d.querySelector(".c-hero-bg"), txt = d.querySelector(".c-hero-txt"),
      top = d.querySelector(".top"), splitImg = d.querySelector(".c-split-img img"), steps = d.querySelector(".c-steps"),
      ticking = false;
  function frame() {
    ticking = false;
    var y = window.scrollY, vh = window.innerHeight;
    if (hero) {
      var hh = hero.offsetHeight;
      if (y < hh + 200) {
        bg.style.transform = "translate3d(0," + (y * 0.35).toFixed(1) + "px,0)";
        var p = Math.min(1, y / (hh * 0.8));
        txt.style.transform = "translate3d(0," + (y * 0.12).toFixed(1) + "px,0)";
        txt.style.opacity = (1 - p * 0.85).toFixed(3);
      }
    }
    if (top) top.classList.toggle("is-small", y > 40);
    if (splitImg) {
      var r = splitImg.parentNode.getBoundingClientRect();
      if (r.bottom > 0 && r.top < vh) {
        var q = (vh - r.top) / (vh + r.height);
        splitImg.style.transform = "translate3d(0," + ((q - 0.5) * -60).toFixed(1) + "px,0) scale(1.14)";
      }
    }
    if (steps) {
      var s = steps.getBoundingClientRect();
      var prog = Math.max(0, Math.min(1, (vh * 0.75 - s.top) / s.height));
      steps.style.setProperty("--prog", prog.toFixed(3));
    }
  }
  function onScroll() { if (!ticking) { ticking = true; requestAnimationFrame(frame); } }
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll);
  frame();

  /* 4. Cartes : légère inclinaison 3D qui suit la souris (ordinateur seulement) */
  if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
    d.querySelectorAll(".c-card, .c-proj").forEach(function (c) {
      c.addEventListener("pointermove", function (e) {
        var r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - 0.5, y2 = (e.clientY - r.top) / r.height - 0.5;
        c.style.transform = "perspective(900px) rotateX(" + (-y2 * 5).toFixed(2) + "deg) rotateY(" + (x * 6).toFixed(2) + "deg) translateY(-6px)";
        c.style.setProperty("--mx", ((x + 0.5) * 100).toFixed(1) + "%");
        c.style.setProperty("--my", ((y2 + 0.5) * 100).toFixed(1) + "%");
      });
      c.addEventListener("pointerleave", function () { c.style.transform = ""; });
    });
    /* boutons aimantés */
    d.querySelectorAll(".c-act .btn, .c-end .btn").forEach(function (btn) {
      btn.addEventListener("pointermove", function (e) {
        var r = btn.getBoundingClientRect();
        btn.style.transform = "translate(" + ((e.clientX - r.left - r.width / 2) * 0.18).toFixed(1) + "px," + ((e.clientY - r.top - r.height / 2) * 0.25).toFixed(1) + "px)";
      });
      btn.addEventListener("pointerleave", function () { btn.style.transform = ""; });
    });
  }

  /* 5. Lancement de l'ouverture une fois la police prête */
  function go() { b.classList.add("c-go"); }
  if (d.fonts && d.fonts.ready) { d.fonts.ready.then(go); setTimeout(go, 700); } else go();
})();
