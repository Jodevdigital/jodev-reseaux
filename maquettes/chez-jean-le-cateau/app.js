(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Horaires réels (Google Maps) ---------- */
  // jour (0 = dimanche) -> plages en minutes
  const H = {
    0: [], 1: [],
    2: [[540, 720], [840, 1080]], 3: [[540, 720], [840, 1080]],
    4: [[540, 720], [840, 1080]], 5: [[540, 720], [840, 1080]],
    6: [[570, 720], [840, 1110]]
  };
  const fmt = m => { const h = Math.floor(m / 60), mn = m % 60; return h + 'h' + (mn ? String(mn).padStart(2, '0') : ''); };
  const JOURS = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'];
  function statut() {
    const now = new Date(), d = now.getDay(), m = now.getHours() * 60 + now.getMinutes();
    for (const [a, b] of H[d]) if (m >= a && m < b) return { open: true, txt: 'Ouvert jusqu’à ' + fmt(b) };
    for (const [a] of H[d]) if (m < a) return { open: false, txt: 'Fermé, ouvre à ' + fmt(a) };
    for (let k = 1; k < 8; k++) {
      const dd = (d + k) % 7;
      if (H[dd].length) return { open: false, txt: 'Fermé, ouvre ' + (k === 1 ? 'demain' : JOURS[dd]) + ' à ' + fmt(H[dd][0][0]) };
    }
    return { open: false, txt: 'Fermé' };
  }
  function majStatut() {
    const s = statut();
    for (const el of [$('#status'), $('#live')]) {
      el.classList.toggle('open', s.open);
      el.querySelector('span').textContent = s.txt;
    }
    const d = new Date().getDay();
    document.querySelectorAll('#hours tr').forEach(tr => {
      const k = +tr.dataset.d;
      tr.classList.toggle('today', k === d || (k === 0 && d === 1));
    });
  }
  majStatut(); setInterval(majStatut, 60000);

  /* ---------- Hero : on entre dans le magasin ---------- */
  const hero = $('#hero'), lf = $('#l-facade'), la = $('#l-allee'), t1 = $('#t1'), t2 = $('#t2'), hint = $('#hint');
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const ease = t => t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
  function heroFrame() {
    const r = hero.getBoundingClientRect();
    const p = clamp(-r.top / (r.height - innerHeight), 0, 1);
    const z = ease(clamp(p / .7, 0, 1));
    lf.style.transform = `scale(${1 + z * 1.9})`;
    lf.style.opacity = 1 - clamp((p - .38) / .26, 0, 1);
    const q = ease(clamp((p - .36) / .5, 0, 1));
    la.style.opacity = clamp((p - .36) / .24, 0, 1);
    la.style.transform = `scale(${1.32 - q * .32})`;
    t1.style.opacity = 1 - clamp(p / .22, 0, 1);
    t1.style.transform = `translateY(${-p * 80}px)`;
    t1.style.pointerEvents = p > .15 ? 'none' : '';
    const k = clamp((p - .68) / .2, 0, 1);
    t2.style.opacity = k; t2.style.transform = `translateY(${(1 - k) * 24}px)`;
    hint.style.opacity = 1 - clamp(p / .1, 0, 1);
  }
  if (!RM) { addEventListener('scroll', () => requestAnimationFrame(heroFrame), { passive: true }); heroFrame(); }
  else { t2.style.display = 'none'; la.style.display = 'none'; hint.style.display = 'none'; }

  /* ---------- Le portant ---------- */
  const ITEMS = [
    { id: '08', cat: 'femme', name: 'Pull femme léopard', price: '10 €', sizes: 'Taille M/L et XL/XXL', also: '', h: 330 },
    { id: '02', cat: 'femme', name: 'Pull femme poilu', price: '13,95 €', sizes: 'Du M/L au XL/XXL', also: 'Plusieurs coloris, aussi en blanc cassé', h: 340 },
    { id: '22', cat: 'homme', name: 'Blouson homme fourré pilou', price: '29 €', sizes: 'Du M au XXXL', also: 'Aussi en bleu marine', h: 390 },
    { id: '26', cat: 'enfant', name: 'Veste pilou bébé', price: '10 €', sizes: 'Du 6 au 23 mois', also: 'Bleu ciel ou beige', h: 230 },
    { id: '14', cat: 'femme', name: 'Gilet femme boutons dorés', price: '15 €', sizes: 'Taille M/L et XL/XXL', also: 'Aussi en blanc', h: 340 },
    { id: '23', cat: 'homme', name: 'Chemise flanelle homme', price: '5,95 €', sizes: 'Du M au XXXL', also: 'Plusieurs carreaux', h: 320 },
    { id: '18', cat: 'enfant', name: 'Jean ballon fille strass', price: '13,95 €', sizes: 'Du 4 au 14 ans', also: '', h: 330 },
    { id: '33', cat: 'femme', name: 'Manteau femme à capuche', price: '29,95 €', sizes: 'Du XL au 5XL', also: '', h: 420 },
    { id: '28', cat: 'enfant', name: 'Pyjama velours avec bonnet', price: '7,95 €', sizes: 'Du 0 au 9 mois', also: 'Rose ou gris', h: 250 },
    { id: '10', cat: 'homme', name: 'Pull fourré homme', price: '15 €', sizes: 'Du S au XXL', also: 'Intérieur fourré, plusieurs coloris', h: 330 },
    { id: '19', cat: 'enfant', name: 'Jean straight fille brodé', price: '13,95 €', sizes: 'Du 4 au 14 ans', also: '', h: 330 },
    { id: '07', cat: 'femme', name: 'Gilet femme doux', price: '13,95 €', sizes: 'Du M/L au XL/XXL', also: '', h: 350 }
  ];
  const DIM = { '02': [712, 760], '07': [464, 760], '08': [589, 760], '14': [481, 760], '33': [443, 760], '10': [1001, 760], '22': [584, 760], '23': [1018, 760], '18': [388, 760], '19': [346, 760], '26': [1033, 615], '28': [917, 759] };
  const CAT = { femme: 'Femme', homme: 'Homme', enfant: 'Enfant et bébé' };

  const rail = $('#rail'), track = $('#track');
  let scale = 1, filter = 'tout', offset = 0, vel = 0, dragging = false, sel = null;
  const els = ITEMS.map(it => {
    const b = document.createElement('div');
    b.className = 'hg'; b.tabIndex = 0; b.setAttribute('role', 'button');
    b.setAttribute('aria-label', it.name + ', ' + it.price);
    b.innerHTML = `<img src="img/v${it.id}.webp" alt="" draggable="false"><span class="tag">${it.price}</span>`;
    track.appendChild(b);
    const o = { it, el: b, tag: b.querySelector('.tag'), x: 0, tx: 0, px: null, ppx: null, th: 0, om: 0, tth: 0, tom: 0, lift: 0, vis: 1, w: 0, hh: 0 };
    b.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(o); } });
    return o;
  });

  function layout() {
    const W = innerWidth;
    scale = W < 600 ? .62 : W < 900 ? .78 : 1;
    let x = W < 600 ? 24 : Math.max(40, (W - 1200) / 2);
    for (const o of els) {
      const on = filter === 'tout' || o.it.cat === filter;
      o.hh = o.it.h * scale;
      const [iw, ih] = DIM[o.it.id];
      o.w = o.hh * iw / ih;
      o.el.style.width = o.w + 'px';
      o.on = on;
      if (on) { o.tx = x; x += Math.max(o.w * .74, 150 * scale); }
      else o.tx = o.tx || x;
      o.el.classList.toggle('off', !on);
      if (o.px === null) { o.x = o.tx; }
    }
    total = x + (W < 600 ? 60 : 160);
  }
  let total = 0;
  const minOff = () => Math.min(0, innerWidth - total);

  // glisser le portant
  let down = null, lastX = 0, lastT = 0, moved = 0;
  rail.addEventListener('pointerdown', e => {
    if (e.button !== 0 || e.target.closest('.nudge')) return;
    down = { x: e.clientX, off: offset, id: e.pointerId, target: e.target.closest('.hg') };
    lastX = e.clientX; lastT = performance.now(); moved = 0; vel = 0;
  });
  addEventListener('pointermove', e => {
    if (down && e.pointerId === down.id) {
      const dx = e.clientX - down.x;
      moved = Math.max(moved, Math.abs(dx));
      if (moved > 6 && !dragging) { dragging = true; rail.classList.add('drag'); try { rail.setPointerCapture(e.pointerId); } catch (_) {} }
      if (dragging) {
        let o = down.off + dx; const mn = minOff();
        if (o > 0) o = o * .35; if (o < mn) o = mn + (o - mn) * .35;
        const now = performance.now();
        vel = (e.clientX - lastX) / Math.max(8, now - lastT) * 16;
        lastX = e.clientX; lastT = now; offset = o;
      }
    } else if (e.pointerType === 'mouse') brush(e);
  });
  addEventListener('pointerup', e => {
    if (!down || e.pointerId !== down.id) return;
    if (!dragging && down.target) { const o = els.find(k => k.el === down.target); if (o) pick(o); }
    dragging = false; rail.classList.remove('drag'); down = null;
  });
  addEventListener('pointercancel', () => { dragging = false; down = null; rail.classList.remove('drag'); });
  rail.addEventListener('wheel', e => {
    if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) { e.preventDefault(); vel -= e.deltaX * .08; }
  }, { passive: false });
  $('#prev').addEventListener('click', () => { vel += 26; });
  $('#next').addEventListener('click', () => { vel -= 26; });

  // passer la main sur les vêtements
  let bx = null;
  function brush(e) {
    const r = rail.getBoundingClientRect();
    if (e.clientY < r.top + 40 || e.clientY > r.bottom) { bx = null; return; }
    const dx = bx === null ? 0 : e.clientX - bx; bx = e.clientX;
    if (!dx) return;
    for (const o of els) {
      if (!o.on) continue;
      const sx = o.x + offset, top = r.top + 27;
      if (e.clientX > sx + o.w * .1 && e.clientX < sx + o.w * .9 && e.clientY > top + o.hh * .15 && e.clientY < top + o.hh) {
        const lever = (e.clientY - top) / o.hh; // plus on touche bas, plus ça balance
        o.om += clamp(dx, -40, 40) * -.0009 * lever * (330 / o.it.h);
      }
    }
  }

  // fiche produit
  const fiche = $('#fiche');
  function pick(o) {
    if (sel === o) { sel = null; o.om += .05; renderFiche(); return; }
    if (sel) sel.om -= .04;
    sel = o; o.om -= .06;
    // amener la pièce au centre si elle est au bord
    const cx = o.x + offset + o.w / 2, W = innerWidth;
    if (cx < W * .2 || cx > W * .8) vel += (W / 2 - cx) * .06;
    renderFiche();
  }
  const cote = new Map();
  function renderFiche() {
    if (!sel) { fiche.innerHTML = '<p class="fiche-empty">Touchez un vêtement sur le portant pour voir sa fiche.</p>'; return; }
    const it = sel.it, inList = cote.has(it.id);
    fiche.innerHTML = `<div class="f-main"><p class="f-cat">${CAT[it.cat]}</p><h3>${it.name}</h3><p class="f-meta">${it.sizes}${it.also ? ' · ' + it.also : ''}</p></div>
      <p class="f-price">${it.price}</p>
      <div class="f-act"><button class="btn btn-b ${inList ? 'done' : ''}" id="f-add">${inList ? 'Mis de côté' : 'Le mettre de côté'}</button><button class="btn btn-line" id="f-back">Remettre sur le portant</button></div>`;
    fiche.classList.remove('flash'); void fiche.offsetWidth; fiche.classList.add('flash');
    $('#f-add').onclick = () => { if (!cote.has(it.id)) { cote.set(it.id, it); renderCote(); } renderFiche(); };
    $('#f-back').onclick = () => pick(sel);
  }
  function renderCote() {
    const ul = $('#cote-list'); const n = cote.size;
    const c = $('#cote-count'); c.textContent = n; c.classList.add('pop'); setTimeout(() => c.classList.remove('pop'), 220);
    if (!n) { ul.innerHTML = '<li class="empty">Aucun vêtement pour l’instant. Touchez une pièce sur le portant puis « Le mettre de côté ».</li>'; return; }
    ul.innerHTML = '';
    for (const it of cote.values()) {
      const li = document.createElement('li');
      li.innerHTML = `<img src="img/v${it.id}.webp" alt=""><span class="n">${it.name}<br><small style="font-weight:400;color:#5a6170">${it.sizes}</small></span><span class="p">${it.price}</span><button aria-label="Retirer ${it.name}">✕</button>`;
      li.querySelector('button').onclick = () => { cote.delete(it.id); renderCote(); if (sel && sel.it.id === it.id) renderFiche(); };
      ul.appendChild(li);
    }
  }

  // filtres
  document.querySelectorAll('.chip').forEach(c => c.addEventListener('click', () => {
    document.querySelectorAll('.chip').forEach(k => { k.classList.toggle('on', k === c); k.setAttribute('aria-selected', k === c); });
    filter = c.dataset.f; layout();
    if (sel && !sel.on) { sel = null; renderFiche(); }
    offset = clamp(offset, minOff(), 0);
  }));

  // boucle physique : pendule entraîné par l'accélération de chaque cintre
  function frame() {
    if (!dragging) {
      offset += vel; vel *= .94;
      const mn = minOff();
      if (offset > 0) { offset += (0 - offset) * .15; vel *= .5; }
      if (offset < mn) { offset += (mn - offset) * .15; vel *= .5; }
      if (Math.abs(vel) < .02) vel = 0;
    }
    for (const o of els) {
      o.x += (o.tx - o.x) * .14;
      const sx = o.x + offset;
      if (o.px !== null && o.ppx !== null) {
        const acc = sx - 2 * o.px + o.ppx;
        const L = o.it.h / 330;
        o.om += (-.0042 / L) * Math.sin(o.th) - acc * .0016 / L - o.om * .045;
        o.th = clamp(o.th + o.om, -.55, .55);
        // étiquette : petit pendule secondaire
        o.tom += (-.02) * o.tth - (o.om * .9) - o.tom * .08;
        o.tth = clamp(o.tth + o.tom, -.6, .6);
      }
      o.ppx = o.px; o.px = sx;
      o.vis += ((o.on ? 1 : 0) - o.vis) * .15;
      o.lift += ((sel === o ? 1 : 0) - o.lift) * .16;
      const dim = sel && sel !== o ? .82 : 1;
      o.el.style.transform = `translate3d(${sx}px,${(1 - o.vis) * 60 - o.lift * 18}px,0) rotate(${o.th}rad) scale(${1 + o.lift * .05})`;
      o.el.style.opacity = (o.vis * (o.on ? dim : 1)).toFixed(3);
      o.el.style.zIndex = sel === o ? 5 : 1;
      o.tag.style.transform = `rotate(${o.tth}rad)`;
    }
    requestAnimationFrame(frame);
  }
  layout();
  requestAnimationFrame(frame);
  let rt; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => { layout(); offset = clamp(offset, minOff(), 0); }, 120); });

  /* ---------- Formulaire (démo) ---------- */
  const sj = $('#jour'), d0 = new Date();
  for (let k = 0, n = 0; n < 6 && k < 14; k++) {
    const d = new Date(d0); d.setDate(d0.getDate() + k);
    if (!H[d.getDay()].length) continue;
    const o = document.createElement('option');
    o.textContent = (k === 0 ? 'Aujourd’hui, ' : '') + d.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' });
    sj.appendChild(o); n++;
  }
  $('#form').addEventListener('submit', e => {
    e.preventDefault();
    const f = e.target, m = $('#form-msg');
    if (!f.nom.value.trim() || !f.contact.value.trim()) { m.textContent = 'Indiquez votre nom et un moyen de vous répondre.'; return; }
    m.textContent = 'Démonstration : aucune donnée n’est envoyée. Sur le vrai site, le magasin reçoit la demande et vous confirme par message.';
  });
})();
