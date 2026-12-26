(() => {
  const $ = s => document.querySelector(s);
  const OPEN = 7, CLOSE = 20;
  const CLOSED_DATES = ['2026-12-31', '2027-01-01'];

  const MOMENTS = [
    { from: 7, to: 8.5, label: '7h', range: '7h – 8h30', title: 'La première fournée',
      now: 'La première fournée sort du four.',
      text: 'Baguettes de tradition, croissants, pains au chocolat et brioche feuilletée, tout juste sortis du fournil.',
      pics: [['090', 'Baguettes de tradition'], ['095', 'Pains au chocolat'], ['080', 'Viennoiseries']] },
    { from: 8.5, to: 11.5, label: '8h30', range: '8h30 – 11h30', title: 'Petit-déjeuner et brunch, sur place',
      now: 'Café, croissant et jus pressé en terrasse.',
      text: 'La formule petit-déjeuner brunch : tartines de pain au levain, œufs brouillés, bacon, jus d\'orange pressé du matin. En salle ou en terrasse, rue piétonne.',
      pics: [['088', 'Croissant et café'], ['056', 'Formule brunch'], ['017', 'Table du matin']] },
    { from: 11.5, to: 15.5, label: '11h30', range: '11h30 – 15h30', title: 'Le midi, côté snacking',
      now: 'Sandwichs, bagels et soupe maison pour le midi.',
      text: 'Sandwichs sur pain maison, bagels, New York roll salé, plats chauds et soupe maison du jour à 4,20 €. Sur place ou à emporter.',
      pics: [['084', 'Sandwichs'], ['086', 'Bagel'], ['006', 'Soupe maison']] },
    { from: 15.5, to: 18, label: '15h30', range: '15h30 – 18h', title: 'L\'heure du goûter',
      now: 'Cheesecake, New York rolls et cookies pour le goûter.',
      text: 'Cheesecakes, New York rolls, cookies, brownies et la tarte pistache-Nutella que nos clients réclament.',
      pics: [['019', 'Cheesecake'], ['089', 'New York rolls'], ['087', 'Cookie brownie']] },
    { from: 18, to: 20, label: '18h', range: '18h – 20h', title: 'Le pain du soir, jusqu\'à 20h',
      now: 'Il reste du pain au levain pour ce soir.',
      text: 'Vous finissez tard ? Nous aussi. Pains au levain, pain pomme-noisette et baguettes jusqu\'à 20h, du lundi au vendredi.',
      pics: [['041', 'Pain au levain'], ['050', 'Pain grigné'], ['046', 'Mie au levain']] }
  ];

  const paris = () => {
    const p = Object.fromEntries(new Intl.DateTimeFormat('fr-FR', { timeZone: 'Europe/Paris', weekday: 'short', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' })
      .formatToParts(new Date()).map(x => [x.type, x.value]));
    const days = { 'dim.': 0, 'lun.': 1, 'mar.': 2, 'mer.': 3, 'jeu.': 4, 'ven.': 5, 'sam.': 6 };
    return { d: days[p.weekday], h: +p.hour, m: +p.minute, iso: `${p.year}-${p.month}-${p.day}` };
  };
  const isOpenDay = (d, iso) => d >= 1 && d <= 5 && !CLOSED_DATES.includes(iso);
  const fmt = h => { const H = Math.floor(h), M = Math.round((h - H) * 60); return `${H} h ${String(M).padStart(2, '0')}`; };
  const momentAt = h => MOMENTS.find(m => h >= m.from && h < m.to) || MOMENTS[MOMENTS.length - 1];
  const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

  function nextOpening(t) {
    const names = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'];
    const base = new Date(t.iso + 'T12:00:00');
    for (let i = 0; i < 10; i++) {
      const dt = new Date(base); dt.setDate(base.getDate() + i);
      const iso = dt.toISOString().slice(0, 10), d = dt.getDay();
      if (!isOpenDay(d, iso)) continue;
      if (i === 0 && t.h + t.m / 60 >= OPEN) continue;
      return i === 0 ? 'ce matin à 7 h' : i === 1 ? 'demain à 7 h' : `${names[d]} à 7 h`;
    }
    return 'bientôt';
  }

  /* ---------- hero ---------- */
  const dusk = $('#dusk'), shade = $('#shade'), clock = $('#clock'), now = $('#now'), counter = $('#counter');
  const ruler = $('#ruler'), knob = $('#knob'), knobT = $('#knobT'), reset = $('#reset');
  let shown = null, live = true;

  function renderCounter(m) {
    if (shown === m) return; shown = m;
    counter.innerHTML = m.pics.map(([f, c]) => `<figure><img src="img/${f}.webp" alt="${c}" width="86" height="86"><figcaption>${c}</figcaption></figure>`).join('');
  }
  function setHour(h, { closedNote = '' } = {}) {
    h = Math.min(CLOSE, Math.max(OPEN, h));
    const m = momentAt(h === CLOSE ? CLOSE - 0.01 : h);
    dusk.style.opacity = smooth(15.5, 19.2, h).toFixed(3);
    shade.style.background = closedNote
      ? 'linear-gradient(90deg,rgba(5,5,10,.72),rgba(5,5,10,.4) 60%),linear-gradient(180deg,rgba(0,0,0,.3),rgba(5,4,3,.8))'
      : '';
    clock.textContent = closedNote ? closedNote.split('|')[0] : fmt(h);
    now.textContent = closedNote ? closedNote.split('|')[1] : m.now;
    renderCounter(m);
    const pct = (h - OPEN) / (CLOSE - OPEN) * 100;
    knob.style.left = pct + '%';
    knobT.textContent = fmt(h).replace(' h 00', ' h');
    ruler.setAttribute('aria-valuenow', h.toFixed(2));
    ruler.setAttribute('aria-valuetext', fmt(h));
    document.querySelectorAll('.slot').forEach((el, i) => el.classList.toggle('cur', MOMENTS[i] === m && live && !closedNote));
  }
  function goLive() {
    live = true; reset.classList.remove('on');
    const t = paris(), h = t.h + t.m / 60;
    if (isOpenDay(t.d, t.iso) && h >= OPEN && h < CLOSE) setHour(h);
    else setHour(CLOSE, { closedNote: `${String(t.h).padStart(2, '0')} h ${String(t.m).padStart(2, '0')}|La boutique est fermée. On rallume le four ${nextOpening(t)}.` });
  }
  function fromX(x) {
    const r = ruler.getBoundingClientRect();
    const raw = OPEN + Math.min(1, Math.max(0, (x - r.left) / r.width)) * (CLOSE - OPEN);
    return Math.round(raw * 4) / 4;
  }
  function manual(h) { live = false; reset.classList.add('on'); setHour(h); }

  let drag = false;
  ruler.addEventListener('pointerdown', e => { e.preventDefault(); ruler.focus({ preventScroll: true }); drag = true; ruler.setPointerCapture(e.pointerId); manual(fromX(e.clientX)); });
  ruler.addEventListener('pointermove', e => { if (drag) manual(fromX(e.clientX)); });
  ['pointerup', 'pointercancel'].forEach(t => ruler.addEventListener(t, () => drag = false));
  ruler.addEventListener('keydown', e => {
    const cur = +ruler.getAttribute('aria-valuenow');
    const step = { ArrowRight: .25, ArrowUp: .25, ArrowLeft: -.25, ArrowDown: -.25, PageUp: 1, PageDown: -1 }[e.key];
    if (step) { e.preventDefault(); manual(cur + step); }
    if (e.key === 'Home') { e.preventDefault(); manual(OPEN); }
    if (e.key === 'End') { e.preventDefault(); manual(CLOSE); }
  });
  reset.addEventListener('click', goLive);

  /* ---------- board ---------- */
  const board = $('#board');
  board.innerHTML = MOMENTS.map((m, i) => `
    <li class="slot">
      <div class="h">${m.label}<small>${m.range}</small></div>
      <div><h3>${m.title}</h3><p>${m.text}</p><span class="tag">En ce moment</span><br><button class="pick" type="button" data-i="${i}">Voir la boutique à ${m.label}</button></div>
      <div class="pics">${m.pics.map(([f, c]) => `<img src="img/${f}.webp" alt="${c}" loading="lazy" width="400" height="400">`).join('')}</div>
    </li>`).join('');
  board.addEventListener('click', e => {
    const b = e.target.closest('.pick'); if (!b) return;
    const m = MOMENTS[+b.dataset.i];
    manual(m.from + (m.to - m.from) / 2);
    $('#hero').scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  });

  /* ---------- status + hours ---------- */
  function status() {
    const t = paris(), h = t.h + t.m / 60, el = $('#status');
    const open = isOpenDay(t.d, t.iso) && h >= OPEN && h < CLOSE;
    el.classList.toggle('open', open);
    el.querySelector('span').textContent = open ? 'Ouvert · jusqu\'à 20 h' : `Fermé · réouverture ${nextOpening(t)}`;
    document.querySelectorAll('#hours tr').forEach(r => r.classList.toggle('today', +r.dataset.d === t.d));
  }

  /* ---------- galette form (démo) ---------- */
  const gday = $('#gday'), ghour = $('#ghour');
  (function fillDays() {
    const t = paris(), start = new Date(Math.max(new Date(t.iso + 'T12:00:00'), new Date('2027-01-04T12:00:00')));
    const fmtD = new Intl.DateTimeFormat('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' });
    let n = 0;
    for (let i = 0; n < 10 && i < 30; i++) {
      const dt = new Date(start); dt.setDate(start.getDate() + i);
      const iso = dt.toISOString().slice(0, 10);
      if (!isOpenDay(dt.getDay(), iso)) continue;
      const o = document.createElement('option'); o.value = iso; o.textContent = fmtD.format(dt); gday.append(o); n++;
    }
    for (let h = 7.5; h <= 19.5; h += .5) {
      const o = document.createElement('option'); o.value = h; o.textContent = fmt(h).replace(' h 00', ' h'); ghour.append(o);
    }
    ghour.value = '17';
  })();
  $('#gform').addEventListener('submit', e => {
    e.preventDefault();
    const f = e.target, out = $('#gout');
    if (f.site.value) return;
    const nom = f.nom.value.trim(), tel = f.tel.value.replace(/[^\d+]/g, '');
    if (nom.length < 2) { out.className = 'out err'; out.textContent = 'Indiquez votre nom.'; f.nom.focus(); return; }
    if (!/^(\+33|0)\d{9}$/.test(tel)) { out.className = 'out err'; out.textContent = 'Le numéro de téléphone semble incomplet.'; f.tel.focus(); return; }
    out.className = 'out ok';
    out.textContent = `Démonstration : galette ${f.parts.value} parts pour ${gday.selectedOptions[0].textContent} à ${ghour.selectedOptions[0].textContent}, au nom de ${nom}. Rien n'a été envoyé.`;
  });

  goLive(); status();
  setInterval(() => { status(); if (live) goLive(); }, 30000);
})();
