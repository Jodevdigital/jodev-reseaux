(() => {
'use strict';
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- prestations (carte Planity du salon) ---------- */
const CARTE = [
  {cat:'Cheveux', items:[
    {n:"Poke'coupe de Noël", d:'Soin capillaire profond, coupe, rinçage, coiffage. Jeu-concours inclus. Jusqu’au 25/12', t:'30 min', p:25, hl:1},
    {n:'Coupe + Coiffage Homme', t:'30 min', p:22},
    {n:'Coupe + Coiffage Jeune Homme', d:'13 à 18 ans', t:'30 min', p:18},
    {n:'Coupe + Coiffage Petit Homme', d:'Moins de 12 ans', t:'20 min', p:15},
    {n:'Coupe et soin intense sous chaleur', t:'40 min', p:28}]},
  {cat:'Forfaits', items:[
    {n:'Coupe et sa Détente', d:'Coupe + la Détente du Barbier', t:'1 h 15', p:52},
    {n:'Coupe et son Rituel', d:'Coupe + le Rituel du Barbier', t:'1 h', p:47},
    {n:'Coupe et sa Classique', d:'Coupe + la Classique du Barbier', t:'30 min', p:37},
    {n:'Père et Fils', d:'Fils de moins de 12 ans', t:'50 min', p:32}]},
  {cat:'Barbe & petits plus', items:[
    {n:'La Détente du Barbier', t:'45 min', p:31},
    {n:'Rituel du Barbier', t:'30 min', p:26},
    {n:'La Classique du Barbier', t:'15 min', p:15},
    {n:'Coloration barbe', t:'1 h', p:22},
    {n:'Moustache', t:'5 min', p:5},
    {n:'Soin hydratant', t:'5 min', p:7},
    {n:'Booster', t:'1 min', p:8}]}
];
const ALL = CARTE.flatMap(c => c.items);
const byName = n => ALL.find(i => i.n === n) || ALL[1];

$('#carte').innerHTML = CARTE.map(c => `<div class="cat"><h3>${c.cat}</h3>${c.items.map(i =>
  `<button class="row${i.hl ? ' hl' : ''}" data-book="${i.n}"><span class="n">${i.n}</span><span class="p">${i.p} €</span><span class="d">${i.d ? i.d + ' · ' : ''}${i.t}</span></button>`).join('')}</div>`).join('');

/* ---------- les coupes : passage de tondeuse ---------- */
const LOOKS = [
  {k:'021', n:'Court à la tondeuse, barbe taillée', s:'Coupe et sa Classique'},
  {k:'052', n:'Dégradé haut, raie tracée, barbe', s:'Coupe et sa Classique'},
  {k:'049', n:'Dégradé, dessus texturé', s:'Coupe + Coiffage Homme'},
  {k:'018', n:'Dégradé et trait tracé', s:'Coupe + Coiffage Homme'},
  {k:'010', n:'Frange droite, dégradé bas', s:'Coupe + Coiffage Homme'},
  {k:'008', n:'Mèche texturée, dégradé', s:'Coupe + Coiffage Homme'},
  {k:'020', n:'Volume coiffé, dégradé', s:'Coupe + Coiffage Homme'},
  {k:'028', n:'Boucles sur le dessus, dégradé', s:'Coupe + Coiffage Homme'},
  {k:'032', n:'Mi-long coiffé en arrière', s:'Coupe + Coiffage Homme'},
  {k:'022', n:'Mi-long et barbe fournie', s:'Coupe et sa Détente'}
];
const N = LOOKS.length;
const cv = $('#stage'), ctx = cv.getContext('2d');
const W = cv.width, H = cv.height;
const off = document.createElement('canvas'); off.width = W; off.height = H;
const octx = off.getContext('2d');
const imgs = LOOKS.map(l => { const i = new Image(); i.decoding = 'async'; i.src = `img/look-${l.k}.webp`; return i; });

// masque de tondeuse : bord irrégulier en mèches verticales
const mask = document.createElement('canvas'); mask.width = W; mask.height = H * 2;
(() => {
  const m = mask.getContext('2d'), id = m.createImageData(W, H * 2), d = id.data;
  const off1 = new Float32Array(W);
  let a = 0, b = 0;
  for (let x = 0; x < W; x++) {           // bruit 1D lissé + fines mèches
    a += (Math.random() - .5) * 3; a *= .985;
    b += ((Math.random() - .5) * 4 - b) * .35;
    off1[x] = a * 3 + b + Math.sin(x / 70) * 14;
  }
  const soft = 120;
  for (let x = 0; x < W; x++) {
    const e = H + off1[x];
    for (let y = 0; y < H * 2; y++) {
      const v = Math.min(1, Math.max(0, (y - e) / soft));
      d[(y * W + x) * 4 + 3] = v * v * (3 - 2 * v) * 255;
    }
  }
  m.putImageData(id, 0, 0);
})();

const sec = $('.looks');
let cur = -1, target = 0, shown = 0;
const listEl = $('#looksList');
listEl.innerHTML = LOOKS.map((l, i) => `<li><button data-i="${i}"><b>${String(i + 1).padStart(2, '0')}</b>${l.n}</button></li>`).join('');
$('#lkTot').textContent = String(N).padStart(2, '0');

function caption(i) {
  if (i === cur) return; cur = i;
  const l = LOOKS[i], p = byName(l.s);
  $('#lkNum').textContent = String(i + 1).padStart(2, '0');
  $('#lkName').textContent = l.n;
  $('#lkPresta').textContent = `${p.n} · ${p.p} € · ${p.t}`;
  $('#lkBook').dataset.book = p.n;
  $$('#looksList button').forEach((b, j) => b.classList.toggle('on', j === i));
}
const ss = t => t * t * (3 - 2 * t);
function draw(pos) {
  const i = Math.max(0, Math.min(N - 1, Math.floor(pos)));
  let t = pos - i;
  t = Math.min(1, Math.max(0, (t - .22) / .56));     // pause sur chaque coupe
  t = ss(t);
  ctx.clearRect(0, 0, W, H);
  const A = imgs[i], B = imgs[Math.min(N - 1, i + 1)];
  if (A.complete && A.naturalWidth) ctx.drawImage(A, 0, 0, W, H);
  if (t > 0 && i < N - 1 && B.complete && B.naturalWidth) {
    octx.globalCompositeOperation = 'source-over';
    octx.clearRect(0, 0, W, H);
    octx.drawImage(B, 0, 0, W, H);
    octx.globalCompositeOperation = 'destination-in';
    // le bord monte de la nuque (bas) vers le sommet
    const y = -t * (H + 120);
    octx.drawImage(mask, 0, y);
    ctx.globalCompositeOperation = 'destination-out';
    ctx.drawImage(mask, 0, y);
    ctx.globalCompositeOperation = 'source-over';
    ctx.drawImage(off, 0, 0);
  }
  caption(t > .5 ? Math.min(N - 1, i + 1) : i);
}
function secProgress() {
  const r = sec.getBoundingClientRect();
  const span = sec.offsetHeight - innerHeight;
  return Math.min(1, Math.max(0, -r.top / span));
}
function loop() {
  target = secProgress() * (N - 1);
  shown += (target - shown) * (reduce ? 1 : .18);
  if (Math.abs(target - shown) < .001) shown = target;
  draw(shown);
  requestAnimationFrame(loop);
}
let started = false;
const kick = () => { if (!started) { started = true; requestAnimationFrame(loop); } };
imgs[0].onload = kick; if (imgs[0].complete) kick();
setTimeout(kick, 800);

function goTo(i) {
  i = Math.max(0, Math.min(N - 1, i));
  const span = sec.offsetHeight - innerHeight;
  const top = sec.getBoundingClientRect().top + scrollY + (i / (N - 1)) * span;
  scrollTo({ top: top + 1, behavior: reduce ? 'auto' : 'smooth' });
}
listEl.addEventListener('click', e => { const b = e.target.closest('button'); if (b) goTo(+b.dataset.i); });
$('#lkPrev').onclick = () => goTo(Math.round(shown) - 1);
$('#lkNext').onclick = () => goTo(Math.round(shown) + 1);

// glisser sur la photo = passer d'une coupe à l'autre
let sx = null;
cv.addEventListener('pointerdown', e => { sx = e.clientX; });
addEventListener('pointerup', e => {
  if (sx === null) return; const dx = e.clientX - sx; sx = null;
  if (Math.abs(dx) > 40) goTo(Math.round(shown) + (dx < 0 ? 1 : -1));
});

/* ---------- en-tête, barre mobile ---------- */
const top = $('#top'), mbar = $('#mbar');
function onScroll() {
  top.classList.toggle('solid', scrollY > 40);
  const hero = $('.hero').offsetHeight;
  const nearEnd = scrollY + innerHeight > document.body.scrollHeight - 120;
  const lr = sec.getBoundingClientRect();
  const inLooks = lr.top < innerHeight * .5 && lr.bottom > innerHeight * .5;
  mbar.classList.toggle('show', scrollY > hero * .7 && !nearEnd && !inLooks);
}
addEventListener('scroll', onScroll, { passive: true }); onScroll();

/* ---------- horaires + statut en direct (heure de Paris) ---------- */
const HRS = {1:[[570,930]],2:[[540,1140]],3:[],4:[[540,1140]],5:[[540,1140]],6:[[540,1140]],0:[]};
const DAYN = ['dimanche','lundi','mardi','mercredi','jeudi','vendredi','samedi'];
function paris() {
  const f = new Intl.DateTimeFormat('fr-FR', { timeZone:'Europe/Paris', weekday:'short', hour:'2-digit', minute:'2-digit', hour12:false });
  const parts = Object.fromEntries(f.formatToParts(new Date()).map(p => [p.type, p.value]));
  const wd = ['dim.','lun.','mar.','mer.','jeu.','ven.','sam.'].indexOf(parts.weekday);
  return { d: wd < 0 ? new Date().getDay() : wd, m: (+parts.hour % 24) * 60 + +parts.minute };
}
const hm = m => `${Math.floor(m / 60)}h${String(m % 60).padStart(2, '0')}`;
function status() {
  const { d, m } = paris();
  $$('#hours tr').forEach(tr => tr.classList.toggle('today', +tr.dataset.d === d));
  const open = (HRS[d] || []).find(([a, b]) => m >= a && m < b);
  if (open) { $('#status').textContent = 'Ouvert'; $('#statusSub').textContent = `jusqu'à ${hm(open[1])}`; return; }
  for (let k = 0; k < 8; k++) {
    const dd = (d + k) % 7, sl = (HRS[dd] || []).find(([a]) => k > 0 || a > m);
    if (sl) { $('#status').textContent = 'Fermé'; $('#statusSub').textContent = `ouvre ${k === 0 ? "aujourd'hui" : k === 1 ? 'demain' : DAYN[dd]} à ${hm(sl[0])}`; return; }
  }
}
status(); setInterval(status, 60000);

/* ---------- réservation (démonstration) ---------- */
const sheet = $('#sheet'), sel = $('#bkPresta');
sel.innerHTML = CARTE.map(c => `<optgroup label="${c.cat}">${c.items.map(i => `<option>${i.n}</option>`).join('')}</optgroup>`).join('');
let bkDay = null, bkSlot = null;
function buildDays() {
  const out = []; const now = new Date();
  for (let k = 0; out.length < 10 && k < 20; k++) {
    const dt = new Date(now); dt.setDate(now.getDate() + k);
    if (!(HRS[dt.getDay()] || []).length) continue;
    out.push(dt);
  }
  $('#bkDays').innerHTML = out.map((dt, j) => `<button data-j="${j}" data-d="${dt.getDay()}" data-l="${dt.toLocaleDateString('fr-FR', { weekday:'long', day:'numeric', month:'long' })}">${dt.toLocaleDateString('fr-FR', { weekday:'short' })}<b>${dt.getDate()}</b></button>`).join('');
  pickDay($('#bkDays button'));
}
function seeded(n) { let x = Math.sin(n * 99.1) * 10000; return x - Math.floor(x); }
function pickDay(b) {
  $$('#bkDays button').forEach(x => x.classList.toggle('on', x === b));
  bkDay = b; bkSlot = null;
  const [[a, e]] = HRS[+b.dataset.d];
  let h = '';
  for (let m = a; m + 30 <= e; m += 30) {
    const busy = seeded(m + +b.dataset.j * 7) < .35;
    h += `<button ${busy ? 'disabled' : ''} data-m="${m}">${hm(m).replace('h00', 'h')}</button>`;
  }
  $('#bkSlots').innerHTML = h; sum();
}
$('#bkDays').addEventListener('click', e => { const b = e.target.closest('button'); if (b) pickDay(b); });
$('#bkSlots').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b || b.disabled) return;
  $$('#bkSlots button').forEach(x => x.classList.toggle('on', x === b)); bkSlot = b; sum();
});
sel.onchange = sum;
function sum() {
  const p = byName(sel.value);
  $('#bkSum').innerHTML = `<strong>${p.n}</strong> · ${p.t} · ${p.p} €<br>${bkDay ? bkDay.dataset.l : ''}${bkSlot ? ' à ' + bkSlot.textContent : ' · choisissez une heure'}`;
}
function openSheet(name) {
  sel.value = name && ALL.some(i => i.n === name) ? name : 'Coupe + Coiffage Homme';
  $('#bkDone').hidden = true; buildDays();
  sheet.classList.add('open'); sheet.setAttribute('aria-hidden', 'false');
  document.body.style.overflow = 'hidden';
}
function closeSheet() { sheet.classList.remove('open'); sheet.setAttribute('aria-hidden', 'true'); document.body.style.overflow = ''; }
document.addEventListener('click', e => {
  const b = e.target.closest('[data-book]');
  if (b) { e.preventDefault(); openSheet(b.dataset.book); return; }
  if (e.target.closest('[data-close]')) closeSheet();
});
addEventListener('keydown', e => { if (e.key === 'Escape') closeSheet(); });
$('#bkGo').onclick = () => {
  const name = $('#bkName').value.trim();
  if (!bkSlot) { $('#bkSlots').animate([{ transform:'translateX(0)' }, { transform:'translateX(-6px)' }, { transform:'translateX(6px)' }, { transform:'translateX(0)' }], 260); return; }
  if (!name) { $('#bkName').focus(); return; }
  const p = byName(sel.value);
  $('#bkDoneTxt').textContent = `${name}, Ronan vous attend ${bkDay.dataset.l} à ${bkSlot.textContent} pour : ${p.n}.`;
  $('#bkDone').hidden = false;
};
})();
