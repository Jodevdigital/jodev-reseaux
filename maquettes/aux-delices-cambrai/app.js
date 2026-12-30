(() => {
  const P = [
    { id:'zenith', name:"Zénith d'orange", word:'Zénith', kicker:'Tartelette', bg:'#f2a11d', ink:'#2b1600', w:740,h:649,
      desc:"Besoin de fraîcheur ? Notre tartelette à l'orange, tellement rafraîchissante.", layers:[] },
    { id:'paradis', name:'Le Paradis', word:'Paradis', kicker:'Entremets', bg:'#2f9a3c', ink:'#f4fbef', w:984,h:853,
      desc:'Notre entremets au glaçage miroir, un petit voyage aux Caraïbes.',
      layers:['Moelleux pistache','Crémeux mangue, passion, banane','Mousse cocktail caraïbe','Glaçage miroir'] },
    { id:'eclair', name:'Éclair à la fraise', word:'Éclair', kicker:'Pâte à choux', bg:'#c3202e', ink:'#fff4f2', w:1000,h:754,
      desc:'La petite nouveauté du jour, garnie à la main.',
      layers:['Pâte à choux et craquelin','Ganache vanille','Confit de fraise et morceaux de fraise'] },
    { id:'citron', name:'Citron Framboise', word:'Citron', kicker:'Entremets', bg:'#f5cc2a', ink:'#2e2200', w:1000,h:996,
      desc:'Acidulé, frais, signé de notre plaque dorée.',
      layers:['Pain de Gênes au citron','Croustillant framboise','Crémeux framboise','Mousse aux deux citrons'] },
    { id:'antoine', name:'Petit Antoine', word:'Antoine', kicker:'Chocolat', bg:'#5b3624', ink:'#f7e9da', w:764,h:620,
      desc:'Pour les amoureux du chocolat et de la noisette.',
      layers:['Praliné feuilleté','Dacquoise à la noisette','Crème au chocolat noir','Chantilly au chocolat au lait'] },
    { id:'sapin', name:'Sapin pistache', word:'Sapin', kicker:'Nouveauté de saison', bg:'#a6c16a', ink:'#1f2a06', w:539,h:588,
      desc:'Notre nouveauté pour les fêtes, à la pistache.', layers:[] },
    { id:'tarteduchef', name:'La tarte du chef', word:'Chef', kicker:'Tarte', bg:'#d29a57', ink:'#2c1906', w:714,h:658,
      desc:'Elle est de retour : un mariage entre pistaches et abricots.', layers:['Pistaches','Abricots'] },
    { id:'flan', name:'Flan parisien', word:'Flan', kicker:'Fabrication artisanale', bg:'#e6bd72', ink:'#2e1d05', w:1000,h:747,
      desc:'Pour bien débuter le week-end en douceur.', layers:[] },
    { id:'meringuee', name:'Tarte meringuée', word:'Meringue', kicker:'Tarte', bg:'#e9dccb', ink:'#2c2116', w:1000,h:817,
      desc:'Meringue dorée au chalumeau et fruits rouges frais.', layers:[] }
  ];

  const $ = s => document.querySelector(s);
  const scene = $('#vitrine'), img = $('#pimg'), tilt = $('#tilt');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const pad = n => String(n).padStart(2, '0');
  $('#tot').textContent = pad(P.length);

  // preload
  P.forEach(p => { const i = new Image(); i.src = `img/${p.id}.webp`; });

  // picker + rail
  const picker = $('#picker'), rail = $('#rail');
  P.forEach((p, i) => {
    const li = document.createElement('li');
    li.innerHTML = `<button type="button" data-i="${i}">${p.name}</button>`;
    picker.appendChild(li);
    const r = document.createElement('li');
    r.innerHTML = `<button type="button" data-i="${i}" aria-label="${p.name}"><img src="img/${p.id}-t.webp" alt="" width="110" height="110"></button>`;
    rail.appendChild(r);
  });
  rail.removeAttribute('aria-hidden');

  let cur = 0, busy = false;
  const meta = document.querySelector('meta[name="theme-color"]');

  function renderText(p, i) {
    $('#idx').textContent = pad(i + 1);
    $('#kicker').textContent = p.kicker;
    $('#title').textContent = p.name;
    $('#desc').textContent = p.desc;
    $('#word').textContent = p.word;
    const ol = $('#layers');
    ol.innerHTML = p.layers.map((l, k) => `<li><b>${pad(k + 1)}</b>${l}</li>`).join('');
    ol.style.display = p.layers.length ? '' : 'none';
    img.alt = `${p.name}, ${p.kicker.toLowerCase()} Aux Délices`;
    document.querySelectorAll('#picker button, #rail button').forEach(b => b.setAttribute('aria-current', String(+b.dataset.i === i)));
    const rb = rail.querySelector(`button[data-i="${i}"]`);
    if (rb && rail.scrollWidth > rail.clientWidth) rail.scrollTo({ left: Math.max(0, rb.parentElement.offsetLeft - rail.firstElementChild.offsetLeft - 8), behavior: reduce ? 'auto' : 'smooth' });
  }

  function setColors(p) {
    scene.style.setProperty('--bg', p.bg);
    scene.style.setProperty('--ink', p.ink);
    const dark = parseInt(p.ink.slice(1, 3), 16) < 128;
    scene.style.setProperty('--soft', dark ? hexA(p.ink, .66) : hexA(p.ink, .78));
    scene.style.setProperty('--line', hexA(p.ink, .2));
    document.documentElement.style.setProperty('--hdr-ink', p.ink);
    if (meta) meta.setAttribute('content', p.bg);
    header.style.color = header.classList.contains('is-solid') ? '' : p.ink;
  }
  const hexA = (h, a) => `rgba(${parseInt(h.slice(1,3),16)},${parseInt(h.slice(3,5),16)},${parseInt(h.slice(5,7),16)},${a})`;

  async function go(i, dir) {
    i = (i + P.length) % P.length;
    if (i === cur || busy) return;
    busy = true;
    dir = dir || (i > cur ? 1 : -1);
    const p = P[i];
    const lines = [...document.querySelectorAll('.scene__text .line > span, #kicker, .layers, .scene__note')];
    if (!reduce) {
      const outImg = img.animate([
        { transform: 'translate3d(0,0,0) rotate(0) scale(1)', opacity: 1 },
        { transform: `translate3d(${-dir * 38}%, 6%, 0) rotate(${-dir * 10}deg) scale(.82)`, opacity: 0 }
      ], { duration: 420, easing: 'cubic-bezier(.5,0,.75,0)', fill: 'forwards' });
      lines.forEach((el, k) => el.animate([{ transform: 'translateY(0)', opacity: 1 }, { transform: 'translateY(-40%)', opacity: 0 }],
        { duration: 260, delay: k * 25, easing: 'ease-in', fill: 'forwards' }));
      setColors(p);
      await outImg.finished;
    } else setColors(p);

    const next = new Image();
    next.src = `img/${p.id}.webp`;
    try { await next.decode(); } catch (e) {}
    img.src = next.src; img.width = p.w; img.height = p.h;
    renderText(p, i);
    cur = i;

    if (!reduce) {
      img.getAnimations().forEach(a => a.cancel());
      img.animate([
        { transform: `translate3d(${dir * 30}%, 14%, 0) rotate(${dir * 9}deg) scale(.86)`, opacity: 0 },
        { transform: 'translate3d(0,0,0) rotate(0) scale(1)', opacity: 1 }
      ], { duration: 760, easing: 'cubic-bezier(.2,.9,.25,1.04)' });
      lines.forEach((el, k) => {
        el.getAnimations().forEach(a => a.cancel());
        el.animate([{ transform: 'translateY(60%)', opacity: 0 }, { transform: 'translateY(0)', opacity: 1 }],
          { duration: 620, delay: 120 + k * 60, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'backwards' });
      });
      const w = document.querySelector('.scene__word span');
      w.animate([{ transform: `translateX(${dir * 6}%)`, opacity: 0 }, { transform: 'translateX(0)', opacity: .08 }], { duration: 900, easing: 'cubic-bezier(.2,.8,.2,1)' });
      setTimeout(() => { busy = false; }, 420);
    } else busy = false;
  }

  $('#prev').addEventListener('click', () => go(cur - 1, -1));
  $('#next').addEventListener('click', () => go(cur + 1, 1));
  picker.addEventListener('click', e => { const b = e.target.closest('button'); if (b) go(+b.dataset.i); });
  rail.addEventListener('click', e => { const b = e.target.closest('button'); if (b) go(+b.dataset.i); });
  document.addEventListener('keydown', e => {
    const r = scene.getBoundingClientRect();
    if (r.bottom < 100 || r.top > innerHeight - 100) return;
    if (e.key === 'ArrowRight') go(cur + 1, 1);
    if (e.key === 'ArrowLeft') go(cur - 1, -1);
  });

  // swipe on the stage
  let sx = 0, sy = 0, tracking = false;
  const stage = $('#stage');
  stage.addEventListener('pointerdown', e => { sx = e.clientX; sy = e.clientY; tracking = true; });
  stage.addEventListener('pointerup', e => {
    if (!tracking) return; tracking = false;
    const dx = e.clientX - sx, dy = e.clientY - sy;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) go(cur + (dx < 0 ? 1 : -1), dx < 0 ? 1 : -1);
  });
  stage.addEventListener('pointercancel', () => { tracking = false; });
  stage.style.touchAction = 'pan-y';

  // gentle tilt with the pointer (desktop)
  if (!reduce && matchMedia('(hover:hover)').matches) {
    scene.addEventListener('pointermove', e => {
      const r = stage.getBoundingClientRect();
      const x = (e.clientX - (r.left + r.width / 2)) / r.width, y = (e.clientY - (r.top + r.height / 2)) / r.height;
      tilt.style.transform = `rotateY(${x * 10}deg) rotateX(${-y * 7}deg) translateZ(0)`;
    });
    scene.addEventListener('pointerleave', () => { tilt.style.transform = ''; });
  }

  // header colour
  const header = $('#top');
  const onScroll = () => {
    const solid = scrollY > scene.offsetHeight - 80;
    header.classList.toggle('is-solid', solid);
    header.style.color = solid ? '' : P[cur].ink;
  };
  addEventListener('scroll', onScroll, { passive: true });

  setColors(P[0]); renderText(P[0], 0); onScroll();

  // opening hours + live status (Paris time)
  const H = { 0: [[450, 765]], 1: [], 2: [[450, 765], [870, 1140]], 3: [[450, 765], [870, 1140]], 4: [[450, 765], [870, 1140]], 5: [[450, 765], [870, 1140]], 6: [[450, 765], [870, 1125]] };
  function paris() {
    const s = new Date().toLocaleString('en-US', { timeZone: 'Europe/Paris' });
    return new Date(s);
  }
  function status() {
    const d = paris(), day = d.getDay(), m = d.getHours() * 60 + d.getMinutes();
    let ranges = H[day];
    if (d.getMonth() === 11 && d.getDate() === 24) ranges = [[450, 1020]];
    const row = document.querySelector(`#hours tr[data-d="${day}"]`);
    document.querySelectorAll('#hours tr').forEach(r => r.classList.toggle('is-today', r === row));
    const st = $('#status'), tx = $('#statusText');
    const open = ranges.find(([a, b]) => m >= a && m < b);
    const fmt = v => `${Math.floor(v / 60)}h${pad(v % 60)}`;
    st.classList.toggle('is-open', !!open); st.classList.toggle('is-closed', !open);
    if (open) tx.textContent = `Ouvert, jusqu'à ${fmt(open[1])}`;
    else {
      const later = ranges.find(([a]) => a > m);
      tx.textContent = later ? `Fermé, ouvre à ${fmt(later[0])}` : 'Fermé pour aujourd\'hui';
    }
  }
  status(); setInterval(status, 60000);

  // demo order (sends nothing)
  const form = $('#commande'), ticket = $('#ticket'), err = $('#err');
  form.addEventListener('submit', e => {
    e.preventDefault();
    if (form.site.value) return;
    const nom = form.nom.value.trim(), contact = form.contact.value.trim();
    if (!nom || contact.length < 6) { err.textContent = 'Indiquez votre nom et un téléphone ou un email.'; return; }
    err.textContent = '';
    const parts = form.parts.value, retrait = form.retrait.value, parfum = form.parfum.value.trim();
    $('#tno').textContent = 'N° AD-24-' + String(Math.floor(100 + Math.random() * 900));
    $('#tline').textContent = `${nom}, votre bûche de ${parts} parts${parfum ? ` (${parfum})` : ''} est notée pour le retrait : ${retrait.toLowerCase()}.`;
    ticket.hidden = false;
    if (!reduce) ticket.animate([{ opacity: 0, transform: 'scale(.97)' }, { opacity: 1, transform: 'none' }], { duration: 380, easing: 'cubic-bezier(.2,.8,.2,1)' });
  });
  $('#again').addEventListener('click', () => { ticket.hidden = true; form.reset(); });

  // mobile bar hidden over the scene text start and over the order form
  const mbar = $('#mbar');
  const obs = new IntersectionObserver(es => {
    es.forEach(en => { en.target._vis = en.isIntersecting; });
    mbar.classList.toggle('is-hidden', !!(form._vis || scene._vis));
  }, { threshold: 0.15 });
  obs.observe(form); obs.observe(scene);
})();
