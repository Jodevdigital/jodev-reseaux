(() => {
  'use strict';
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Tonte : vraie photo avant / vraie photo après ---------- */
  const fig = document.getElementById('tonte');
  const cv = document.getElementById('tonteCanvas');
  const ctx = cv.getContext('2d');
  const cur = document.getElementById('tonteCurseur');
  const aide = document.getElementById('tonteAide');
  const barre = document.getElementById('tonteBarre');
  const pctEl = document.getElementById('tontePct');
  const label = document.getElementById('tonteLabel');
  const W = 1200, H = 900;                 // espace image
  const BAND = 92;                         // largeur de coupe (px image)

  const load = (src) => new Promise((res, rej) => { const i = new Image(); i.decoding = 'async'; i.onload = () => res(i); i.onerror = rej; i.src = src; });

  const mow = document.createElement('canvas'); mow.width = W; mow.height = H;
  const mctx = mow.getContext('2d');
  const tmp = document.createElement('canvas'); tmp.width = W; tmp.height = H;
  const tctx = tmp.getContext('2d');
  const apresLawn = document.createElement('canvas'); apresLawn.width = W; apresLawn.height = H;
  const sample = document.createElement('canvas'); sample.width = 120; sample.height = 90;
  const sctx = sample.getContext('2d', { willReadFrequently: true });
  let avant, lawnData = null, lawnTotal = 1, ready = false, dirty = true;
  let view = { s: 1, ox: 0, oy: 0 };       // image -> css px
  let dpr = 1;

  Promise.all([load('img/avant.webp'), load('img/apres.webp'), load('img/pelouse.png')]).then(([a, b, m]) => {
    avant = a;
    const actx = apresLawn.getContext('2d');
    actx.drawImage(b, 0, 0, W, H);
    actx.globalCompositeOperation = 'destination-in';
    actx.drawImage(m, 0, 0, W, H);
    // masque pelouse basse résolution pour le pourcentage
    sctx.drawImage(m, 0, 0, 120, 90);
    const d = sctx.getImageData(0, 0, 120, 90).data;
    lawnData = new Uint8Array(120 * 90);
    lawnTotal = 0;
    for (let i = 0; i < lawnData.length; i++) { lawnData[i] = d[i * 4] > 128 ? 1 : 0; lawnTotal += lawnData[i]; }
    ready = true; resize(); dirty = true;
  });

  function resize() {
    const r = fig.getBoundingClientRect();
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    cv.width = Math.round(r.width * dpr); cv.height = Math.round(r.height * dpr);
    const s = Math.max(r.width / W, r.height / H);
    view = { s, ox: (r.width - W * s) / 2, oy: (r.height - H * s) / 2 };
    fig.style.setProperty('--cw', Math.round(BAND * s) + 'px');
    dirty = true;
  }
  addEventListener('resize', resize, { passive: true });

  function draw() {
    if (ready && dirty) {
      dirty = false;
      ctx.setTransform(dpr * view.s, 0, 0, dpr * view.s, dpr * view.ox, dpr * view.oy);
      ctx.drawImage(avant, 0, 0, W, H);
      tctx.globalCompositeOperation = 'copy';
      tctx.drawImage(apresLawn, 0, 0);
      tctx.globalCompositeOperation = 'destination-in';
      tctx.drawImage(mow, 0, 0);
      ctx.drawImage(tmp, 0, 0);
    }
    requestAnimationFrame(draw);
  }
  requestAnimationFrame(draw);

  // bord de coupe légèrement irrégulier, comme une vraie tondeuse dans l'herbe
  function cut(x0, y0, x1, y1, w) {
    const dx = x1 - x0, dy = y1 - y0, len = Math.hypot(dx, dy) || 1;
    mctx.lineCap = 'round'; mctx.lineJoin = 'round';
    mctx.strokeStyle = '#000'; mctx.lineWidth = w;
    mctx.beginPath(); mctx.moveTo(x0, y0); mctx.lineTo(x1, y1); mctx.stroke();
    const nx = -dy / len, ny = dx / len, steps = Math.max(1, Math.round(len / 6));
    mctx.fillStyle = '#000';
    for (let i = 0; i <= steps; i++) {
      const t = i / steps, cx = x0 + dx * t, cy = y0 + dy * t;
      for (const sgn of [-1, 1]) {
        const off = w / 2 + (Math.random() - .5) * 5;
        mctx.beginPath(); mctx.arc(cx + nx * off * sgn, cy + ny * off * sgn, 1.6 + Math.random() * 2.2, 0, 6.283); mctx.fill();
      }
    }
    dirty = true; needCount = true;
  }

  let needCount = false, lastCount = 0;
  function count(now) {
    if (needCount && now - lastCount > 200 && lawnData) {
      needCount = false; lastCount = now;
      sctx.clearRect(0, 0, 120, 90);
      sctx.drawImage(mow, 0, 0, 120, 90);
      const d = sctx.getImageData(0, 0, 120, 90).data;
      let n = 0;
      for (let i = 0; i < lawnData.length; i++) if (lawnData[i] && d[i * 4 + 3] > 128) n++;
      let p = Math.round(100 * n / lawnTotal);
      if (p > 97) p = 100;
      barre.style.width = p + '%';
      pctEl.textContent = p + ' %';
      label.textContent = p >= 100 ? 'Après : gazon posé' : (p > 0 ? 'Tonte en cours' : 'Avant : terrain nu');
    }
    requestAnimationFrame(count);
  }
  requestAnimationFrame(count);

  const toImg = (e) => { const r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left - view.ox) / view.s, y: (e.clientY - r.top - view.oy) / view.s, cx: e.clientX - r.left, cy: e.clientY - r.top }; };
  let down = false, last = null, started = false;
  function firstTouch() { if (!started) { started = true; aide.classList.add('cache'); } }

  cv.addEventListener('pointerdown', (e) => {
    if (auto) return;
    down = true; last = toImg(e); cv.setPointerCapture(e.pointerId); firstTouch();
    cut(last.x, last.y, last.x + .1, last.y + .1, BAND);
  });
  cv.addEventListener('pointermove', (e) => {
    const p = toImg(e);
    cur.style.transform = `translate(${p.cx}px,${p.cy}px)`;
    cur.classList.add('actif');
    if (!down || auto) return;
    cut(last.x, last.y, p.x, p.y, BAND); last = p;
  });
  const up = () => { down = false; last = null; };
  cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
  cv.addEventListener('pointerleave', () => cur.classList.remove('actif'));

  // Tonte automatique : passages en rangées, en perspective, d'avant en arrière du terrain
  let auto = false;
  const rows = (() => {
    const top = 360, bot = 905, n = 9, out = [];
    let y = top;
    for (let i = 0; i < n; i++) {
      const t = (i + .5) / n, h = (bot - top) * (0.5 + t) / n;   // rangées plus hautes au premier plan
      out.push({ y: y + h / 2, h: h * 1.25 }); y += h;
    }
    return out;
  })();
  document.getElementById('tonteAuto').addEventListener('click', () => {
    if (auto) return; firstTouch();
    if (reduce) { mctx.fillRect(0, 0, W, H); dirty = true; needCount = true; return; }
    auto = true;
    let i = 0, x = 0, t0 = performance.now();
    const dur = 520;
    const step = (now) => {
      const r = rows[i], dir = i % 2 ? -1 : 1;
      const k = Math.min(1, (now - t0) / dur);
      const xs = dir > 0 ? -60 : W + 60, xe = dir > 0 ? W + 60 : -60;
      const nx = xs + (xe - xs) * k;
      const px = x === 0 ? xs : x;
      cut(px, r.y, nx, r.y, r.h);
      x = nx;
      if (k >= 1) { i++; x = 0; t0 = now; }
      if (i < rows.length) requestAnimationFrame(step); else { auto = false; mctx.fillRect(0, 0, W, H); dirty = true; needCount = true; }
    };
    requestAnimationFrame(step);
  });
  document.getElementById('tonteReset').addEventListener('click', () => {
    if (auto) return;
    mctx.clearRect(0, 0, W, H); dirty = true; needCount = true;
  });

  /* ---------- En-tête ---------- */
  const tete = document.getElementById('tete');
  const onScroll = () => tete.classList.toggle('scrolle', scrollY > 10);
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  /* ---------- Filtres chantiers ---------- */
  const tabs = document.querySelectorAll('.filtres button');
  const items = document.querySelectorAll('#grille figure');
  tabs.forEach((b) => b.addEventListener('click', () => {
    tabs.forEach((t) => t.setAttribute('aria-selected', t === b ? 'true' : 'false'));
    const f = b.dataset.f;
    items.forEach((it) => it.classList.toggle('off', f !== 'tout' && it.dataset.c !== f));
  }));

  /* ---------- Crédit d'impôt ---------- */
  const eur = (n) => n.toLocaleString('fr-FR') + '\u00a0€';
  const ci = document.getElementById('calcIn');
  const majCalc = () => {
    const v = +ci.value, c = Math.round(v / 2);
    document.getElementById('calcF').textContent = eur(v);
    document.getElementById('calcC').textContent = '−\u00a0' + eur(c);
    document.getElementById('calcR').textContent = eur(v - c);
  };
  ci.addEventListener('input', majCalc); majCalc();

  /* ---------- Formulaire (démo, rien n'est envoyé) ---------- */
  const surf = document.getElementById('surf'), so = document.getElementById('surfOut');
  const majS = () => { so.textContent = (+surf.value).toLocaleString('fr-FR') + '\u00a0m²'; };
  surf.addEventListener('input', majS); majS();
  const form = document.getElementById('form');
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (form.site_web.value) return;
    const req = [...form.querySelectorAll('[required]')];
    const bad = req.find((f) => !f.value.trim() || (f.type === 'email' && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(f.value)));
    if (bad) { bad.focus(); bad.reportValidity && bad.setCustomValidity(''); return; }
    const t = [...document.querySelectorAll('#chips input:checked')].map((c) => c.value);
    const ok = document.getElementById('formOk');
    document.getElementById('formOkTxt').textContent = `${t.length ? t.join(', ') : 'Votre projet'} · environ ${so.textContent} à ${form.ville.value.trim()}. Sur le vrai site, cette demande arrivera directement dans votre boîte mail.`;
    ok.hidden = false;
  });

  /* ---------- Barre mobile ---------- */
  const mbar = document.getElementById('mbar');
  const devis = document.getElementById('devis');
  new IntersectionObserver(([e]) => mbar.classList.toggle('cache', e.isIntersecting), { threshold: .05 }).observe(devis);
})();
