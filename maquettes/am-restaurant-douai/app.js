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

  /* ---------- Vitrine des plats : un plat par palier de défilement ---------- */
  const show = $('#plats'), D = JSON.parse($('#dishes').textContent);
  const plates = [...document.querySelectorAll('.plate')], railB = [...document.querySelectorAll('#rail button')];
  const word = $('#word'), sn = $('#sn'), sname = $('#sname'), sdesc = $('#sdesc'), sprice = $('#sprice');
  let cur = 0;
  function setDish(i) {
    if (i === cur) return;
    const prev = cur; cur = i;
    plates[prev].classList.remove('on'); plates[prev].classList.add('out');
    setTimeout(() => plates[prev].classList.remove('out'), 900);
    plates[i].classList.add('on');
    const d = D[i];
    show.style.setProperty('--acc', d.c);
    sn.textContent = pad(i + 1);
    sname.innerHTML = `${d.n1} <em>${d.n2}</em>`;
    sdesc.textContent = d.d;
    sprice.textContent = d.p + ' €';
    word.textContent = d.w;
    [sname, sdesc, sprice].forEach(el => { el.classList.remove('swap'); void el.offsetWidth; el.classList.add('swap'); });
    railB.forEach((b, k) => b.classList.toggle('on', k === i));
  }
  show.style.setProperty('--acc', D[0].c); railB[0].classList.add('on');
  function onShow() {
    const r = show.getBoundingClientRect(), span = show.offsetHeight - innerHeight;
    const p = Math.min(1, Math.max(0, -r.top / span));
    const f = p * D.length, i = Math.min(D.length - 1, Math.floor(f));
    setDish(i);
    const local = f - i;
    if (!RM) {
      word.style.setProperty('--wx', ((0.5 - local) * 18).toFixed(2) + 'vw');
      plates[cur].style.setProperty('--r', ((local - .5) * 40).toFixed(1) + 'deg');
    }
  }
  railB.forEach((b, k) => b.addEventListener('click', () => {
    const span = show.offsetHeight - innerHeight;
    scrollTo({ top: show.offsetTop + span * (k + .5) / D.length, behavior: RM ? 'auto' : 'smooth' });
  }));

  /* ---------- Salle : léger parallaxe ---------- */
  const band = $('.fbg-band'), bg = band.querySelector('.bg'), fls = [...band.querySelectorAll('.fl')];
  function onBand() {
    if (RM) return;
    const r = band.getBoundingClientRect();
    if (r.bottom < 0 || r.top > innerHeight) return;
    const k = (r.top + r.height / 2 - innerHeight / 2) / innerHeight;
    bg.style.setProperty('--py', (k * -40).toFixed(1) + 'px');
    fls.forEach((f, j) => f.style.setProperty('--fy', (k * (90 + j * 60)).toFixed(1) + 'px'));
  }

  /* ---------- Récit qui s'allume mot par mot ---------- */
  const story = $('#story');
  const parts = [];
  [...story.childNodes].forEach(n => {
    if (n.nodeType === 3) {
      const frag = document.createDocumentFragment();
      n.textContent.split(/(\s+)/).forEach(t => {
        if (!t) return;
        if (/^\s+$/.test(t)) { frag.appendChild(document.createTextNode(t)); return; }
        const sp = document.createElement('span'); sp.className = 'w'; sp.textContent = t; frag.appendChild(sp); parts.push(sp);
      });
      n.replaceWith(frag);
    } else parts.push(n);
  });
  function onStory() {
    const r = story.getBoundingClientRect();
    const p = Math.min(1, Math.max(0, (innerHeight * .78 - r.top) / (r.height + innerHeight * .25)));
    const n = RM ? parts.length : Math.round(p * parts.length);
    parts.forEach((el, k) => el.classList.toggle('lit', k < n));
  }

  /* ---------- Carte : aperçu photo au survol ---------- */
  const peek = $('#peek');
  if (matchMedia('(hover:hover) and (pointer:fine)').matches) {
    document.querySelectorAll('.grp li[data-img]').forEach(li => {
      li.addEventListener('mouseenter', () => { peek.src = li.dataset.img; peek.classList.add('on'); });
      li.addEventListener('mouseleave', () => peek.classList.remove('on'));
    });
    let lx = 0;
    addEventListener('mousemove', e => {
      peek.style.setProperty('--x', (e.clientX + 24) + 'px');
      peek.style.setProperty('--y', (e.clientY - 140) + 'px');
      peek.style.setProperty('--rt', Math.max(-8, Math.min(8, (e.clientX - lx) * .4)).toFixed(1) + 'deg');
      lx = e.clientX;
    }, { passive: true });
  }

  let tick = 0;
  function onScroll() {
    if (tick) return;
    tick = requestAnimationFrame(() => { tick = 0; onHead(); onShow(); onBand(); onStory(); });
  }
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', onScroll);
  onHead(); onShow(); onBand(); onStory();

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
  io.observe($('.show-pin')); io.observe($('#reserver'));
})();
