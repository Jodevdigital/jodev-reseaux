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

  /* ---------- Signature : la caméra avance dans la vraie vitrine ---------- */
  const IW = 1200, IH = 1600;
  const STOPS = [
    { x: 600, y: 760, z: 1, n: 'La vitrine', t: 'Ce matin dans la vitrine', d: 'Faites défiler : on s’approche de chaque gourmandise.' },
    { x: 570, y: 470, z: 1.55, n: '1 / 6', t: 'Cookie matcha chocolat blanc', d: 'Le cookie vert au matcha, avec ses pépites de chocolat blanc.', p: '3,50 €' },
    { x: 530, y: 650, z: 1.5, n: '2 / 6', t: 'Flan', d: 'Bien doré sur le dessus, servi à la part.', p: '3 €' },
    { x: 690, y: 960, z: 1.5, n: '3 / 6', t: 'Cake citron pavot', d: 'Nappé de glaçage au citron et décoré de fleurs.', p: '4,50 €' },
    { x: 930, y: 1130, z: 1.55, n: '4 / 6', t: 'Éclairs au chocolat', d: 'Alignés sur leur planche, glaçage au chocolat.' },
    { x: 1110, y: 1200, z: 1.55, n: '5 / 6', t: 'Moelleux Nutella noisettes', d: 'Le cœur au Nutella, les noisettes tout autour.', p: '4,00 €' },
    { x: 1040, y: 110, z: 1.5, n: '6 / 6', t: 'Croissants', d: 'Sur l’étagère du haut, pour le petit-déjeuner dès l’ouverture.' }
  ];
  const walk = $('#vitrine'), cam = $('#cam'), vimg = $('#vitImg'), cap = $('#cap');
  const capN = $('#capN'), capT = $('#capT'), capD = $('#capD'), dots = $('#dots');
  vimg.style.width = IW + 'px'; vimg.style.height = IH + 'px';
  STOPS.slice(1).forEach(() => dots.appendChild(document.createElement('li')));
  const dotEls = $$('li', dots);
  const mob = () => innerWidth <= 900;
  function camFor(st) {
    const W = innerWidth, Hh = walk.firstElementChild.clientHeight;
    const c = Math.max(W / IW, Hh / IH), S = c * (mob() ? Math.min(st.z * 1.15, 1.9) : st.z);
    const tx = st.z === 1 ? W / 2 : (mob() ? W / 2 : W * 0.64), ty = st.z === 1 ? Hh / 2 : (mob() ? Hh * 0.36 : Hh * 0.47);
    let ox = tx - S * st.x, oy = ty - S * st.y;
    ox = Math.min(0, Math.max(W - S * IW, ox)); oy = Math.min(0, Math.max(Hh - S * IH, oy));
    return { S, ox, oy };
  }
  let shown = -1;
  function caption(k) {
    if (k === shown) return; shown = k;
    cap.classList.add('is-out');
    setTimeout(() => {
      const st = STOPS[k];
      capN.textContent = st.n; capT.textContent = st.t; capD.textContent = st.d;
      const old = cap.querySelector('.walk__price'); if (old) old.remove();
      if (st.p) { const p = document.createElement('p'); p.className = 'walk__price'; p.textContent = st.p; cap.appendChild(p); }
      cap.classList.remove('is-out');
    }, 180);
    dotEls.forEach((d, i) => d.classList.toggle('is-on', i === k - 1));
  }
  const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  let target = 0, cur = 0, raf = 0;
  function progress() {
    const r = walk.getBoundingClientRect(), span = walk.offsetHeight - walk.firstElementChild.clientHeight;
    return Math.max(0, Math.min(1, -r.top / span));
  }
  function render(p) {
    const segs = STOPS.length - 1, f = p * segs, i = Math.min(segs - 1, Math.floor(f)), local = f - i;
    const hold = 0.4, k = local < hold ? 0 : ease((local - hold) / (1 - hold));
    const a = camFor(STOPS[i]), b = camFor(STOPS[i + 1]);
    const S = a.S + (b.S - a.S) * k, ox = a.ox + (b.ox - a.ox) * k, oy = a.oy + (b.oy - a.oy) * k;
    cam.style.transform = `translate3d(${ox}px,${oy}px,0) scale(${S})`;
    caption(k > 0.5 ? i + 1 : i);
  }
  function tick() {
    cur += (target - cur) * 0.14;
    if (Math.abs(target - cur) < 0.0004) cur = target;
    render(cur);
    raf = cur === target ? 0 : requestAnimationFrame(tick);
  }
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function onWalk() { target = progress(); if (reduce) { cur = target; render(cur); } else if (!raf) raf = requestAnimationFrame(tick); }
  addEventListener('scroll', onWalk, { passive: true });
  addEventListener('resize', () => { cur = target = progress(); render(cur); });
  cur = target = progress(); render(cur);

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
