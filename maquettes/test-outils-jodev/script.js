/* JoDev Digital — maquette de refonte (test). JavaScript sans dépendance. */
(() => {
  const root = document.documentElement;
  root.classList.add('js');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];

  /* ---------- Intro ---------- */
  const ready = () => requestAnimationFrame(() => root.classList.add('is-ready'));
  if (document.fonts && document.fonts.ready) {
    Promise.race([document.fonts.ready, new Promise(r => setTimeout(r, 900))]).then(ready);
  } else ready();

  /* ---------- Titre : graisse variable qui suit le pointeur ---------- */
  const title = $('[data-flex]');
  if (title && !reduce) {
    const chars = [];
    $$('.line:not(.line--serif) .line__in', title).forEach(el => {
      const text = el.textContent;
      el.textContent = '';
      el.setAttribute('aria-hidden', 'true');
      for (const c of text) {
        if (!c.trim()) { el.appendChild(document.createTextNode(' ')); continue; }
        const s = document.createElement('span');
        s.className = 'ch';
        s.textContent = c;
        el.appendChild(s);
        chars.push(s);
      }
    });
    $$('.line--serif .line__in', title).forEach(el => el.setAttribute('aria-hidden', 'true'));
    // texte lisible pour les lecteurs d'écran
    const sr = document.createElement('span');
    sr.className = 'sr-only';
    sr.textContent = 'Sites web, applications et logiciels sur mesure';
    title.appendChild(sr);

    // amplitude réduite au doigt : le titre ne doit jamais déborder sur iPhone
    const WMAX = finePointer ? 420 : 200, DMAX = finePointer ? 16 : 6;
    let px = -9999, py = -9999, tx = px, ty = py, raf = 0, centres = [];
    const measure = () => {
      centres = chars.map(c => {
        const r = c.getBoundingClientRect();
        return [r.left + r.width / 2, r.top + r.height / 2 + scrollY];
      });
    };
    const paint = () => {
      tx += (px - tx) * 0.16; ty += (py - ty) * 0.16;
      const radius = Math.max(innerWidth * 0.22, 220);
      for (let i = 0; i < chars.length; i++) {
        const [cx, cy] = centres[i] || [0, 0];
        const d = Math.hypot(tx - cx, ty - (cy - scrollY));
        const k = Math.max(0, 1 - d / radius);
        const e = k * k * (3 - 2 * k); // lissage
        chars[i].style.setProperty('--w', (300 + e * WMAX).toFixed(0));
        chars[i].style.setProperty('--d', (78 + e * DMAX).toFixed(1));
      }
      if (Math.abs(px - tx) > 0.5 || Math.abs(py - ty) > 0.5) raf = requestAnimationFrame(paint);
      else raf = 0;
    };
    const kick = () => { if (!raf) raf = requestAnimationFrame(paint); };

    // repos : graisse fine, le pointeur « gonfle » les lettres proches
    chars.forEach(c => { c.style.setProperty('--w', 300); c.style.setProperty('--d', 78); });
    const hero = $('.hero');
    setTimeout(measure, 1300);
    addEventListener('resize', () => { clearTimeout(measure.t); measure.t = setTimeout(measure, 200); });

    if (finePointer) {
      hero.addEventListener('pointermove', e => { px = e.clientX; py = e.clientY; if (!centres.length) measure(); kick(); });
      hero.addEventListener('pointerleave', () => { px = -9999; py = -9999; kick(); });
    } else {
      // tactile : une vague traverse le titre une fois, puis un passage au toucher
      const wave = () => {
        if (!centres.length) measure();
        const r = title.getBoundingClientRect();
        const start = performance.now(), dur = 2200;
        const step = now => {
          const t = Math.min(1, (now - start) / dur);
          px = r.left - 100 + (r.width + 200) * t;
          py = r.top + r.height * (0.2 + 0.6 * t);
          tx = px; ty = py; paint();
          if (t < 1) requestAnimationFrame(step);
          else { px = py = tx = ty = -9999; paint(); }
        };
        requestAnimationFrame(step);
      };
      setTimeout(wave, 1500);
      title.addEventListener('touchstart', e => { const t = e.touches[0]; px = tx = t.clientX; py = ty = t.clientY; measure(); paint(); }, { passive: true });
      title.addEventListener('touchmove', e => { const t = e.touches[0]; px = t.clientX; py = t.clientY; kick(); }, { passive: true });
      title.addEventListener('touchend', () => { px = py = -9999; kick(); });
    }
  }

  /* ---------- En-tête qui se cache en descendant ---------- */
  const head = $('.head');
  let lastY = scrollY;
  addEventListener('scroll', () => {
    const y = scrollY;
    head.classList.toggle('is-scrolled', y > 10);
    if (!document.body.classList.contains('menu-open')) head.classList.toggle('is-hidden', y > lastY && y > 400);
    lastY = y;
  }, { passive: true });

  /* ---------- Menu mobile ---------- */
  const burger = $('.burger'), menu = $('#menu');
  const setMenu = open => {
    burger.setAttribute('aria-expanded', open);
    burger.setAttribute('aria-label', open ? 'Fermer le menu' : 'Ouvrir le menu');
    menu.hidden = !open;
    document.body.classList.toggle('menu-open', open);
    if (open) head.classList.remove('is-hidden');
  };
  burger.addEventListener('click', () => setMenu(burger.getAttribute('aria-expanded') !== 'true'));
  $$('a', menu).forEach(a => a.addEventListener('click', () => setMenu(false)));
  addEventListener('keydown', e => { if (e.key === 'Escape' && !menu.hidden) { setMenu(false); burger.focus(); } });

  /* ---------- Apparitions ---------- */
  const io = new IntersectionObserver(entries => {
    entries.forEach(en => { if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); } });
  }, { rootMargin: '0px 0px -8% 0px' });
  $$('.reveal').forEach(el => {
    const sib = [...el.parentElement.children].filter(c => c.classList.contains('reveal'));
    el.style.setProperty('--dl', (sib.indexOf(el) * 0.08) + 's');
    io.observe(el);
  });

  /* ---------- Métiers : lignes dépliables + aperçu qui suit le pointeur ---------- */
  $$('.row').forEach(row => {
    const btn = $('.row__head', row);
    btn.addEventListener('click', () => {
      const open = !row.classList.contains('is-open');
      row.classList.toggle('is-open', open);
      btn.setAttribute('aria-expanded', open);
    });
  });
  const peek = $('.peek'), peekImg = peek && $('img', peek);
  if (peek && finePointer && !reduce) {
    let x = 0, y = 0, cx = 0, cy = 0, on = false, raf = 0;
    const loop = () => {
      cx += (x - cx) * 0.18; cy += (y - cy) * 0.18;
      const tilt = Math.max(-8, Math.min(8, (x - cx) * 0.08));
      peek.style.transform = `translate3d(${cx}px, ${cy}px, 0) translate(1.75rem, -55%) scale(${on ? 1 : .6}) rotate(${tilt}deg)`;
      raf = (on || Math.abs(x - cx) > .5) ? requestAnimationFrame(loop) : 0;
    };
    $$('.row').forEach(row => {
      const h = $('.row__head', row);
      h.addEventListener('pointerenter', e => {
        if (row.classList.contains('is-open')) return;
        peekImg.src = row.dataset.img;
        peek.classList.toggle('is-tall', row.hasAttribute('data-tall'));
        if (!on) { cx = x = e.clientX; cy = y = e.clientY; }
        on = true; peek.classList.add('is-on');
        if (!raf) raf = requestAnimationFrame(loop);
      });
      h.addEventListener('pointermove', e => { x = e.clientX; y = e.clientY; });
      h.addEventListener('pointerleave', () => { on = false; peek.classList.remove('is-on'); });
      h.addEventListener('click', () => { on = false; peek.classList.remove('is-on'); });
    });
  }

  /* ---------- Réalisations : défilement horizontal épinglé ---------- */
  const works = $('.works'), track = $('.works__track'), cur = $('.works__cur'), bar = $('.works__bar');
  const items = $$('.work', track);
  const pinMQ = matchMedia('(min-width: 1000px) and (prefers-reduced-motion: no-preference)');
  let pinned = false, dist = 0;
  const setupPin = () => {
    pinned = pinMQ.matches;
    works.classList.toggle('is-pinned', pinned);
    track.style.transform = '';
    if (pinned) {
      dist = Math.max(0, track.scrollWidth - innerWidth);
      works.style.height = (innerHeight + dist) + 'px';
    } else {
      works.style.height = '';
    }
    onScrollWorks();
  };
  const setIndex = p => {
    const i = Math.min(items.length - 1, Math.round(p * (items.length - 1)));
    cur.textContent = String(i + 1).padStart(2, '0');
    bar.style.setProperty('--p', Math.max(1 / items.length, p).toFixed(3));
  };
  const onScrollWorks = () => {
    if (!pinned) return;
    const r = works.getBoundingClientRect();
    const p = Math.min(1, Math.max(0, -r.top / Math.max(1, dist)));
    track.style.transform = `translate3d(${-p * dist}px, 0, 0)`;
    setIndex(p);
  };
  track.addEventListener('scroll', () => {
    if (pinned) return;
    const max = track.scrollWidth - track.clientWidth;
    setIndex(max > 0 ? track.scrollLeft / max : 0);
  }, { passive: true });
  addEventListener('scroll', () => requestAnimationFrame(onScrollWorks), { passive: true });
  addEventListener('resize', () => { clearTimeout(setupPin.t); setupPin.t = setTimeout(setupPin, 150); });
  pinMQ.addEventListener('change', setupPin);
  addEventListener('load', setupPin);
  setupPin();

  /* ---------- Avis ---------- */
  const quotes = $$('.quote'), pos = $('.quotes__pos b');
  let qi = 0, qTimer;
  const showQ = i => {
    quotes[qi].classList.remove('is-on');
    qi = (i + quotes.length) % quotes.length;
    quotes[qi].classList.add('is-on');
    pos.textContent = qi + 1;
  };
  $$('.qbtn').forEach(b => b.addEventListener('click', () => { showQ(qi + Number(b.dataset.dir)); clearInterval(qTimer); }));
  if (!reduce) {
    const avis = $('.avis');
    new IntersectionObserver(([en]) => {
      clearInterval(qTimer);
      if (en.isIntersecting) qTimer = setInterval(() => showQ(qi + 1), 6500);
    }).observe(avis);
  }

  /* ---------- Contact : e-mail pré-rempli ---------- */
  const MAIL = 'contact@jodevdigital.com';
  const toast = $('.toast');
  const say = msg => { toast.textContent = msg; toast.classList.add('is-on'); clearTimeout(say.t); say.t = setTimeout(() => toast.classList.remove('is-on'), 2600); };
  $('#compose').addEventListener('submit', e => {
    e.preventDefault();
    const picks = $$('input[name="b"]:checked').map(i => i.value);
    const subject = picks.length ? 'Demande de devis : ' + picks.join(', ') : 'Demande de devis';
    const body = 'Bonjour,\n\nJe souhaite un devis pour : ' + (picks.join(', ') || '…') +
      '\n\nMon activité :\nCe que j\'aimerais :\n\nMerci,\n';
    location.href = `mailto:${MAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  });
  $('.bigmail').addEventListener('click', () => {
    if (navigator.clipboard) navigator.clipboard.writeText(MAIL).then(() => say('Adresse copiée : ' + MAIL), () => {});
  });
})();
