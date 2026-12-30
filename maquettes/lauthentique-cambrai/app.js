(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const PAIN = "Pain artisanal d'une boulangerie locale";
  const BAG = "Baguette d'une boulangerie locale";
  const FRITES = "Frites fraîches d'un producteur local";
  const DAYS = [
    ['Hamburger', 'Cheeseburger', [PAIN, 'Steak haché 100 % pur bœuf', 'Morceaux de cheddar']],
    ['Sandwich', 'Kebab', [BAG, 'Viande de kebab de qualité', 'Crudités finement découpées']],
    ['Assiette', 'Brochette de bœuf', [FRITES, 'Brochette 100 % pur bœuf', 'Crudités']],
    ['Pain pizza', 'Jambon', [BAG, 'Jambon 100 % pur porc', 'Mozzarella fondue']],
    ['Hamburger', 'Signature bœuf', [PAIN, 'Steak haché 100 % pur bœuf', 'Morceaux de maroilles']],
    ['Sandwich', 'Steak & maroilles', [BAG, 'Steak haché 100 % pur bœuf', 'Généreux morceaux de maroilles']],
    ['Assiette', 'Saucisse', [FRITES, 'Saucisses 100 % pur porc', 'Crudités']],
    ['Pain pizza', 'Chorizo, poivron, merguez', [BAG, 'Merguez et chorizo', 'Morceaux de poivron']],
    ['Hamburger', 'Signature poulet', [PAIN, 'Poulet pané', 'Maroilles']],
    ['Sandwich', 'Mexicanos', [BAG, 'Mexicanos', 'Portion généreuse de sauce']],
    ['Assiette', 'Fricadelle', [FRITES, 'Fricadelles', 'Crudités']],
    ['Pain pizza', 'Maroilles', [BAG, 'Maroilles fondu', 'Sauce tomate']],
    ['Hamburger', 'XXL steak bacon', [PAIN, 'Steak haché 100 % pur bœuf', 'Morceaux de bacon']],
    ['Sandwich', 'Cervelas', [BAG, 'Cervelas', 'Portion généreuse de sauce']],
    ['Assiette', 'Brochette de poulet', [FRITES, 'Brochette de poulet', 'Crudités']],
    ['Pain pizza', 'Chèvre', [BAG, 'Chèvre fondu', 'Sauce tomate']],
    ['Hamburger', 'Authentique maroilles', [PAIN, 'Steak haché 100 % pur bœuf', 'Morceaux de maroilles']],
  ].map(([fam, flavor, list], i) => ({ day: i + 1, fam, flavor, list, img: `img/j${String(i + 1).padStart(2, '0')}.webp` }));

  /* ---------- Paris time ---------- */
  function paris() {
    const p = Object.fromEntries(new Intl.DateTimeFormat('fr-FR', {
      timeZone: 'Europe/Paris', year: 'numeric', month: 'numeric', day: 'numeric',
      hour: 'numeric', minute: 'numeric', weekday: 'short', hour12: false
    }).formatToParts(new Date()).map(x => [x.type, x.value]));
    const wd = { 'dim.': 0, 'lun.': 1, 'mar.': 2, 'mer.': 3, 'jeu.': 4, 'ven.': 5, 'sam.': 6 }[p.weekday];
    return { y: +p.year, m: +p.month, d: +p.day, wd, min: (+p.hour % 24) * 60 + +p.minute };
  }
  const H = {
    1: [[690, 855], [1110, 1275]], 2: [[690, 840], [1110, 1275]], 3: [[690, 855], [1110, 1290]],
    4: [[690, 855], [1110, 1290]], 5: [[690, 855], [1110, 1335]], 6: [[660, 870], [1110, 1335]],
    0: [[660, 870], [1110, 1290]]
  };
  const hm = m => `${Math.floor(m / 60)}h${String(m % 60).padStart(2, '0')}`;

  /* ---------- status + hours ---------- */
  function status() {
    const t = paris();
    const today = H[t.wd];
    const cur = today.find(([a, b]) => t.min >= a && t.min < b);
    const el = $('#status'), tx = $('#statusText');
    if (cur) {
      el.classList.add('is-open');
      tx.textContent = `Ouvert, jusqu'à ${hm(cur[1])}`;
    } else {
      el.classList.remove('is-open');
      const next = today.find(([a]) => a > t.min);
      tx.textContent = next ? `Fermé, ouvre à ${hm(next[0])}` : `Fermé, ouvre demain à ${hm(H[(t.wd + 1) % 7][0][0])}`;
    }
    $$('#hours tr').forEach(tr => tr.classList.toggle('is-today', +tr.dataset.d === t.wd));
  }
  status();
  setInterval(status, 60000);

  /* ---------- Advent calendar ---------- */
  const t0 = paris();
  const today = t0.m === 12 ? t0.d : (t0.m === 1 ? 25 : 18);
  const opened = DAYS.filter(x => x.day < today);
  const balls = $('#balls'), hint = $('#hint');
  for (let d = 1; d <= 24; d++) {
    const li = document.createElement('li');
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'ball';
    b.dataset.day = d;
    const item = DAYS[d - 1];
    if (item && d < today) {
      b.classList.add('is-open');
      b.innerHTML = `<img src="${item.img}" alt="" loading="lazy" decoding="async"><span>${d}</span>`;
      b.setAttribute('aria-label', `${d} décembre : ${item.fam}, saveur ${item.flavor}`);
    } else if (d === today) {
      b.classList.add('is-today');
      b.innerHTML = `<span>${d}</span>`;
      b.setAttribute('aria-label', `${d} décembre : la saveur du jour`);
    } else {
      b.classList.add('is-locked');
      b.innerHTML = `<span>${d}</span>`;
      b.setAttribute('aria-label', `${d} décembre : pas encore ouvert`);
    }
    li.appendChild(b);
    balls.appendChild(li);
  }

  balls.addEventListener('click', e => {
    const b = e.target.closest('.ball');
    if (!b) return;
    const d = +b.dataset.day;
    if (b.classList.contains('is-open')) { openReveal(d, b); return; }
    b.classList.remove('shake'); void b.offsetWidth; b.classList.add('shake');
    hint.textContent = b.classList.contains('is-today')
      ? `La saveur du ${d} décembre se découvre aujourd'hui, en boutique et sur notre page.`
      : `Patience : rendez-vous le ${d} décembre pour découvrir cette saveur.`;
  });

  const rv = $('#reveal'), card = $('.reveal__card', rv);
  let cur = 0, lastBall = null;
  function fill(d) {
    const it = DAYS[d - 1];
    cur = d;
    $('#rvImg').src = it.img;
    $('#rvImg').alt = `${it.fam} saveur ${it.flavor}, visuel du ${d} décembre`;
    $('#rvDay').textContent = `${d} décembre`;
    $('#rvTitle').textContent = it.fam;
    $('#rvFlavor').textContent = `Saveur ${it.flavor}`;
    $('#rvList').innerHTML = it.list.map(x => `<li>${x}</li>`).join('');
    $('#rvPrev').disabled = d <= 1;
    $('#rvNext').disabled = d >= opened.length;
  }
  function openReveal(d, b) {
    lastBall = b;
    fill(d);
    rv.hidden = false;
    document.body.classList.add('rv-open');
    document.documentElement.style.overflow = 'hidden';
    if (!reduce && card.animate) {
      const r = b.getBoundingClientRect(), c = card.getBoundingClientRect();
      const x = r.left + r.width / 2 - c.left, y = r.top + r.height / 2 - c.top;
      card.animate([
        { clipPath: `circle(${r.width / 2}px at ${x}px ${y}px)` },
        { clipPath: `circle(${Math.hypot(c.width, c.height)}px at ${x}px ${y}px)` }
      ], { duration: 620, easing: 'cubic-bezier(.2,.7,.2,1)' });
      rv.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 250 });
    }
    $('#rvClose').focus();
  }
  function closeReveal() {
    rv.hidden = true;
    document.body.classList.remove('rv-open');
    document.documentElement.style.overflow = '';
    if (lastBall) lastBall.focus({ preventScroll: true });
  }
  function step(n) {
    const d = cur + n;
    if (d < 1 || d > opened.length) return;
    if (!reduce) {
      const box = $('.reveal__img img');
      box.animate([{ opacity: 0, transform: `translateX(${n * 24}px)` }, { opacity: 1, transform: 'none' }], { duration: 320, easing: 'ease-out' });
    }
    fill(d);
    lastBall = $(`.ball[data-day="${d}"]`);
  }
  $('#rvClose').addEventListener('click', closeReveal);
  $('#rvPrev').addEventListener('click', () => step(-1));
  $('#rvNext').addEventListener('click', () => step(1));
  rv.addEventListener('click', e => { if (e.target === rv) closeReveal(); });
  document.addEventListener('keydown', e => {
    if (rv.hidden) return;
    if (e.key === 'Escape') closeReveal();
    if (e.key === 'ArrowLeft') step(-1);
    if (e.key === 'ArrowRight') step(1);
  });
  // swipe on the reveal image (mobile)
  let sx = null;
  card.addEventListener('touchstart', e => { sx = e.touches[0].clientX; }, { passive: true });
  card.addEventListener('touchend', e => {
    if (sx === null) return;
    const dx = e.changedTouches[0].clientX - sx;
    if (Math.abs(dx) > 50) step(dx < 0 ? 1 : -1);
    sx = null;
  });

  /* ---------- Carte ---------- */
  const BASE = {
    'Hamburger': "Un pain artisanal d'une boulangerie locale et un steak haché 100 % pur bœuf.",
    'Sandwich': "Une baguette d'une boulangerie locale, garnie et servie avec frites.",
    'Pain pizza': "Une baguette d'une boulangerie locale, gratinée comme une pizza.",
    'Assiette': "Des frites fraîches d'un producteur local et des crudités finement découpées."
  };
  const menu = $('#menu'), base = $('#base');
  function showFam(f) {
    $$('.tabs button').forEach(b => b.setAttribute('aria-selected', String(b.dataset.f === f)));
    base.textContent = BASE[f];
    const items = DAYS.filter(x => x.fam === f);
    menu.innerHTML = items.map(x => `
      <li class="dish">
        <div class="dish__img"><img src="${x.img}" alt="${x.fam} saveur ${x.flavor}" loading="lazy" decoding="async" width="800" height="500"></div>
        <div class="dish__body"><h3>${x.flavor}</h3><p>${x.list.slice(1).join(' · ')}</p></div>
      </li>`).join('');
    if (!reduce) $$('.dish', menu).forEach((li, i) => li.animate(
      [{ opacity: 0, transform: 'translateY(12px)' }, { opacity: 1, transform: 'none' }],
      { duration: 380, delay: i * 50, easing: 'ease-out', fill: 'backwards' }));
  }
  $$('.tabs button').forEach(b => b.addEventListener('click', () => showFam(b.dataset.f)));
  showFam('Hamburger');

  /* ---------- Order (demo) ---------- */
  const plat = $('#plat');
  ['Hamburger', 'Sandwich', 'Pain pizza', 'Assiette'].forEach(f => {
    const g = document.createElement('optgroup');
    g.label = f === 'Pain pizza' ? 'Pains pizza' : f + 's';
    DAYS.filter(x => x.fam === f).forEach(x => g.appendChild(new Option(`${f}, saveur ${x.flavor.toLowerCase()}`, `${f}, saveur ${x.flavor.toLowerCase()}`)));
    plat.appendChild(g);
  });
  const slots = $('#slots');
  function buildSlots() {
    $$('label, .none', slots).forEach(n => n.remove());
    const t = paris();
    let list = [], when = "aujourd'hui";
    const from = t.min + 20;
    H[t.wd].forEach(([a, b]) => { for (let m = Math.ceil(Math.max(a + 15, from) / 15) * 15; m <= b - 15; m += 15) list.push(m); });
    if (!list.length) {
      when = 'demain';
      H[(t.wd + 1) % 7].forEach(([a, b]) => { for (let m = a + 15; m <= b - 15; m += 15) list.push(m); });
      const p = document.createElement('p');
      p.className = 'none';
      p.textContent = "Plus de créneau aujourd'hui : voici ceux de demain.";
      slots.appendChild(p);
    }
    list.slice(0, 10).forEach((m, i) => {
      const l = document.createElement('label');
      l.innerHTML = `<input type="radio" name="slot" value="${when} à ${hm(m)}" ${i === 0 ? 'checked' : ''}><span>${hm(m)}</span>`;
      slots.appendChild(l);
    });
  }
  buildSlots();

  const form = $('#order'), err = $('#err'), ticket = $('#ticket');
  form.addEventListener('submit', e => {
    e.preventDefault();
    err.textContent = '';
    if (form.site.value) return; // honeypot
    const name = form.prenom.value.trim();
    if (name.length < 2) { err.textContent = 'Indiquez votre prénom pour que l’on vous appelle au comptoir.'; form.prenom.focus(); return; }
    const slot = form.querySelector('input[name=slot]:checked');
    const no = String(100 + Math.floor(Math.random() * 900));
    $('#tno').textContent = `Commande n° ${no}`;
    $('#tline').textContent = `${plat.value} · ${name.slice(0, 30)} · à retirer ${slot ? slot.value : 'dès que possible'}`;
    $$('.field, #slots, button[type=submit], .order__demo', form).forEach(n => n.hidden = true);
    ticket.hidden = false;
    if (!reduce) ticket.animate([{ transform: 'translateY(-30px)', clipPath: 'inset(0 0 100% 0)' }, { transform: 'none', clipPath: 'inset(0 0 0 0)' }], { duration: 700, easing: 'cubic-bezier(.2,.7,.2,1)' });
  });
  $('#again').addEventListener('click', () => {
    form.reset();
    ticket.hidden = true;
    $$('.field, #slots, button[type=submit], .order__demo', form).forEach(n => n.hidden = false);
    buildSlots();
  });

  /* ---------- header + mobile bar ---------- */
  const top = $('#top'), mbar = $('#mbar');
  const hero = $('#accueil'), emp = $('#emporter');
  const vis = new Map();
  const io = new IntersectionObserver(es => {
    es.forEach(x => vis.set(x.target, x.isIntersecting));
    top.classList.toggle('is-solid', !vis.get(hero));
    mbar.classList.toggle('is-hidden', !!vis.get(hero) || !!vis.get(emp) || !rv.hidden);
  }, { threshold: 0, rootMargin: '-64px 0px 0px 0px' });
  io.observe(hero); io.observe(emp);
})();
