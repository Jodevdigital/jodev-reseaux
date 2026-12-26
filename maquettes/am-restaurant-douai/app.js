(() => {
  'use strict';
  const $ = s => document.querySelector(s);
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Horaires (affiches + fiche Google) ---------- */
  // m = midi 12h-14h, s = soir ; valeurs en minutes
  const MIDI = [720, 840], SOIR = [1140, 1290];
  const H = {
    '2026-12-26': { off: 'Fermé' },
    '2026-12-27': { off: 'Fermé' },
    '2026-12-28': { m: MIDI, s: SOIR },
    '2026-12-29': { m: MIDI, s: SOIR },
    '2026-12-30': { s: SOIR },
    '2026-12-31': { s: [1200, 1440], label: 'Saint-Sylvestre, 20 h – minuit', full: true },
    '2027-01-01': { off: 'Fermé' },
    '2027-01-02': { off: 'Fermé' }
  };
  const JOURS = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'];
  const MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
  const pad = n => String(n).padStart(2, '0');
  const key = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const fromKey = k => { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d); };
  const hm = m => { const h = Math.floor(m / 60) % 24, mi = m % 60; return mi ? `${h} h ${pad(mi)}` : (m === 1440 ? 'minuit' : `${h} h`); };
  const range = r => `${hm(r[0])} – ${hm(r[1])}`;
  const dayTxt = d => `${JOURS[d.getDay()]} ${d.getDate()} ${MOIS[d.getMonth()]}`;
  const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
  const desc = h => h.off ? h.off : h.label ? h.label : [h.m && range(h.m), h.s && range(h.s)].filter(Boolean).join(' · ');

  const now = new Date();
  const todayK = key(now);
  const tbl = $('#hrs');
  Object.keys(H).forEach(k => {
    const d = fromKey(k), h = H[k];
    const tr = document.createElement('tr');
    if (h.off) tr.className = 'off';
    if (k === todayK) tr.classList.add('today');
    tr.innerHTML = `<td>${cap(dayTxt(d))}</td><td>${desc(h)}${h.full ? ' · complet' : ''}</td>`;
    tbl.appendChild(tr);
  });

  function status() {
    const el = $('#status');
    const t = new Date(), k = key(t), min = t.getHours() * 60 + t.getMinutes();
    const h = H[k];
    const set = (txt, c) => { el.textContent = txt; el.style.setProperty('--dot', c); };
    if (!h) { set('Réservation conseillée au 06 85 84 37 98', '#d9a52b'); return; }
    const slots = h.off ? [] : [h.m, h.s].filter(Boolean);
    const open = slots.find(r => min >= r[0] && min < r[1]);
    if (open) { set(`Ouvert, service jusqu'à ${hm(open[1])}`, '#3fbf6a'); return; }
    const later = slots.find(r => min < r[0]);
    if (later) { set(`Ouvre aujourd'hui à ${hm(later[0])}`, '#d9a52b'); return; }
    // prochain jour ouvert
    const keys = Object.keys(H).filter(x => x > k && !H[x].off);
    if (keys.length) {
      const nk = keys[0], nh = H[nk], first = (nh.m || nh.s)[0];
      set(`Fermé aujourd'hui · réouverture ${dayTxt(fromKey(nk))} à ${hm(first)}`, '#c0392b');
    } else set('Fermé aujourd\'hui · réservation au 06 85 84 37 98', '#c0392b');
  }
  status(); setInterval(status, 60000);

  /* ---------- En-tête ---------- */
  const top = $('#top');
  const onHead = () => top.classList.toggle('solid', scrollY > innerHeight * .6);

  /* ---------- La table : travelling horizontal ---------- */
  const sec = $('#table'), track = $('#track'), dishes = [...track.children];
  const head = sec.querySelector('.table-head');
  const cat = $('#cat'), count = $('#count'), prog = $('#prog');
  let D = 0, x0 = 0, cur = 0, tgt = 0, secTop = 0, raf = 0, active = -1;

  function layout() {
    const W = innerWidth;
    const f = dishes[0].getBoundingClientRect().width, l = dishes[dishes.length - 1].getBoundingClientRect().width;
    const startC = W < 760 ? W * .5 : W * .62;
    track.style.paddingLeft = (startC - f / 2) + 'px';
    track.style.paddingRight = (W / 2 - l / 2) + 'px';
    D = Math.max(0, track.scrollWidth - W);
    sec.style.setProperty('--h', (D + innerHeight) + 'px');
    secTop = sec.getBoundingClientRect().top + scrollY;
    tgt = target(); cur = tgt; paint();
  }
  const target = () => -Math.min(D, Math.max(0, scrollY - secTop));

  function paint() {
    track.style.transform = `translate3d(${cur.toFixed(1)}px,0,0)`;
    const W = innerWidth, mid = W / 2;
    let best = 0, bd = 1e9;
    dishes.forEach((el, i) => {
      const r = el.getBoundingClientRect();
      const c = r.left + r.width / 2;
      const d = Math.abs(c - mid) / W;
      if (d < bd) { bd = d; best = i; }
      const k = Math.min(d / .55, 1);
      el.style.setProperty('--s', (1 - k * .16).toFixed(3));
      el.style.setProperty('--b', (1 - k * .6).toFixed(3));
      el.style.setProperty('--o', Math.max(0, Math.min(1, (.2 - d) / .08)).toFixed(2));
    });
    head.style.opacity = Math.max(0, 1 - (-cur) / (innerWidth * .35)).toFixed(2);
    prog.style.width = (D ? (-cur / D) * 100 : 0) + '%';
    if (best !== active) {
      active = best;
      cat.textContent = dishes[best].dataset.cat;
      count.textContent = `${pad(best + 1)} / ${pad(dishes.length)}`;
    }
  }
  function loop() {
    cur += (tgt - cur) * (RM ? 1 : .12);
    if (Math.abs(tgt - cur) < .3) cur = tgt;
    paint();
    raf = cur !== tgt ? requestAnimationFrame(loop) : 0;
  }
  function onScroll() {
    onHead();
    tgt = target();
    if (!raf) raf = requestAnimationFrame(loop);
  }
  addEventListener('scroll', onScroll, { passive: true });
  let rt; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(layout, 120); });
  let loaded = 0;
  dishes.forEach(el => {
    const img = el.querySelector('img');
    if (img.complete) loaded++; else img.addEventListener('load', () => { if (++loaded === dishes.length) layout(); }, { once: true });
  });
  layout(); onHead();
  addEventListener('load', layout);

  /* ---------- Réservation (démo, rien n'est envoyé) ---------- */
  const rd = $('#rd'), svc = $('#svc'), rh = $('#rh'), msg = $('#msg');
  let n = 2, service = '';
  rd.min = todayK;
  const firstOpen = Object.keys(H).find(k => k >= todayK && !H[k].off && !H[k].full);
  rd.value = firstOpen || todayK;

  function servicesFor(k) {
    const h = H[k];
    if (!h) return { m: MIDI, s: SOIR, guess: true };
    return h;
  }
  function fillSvc() {
    const h = servicesFor(rd.value);
    svc.innerHTML = '';
    msg.textContent = ''; msg.className = 'msg';
    [['m', 'Midi'], ['s', 'Soir']].forEach(([id, lab]) => {
      const b = document.createElement('button');
      b.type = 'button'; b.textContent = lab; b.dataset.s = id;
      b.disabled = !h[id] || !!h.off;
      b.setAttribute('aria-pressed', 'false');
      b.addEventListener('click', () => { service = id; mark(); fillTimes(); });
      svc.appendChild(b);
    });
    if (h.off) { service = ''; msg.textContent = 'Le restaurant est fermé ce jour-là.'; msg.className = 'msg err'; }
    else if (h.full) { service = 's'; msg.textContent = 'Le menu de la Saint-Sylvestre est complet.'; msg.className = 'msg err'; }
    else service = h[service] ? service : (h.s && !h.m ? 's' : 'm');
    mark(); fillTimes();
  }
  function mark() { [...svc.children].forEach(b => b.setAttribute('aria-pressed', String(b.dataset.s === service))); }
  function fillTimes() {
    const h = servicesFor(rd.value);
    rh.innerHTML = '';
    const r = service && !h.off ? h[service] : null;
    if (!r) { rh.disabled = true; return; }
    rh.disabled = false;
    for (let t = r[0]; t <= r[1] - 30; t += 15) {
      const o = document.createElement('option'); o.value = t; o.textContent = hm(t); rh.appendChild(o);
    }
  }
  rd.addEventListener('change', fillSvc);
  $('#qm').addEventListener('click', () => { n = Math.max(1, n - 1); $('#qn').textContent = n; });
  $('#qp').addEventListener('click', () => { n = Math.min(30, n + 1); $('#qn').textContent = n; });
  $('#reserver').addEventListener('submit', e => {
    e.preventDefault();
    const h = servicesFor(rd.value);
    const name = $('#rn').value.trim();
    msg.className = 'msg err';
    if (!rd.value || h.off) { msg.textContent = 'Choisissez un jour d\'ouverture.'; return; }
    if (h.full) { msg.textContent = 'Le menu de la Saint-Sylvestre est complet.'; return; }
    if (name.length < 2) { msg.textContent = 'Indiquez votre nom.'; $('#rn').focus(); return; }
    msg.className = 'msg';
    msg.textContent = `Demande prête : ${n} personne${n > 1 ? 's' : ''}, ${dayTxt(fromKey(rd.value))} à ${hm(+rh.value)}${$('#rf').checked ? ', avec une cible de fléchettes' : ''}. Démonstration : rien n'est envoyé.`;
  });
  fillSvc();

  /* ---------- Barre mobile ---------- */
  const mbar = $('#mbar');
  const seen = new Set();
  const io = new IntersectionObserver(es => {
    es.forEach(e => e.isIntersecting ? seen.add(e.target) : seen.delete(e.target));
    mbar.classList.toggle('hide', seen.size > 0);
  }, { threshold: .15 });
  io.observe($('.hero')); io.observe($('#reserver'));
})();
