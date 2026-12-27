(() => {
  const $ = s => document.querySelector(s);

  /* ---------- horaires ---------- */
  const H = { 1: [540, 1080], 2: [540, 1080], 3: null, 4: [540, 1080], 5: [540, 1080], 6: [480, 840], 0: null };
  // horaires des fêtes (fiche Google du salon)
  const X = { '2026-12-30': null, '2026-12-31': [540, 840], '2027-01-01': null, '2027-01-02': null };
  const DAYS = ['Dimanche', 'Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi'];
  const hm = m => Math.floor(m / 60) + 'h' + (m % 60 ? String(m % 60).padStart(2, '0') : '');
  const now = new Date(new Date().toLocaleString('en-US', { timeZone: 'Europe/Paris' }));
  const key = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  const slot = d => (key(d) in X) ? X[key(d)] : H[d.getDay()];
  const label = (d, i) => i === 0 ? "aujourd'hui" : i === 1 ? 'demain' : DAYS[d.getDay()].toLowerCase() + ' ' + d.getDate();

  function status() {
    const m = now.getHours() * 60 + now.getMinutes(), s = slot(now);
    const pill = $('#pill'), ps = pill.querySelector('span');
    let v, n;
    if (s && m >= s[0] && m < s[1]) {
      pill.className = 'pill open'; ps.textContent = 'Ouvert, sans rendez-vous';
      v = 'Ouvert jusqu\'à ' + hm(s[1]); n = 'Entrez directement, sans rendez-vous.';
    } else {
      pill.className = 'pill closed';
      let nx = null;
      for (let i = 0; i < 10; i++) { const d = new Date(now); d.setDate(now.getDate() + i); const t = slot(d); if (t && (i > 0 || m < t[0])) { nx = [d, i, t]; break; } }
      ps.textContent = nx ? 'Fermé · ouvre ' + label(nx[0], nx[1]) + ' à ' + hm(nx[2][0]) : 'Fermé';
      v = s ? (m < s[0] ? 'Ouvre à ' + hm(s[0]) : 'Fermé pour aujourd\'hui') : 'Fermé aujourd\'hui';
      n = nx ? 'Prochaine ouverture : ' + label(nx[0], nx[1]) + ', ' + hm(nx[2][0]) + ' – ' + hm(nx[2][1]) + ', sans rendez-vous.' : '';
    }
    $('#todayV').textContent = v; $('#todayN').textContent = n;
  }
  function hours() {
    const order = [1, 2, 3, 4, 5, 6, 0];
    $('#hours').innerHTML = order.map(d => `<tr class="${d === now.getDay() ? 'today' : ''} ${H[d] ? '' : 'x'}"><td>${DAYS[d]}</td><td>${H[d] ? hm(H[d][0]) + ' – ' + hm(H[d][1]) : 'Fermé'}</td></tr>`).join('');
    const ks = Object.keys(X).filter(k => k >= key(now));
    if (ks.length) {
      const f = $('#fetesH'); f.hidden = false;
      f.innerHTML = '<b>Horaires des fêtes</b><ul>' + ks.map(k => { const [y, mo, da] = k.split('-').map(Number); const d = new Date(y, mo - 1, da); return `<li><span>${DAYS[d.getDay()]} ${da}/${String(mo).padStart(2, '0')}</span><span>${X[k] ? hm(X[k][0]) + ' – ' + hm(X[k][1]) : 'Fermé'}</span></li>`; }).join('') + '</ul>';
    }
  }
  status(); hours(); setInterval(status, 60000);

  /* ---------- le miroir ---------- */
  const T = [
    'Du blond cuivré au rouge', 'Un blond froid, coupé au carré', 'Des boucles au lisse', 'Une coupe courte',
    'Du blond au cuivré, au carré', 'Boucles, coupe homme', 'Un balayage blond', 'Le gris naturel, en boucles',
    'Un rouge intense', 'Un blond doré, ondulé'
  ];
  const stage = $('#stage'), mir = $('#mirror'), glass = $('#glass'), av = $('#stAv'), thumbs = $('#thumbs');
  let cur = 0, full = false;
  const P = { x: 0, y: 0 }, tgt = { x: 0, y: 0 };
  let W = 0, Hh = 0, D = 0, pad = 12;

  thumbs.innerHTML = T.map((t, i) => `<button role="option" aria-selected="${i === 0}" aria-label="${t}" data-i="${i}"><img src="img/m${i}-ap.webp" alt="" loading="lazy" width="600" height="640"></button>`).join('');
  T.forEach((_, i) => { const im = new Image(); im.src = `img/m${i}-av.webp`; });

  function measure() {
    W = stage.clientWidth; Hh = stage.clientHeight;
    if (!full && !stage.classList.contains('tog')) { D = mir.offsetWidth; pad = parseFloat(getComputedStyle(mir).paddingLeft) || 0; }
    glass.style.backgroundSize = W + 'px ' + Hh + 'px';
  }
  function clamp() {
    const r = D / 2;
    tgt.x = Math.max(-r * .35, Math.min(W - r * 1.65, tgt.x));
    tgt.y = Math.max(-r * .35, Math.min(Hh - r * 1.65, tgt.y));
  }
  function paint() {
    if (full) { mir.style.transform = 'translate(0,0)'; glass.style.backgroundPosition = '0 0'; return; }
    mir.style.transform = `translate(${P.x}px,${P.y}px)`;
    glass.style.backgroundPosition = `${-(P.x + pad)}px ${-(P.y + pad)}px`;
  }
  let raf = 0;
  function loop() {
    P.x += (tgt.x - P.x) * .22; P.y += (tgt.y - P.y) * .22;
    paint();
    if (Math.abs(tgt.x - P.x) > .3 || Math.abs(tgt.y - P.y) > .3) raf = requestAnimationFrame(loop); else { P.x = tgt.x; P.y = tgt.y; paint(); raf = 0; }
  }
  const go = () => { if (!raf) raf = requestAnimationFrame(loop); };

  function place(cx, cy, instant) {
    tgt.x = cx - D / 2; tgt.y = cy - D / 2; clamp();
    if (instant) { P.x = tgt.x; P.y = tgt.y; paint(); } else go();
  }
  function setPair(i) {
    cur = i;
    glass.style.backgroundImage = `url(img/m${i}-ap.webp)`;
    av.style.opacity = .35;
    setTimeout(() => { av.src = `img/m${i}-av.webp`; av.onload = () => { av.style.opacity = 1; }; }, 120);
    [...thumbs.children].forEach((b, k) => b.setAttribute('aria-selected', k === i));
    $('#cap').innerHTML = `<b>${String(i + 1).padStart(2, '0')}</b> <span>${T[i]}</span>`;
  }
  av.style.transition = 'opacity .25s';

  // glisser
  let drag = false, off = { x: 0, y: 0 };
  stage.addEventListener('pointerdown', e => {
    if (e.target.closest('.open') || full) return;
    const r = stage.getBoundingClientRect(), px = e.clientX - r.left, py = e.clientY - r.top;
    const onMirror = e.target.closest('.mirror');
    off = onMirror ? { x: px - (P.x + D / 2), y: py - (P.y + D / 2) } : { x: 0, y: 0 };
    drag = true; stage.classList.add('drag'); stage.setPointerCapture(e.pointerId);
    place(px - off.x, py - off.y);
  });
  stage.addEventListener('pointermove', e => {
    if (!drag) return;
    const r = stage.getBoundingClientRect();
    place(e.clientX - r.left - off.x, e.clientY - r.top - off.y);
  });
  const end = () => { drag = false; stage.classList.remove('drag'); };
  stage.addEventListener('pointerup', end); stage.addEventListener('pointercancel', end);
  // souris sans clic : le miroir suit doucement le pointeur (ordinateur uniquement)
  if (matchMedia('(hover:hover) and (pointer:fine)').matches) {
    stage.addEventListener('pointermove', e => { if (drag || full) return; const r = stage.getBoundingClientRect(); place(e.clientX - r.left, e.clientY - r.top); });
  }
  mir.addEventListener('keydown', e => {
    const s = e.shiftKey ? 60 : 24, m = { ArrowLeft: [-s, 0], ArrowRight: [s, 0], ArrowUp: [0, -s], ArrowDown: [0, s] }[e.key];
    if (!m || full) return; e.preventDefault(); place(P.x + D / 2 + m[0], P.y + D / 2 + m[1]);
  });

  thumbs.addEventListener('click', e => { const b = e.target.closest('button'); if (b) setPair(+b.dataset.i); });
  $('#open').addEventListener('click', () => {
    full = !full; stage.classList.add('tog'); stage.classList.toggle('full', full); setTimeout(() => stage.classList.remove('tog'), 620);
    $('#open').textContent = full ? 'Reprendre le miroir' : 'Tout voir dans le miroir';
    if (full) paint(); else { measure(); place(W * .5, Hh * .42, true); }
    setTimeout(() => { measure(); if (!full) place(P.x + D / 2, P.y + D / 2, true); else paint(); }, 640);
  });

  function init() { measure(); place(W * .56, Hh * .4, true); }
  setPair(0);
  if (document.readyState === 'complete') init(); else addEventListener('load', init);
  init();
  addEventListener('resize', () => { const fx = (P.x + D / 2) / (W || 1), fy = (P.y + D / 2) / (Hh || 1); measure(); place(fx * W, fy * Hh, true); });
})();
