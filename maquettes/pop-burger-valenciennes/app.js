(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Paris time + hours ---------- */
  function paris() {
    const p = Object.fromEntries(new Intl.DateTimeFormat('fr-FR', {
      timeZone: 'Europe/Paris', weekday: 'short', hour: 'numeric', minute: 'numeric', hour12: false
    }).formatToParts(new Date()).map(x => [x.type, x.value]));
    const wd = { 'dim.': 0, 'lun.': 1, 'mar.': 2, 'mer.': 3, 'jeu.': 4, 'ven.': 5, 'sam.': 6 }[p.weekday];
    return { wd, min: (+p.hour % 24) * 60 + +p.minute };
  }
  const W = [[690, 900], [1080, 1380]], WE = [[690, 900], [1080, 1440]];
  const H = { 0: [], 1: W, 2: W, 3: W, 4: WE, 5: WE, 6: WE };
  const hm = m => m >= 1440 ? 'minuit' : `${Math.floor(m / 60)}h${m % 60 ? String(m % 60).padStart(2, '0') : ''}`;
  function nextOpen(t) {
    for (let k = 0; k < 7; k++) {
      const d = (t.wd + k) % 7;
      const s = H[d].find(([a]) => k > 0 || a > t.min);
      if (s) return { k, d, a: s[0] };
    }
  }
  const DAYN = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'];
  function status() {
    const t = paris();
    const cur = H[t.wd].find(([a, b]) => t.min >= a && t.min < b);
    const el = $('#status'), tx = $('#statusText');
    el.classList.toggle('is-open', !!cur);
    if (cur) tx.textContent = `Ouvert, jusqu'à ${hm(cur[1])}`;
    else {
      const n = nextOpen(t);
      tx.textContent = n.k === 0 ? `Fermé, ouvre à ${hm(n.a)}` : n.k === 1 ? `Fermé, ouvre demain à ${hm(n.a)}` : `Fermé, ouvre ${DAYN[n.d]} à ${hm(n.a)}`;
    }
    $$('#hours tr').forEach(tr => tr.classList.toggle('is-today', +tr.dataset.d === t.wd));
  }
  status();
  setInterval(status, 60000);

  /* ---------- Signature : la cuisine en 5 images ---------- */
  const film = $('#cuisine'), frames = $$('#frame img'), caps = $$('#caps li');
  const fNo = $('#fNo'), fBar = $('#fBar');
  const N = frames.length;
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const ease = x => 1 - Math.pow(1 - x, 3);
  let active = -1;
  function filmTick() {
    const r = film.getBoundingClientRect();
    const total = film.offsetHeight - innerHeight;
    const p = clamp(-r.top / total, 0, 1) * N; // 0..N
    let on = 0;
    frames.forEach((img, k) => {
      const rv = k === 0 ? 1 : clamp((p - k + 0.32) / 0.32, 0, 1);
      const e = ease(rv);
      const drift = clamp(p - k, 0, 1);
      if (!reduce) {
        img.style.clipPath = `inset(${((1 - e) * 100).toFixed(2)}% 0 0 0)`;
        img.style.transform = `scale(${(1.12 - 0.07 * e - 0.05 * drift).toFixed(4)})`;
      } else {
        img.style.clipPath = rv >= .5 ? 'inset(0)' : 'inset(100% 0 0 0)';
        img.style.transform = 'none';
      }
      if (rv >= 0.5) on = k;
    });
    if (on !== active) {
      active = on;
      caps.forEach((c, k) => c.classList.toggle('is-on', k === on));
      fNo.textContent = String(on + 1).padStart(2, '0');
    }
    fBar.style.width = `${clamp(p / N, 0.04, 1) * 100}%`;
  }
  let raf = 0;
  const onScroll = () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; filmTick(); headerTick(); }); };
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', onScroll);

  /* ---------- Carte ---------- */
  const MENU = {
    burgers: [
      ['big-pop', 'Big Pop', '2 steaks de 45 g pur bœuf, salade, concombres et cheddar.'],
      ['double', 'Cheeseburger double', 'Deux steaks dans ton cheeseburger, et du cheddar qui coule.'],
      ['smash', 'Smash burger', 'Du steak goûteux, du fromage dégoulinant et un pain bien moelleux.']
    ],
    poulet: [
      ['bucket', 'Le bucket', '« Ce bucket ? Il est à MOI ! » Du poulet frit, doré et croustillant.'],
      ['tenders', 'Tenders', 'Des aiguillettes de poulet panées, à partager ou pas.'],
      ['wings', 'Wings', 'Des ailes de poulet frit, avec la sauce de ton choix.'],
      ['partage', 'Menu partagé', '« Menu partagé = bon moment assuré. » Du poulet frit, des frites et les sauces au milieu.']
    ],
    wraps: [
      ['wrap', 'Wrap poulet frit', 'Poulet frit, salade et tomates fraîches dans une tortilla toastée.'],
      ['wrap-menu', 'Menu wrap', 'Ton wrap avec ses frites et sa sauce, en un clin d’œil.']
    ],
    salades: [
      ['salade', 'Salade chicken', 'Pour les clean girls (et ceux qui aiment la salade tout simplement).']
    ]
  };
  const grid = $('#grid');
  function showFam(f) {
    $$('.tabs button').forEach(b => b.setAttribute('aria-selected', String(b.dataset.f === f)));
    grid.innerHTML = MENU[f].map(([img, name, desc]) => `
      <li class="card">
        <div class="card__img"><img src="img/${img}.webp" alt="${name}" width="800" height="658" loading="lazy" decoding="async"></div>
        <div class="card__body"><h3>${name}</h3><p>${desc}</p><button class="card__add" type="button" data-pick="${name}">Je le commande →</button></div>
      </li>`).join('');
    if (!reduce) $$('.card', grid).forEach((li, i) => li.animate(
      [{ opacity: 0, transform: 'translateY(16px)' }, { opacity: 1, transform: 'none' }],
      { duration: 420, delay: i * 60, easing: 'cubic-bezier(.2,.7,.2,1)', fill: 'backwards' }));
  }
  $$('.tabs button').forEach(b => b.addEventListener('click', () => showFam(b.dataset.f)));
  showFam('burgers');
  grid.addEventListener('click', e => {
    const b = e.target.closest('[data-pick]');
    if (!b) return;
    plat.value = b.dataset.pick;
    $('#commander').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
    if (!reduce) plat.animate([{ boxShadow: '0 0 0 0 rgba(227,38,46,.6)' }, { boxShadow: '0 0 0 10px rgba(227,38,46,0)' }], { duration: 900, delay: 500 });
  });

  /* ---------- Milkshakes ---------- */
  const shake = $('#shakes'), note = $('#shakeNote');
  const NOTES = {
    caramel: 'Chantilly, coulis caramel sur la paroi du gobelet.',
    fraise: 'Chantilly, coulis fraise sur la paroi du gobelet.'
  };
  function setShake(s) {
    shake.dataset.s = s;
    $$('.pick button').forEach(b => b.setAttribute('aria-checked', String(b.dataset.s === s)));
    note.textContent = NOTES[s];
  }
  $$('.pick button').forEach(b => b.addEventListener('click', () => setShake(b.dataset.s)));
  setShake('caramel');

  /* ---------- Commande (démo) ---------- */
  const plat = $('#plat');
  Object.entries({ burgers: 'Burgers', poulet: 'Poulet frit', wraps: 'Wraps', salades: 'Salades' }).forEach(([k, label]) => {
    const g = document.createElement('optgroup');
    g.label = label;
    MENU[k].forEach(([, n]) => g.appendChild(new Option(n, n)));
    plat.appendChild(g);
  });
  const slots = $('#slots');
  function buildSlots() {
    $$('label, .none', slots).forEach(n => n.remove());
    const t = paris();
    let list = [], when = "aujourd'hui", day = t.wd;
    H[t.wd].forEach(([a, b]) => { for (let m = Math.ceil(Math.max(a + 15, t.min + 20) / 15) * 15; m <= b - 15; m += 15) list.push(m); });
    if (!list.length) {
      const n = nextOpen({ wd: t.wd, min: 1440 });
      day = n.d;
      when = n.k === 1 ? 'demain' : DAYN[day];
      H[day].forEach(([a, b]) => { for (let m = a + 15; m <= b - 15; m += 15) list.push(m); });
      const p = document.createElement('p');
      p.className = 'none';
      p.textContent = `Plus de créneau aujourd'hui : voici ceux de ${when}.`;
      slots.appendChild(p);
    }
    list.slice(0, 8).forEach((m, i) => {
      const l = document.createElement('label');
      l.innerHTML = `<input type="radio" name="slot" value="${when} à ${hm(m)}" ${i === 0 ? 'checked' : ''}><span>${hm(m)}</span>`;
      slots.appendChild(l);
    });
  }
  buildSlots();
  const form = $('#order'), err = $('#err'), ticket = $('#ticket');
  const body = () => $$('fieldset, .field, button[type=submit], .kiosk__demo', form);
  form.addEventListener('submit', e => {
    e.preventDefault();
    err.textContent = '';
    if (form.site.value) return;
    const name = form.prenom.value.trim();
    if (name.length < 2) { err.textContent = 'Ton prénom, pour qu’on t’appelle au comptoir.'; form.prenom.focus(); return; }
    const size = form.querySelector('input[name=size]:checked').value;
    const sh = form.querySelector('input[name=shake]:checked').value;
    const slot = form.querySelector('input[name=slot]:checked');
    $('#tno').textContent = String(100 + Math.floor(Math.random() * 900));
    $('#tline').textContent = `${plat.value} · ${size}${sh ? ' + ' + sh : ''} · ${name.slice(0, 30)}, à retirer ${slot ? slot.value : 'dès que possible'}`;
    body().forEach(n => n.hidden = true);
    ticket.hidden = false;
    if (!reduce) ticket.animate([{ transform: 'translateY(-24px)', clipPath: 'inset(0 0 100% 0)' }, { transform: 'none', clipPath: 'inset(0 0 0 0)' }], { duration: 700, easing: 'cubic-bezier(.2,.7,.2,1)' });
  });
  $('#again').addEventListener('click', () => {
    form.reset();
    ticket.hidden = true;
    body().forEach(n => n.hidden = false);
    buildSlots();
  });

  /* ---------- header + mobile bar ---------- */
  const top = $('#top'), mbar = $('#mbar'), hero = $('#accueil'), ord = $('#commander'), fl = $('#cuisine'), shk = $('#shakes');
  function headerTick() {
    const hb = hero.getBoundingClientRect(), ob = ord.getBoundingClientRect(), fb = fl.getBoundingClientRect();
    top.classList.toggle('is-solid', hb.bottom < 80);
    mbar.classList.toggle('is-hidden', hb.bottom > innerHeight * .4 || (ob.top < innerHeight && ob.bottom > 0) || (fb.top < 1 && fb.bottom > innerHeight) || (shk.getBoundingClientRect().top < innerHeight * .8 && shk.getBoundingClientRect().bottom > innerHeight * .3));
  }
  filmTick(); headerTick();
})();
