// Savors Food, maquette : la boîte à fenêtre (Three.js) + défilement (GSAP ScrollTrigger)
import * as THREE from 'three';
import { RoomEnvironment } from './vendor/RoomEnvironment.js';

document.documentElement.classList.add('js');
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- Produits : les vrais noms de leur carte, les vraies photos ---------- */
const PRODUCTS = {
  salee: [
    { id: 'burger', name: 'Burger bœuf' },
    { id: 'pizza', name: 'Pizza viande hachée' },
    { id: 'navette', name: 'Navette thon' },
    { id: 'croissant', name: 'Croissant saucisse' },
    { id: 'hotdog', name: 'Hot dog' },
    { id: 'cornet', name: 'Cornet poulet béchamel' },
  ],
  sucree: [
    { id: 'cookie', name: 'Cookies' },
    { id: 'fraise', name: 'Verrine fraise' },
    { id: 'oreo', name: 'Verrine oreo' },
    { id: 'bueno', name: 'Verrine bueno' },
    { id: 'speculos', name: 'Verrine spéculos' },
  ],
};
const state = { kind: 'salee', chosen: ['burger', 'pizza', 'navette', 'croissant', 'hotdog'] };
const tiles = {}; // id -> [Image x6]
function loadTiles(id) {
  if (tiles[id]) return tiles[id].ready;
  const imgs = [...Array(6)].map((_, i) => { const im = new Image(); im.decoding = 'async'; im.src = `tiles/${id}-${i}.jpg`; return im; });
  const ready = Promise.all(imgs.map((im) => im.decode().catch(() => {})));
  tiles[id] = { imgs, ready };
  return ready;
}

/* ---------- Builder UI ---------- */
const $ = (s, r = document) => r.querySelector(s);
const picksEl = $('[data-picks]');
const countEl = $('[data-count]');
const closeBtn = $('[data-close]');
const doneEl = $('[data-done]');
const rowAnim = [0, 0, 0, 0, 0]; // 0..1 arrivée de chaque rangée

function renderPicks() {
  picksEl.replaceChildren();
  for (const p of PRODUCTS[state.kind]) {
    const on = state.chosen.includes(p.id);
    const li = document.createElement('li');
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'pick'; b.dataset.id = p.id;
    b.setAttribute('aria-pressed', String(on));
    const img = document.createElement('img'); img.src = `tiles/${p.id}.jpg`; img.alt = ''; img.width = 56; img.height = 56; img.loading = 'lazy';
    const name = document.createElement('span'); name.className = 'pick__name'; name.textContent = p.name;
    const n = document.createElement('span'); n.className = 'pick__n'; n.textContent = on ? '× 6' : 'ajouter';
    b.append(img, name, n);
    b.disabled = !on && state.chosen.length >= 5;
    b.addEventListener('click', () => toggle(p.id));
    li.append(b); picksEl.append(li);
  }
  const pieces = state.chosen.length * 6;
  countEl.textContent = pieces;
  closeBtn.disabled = pieces !== 30;
  closeBtn.textContent = pieces === 30 ? 'Fermer la box' : `Encore ${5 - state.chosen.length} produit${5 - state.chosen.length > 1 ? 's' : ''}`;
  updateBoxLine();
}
function toggle(id) {
  if (box.closeT > 0.01) return;
  const i = state.chosen.indexOf(id);
  if (i >= 0) {
    state.chosen.splice(i, 1);
    rowAnim.splice(i, 1); rowAnim.push(0);
    drawInsert();
  } else if (state.chosen.length < 5) {
    state.chosen.push(id);
    const r = state.chosen.length - 1;
    rowAnim[r] = 0;
    loadTiles(id).then(() => animateRow(r));
  }
  renderPicks();
}
function animateRow(r) {
  if (reduce || !window.gsap) { rowAnim[r] = 1; drawInsert(); return; }
  const o = { v: 0 };
  gsap.to(o, { v: 1, duration: 0.9, ease: 'power3.out', onUpdate: () => { rowAnim[r] = o.v; drawInsert(); } });
}
document.querySelectorAll('.seg [data-kind]').forEach((btn) => btn.addEventListener('click', () => {
  if (state.kind === btn.dataset.kind || box.closeT > 0.01) return;
  state.kind = btn.dataset.kind;
  document.querySelectorAll('.seg [data-kind]').forEach((b) => b.setAttribute('aria-checked', String(b === btn)));
  state.chosen = [];
  rowAnim.fill(0);
  drawInsert();
  renderPicks();
}));
// flèches dans le groupe radio
$('.seg').addEventListener('keydown', (e) => {
  if (!['ArrowLeft', 'ArrowRight'].includes(e.key)) return;
  const other = [...document.querySelectorAll('.seg [data-kind]')].find((b) => b.getAttribute('aria-checked') === 'false');
  other.click(); other.focus(); e.preventDefault();
});

/* ---------- Le fond de la boîte : 30 cases, dessinées à partir des vraies photos ---------- */
const insert = document.createElement('canvas');
insert.width = 1500; insert.height = 1250; // 6 x 5 cases de 250 px
const ictx = insert.getContext('2d');
let insertTex = null;
function drawInsert() {
  const c = ictx, W = insert.width, H = insert.height, cw = W / 6, ch = H / 5, g = 10;
  c.fillStyle = '#f4f3f1'; c.fillRect(0, 0, W, H);
  for (let r = 0; r < 5; r++) {
    const id = state.chosen[r];
    for (let k = 0; k < 6; k++) {
      const x = k * cw + g / 2, y = r * ch + g / 2, w = cw - g, h = ch - g;
      // papier caissette vide
      c.fillStyle = '#ecebe8'; c.fillRect(x, y, w, h);
      if (id && tiles[id]) {
        const t = Math.min(1, Math.max(0, rowAnim[r] * 1.6 - k * 0.11));
        if (t > 0) {
          const s = 1 + (1 - t) * 0.18;
          c.save(); c.globalAlpha = t;
          c.beginPath(); c.rect(x, y, w, h); c.clip();
          const im = tiles[id].imgs[k];
          if (im.complete && im.naturalWidth) c.drawImage(im, x + w / 2 - (w * s) / 2, y + h / 2 - (h * s) / 2 - (1 - t) * 30, w * s, h * s);
          c.restore();
        }
      }
      // ombre intérieure de la case
      const grd = c.createLinearGradient(0, y, 0, y + h);
      grd.addColorStop(0, 'rgba(0,0,0,0.16)'); grd.addColorStop(0.12, 'rgba(0,0,0,0)'); grd.addColorStop(0.9, 'rgba(0,0,0,0)'); grd.addColorStop(1, 'rgba(0,0,0,0.08)');
      c.fillStyle = grd; c.fillRect(x, y, w, h);
    }
  }
  if (insertTex) insertTex.needsUpdate = true;
}

/* ---------- Three.js : la boîte ---------- */
const stageEl = $('#stage');
const canvas = $('#scene');
const box = { closeT: 0 };
let three = null;

function scallopHole(w, d, amp, wave) {
  // fenêtre festonnée comme leurs boîtes : petites vagues vers l'extérieur
  const pts = [];
  const per = 2 * (w + d);
  const n = Math.round(per / wave) * 14;
  for (let i = 0; i < n; i++) {
    const s = (i / n) * per;
    let x, z, nx, nz;
    if (s < w) { x = -w / 2 + s; z = -d / 2; nx = 0; nz = -1; }
    else if (s < w + d) { x = w / 2; z = -d / 2 + (s - w); nx = 1; nz = 0; }
    else if (s < 2 * w + d) { x = w / 2 - (s - w - d); z = d / 2; nx = 0; nz = 1; }
    else { x = -w / 2; z = d / 2 - (s - 2 * w - d); nx = -1; nz = 0; }
    const bump = amp * Math.abs(Math.sin((Math.PI * s) / wave));
    pts.push(new THREE.Vector2(x + nx * bump, -(z + nz * bump)));
  }
  return new THREE.Path(pts.reverse());
}

function initThree() {
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  } catch (e) { return null; }
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.toneMappingExposure = 0.92;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.55;

  const camera = new THREE.PerspectiveCamera(28, 1, 0.1, 100);

  const key = new THREE.DirectionalLight(0xfff4ea, 2.4);
  key.position.set(-5, 8, 3.5); key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048); key.shadow.radius = 6; key.shadow.bias = -0.0004;
  Object.assign(key.shadow.camera, { left: -5, right: 5, top: 5, bottom: -5, near: 1, far: 30 });
  scene.add(key);
  scene.add(new THREE.HemisphereLight(0xffffff, 0xcfc8c0, 0.35));

  const ground = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), new THREE.ShadowMaterial({ opacity: 0.3 }));
  ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);

  const W = 3.2, D = 2.7, H = 0.5, T = 0.03;
  const carton = new THREE.MeshStandardMaterial({ color: 0xf7f6f3, roughness: 0.86, metalness: 0 });
  const cartonIn = new THREE.MeshStandardMaterial({ color: 0xefeeea, roughness: 0.9 });
  const group = new THREE.Group(); scene.add(group);
  const add = (geo, mat, x, y, z) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; group.add(m); return m; };

  // fond + 4 parois
  add(new THREE.BoxGeometry(W, T, D), carton, 0, T / 2, 0);
  add(new THREE.BoxGeometry(W, H, T), [carton, carton, carton, carton, carton, cartonIn], 0, H / 2, -D / 2 + T / 2);
  add(new THREE.BoxGeometry(W, H, T), [carton, carton, carton, carton, cartonIn, carton], 0, H / 2, D / 2 - T / 2);
  add(new THREE.BoxGeometry(T, H, D - 2 * T), carton, -W / 2 + T / 2, H / 2, 0);
  add(new THREE.BoxGeometry(T, H, D - 2 * T), carton, W / 2 - T / 2, H / 2, 0);

  // le fond composé (photos réelles)
  insertTex = new THREE.CanvasTexture(insert);
  insertTex.colorSpace = THREE.SRGBColorSpace;
  insertTex.anisotropy = renderer.capabilities.getMaxAnisotropy();
  const iw = W - 2 * T, id = D - 2 * T;
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(iw, id), new THREE.MeshStandardMaterial({ map: insertTex, roughness: 0.75, envMapIntensity: 0.4 }));
  floor.rotation.x = -Math.PI / 2; floor.position.y = T + 0.002; floor.receiveShadow = true; group.add(floor);
  // séparateurs en carton
  const divH = 0.07, divMat = new THREE.MeshStandardMaterial({ color: 0xfbfaf8, roughness: 0.8 });
  for (let k = 1; k < 6; k++) add(new THREE.BoxGeometry(0.012, divH, id), divMat, -iw / 2 + (iw / 6) * k, T + divH / 2, 0);
  for (let r = 1; r < 5; r++) add(new THREE.BoxGeometry(iw, divH, 0.012), divMat, 0, T + divH / 2, -id / 2 + (id / 5) * r);

  // couvercle à charnière (arrière)
  const hinge = new THREE.Group(); hinge.position.set(0, H, -D / 2); group.add(hinge);
  const lid = new THREE.Group(); lid.position.set(0, 0, D / 2); hinge.add(lid);
  const LW = W + 0.03, LD = D + 0.03;
  const shape = new THREE.Shape();
  shape.moveTo(-LW / 2, -LD / 2); shape.lineTo(LW / 2, -LD / 2); shape.lineTo(LW / 2, LD / 2); shape.lineTo(-LW / 2, LD / 2); shape.lineTo(-LW / 2, -LD / 2);
  shape.holes.push(scallopHole(LW - 0.86, LD - 0.78, 0.045, 0.15));
  const top = new THREE.Mesh(new THREE.ExtrudeGeometry(shape, { depth: 0.022, bevelEnabled: false, curveSegments: 4 }), carton);
  top.rotation.x = -Math.PI / 2; top.castShadow = true; top.receiveShadow = true; lid.add(top);
  const skirtH = 0.11;
  const skirt = (w, d, x, z) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, skirtH, d), carton); m.position.set(x, -skirtH / 2, z); m.castShadow = true; m.receiveShadow = true; lid.add(m); };
  skirt(LW, 0.02, 0, LD / 2); skirt(0.02, LD, -LW / 2, 0); skirt(0.02, LD, LW / 2, 0);
  // film transparent de la fenêtre
  const film = new THREE.Mesh(new THREE.PlaneGeometry(LW - 0.7, LD - 0.62), new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.04, metalness: 0, transparent: true, opacity: 0.1, envMapIntensity: 2.2, clearcoat: 1, clearcoatRoughness: 0.03 }));
  film.rotation.x = -Math.PI / 2; film.position.y = 0.008; lid.add(film);

  // ruban satin (cuivré, comme sur leurs photos) + leur pastille SF
  const satin = new THREE.MeshPhysicalMaterial({ color: 0x6b3f1d, roughness: 0.22, metalness: 0.25, sheen: 1, sheenColor: new THREE.Color(0xd9a06a), sheenRoughness: 0.35, clearcoat: 0.4, clearcoatRoughness: 0.3 });
  const ribbon = new THREE.Group(); group.add(ribbon);
  const rb = (w, h, d, x, y, z) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), satin); m.position.set(x, y, z); m.castShadow = true; ribbon.add(m); };
  const rx = 0.62; // bande décalée, comme sur leurs boîtes
  rb(0.12, 0.006, LD + 0.02, rx, H + 0.027, 0);
  rb(0.12, H + 0.03, 0.006, rx, (H + 0.03) / 2, LD / 2 + 0.012);
  rb(0.12, H + 0.03, 0.006, rx, (H + 0.03) / 2, -LD / 2 - 0.012);
  rb(LW + 0.02, 0.006, 0.12, 0, H + 0.03, 0.42);
  rb(0.006, H + 0.03, 0.12, LW / 2 + 0.012, (H + 0.03) / 2, 0.42);
  rb(0.006, H + 0.03, 0.12, -LW / 2 - 0.012, (H + 0.03) / 2, 0.42);
  const logoTex = new THREE.TextureLoader().load('img/logo.png'); logoTex.colorSpace = THREE.SRGBColorSpace;
  const sticker = new THREE.Mesh(new THREE.CircleGeometry(0.3, 64), new THREE.MeshStandardMaterial({ map: logoTex, transparent: true, roughness: 0.5 }));
  sticker.rotation.x = -Math.PI / 2; sticker.position.set(rx, H + 0.04, 0.42); ribbon.add(sticker);

  const poses = {
    hero: { cam: new THREE.Vector3(3.9, 4.6, 7.2), look: new THREE.Vector3(0.1, 0.15, 0.2) },
    top: { cam: new THREE.Vector3(0, 12.5, 1.1), look: new THREE.Vector3(0, 0, 0.35) },
  };
  return { renderer, scene, camera, group, hinge, ribbon, poses, W, D };
}

function layout(t) {
  const w = innerWidth, h = innerHeight, narrow = w < 960;
  t.renderer.setSize(w, h, false);
  t.camera.aspect = w / h;
  t.camera.updateProjectionMatrix();
  // où poser la boîte selon l'écran : à droite du titre, puis à gauche du panneau
  t.w = w; t.h = h;
  t.heroOX = narrow ? 0.1 * w : -0.21 * w; t.heroOY = narrow ? -0.2 * h : 0.02 * h;
  t.topOX = narrow ? 0 : 0.17 * w; t.topOY = narrow ? 0.2 * h : -0.035 * h;
  t.fov = narrow ? (w < h ? 52 : 36) : 36;
  t.topFov = narrow ? (w < h ? 50 : 30) : 23;
}

const scrollState = { p: 0 };
const pointer = { x: 0, y: 0, sx: 0, sy: 0 };
addEventListener('pointermove', (e) => { pointer.x = e.clientX / innerWidth - 0.5; pointer.y = e.clientY / innerHeight - 0.5; }, { passive: true });

const lerp = (a, b, t) => a + (b - a) * t;
const clamp01 = (v) => Math.min(1, Math.max(0, v));
const ease = (t) => t * t * (3 - 2 * t);
const seg = (p, a, b) => ease(clamp01((p - a) / (b - a)));

function frame() {
  const t = three; if (!t) return;
  const p = reduce ? 1 : scrollState.p;
  const rib = seg(p, 0.05, 0.2), open = seg(p, 0.12, 0.4), cam = seg(p, 0.2, 0.52);
  const close = ease(box.closeT);
  pointer.sx += (pointer.x - pointer.sx) * 0.06; pointer.sy += (pointer.y - pointer.sy) * 0.06;

  const ribbonOut = rib * (1 - close);
  t.ribbon.position.x = ribbonOut * 4.2; t.ribbon.position.y = ribbonOut * 0.6;
  t.ribbon.visible = ribbonOut < 0.98;
  t.hinge.rotation.x = -1.66 * open * (1 - close);

  const k = cam;
  const pos = new THREE.Vector3().lerpVectors(t.poses.hero.cam, t.poses.top.cam, k);
  const look = new THREE.Vector3().lerpVectors(t.poses.hero.look, t.poses.top.look, k);
  t.camera.fov = lerp(t.fov, t.topFov, k);
  t.camera.setViewOffset(t.w, t.h, lerp(t.heroOX, t.topOX, k), lerp(t.heroOY, t.topOY, k), t.w, t.h);
  t.group.rotation.y = lerp(-0.18, 0, k) + pointer.sx * 0.12 * (1 - k * 0.7);
  t.group.rotation.x = pointer.sy * 0.05 * (1 - k);
  t.camera.position.copy(pos); t.camera.lookAt(look);
  t.renderer.render(t.scene, t.camera);
}
let running = false;
function loop() { if (!running) return; frame(); requestAnimationFrame(loop); }

/* ---------- Départ ---------- */
renderPicks();
drawInsert();
Promise.all(state.chosen.map(loadTiles)).then(() => { rowAnim.fill(1); drawInsert(); });

addEventListener('DOMContentLoaded', () => {
  three = initThree();
  if (three) {
    layout(three);
    addEventListener('resize', () => layout(three));
    stageEl.classList.add('is-3d');
    new IntersectionObserver(([e]) => { running = e.isIntersecting; if (running) loop(); }).observe(stageEl);
  }
  const { gsap, ScrollTrigger } = window;
  const builder = $('[data-builder]'), hero = $('[data-hero]');
  if (!gsap || reduce) { builder.style.opacity = 1; builder.style.visibility = 'visible'; return; }
  gsap.registerPlugin(ScrollTrigger);

  // 1. la boîte s'ouvre au défilement
  const tl = gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: stageEl, start: 'top top', end: 'bottom bottom', scrub: 0.6, onUpdate: (self) => { scrollState.p = self.progress; } } });
  tl.to(hero, { autoAlpha: 0, y: -40, duration: 0.18 }, 0.04)
    .fromTo(builder, { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, duration: 0.12 }, 0.46)
    .to({}, { duration: 0.42 });

  // 2. le buffet défile de côté (ordinateur seulement)
  const mm = gsap.matchMedia();
  mm.add('(min-width: 60rem)', () => {
    const section = $('.table'), track = $('[data-track]');
    section.classList.add('js-pin');
    const dist = () => track.scrollWidth - innerWidth;
    gsap.to(track, { x: () => -dist(), ease: 'none', scrollTrigger: { trigger: section, start: 'top top', end: () => '+=' + dist(), pin: true, scrub: 0.5, invalidateOnRefresh: true } });
    return () => section.classList.remove('js-pin');
  });
  addEventListener('load', () => ScrollTrigger.refresh());

  // 3. fermer / rouvrir la box
  closeBtn.addEventListener('click', () => {
    gsap.to(box, { closeT: 1, duration: 1.3, ease: 'power2.inOut' });
    doneEl.hidden = false; closeBtn.hidden = true;
    picksEl.querySelectorAll('button').forEach((b) => (b.disabled = true));
    doneEl.querySelector('a').focus({ preventScroll: true });
  });
  $('[data-reopen]').addEventListener('click', () => {
    gsap.to(box, { closeT: 0, duration: 1, ease: 'power2.inOut', onComplete: renderPicks });
    doneEl.hidden = true; closeBtn.hidden = false; closeBtn.focus();
  });
});

/* ---------- Cupcakes ---------- */
const cups = $('[data-cups]');
cups.addEventListener('click', (e) => {
  const b = e.target.closest('button'); if (!b) return;
  cups.querySelectorAll('button').forEach((x) => x.setAttribute('aria-checked', String(x === b)));
  const n = +b.dataset.n, pr = +b.dataset.p;
  $('[data-cupp]').textContent = `${pr} €`;
  $('[data-cupu]').textContent = `la box de ${n}, soit ${fmt2.format(pr / n)} le cupcake`;
});
cups.addEventListener('keydown', (e) => {
  if (!['ArrowLeft', 'ArrowRight'].includes(e.key)) return;
  const bs = [...cups.querySelectorAll('button')]; const i = bs.findIndex((x) => x.getAttribute('aria-checked') === 'true');
  const nb = bs[(i + (e.key === 'ArrowRight' ? 1 : bs.length - 1)) % bs.length]; nb.click(); nb.focus(); e.preventDefault();
});
const fmt2 = new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' });

/* ---------- Devis ---------- */
const form = $('[data-form]');
const est = $('[data-est]'), note = $('[data-estnote]');
const fmt = new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' });
function updateBoxLine() {
  const line = $('[data-boxline]'), sum = $('[data-boxsum]');
  if (!line) return;
  const names = state.chosen.map((id) => PRODUCTS[state.kind].find((p) => p.id === id)?.name).filter(Boolean);
  if (names.length === 5) { line.hidden = false; sum.textContent = `Votre box ${state.kind === 'salee' ? 'salée' : 'sucrée'} : ${names.join(', ')}.`; }
  else line.hidden = true;
}
function compute() {
  let total = 0, mign = 0;
  form.querySelectorAll('[data-unit]').forEach((i) => {
    const v = Math.max(0, parseInt(i.value, 10) || 0);
    total += v * parseFloat(i.dataset.unit);
    if (i.name === 'salees' || i.name === 'sucrees') mign += v;
  });
  est.textContent = fmt.format(total);
  const warn = mign > 0 && mign < 100;
  note.textContent = warn ? `Il manque ${100 - mign} pièces pour atteindre le minimum de 100.` : 'Minimum 100 pièces pour les mignardises.';
  note.classList.toggle('is-warn', warn);
}
form.addEventListener('input', compute);
compute();
$('[data-order]').addEventListener('click', () => { const b = form.querySelector('[name="box"]'); if (+b.value < 1) b.value = 1; compute(); updateBoxLine(); });
form.addEventListener('submit', (e) => {
  e.preventDefault();
  const status = $('[data-status]');
  const name = form.querySelector('[name="name"]'), mail = form.querySelector('[name="email"]');
  let ok = true;
  [name, mail].forEach((f) => { const bad = !f.checkValidity() || !f.value.trim(); f.setAttribute('aria-invalid', String(bad)); if (bad) ok = false; });
  if (!ok) { status.textContent = 'Il manque votre nom ou votre e-mail.'; (name.getAttribute('aria-invalid') === 'true' ? name : mail).focus(); return; }
  status.textContent = 'Ceci est une maquette : rien n\u2019est envoyé. Sur le vrai site, la demande arrive directement par e-mail chez Savors Food.';
});
