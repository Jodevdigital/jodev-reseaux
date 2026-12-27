(() => {
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
  const fmt = n => n.toLocaleString('fr-FR').replace(/\u202f|\u00a0/g, ' ');

  /* ---------- horaires + statut ---------- */
  const H = { 1: [[510, 750], [840, 1080]], 2: [[510, 750], [840, 1080]], 3: [[510, 750], [840, 1080]], 4: [[510, 750], [840, 1080]], 5: [[510, 750], [840, 1080]], 6: [], 0: [] };
  const DAYS = ['Dimanche', 'Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi'];
  const CONGES = [[new Date(2026, 11, 24), new Date(2027, 0, 4, 23, 59)]];
  const hm = m => Math.floor(m / 60) + 'h' + (m % 60 ? String(m % 60).padStart(2, '0') : '');
  const now = new Date(new Date().toLocaleString('en-US', { timeZone: 'Europe/Paris' }));
  const inConges = d => CONGES.some(([a, b]) => d >= a && d <= b);
  function status() {
    const el = $('#status'), sp = el.querySelector('span');
    if (inConges(now)) { el.className = 'status off'; sp.textContent = 'Congés de fin d\'année du 24/12 au 04/01'; return; }
    const d = now.getDay(), m = now.getHours() * 60 + now.getMinutes();
    const cur = H[d].find(([a, b]) => m >= a && m < b);
    if (cur) { el.className = 'status open'; sp.textContent = 'Ouvert, jusqu\'à ' + hm(cur[1]); return; }
    el.className = 'status closed';
    const later = H[d].find(([a]) => a > m);
    if (later) { sp.textContent = 'Fermé, réouverture à ' + hm(later[0]); return; }
    for (let i = 1; i < 8; i++) { const nd = (d + i) % 7; if (H[nd].length) { sp.textContent = 'Fermé, ouvre ' + (i === 1 ? 'demain' : DAYS[nd].toLowerCase()) + ' à ' + hm(H[nd][0][0]); return; } }
  }
  function hours() {
    const t = $('#hours'), order = [1, 2, 3, 4, 5, 6, 0];
    t.innerHTML = order.map(d => `<tr class="${d === now.getDay() ? 'today' : ''}"><td>${DAYS[d]}</td><td>${H[d].length ? H[d].map(([a, b]) => hm(a) + ' – ' + hm(b)).join('  ·  ') : 'Fermé'}</td></tr>`).join('');
    if (inConges(now)) { const c = $('#conges'); c.hidden = false; c.textContent = 'Le garage est en congés du 24 décembre au 4 janvier.'; }
  }
  status(); hours(); setInterval(status, 60000);

  /* ---------- carnet ---------- */
  const yr = $('#year'), km = $('#km'), odo = $('#odo'), book = $('#book');
  const Y = now.getFullYear();
  const LABEL = { faire: 'À faire', verif: 'À vérifier', ok: 'À jour', info: 'Noté' };
  let prev = {};

  // compteur kilométrique à rouleaux
  odo.innerHTML = Array.from({ length: 6 }, () => '<span><i></i></span>').join('') + '<span class="u">km</span>';
  const drums = [...odo.querySelectorAll('span:not(.u) i')];
  drums.forEach(i => { i.innerHTML = Array.from({ length: 10 }, (_, n) => `<div style="height:inherit">${n}</div>`).join(''); });
  function setOdo(v) {
    const s = String(v).padStart(6, '0');
    drums.forEach((i, k) => { const h = i.parentNode.clientHeight || 44; i.querySelectorAll('div').forEach(x => { x.style.height = h + 'px'; x.style.lineHeight = h + 'px'; }); i.style.transform = `translateY(${-(+s[k]) * h}px)`; });
  }
  const fill = el => el.style.setProperty('--p', ((el.value - el.min) / (el.max - el.min) * 100) + '%');

  function plan() {
    const type = $('input[name=type]:checked').value, y = +yr.value, k = +km.value, vid = +$('input[name=vid]:checked').value;
    const age = Y - y, old = type === 'ancienne' || age >= 30;
    const R = [];
    R.push({ id: 'vid', op: 'Vidange et filtre à huile', note: 'Tous les 10 000 à 30 000 km ou tous les 1 à 2 ans, selon le véhicule', rep: vid === 0 ? 'faite cette année' : vid === 1 ? 'il y a 1 à 2 ans' : vid === 2 ? 'il y a plus de 2 ans' : 'date inconnue', st: vid === 0 ? 'ok' : vid === 1 ? 'verif' : 'faire' });
    if (old) {
      R.push({ id: 'dist', op: 'Courroie de distribution', note: 'Sur une ancienne, le caoutchouc vieillit même quand elle roule peu', rep: 'à contrôler', st: 'verif' });
      R.push({ id: 'dur', op: 'Durites, joints et fluides', note: 'Le point faible des voitures qui dorment l\'hiver', rep: 'avant la saison', st: 'verif' });
    } else {
      R.push({ id: 'dist', op: 'Courroie de distribution', note: 'En général entre 90 000 et 160 000 km, selon le moteur (certains ont une chaîne)', rep: k >= 90000 ? 'dans la zone de remplacement' : 'vers ' + fmt(90000) + ' km', st: k >= 160000 ? 'faire' : k >= 90000 ? 'verif' : 'ok' });
      R.push({ id: 'acc', op: 'Courroie d\'accessoires', note: 'En général entre 60 000 et 120 000 km, selon son état', rep: k >= 60000 ? 'à contrôler' : 'vers ' + fmt(60000) + ' km', st: k >= 120000 ? 'faire' : k >= 60000 ? 'verif' : 'ok' });
    }
    R.push({ id: 'frein', op: 'Freins et liquide de frein', note: type === 'sportive' ? 'Plaquettes, disques et liquide : une sportive les use plus vite' : type === 'camping' ? 'Un véhicule lourd sollicite plus les freins' : 'Plaquettes, disques et liquide, à chaque révision', rep: 'à chaque révision', st: 'verif' });
    R.push({ id: 'pneu', op: 'Pneus', note: 'Usure, pression, âge de la gomme et équilibrage', rep: 'à chaque passage', st: 'verif' });
    let ct;
    if (age < 4) ct = { rep: 'premier contrôle en ' + (y + 4), st: 'ok', note: 'Avant les 4 ans du véhicule, puis tous les 2 ans' };
    else if (old) ct = { rep: 'tous les 2 ans', st: 'verif', note: 'Ou tous les 5 ans avec une carte grise collection. On s\'occupe du passage au contrôle' };
    else ct = { rep: 'tous les 2 ans', st: 'verif', note: 'On prépare le véhicule et on s\'occupe du passage au contrôle' };
    R.push(Object.assign({ id: 'ct', op: 'Contrôle technique' }, ct));
    if (type === 'camping') R.push({ id: 'pont', op: 'Prise en charge sur pont', note: 'Nos deux ponts élévateurs portent chacun jusqu\'à 4 tonnes', rep: 'jusqu\'à 4 t', st: 'info' });
    else if (!old) R.push({ id: 'diag', op: 'Diagnostic électronique', note: 'Dès qu\'un voyant s\'allume au tableau de bord', rep: 'si un voyant s\'allume', st: 'info' });
    return { R, type, y, k, age };
  }

  let timer;
  function render(first) {
    fill(yr); fill(km);
    const { R, y, k, age, type } = plan();
    $('#yearOut').textContent = y;
    $('#ageOut').textContent = age <= 0 ? 'neuve' : age + (age > 1 ? ' ans' : ' an');
    setOdo(k);
    const rows = $('#rows');
    rows.innerHTML = R.map(r => `<div class="tr" role="row"><span role="cell"><b>${r.op}</b><small>${r.note}</small></span><span role="cell" class="hand">${r.rep}</span><span role="cell"><span class="stamp s-${r.st}" data-k="${r.id}:${r.st}" style="--r:${(Math.random() * 12 - 7).toFixed(1)}deg">${LABEL[r.st]}</span></span></div>`).join('');
    const stamps = $$('#rows .stamp');
    clearTimeout(timer);
    let delay = 0;
    stamps.forEach(s => {
      if (prev[s.dataset.k] && !first) { s.style.opacity = 1; s.style.transform = `rotate(${prev[s.dataset.k]})`; s.style.setProperty('--r', prev[s.dataset.k]); return; }
      const d = delay; delay += 150;
      setTimeout(() => { s.classList.add('in'); book.classList.remove('bump'); void book.offsetWidth; book.classList.add('bump'); }, d + 120);
    });
    prev = {}; stamps.forEach(s => prev[s.dataset.k] = s.style.getPropertyValue('--r'));
    const nF = R.filter(r => r.st === 'faire').length, nV = R.filter(r => r.st === 'verif').length;
    $('#sum').innerHTML = nF ? `<b>${nF} point${nF > 1 ? 's' : ''} à faire</b> et ${nV} à vérifier. Le contrôle des points est fait avec le devis, gratuitement.` : `<b>Rien d'urgent.</b> ${nV} points à vérifier lors de la prochaine révision.`;
    const typeName = { citadine: 'Citadine', familiale: 'Familiale', sportive: 'Sportive', ancienne: 'Ancienne', camping: 'Camping-car' }[type];
    $('#toRdv').dataset.msg = 'Bonjour, je souhaiterais faire contrôler :\n' + R.filter(r => r.st === 'faire' || r.st === 'verif').map(r => '- ' + r.op + (r.st === 'faire' ? ' (à faire)' : '')).join('\n');
    $('#toRdv').dataset.veh = typeName + ', ' + y + ', ' + fmt(k) + ' km';
  }

  // déclencher les tampons quand le carnet apparaît
  let seen = false;
  const io = new IntersectionObserver(e => { if (e[0].isIntersecting && !seen) { seen = true; render(true); io.disconnect(); } }, { threshold: .35 });
  io.observe(book);
  fill(yr); fill(km); setOdo(+km.value);
  let deb;
  const upd = () => { clearTimeout(deb); deb = setTimeout(() => render(false), 160); };
  yr.addEventListener('input', () => { $('#yearOut').textContent = yr.value; fill(yr); upd(); });
  km.addEventListener('input', () => { setOdo(+km.value); fill(km); upd(); });
  $$('input[name=type],input[name=vid]').forEach(i => i.addEventListener('change', () => {
    if (i.name === 'type' && i.value === 'ancienne' && +yr.value > 1995) yr.value = 1978;
    if (i.name === 'type' && i.value !== 'ancienne' && +yr.value < 1996) yr.value = 2016;
    render(false);
  }));
  window.addEventListener('resize', () => setOdo(+km.value));

  $('#toRdv').addEventListener('click', () => { $('#fMsg').value = $('#toRdv').dataset.msg || ''; $('#fVeh').value = $('#toRdv').dataset.veh || ''; });

  /* ---------- sous nos ponts ---------- */
  $$('.chips button').forEach(b => b.addEventListener('click', () => {
    $$('.chips button').forEach(x => x.classList.toggle('on', x === b));
    $$('#wall figure').forEach(f => f.classList.toggle('hide', b.dataset.f !== 'all' && f.dataset.c !== b.dataset.f));
  }));

  /* ---------- formulaire (démo) ---------- */
  const sel = $('#fJour'); const opts = ['Le plus tôt possible'];
  let d = new Date(now); if (inConges(d)) d = new Date(2027, 0, 5);
  for (let i = 0; opts.length < 7 && i < 20; i++) { const x = new Date(d); x.setDate(d.getDate() + i); if (H[x.getDay()].length && !inConges(x)) opts.push(x.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' })); }
  sel.innerHTML = opts.map(o => `<option>${o}</option>`).join('');
  $('#form').addEventListener('submit', e => {
    e.preventDefault();
    const f = e.target, ok = $('#ok');
    if (!f.nom.value.trim() || !f.contact.value.trim()) { ok.hidden = false; ok.textContent = 'Indiquez votre nom et un moyen de vous recontacter.'; return; }
    ok.hidden = false; ok.textContent = 'Maquette de démonstration : rien n\'a été envoyé. Sur le vrai site, la demande arriverait directement au garage.';
  });
})();
