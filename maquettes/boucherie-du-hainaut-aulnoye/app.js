(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const eur = n => n.toFixed(2).replace('.', ',') + ' €';
  const kgTxt = w => w < 1 ? Math.round(w * 1000) + ' g' : (w.toFixed(w % 1 ? 2 : 0).replace('.', ',').replace(/,?0+$/, '') + ' kg');

  /* Prix relevés sur les étiquettes et affiches de la boutique (indicatifs) */
  const PRODUITS = [
    { id: 'entrecote', n: 'Entrecôte', kg: 19.99, img: 'entrecote' },
    { id: 'bifteck', n: 'Bifteck', kg: 21.99, img: 'bifteck', lot: { q: 2, p: 35 } },
    { id: 'agneau', n: "Côtelettes d'agneau", kg: 17.99, img: 'agneau', lot: { q: 2, p: 30 } },
    { id: 'roti', n: 'Rôti de veau', kg: 20.99, img: 'roti-veau' },
    { id: 'escalope', n: 'Escalope de veau', kg: 19.99, img: 'escalope' },
    { id: 'merguez', n: 'Merguez douce', kg: 11.99, img: 'merguez' }
  ];
  const COLIS = [
    { id: 'express', n: 'Colis Express', p: 45, w: 4, img: 'merguez', l: [['1 kg', 'Viande hachée'], ['1 kg', 'Filet de poulet'], ['1 kg', 'Merguez maison'], ['1 kg', 'Cuisse de poulet']] },
    { id: 'hainaut', n: 'Colis du Hainaut', p: 69, w: 4, img: 'cordon', l: [['1 kg', 'Paupiette de volaille'], ['1 kg', 'Émincé de volaille'], ['1 kg', 'Cordon bleu'], ['500 g', 'Boulettes'], ['500 g', 'Kebab']] },
    { id: 'weekend', n: 'Colis Week-end', p: 99, w: 8.6, img: 'agneau', l: [['1 kg', 'Beefsteak'], ['1 kg', 'Carbonnade'], ['1 kg', "Côte d'agneau"], ['1 kg', 'Collier de veau'], ['2 pcs', 'Poulet P.A.C.'], ['1 kg', 'Cuisses de poulet'], ['1 kg', 'Escalope de dinde']] },
    { id: 'chef', n: 'Colis du Chef', p: 220, w: 18.4, img: 'entrecote', star: true, l: [['2 kg', 'Agneau'], ['1 kg', 'Beefsteak'], ['2 kg', 'Viande hachée'], ['2 kg', 'Merguez maison'], ['1 kg', 'Escalope de veau'], ['1 kg', 'Bœuf bourguignon'], ['1 pc', 'Poulet P.A.C.'], ['1 kg', 'Foie de bœuf'], ['2 kg', 'Filet de poulet'], ['4 kg', 'Cuisse de poulet'], ['1 kg', 'Blanquette de veau']] }
  ];

  /* ---------- afficheur 7 segments (SVG) ---------- */
  const T = 3.6, DW = 20, DH = 36, STEP = 27;
  const H = (x1, x2, y) => `${x1},${y} ${x1 + T / 2},${y - T / 2} ${x2 - T / 2},${y - T / 2} ${x2},${y} ${x2 - T / 2},${y + T / 2} ${x1 + T / 2},${y + T / 2}`;
  const V = (x, y1, y2) => `${x},${y1} ${x + T / 2},${y1 + T / 2} ${x + T / 2},${y2 - T / 2} ${x},${y2} ${x - T / 2},${y2 - T / 2} ${x - T / 2},${y1 + T / 2}`;
  const g = .9, a1 = T / 2 + g, a2 = DW - T / 2 - g, m = DH / 2;
  const SEG = {
    a: H(a1, a2, T / 2), g: H(a1, a2, m), d: H(a1, a2, DH - T / 2),
    f: V(T / 2, T / 2 + g, m - g), b: V(DW - T / 2, T / 2 + g, m - g),
    e: V(T / 2, m + g, DH - T / 2 - g), c: V(DW - T / 2, m + g, DH - T / 2 - g)
  };
  const MAP = { '0': 'abcdef', '1': 'bc', '2': 'abged', '3': 'abgcd', '4': 'fgbc', '5': 'afgcd', '6': 'afgedc', '7': 'abc', '8': 'abcdefg', '9': 'abcdfg', '-': 'g', ' ': '' };
  function seg(el, str, n) {
    const cells = []; // [char, dot]
    for (const ch of str) { if (ch === '.') { if (cells.length) cells[cells.length - 1][1] = true; } else cells.push([ch, false]); }
    while (cells.length < n) cells.unshift([' ', false]);
    let s = `<svg viewBox="-2 -2 ${n * STEP + 2} ${DH + 4}" preserveAspectRatio="xMaxYMid meet" aria-hidden="true"><g transform="skewX(-6) translate(4 0)">`;
    cells.forEach(([ch, dot], i) => {
      const on = MAP[ch] ?? '', x = i * STEP;
      s += `<g transform="translate(${x} 0)">`;
      for (const k in SEG) s += `<polygon class="${on.includes(k) ? 'on' : 'off'}" points="${SEG[k]}"/>`;
      s += `<circle class="${dot ? 'on' : 'off'}" cx="${DW + 3.4}" cy="${DH - 1.8}" r="1.9"/></g>`;
    });
    el.innerHTML = s + '</g></svg>';
    el.setAttribute('aria-label', str);
  }

  /* ---------- état balance ---------- */
  const shelf = $('#shelf'), range = $('#w'), dW = $('#dW'), dP = $('#dP'), dT = $('#dT');
  const offer = $('#offer'), tray = $('.tray'), weigh = $('#weigh');
  let cur = PRODUITS[0], colis = null, w = 1;

  function price(p, w) {
    if (p.lot && w >= p.lot.q) {
      const lots = Math.floor((w + 1e-9) / p.lot.q), rest = Math.max(0, w - lots * p.lot.q);
      return { t: lots * p.lot.p + rest * p.kg, base: w * p.kg };
    }
    return { t: w * p.kg, base: w * p.kg };
  }

  shelf.innerHTML = PRODUITS.map((p, i) => `
    <button class="item" role="option" aria-selected="${i === 0}" data-id="${p.id}">
      <img src="img/${p.img}.webp" alt="${p.n}" ${i > 3 ? 'loading="lazy"' : ''}>
      ${p.lot ? `<span class="promo">${p.lot.q} kg pour ${p.lot.p} €</span>` : ''}
      <span class="it"><b>${p.n}</b><span>${eur(p.kg)} / kg</span></span>
    </button>`).join('');

  function press() { tray.classList.remove('press'); void tray.offsetWidth; tray.classList.add('press'); setTimeout(() => tray.classList.remove('press'), 380); }

  function render() {
    const name = colis ? colis.n : cur.n;
    $('#trayName').textContent = name;
    if (colis) {
      seg(dW, colis.w.toFixed(3), 5); seg(dP, (colis.p / colis.w).toFixed(2), 4); seg(dT, colis.p.toFixed(2), 5);
      offer.innerHTML = `<b>${colis.n}</b> : ${kgTxt(colis.w)} de viande, soit <b>${eur(colis.p / colis.w)} le kilo</b>.`;
    } else {
      const r = price(cur, w);
      seg(dW, w.toFixed(3), 5); seg(dP, cur.kg.toFixed(2), 4); seg(dT, r.t.toFixed(2), 5);
      if (cur.lot && w >= cur.lot.q) offer.innerHTML = `Offre appliquée : <b>${cur.lot.q} kg pour ${cur.lot.p} €</b>, vous économisez <b>${eur(r.base - r.t)}</b>.`;
      else if (cur.lot) offer.innerHTML = `À partir de ${cur.lot.q} kg : <b>${cur.lot.q} kg pour ${cur.lot.p} €</b>.`;
      else offer.textContent = '';
    }
    range.style.setProperty('--p', ((w - range.min) / (range.max - range.min) * 100) + '%');
    document.querySelectorAll('#chips button').forEach(b => b.classList.toggle('on', !colis && +b.dataset.w === w));
    weigh.classList.toggle('locked', !!colis);
  }

  function select(p) {
    cur = p; colis = null;
    $('#trayImg').src = `img/${p.img}.webp`; $('#trayImg').alt = p.n;
    shelf.querySelectorAll('.item').forEach(b => b.setAttribute('aria-selected', b.dataset.id === p.id));
    press(); render();
  }
  shelf.addEventListener('click', e => { const b = e.target.closest('.item'); if (b) select(PRODUITS.find(p => p.id === b.dataset.id)); });
  range.addEventListener('input', () => { w = Math.round(+range.value * 20) / 20; render(); });
  range.addEventListener('change', press);
  $('#chips').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; w = +b.dataset.w; range.value = w; press(); render(); });

  /* ---------- colis ---------- */
  $('#colisList').innerHTML = COLIS.map(c => `
    <article class="col${c.star ? ' star' : ''}">
      <h3>${c.n}</h3><p class="kg">${kgTxt(c.w)} de viande · origine UE</p>
      <ul>${c.l.map(([q, n]) => `<li><b>${q}</b>${n}</li>`).join('')}</ul>
      <div class="pr"><b>${c.p} €</b><span>soit ${eur(c.p / c.w)}<br>le kilo</span></div>
      <button data-c="${c.id}">Poser sur la balance</button>
    </article>`).join('') + '';
  $('#colisList').insertAdjacentHTML('afterend', '<p class="colis-note">Compositions relevées sur les affiches de la boutique. Prix indicatifs, à confirmer en magasin.</p>');
  $('#colisList').addEventListener('click', e => {
    const b = e.target.closest('button[data-c]'); if (!b) return;
    colis = COLIS.find(c => c.id === b.dataset.c);
    $('#trayImg').src = `img/${colis.img}.webp`; $('#trayImg').alt = colis.n;
    shelf.querySelectorAll('.item').forEach(x => x.setAttribute('aria-selected', 'false'));
    render(); press();
    $('#balance').scrollIntoView({ behavior: 'smooth' });
  });

  /* ---------- commande ---------- */
  const cart = [];
  function drawCart() {
    $('#order').hidden = !cart.length;
    $('#lines').innerHTML = cart.map((l, i) => `<li><span>${l.n}<small>${l.d}</small></span><b>${eur(l.t)}</b><button aria-label="Retirer ${l.n}" data-i="${i}">×</button></li>`).join('');
    $('#total').textContent = eur(cart.reduce((s, l) => s + l.t, 0));
  }
  $('#add').addEventListener('click', () => {
    if (colis) cart.push({ n: colis.n, d: kgTxt(colis.w), t: colis.p });
    else { const r = price(cur, w); cart.push({ n: cur.n, d: kgTxt(w) + (cur.lot && w >= cur.lot.q ? ' · offre appliquée' : ''), t: r.t }); }
    drawCart();
    if (cart.length === 1) setTimeout(() => $('#order').scrollIntoView({ behavior: 'smooth', block: 'nearest' }), 60);
  });
  $('#lines').addEventListener('click', e => { const b = e.target.closest('button[data-i]'); if (b) { cart.splice(+b.dataset.i, 1); drawCart(); } });

  /* ---------- horaires (heure de Paris) ---------- */
  const HOURS = { 0: [9, 13], 1: [9, 19], 2: [9, 19], 3: [9, 19], 4: [9, 19], 5: [9, 19], 6: [9, 19] };
  const JOURS = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'];
  function paris(d = new Date()) {
    const p = Object.fromEntries(new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Paris', weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(d).map(x => [x.type, x.value]));
    return { day: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(p.weekday), h: +p.hour + +p.minute / 60 };
  }
  const now = paris(), [o, c] = HOURS[now.day], open = now.h >= o && now.h < c;
  const st = $('#status');
  st.classList.toggle('open', open);
  if (open) st.querySelector('span').textContent = `Ouvert maintenant · jusqu'à ${c}h`;
  else {
    const nd = now.h < o ? now.day : (now.day + 1) % 7;
    st.querySelector('span').textContent = `Fermé · ouvre ${nd === now.day ? "aujourd'hui" : nd === (now.day + 1) % 7 ? 'demain' : JOURS[nd]} à ${HOURS[nd][0]}h`;
  }
  document.querySelector(`#hours tr[data-d="${now.day}"]`)?.classList.add('today');

  const jour = $('#jour'), slot = $('#slot');
  for (let i = 0; i < 7; i++) {
    const d = (now.day + i) % 7, [a, b] = HOURS[d], first = i === 0 ? Math.max(a, Math.ceil((now.h + 1) * 2) / 2) : a;
    if (first > b - .5) continue;
    const lab = i === 0 ? "Aujourd'hui" : i === 1 ? 'Demain' : JOURS[d][0].toUpperCase() + JOURS[d].slice(1);
    jour.add(new Option(lab, `${d}|${first}`));
  }
  function slots() {
    const [d, first] = jour.value.split('|').map(Number), b = HOURS[d][1];
    slot.innerHTML = '';
    for (let t = first; t <= b - .5; t += .5) { const s = `${Math.floor(t)}h${t % 1 ? '30' : '00'}`; slot.add(new Option(s, s)); }
  }
  jour.addEventListener('change', slots); slots();

  $('#form').addEventListener('submit', e => {
    e.preventDefault();
    const f = e.target;
    if (f.site.value) return;
    if (!f.nom.value.trim() || f.tel.value.replace(/\D/g, '').length < 10) { $('#ok').hidden = false; $('#ok').textContent = 'Indiquez votre nom et un numéro de téléphone valide.'; return; }
    const n = 'BH-' + String(Date.now()).slice(-4);
    $('#ok').hidden = false;
    $('#ok').textContent = `Démonstration : demande ${n} pour ${jour.selectedOptions[0].text.toLowerCase()} à ${slot.value}. Sur le vrai site, la boucherie la recevrait et vous confirmerait le retrait.`;
  });

  render();
})();
