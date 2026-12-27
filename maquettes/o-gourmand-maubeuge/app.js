(() => {
  'use strict';
  const $ = s => document.querySelector(s);

  /* ---------- vitre embuée ---------- */
  const glass = $('#glass'), cv = $('#fog'), ctx = cv.getContext('2d');
  const fog = document.createElement('canvas'), fctx = fog.getContext('2d');
  const mask = document.createElement('canvas'), mctx = mask.getContext('2d');
  let W = 0, H = 0, dpr = 1, last = null, wiped = false, running = false, visible = true;

  function cover(c, img, x, y, w, h) {
    const r = Math.max(w / img.naturalWidth, h / img.naturalHeight);
    const sw = w / r, sh = h / r;
    c.drawImage(img, (img.naturalWidth - sw) / 2, (img.naturalHeight - sh) / 2, sw, sh, x, y, w, h);
  }
  function buildFog() {
    const rect = glass.getBoundingClientRect();
    dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    W = Math.round(rect.width * dpr); H = Math.round(rect.height * dpr);
    [cv, fog, mask].forEach(c => { c.width = W; c.height = H; });
    /* flou fait maison (réduction puis agrandissement) : marche aussi sur Safari */
    const s = document.createElement('canvas'), k = 1 / 14;
    s.width = Math.max(8, Math.round(W * k)); s.height = Math.max(8, Math.round(H * k));
    const sc = s.getContext('2d');
    glass.querySelectorAll('.pane').forEach(p => {
      const r = p.getBoundingClientRect(), img = p.querySelector('img');
      if (!r.width || !img.complete || !img.naturalWidth) return;
      cover(sc, img, (r.left - rect.left) * dpr * k, (r.top - rect.top) * dpr * k, r.width * dpr * k, r.height * dpr * k);
    });
    fctx.imageSmoothingEnabled = true; fctx.imageSmoothingQuality = 'high';
    fctx.drawImage(s, 0, 0, W, H);
    const g = fctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, 'rgba(236,236,240,.62)'); g.addColorStop(1, 'rgba(226,224,230,.5)');
    fctx.fillStyle = g; fctx.fillRect(0, 0, W, H);
    /* fines gouttelettes de condensation */
    for (let i = 0; i < W * H / 900; i++) {
      const x = Math.random() * W, y = Math.random() * H, r = Math.random() * 1.6 * dpr + .3;
      fctx.fillStyle = `rgba(255,255,255,${Math.random() * .35 + .1})`;
      fctx.beginPath(); fctx.arc(x, y, r, 0, 7); fctx.fill();
    }
    mctx.globalCompositeOperation = 'source-over'; mctx.fillStyle = '#000'; mctx.fillRect(0, 0, W, H);
    draw();
  }
  function draw() {
    ctx.globalCompositeOperation = 'source-over';
    ctx.clearRect(0, 0, W, H); ctx.drawImage(fog, 0, 0);
    ctx.globalCompositeOperation = 'destination-in'; ctx.drawImage(mask, 0, 0);
  }
  function brush(x, y) {
    const R = 62 * dpr, g = mctx.createRadialGradient(x, y, R * .25, x, y, R);
    g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(1, 'rgba(0,0,0,0)');
    mctx.globalCompositeOperation = 'destination-out'; mctx.fillStyle = g;
    mctx.beginPath(); mctx.arc(x, y, R, 0, 7); mctx.fill();
  }
  function wipe(e) {
    const r = glass.getBoundingClientRect(), x = (e.clientX - r.left) * dpr, y = (e.clientY - r.top) * dpr;
    if (last) {
      const dx = x - last[0], dy = y - last[1], n = Math.max(1, Math.hypot(dx, dy) / (14 * dpr));
      for (let i = 1; i <= n; i++) brush(last[0] + dx * i / n, last[1] + dy * i / n);
    } else brush(x, y);
    last = [x, y];
    if (!wiped) { wiped = true; $('#hint').classList.add('gone'); }
    loop();
  }
  /* la buée revient doucement */
  function loop() {
    if (running) return; running = true;
    let quiet = 0;
    const step = () => {
      if (!visible) { running = false; return; }
      mctx.globalCompositeOperation = 'source-over'; mctx.fillStyle = 'rgba(0,0,0,.010)'; mctx.fillRect(0, 0, W, H);
      draw();
      if (++quiet < 900) requestAnimationFrame(step); else running = false;
    };
    requestAnimationFrame(step);
  }
  glass.addEventListener('pointermove', wipe);
  glass.addEventListener('pointerdown', e => { last = null; wipe(e); });
  glass.addEventListener('pointerleave', () => last = null);
  glass.addEventListener('pointerup', () => last = null);
  new IntersectionObserver(es => { visible = es[0].isIntersecting; if (visible && wiped) loop(); }).observe(glass);

  const imgs = [...glass.querySelectorAll('img')];
  Promise.all(imgs.map(i => i.complete ? 1 : new Promise(r => { i.onload = i.onerror = r; }))).then(buildFog);
  let rt; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(buildFog, 200); });

  /* ---------- étages de la vitrine ---------- */
  const ETAGES = [
    { n: '1', t: 'Le fournil', d: 'Le pain et les viennoiseries du matin.', when: 'Dès 5h30', items: [['baguettes', 'Baguettes'], ['croissants', 'Croissants au chocolat'], ['msemen', 'Msemen'], ['msemen2', 'Msemen garnis'], ['galettes', 'Pains ronds', 1], ['coco', 'Boules coco']] },
    { n: '2', t: 'Le snack', d: 'Pizzas, paninis et galettes à emporter.', when: 'Salé', items: [['snack', 'Le comptoir salé', 1], ['pizza', 'Pizzas'], ['pitta', 'Pains garnis'], ['gratin', 'Galettes gratinées'], ['pizza2', 'Pizza'], ['panini', 'Paninis'], ['lasagne', 'Feuilletés gratinés']] },
    { n: '3', t: 'Les pâtisseries', d: 'Faites sur place, dressées sur leurs plateaux noirs.', when: 'Sucré', items: [['p16', 'Éclairs'], ['p19', 'Tarte aux framboises'], ['p21', 'Donut caramel'], ['p23', ''], ['p18', 'Éclairs glacés'], ['p28', 'Tartelettes'], ['p13', ''], ['p30', 'Tartelettes'], ['p4', ''], ['p25', 'Fraisier'], ['p3', ''], ['p29', 'Tartelettes framboise']] },
    { n: '4', t: "Les trompe-l'œil", d: 'Ça ressemble à un fruit. C\'est une pâtisserie.', when: 'La signature', items: [['hero', "Le mur des trompe-l'œil"], ['tromp3', ''], ['tromp4', 'Framboises'], ['tromp2', '']] },
    { n: '5', t: 'Les gâteaux', d: 'Entiers ou à la part, pour le goûter et les fêtes.', when: 'Dès 15 €', items: [['g3', 'Pizza cookie'], ['g4', 'Brownies'], ['g5', ''], ['g6', ''], ['g1', ''], ['g2', '']] }
  ];
  $('#etages').innerHTML = ETAGES.map(e => `
    <section class="etage" aria-label="${e.t}">
      <div class="wrap etage-h"><span class="etage-n">${e.n}</span><h3>${e.t}</h3><p>${e.d}</p><span class="when">${e.when}</span></div>
      <div class="shelf"><div class="row">${e.items.map(([src, cap, wide, tag]) => `
        <figure class="card${wide ? ' wide' : ''}"><img src="img/${src}.webp" alt="${cap || e.t}" loading="lazy" draggable="false">${cap || tag ? `<figcaption><span>${cap}</span>${tag ? `<span class="tag">${tag}</span>` : ''}</figcaption>` : ''}</figure>`).join('')}
      </div></div>
    </section>`).join('');
  /* glisser à la souris comme on fait défiler le plateau */
  document.querySelectorAll('.row').forEach(row => {
    let down = false, sx = 0, sl = 0, moved = false;
    row.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse') return; down = true; moved = false; sx = e.clientX; sl = row.scrollLeft; });
    addEventListener('pointermove', e => { if (!down) return; const d = e.clientX - sx; if (Math.abs(d) > 4) { moved = true; row.classList.add('drag'); } row.scrollLeft = sl - d; });
    addEventListener('pointerup', () => { if (!down) return; down = false; row.classList.remove('drag'); });
  });

  /* ---------- horaires (Paris) ---------- */
  const JOURS = ['Dim', 'Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam'];
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Paris', weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(new Date()).map(x => [x.type, x.value]));
  const day = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(p.weekday), h = +p.hour + +p.minute / 60;
  const open = h >= 5.5 && h < 19, st = $('#status');
  st.classList.toggle('open', open);
  st.querySelector('span').textContent = open ? "Ouvert · jusqu'à 19h" : (h < 5.5 ? 'Fermé · ouvre à 5h30' : 'Fermé · ouvre demain à 5h30');
  $('#week').innerHTML = [1, 2, 3, 4, 5, 6, 0].map(d => `<li class="${d === day ? 'today' : ''}"><b>${JOURS[d]}</b><span>5h30 – 19h</span></li>`).join('');

  /* ---------- commande gâteau (démo) ---------- */
  let parts = 8; const out = $('#parts');
  document.querySelectorAll('.parts button').forEach(b => b.addEventListener('click', () => { parts = Math.min(40, Math.max(4, parts + +b.dataset.d)); out.textContent = parts; }));
  const dt = $('#date'), tmr = new Date(Date.now() + 2 * 864e5);
  dt.min = tmr.toISOString().slice(0, 10); dt.value = dt.min;
  $('#form').addEventListener('submit', e => {
    e.preventDefault(); const f = e.target, ok = $('#ok'); ok.hidden = false;
    if (f.site.value) return;
    if (!f.nom.value.trim() || f.tel.value.replace(/\D/g, '').length < 10) { ok.textContent = 'Indiquez votre nom et un numéro de téléphone valide.'; return; }
    const d = new Date(f.date.value + 'T12:00').toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' });
    ok.textContent = `Démonstration : ${f.occ.value.toLowerCase()}, ${parts} parts, retrait le ${d}${f.msg.value ? `, inscription « ${f.msg.value} »` : ''}. Sur le vrai site, la pâtisserie recevrait la demande et vous rappellerait.`;
  });
})();
