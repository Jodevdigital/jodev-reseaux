(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  /* ---------- Heure de Paris + statut ---------- */
  const H = { 1: [[510, 870]], 2: [[510, 1110]], 3: [[510, 1110]], 4: [[510, 1110]], 5: [[510, 1110]], 6: [[540, 1140]], 0: [] };
  const NAMES = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'];
  function paris() {
    const p = new Intl.DateTimeFormat('fr-FR', { timeZone: 'Europe/Paris', weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(new Date());
    const g = t => p.find(x => x.type === t).value;
    const d = new Date(Date.UTC(+g('year'), +g('month') - 1, +g('day')));
    return { day: d.getUTCDay(), min: +g('hour') * 60 + +g('minute'), date: d };
  }
  const hm = m => { const h = Math.floor(m / 60), mm = m % 60; return h + 'h' + (mm ? String(mm).padStart(2, '0') : ''); };
  function status() {
    const { day, min } = paris();
    const el = $('#status'), tx = $('#statusText');
    const open = (H[day] || []).find(([a, b]) => min >= a && min < b);
    if (open) { el.classList.add('is-open'); tx.textContent = 'Ouvert · jusqu’à ' + hm(open[1]); }
    else {
      el.classList.remove('is-open');
      const later = (H[day] || []).find(([a]) => min < a);
      if (later) tx.textContent = 'Fermé · ouvre à ' + hm(later[0]);
      else {
        for (let i = 1; i <= 7; i++) {
          const d = (day + i) % 7;
          if (H[d] && H[d].length) { tx.textContent = 'Fermé · ouvre ' + (i === 1 ? 'demain' : NAMES[d]) + ' à ' + hm(H[d][0][0]); break; }
        }
      }
    }
    $$('#hours tr').forEach(tr => tr.classList.toggle('is-today', +tr.dataset.d === day));
  }
  status(); setInterval(status, 60000);

  /* ---------- En-tête ---------- */
  const top = $('#top');
  const onScroll = () => top.classList.toggle('is-solid', scrollY > 30);
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  /* ---------- Signature : loupe sur la vraie vitrine ---------- */
  const SPOTS = [
    { n: 'Cookie matcha chocolat blanc', x: 570, y: 465 },
    { n: 'Flan', x: 530, y: 650 },
    { n: 'Cake citron', x: 650, y: 960 },
    { n: 'Éclairs au chocolat', x: 900, y: 1130 },
    { n: 'Moelleux Nutella noisettes', x: 1130, y: 1200 },
    { n: 'Croissants', x: 1080, y: 80 }
  ];
  const W = 1200, HH = 1600, ZOOM = 2.4;
  const stage = $('#stage'), loupe = $('#loupe'), now = $('#now'), chips = $('#chips'), cap = $('#cap');
  loupe.style.backgroundImage = 'url(img/vitrine.webp)';
  let pos = { x: 0, y: 0 }, anim = null, cur = -1;

  SPOTS.forEach((s, i) => {
    const li = document.createElement('li');
    const b = document.createElement('button');
    b.type = 'button'; b.textContent = s.n;
    b.addEventListener('click', () => goTo(i));
    li.appendChild(b); chips.appendChild(li);
  });
  const chipBtns = $$('button', chips);

  function size() { const r = stage.getBoundingClientRect(); return { w: r.width, h: r.height, r }; }
  function toStage(s) { const { w, h } = size(); return { x: s.x / W * w, y: s.y / HH * h }; }
  function place(x, y) {
    const { w, h } = size();
    x = Math.max(0, Math.min(w, x)); y = Math.max(0, Math.min(h, y));
    pos = { x, y };
    const s = loupe.offsetWidth;
    loupe.style.transform = `translate3d(${x}px,${y}px,0)`;
    loupe.style.backgroundSize = `${w * ZOOM}px ${h * ZOOM}px`;
    loupe.style.backgroundPosition = `${-(x * ZOOM - s / 2)}px ${-(y * ZOOM - s / 2)}px`;
    // gourmandise la plus proche
    let best = -1, bd = Infinity;
    SPOTS.forEach((sp, i) => { const p = toStage(sp); const d = Math.hypot(p.x - x, p.y - y); if (d < bd) { bd = d; best = i; } });
    setCur(bd < w * 0.14 ? best : -1);
  }
  function setCur(i) {
    if (i === cur) return; cur = i;
    chipBtns.forEach((b, k) => b.classList.toggle('is-on', k === i));
    now.textContent = i < 0 ? 'Promenez la loupe sur la vitrine' : SPOTS[i].n;
    cap.textContent = i < 0 ? 'Glissez le doigt sur la vitrine' : SPOTS[i].n;
  }
  function goTo(i) {
    const t = toStage(SPOTS[i]), f = { ...pos }, t0 = performance.now(), D = 650;
    cancelAnimationFrame(anim);
    const ease = k => 1 - Math.pow(1 - k, 3);
    const step = n => {
      const k = Math.min(1, (n - t0) / D), e = ease(k);
      place(f.x + (t.x - f.x) * e, f.y + (t.y - f.y) * e);
      if (k < 1) anim = requestAnimationFrame(step);
    };
    anim = requestAnimationFrame(step);
  }
  function fromEvent(e) { const { r } = size(); place(e.clientX - r.left, e.clientY - r.top); }
  stage.addEventListener('pointerdown', e => { cancelAnimationFrame(anim); stage.setPointerCapture(e.pointerId); fromEvent(e); });
  stage.addEventListener('pointermove', e => { if (e.pointerType === 'mouse' || stage.hasPointerCapture(e.pointerId)) { cancelAnimationFrame(anim); fromEvent(e); } });
  stage.addEventListener('pointerup', e => { if (stage.hasPointerCapture(e.pointerId)) stage.releasePointerCapture(e.pointerId); });
  const init = () => { const t = toStage(SPOTS[0]); place(t.x, t.y); };
  const img = $('#vitImg');
  if (img.complete) init(); else img.addEventListener('load', init);
  addEventListener('resize', () => { if (cur >= 0) { const t = toStage(SPOTS[cur]); place(t.x, t.y); } else init(); });

  /* ---------- Mosaïque sucré / boissons ---------- */
  const MOS = {
    patisseries: [
      ['tartelettes', 'Pâtisseries du jour', 1067], ['choux', 'Choux', 977], ['verrines', 'Verrines', 1036],
      ['trifles', 'Trifles', 687], ['gateau-plateau', 'Gâteaux', 1067], ['cake-caramel', 'Cakes', 985],
      ['tarte-citron', 'Tarte au citron', 930], ['buche', 'Bûche de Noël', 1055]
    ],
    boissons: [
      ['frappe', 'Frappés', 1027], ['milkshake', 'Milkshakes', 1000], ['matcha', 'Matcha latte', 1067],
      ['matcha-pistache', 'Matcha pistache', 1064], ['cafe-glace', 'Cafés glacés', 1067], ['chocolat', 'Chocolat chaud', 1036],
      ['cappuccino', 'Cappuccino', 1021], ['boissons', 'Boissons fraîches', 1067]
    ]
  };
  const mosaic = $('#mosaic');
  function fill(t) {
    mosaic.innerHTML = MOS[t].map(([f, n, h]) =>
      `<li><img src="img/${f}.webp" alt="${n} de Place Ô Saveurs" width="800" height="${h}" loading="lazy"><span>${n}</span></li>`).join('');
    if (matchMedia('(prefers-reduced-motion: no-preference)').matches) {
      $$('li', mosaic).forEach((li, i) => li.animate([{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'none' }], { duration: 420, delay: i * 40, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'backwards' }));
    }
  }
  $$('.tabs button').forEach(b => b.addEventListener('click', () => {
    $$('.tabs button').forEach(x => x.setAttribute('aria-selected', String(x === b)));
    fill(b.dataset.t);
  }));
  fill('patisseries');

  /* ---------- Réservation du brunch (démo) ---------- */
  const form = $('#resa'), sundays = $('#sundays'), persEl = $('#pers'), toasts = $('#toasts'), err = $('#err');
  const fmt = new Intl.DateTimeFormat('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' });
  const { date: today } = paris();
  for (let i = 1, n = 0; n < 2 && i < 15; i++) {
    const d = new Date(today.getTime() + i * 864e5);
    if (d.getUTCDay() !== 0) continue;
    const lab = fmt.format(d);
    sundays.insertAdjacentHTML('beforeend', `<label><input type="radio" name="dim" value="${lab}"${n === 0 ? ' checked' : ''}><span>${lab.charAt(0).toUpperCase() + lab.slice(1)}</span></label>`);
    n++;
  }
  let pers = 2;
  const choice = [];
  function drawToasts() {
    while (choice.length < pers) choice.push('saumon');
    choice.length = pers;
    toasts.innerHTML = '<p>Le toast de chacun</p>' + choice.map((c, i) =>
      `<div class="trow"><span>Personne ${i + 1}</span><div class="opts">` +
      `<label><input type="radio" name="t${i}" value="saumon"${c === 'saumon' ? ' checked' : ''}><span>Saumon avocat</span></label>` +
      `<label><input type="radio" name="t${i}" value="veggie"${c === 'veggie' ? ' checked' : ''}><span>Végétarien</span></label></div></div>`).join('');
  }
  toasts.addEventListener('change', e => { const m = /^t(\d+)$/.exec(e.target.name); if (m) choice[+m[1]] = e.target.value; });
  function setPers(n) { pers = Math.max(1, Math.min(8, n)); persEl.textContent = pers; $('#minus').disabled = pers === 1; $('#plus').disabled = pers === 8; drawToasts(); }
  $('#minus').addEventListener('click', () => setPers(pers - 1));
  $('#plus').addEventListener('click', () => setPers(pers + 1));
  setPers(2);

  form.addEventListener('submit', e => {
    e.preventDefault();
    err.textContent = '';
    if (form.site.value) return; // robot
    const nom = form.nom.value.trim();
    if (nom.length < 2) { err.textContent = 'Indiquez votre nom pour la réservation.'; form.nom.focus(); return; }
    const dim = (form.querySelector('input[name=dim]:checked') || {}).value || 'dimanche';
    const s = choice.filter(c => c === 'saumon').length, v = pers - s;
    const parts = [];
    if (s) parts.push(s + ' toast' + (s > 1 ? 's' : '') + ' saumon');
    if (v) parts.push(v + ' végétarien' + (v > 1 ? 's' : ''));
    $('#okLine').textContent = `${nom}, table pour ${pers} personne${pers > 1 ? 's' : ''} le ${dim} à 10h30 · ${parts.join(' et ')}.`;
    $$(':scope > *', form).forEach(el => { if (el.id !== 'ok' && !el.classList.contains('resa__demo')) el.hidden = true; });
    $('#ok').hidden = false;
  });
  $('#again').addEventListener('click', () => {
    form.reset(); choice.length = 0; setPers(2);
    $$(':scope > *', form).forEach(el => { if (el.id !== 'ok') el.hidden = false; });
    $('#ok').hidden = true; err.textContent = '';
  });

  /* ---------- Barre mobile ---------- */
  const mbar = $('#mbar');
  const hideOn = new Set();
  const io = new IntersectionObserver(es => {
    es.forEach(x => x.isIntersecting ? hideOn.add(x.target) : hideOn.delete(x.target));
    mbar.classList.toggle('is-hidden', hideOn.size > 0);
  }, { threshold: 0.15 });
  [$('#accueil'), $('#brunch'), $('#vitrine')].forEach(s => io.observe(s));
})();
