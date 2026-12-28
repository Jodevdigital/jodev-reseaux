/* JoDev Digital : monogramme JD en 3D + vraies réalisations en profondeur, piloté par le défilement */
import * as THREE from "./three.module.min.js";
import { SVGLoader } from "./SVGLoader.js?v=2";
import { RoomEnvironment } from "./RoomEnvironment.js?v=2";

const root = document.getElementById("jd3d");
const canvas = document.getElementById("jd3d-canvas");
const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function webglOK() {
  try { const c = document.createElement("canvas"); return !!(c.getContext("webgl2") || c.getContext("webgl")); } catch (e) { return false; }
}
if (root && canvas && webglOK()) start();

function start() {
  const small = window.matchMedia("(max-width: 760px)").matches;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, small ? 1.75 : 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;

  const camera = new THREE.PerspectiveCamera(small ? 42 : 34, 1, 0.1, 100);

  /* lumières : une clé chaude (caramel), un contre-jour menthe */
  const key = new THREE.DirectionalLight(0xffe2c4, 2.2); key.position.set(-6, 8, 10); scene.add(key);
  const rim = new THREE.DirectionalLight(0xa3dcc8, 3.0); rim.position.set(8, 2, -6); scene.add(rim);
  scene.add(new THREE.AmbientLight(0xffffff, 0.25));

  /* --- le monogramme, extrudé depuis le vrai logo --- */
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 56 56">
  <path id="j" d="M17 14h10.2v21.2c0 6.6-4 10.3-10.3 10.3-2.9 0-5.6-.7-7.5-2l2.8-7.4c1.1.7 2.4 1.1 3.7 1.1 2.1 0 3.2-1.1 3.2-3.6V14Z" fill="#ffffff"/>
  <path id="d" d="M31 14h8.1c8.6 0 14.4 5.5 14.4 14.5S47.7 43 39.1 43H31V14Zm8.1 21c3.6 0 6-2.3 6-6.5s-2.4-6.5-6-6.5h-.2v13h.2Z" fill="#16b5a3"/>
  </svg>`;
  const data = new SVGLoader().parse(svg);
  const mono = new THREE.Group();
  const mats = {
    j: new THREE.MeshPhysicalMaterial({ color: 0xf4faf7, roughness: 0.22, metalness: 0.0, clearcoat: 1, clearcoatRoughness: 0.12 }),
    d: new THREE.MeshPhysicalMaterial({ color: 0x16b5a3, roughness: 0.28, metalness: 0.05, clearcoat: 1, clearcoatRoughness: 0.1 }),
    side: new THREE.MeshPhysicalMaterial({ color: 0xc9d8d2, roughness: 0.35, clearcoat: 0.6 }),
    dside: new THREE.MeshPhysicalMaterial({ color: 0x0e8d7f, roughness: 0.35, clearcoat: 0.6 })
  };
  data.paths.forEach((p, i) => {
    const isD = i === 1;
    SVGLoader.createShapes(p).forEach((shape) => {
      const geo = new THREE.ExtrudeGeometry(shape, { depth: 6, bevelEnabled: true, bevelThickness: 0.7, bevelSize: 0.55, bevelSegments: 6, curveSegments: 40 });
      const m = new THREE.Mesh(geo, isD ? [mats.d, mats.dside] : [mats.j, mats.side]);
      mono.add(m);
    });
  });
  /* SVG : y vers le bas ; on centre et on retourne */
  const box = new THREE.Box3().setFromObject(mono);
  const c = box.getCenter(new THREE.Vector3());
  mono.children.forEach((m) => m.geometry.translate(-c.x, -c.y, -c.z));
  const holder = new THREE.Group();
  mono.scale.set(0.105, -0.105, 0.105);
  holder.add(mono);
  scene.add(holder);

  /* ombre portée douce (texture radiale) */
  const sh = document.createElement("canvas"); sh.width = sh.height = 128;
  const g = sh.getContext("2d"); const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  gr.addColorStop(0, "rgba(0,0,0,.55)"); gr.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(9, 2.4), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(sh), transparent: true, depthWrite: false }));
  shadow.rotation.x = -Math.PI / 2; shadow.position.y = -2.4; scene.add(shadow);

  /* --- les vraies réalisations, en cartes arrondies --- */
  const base = root.dataset.img || "/assets/site/img/";
  const shots = [
    { f: "nadine-brusselle-site-full.webp", w: 4.2, p: [-6.2, 2.1, -3.0], r: [0.05, 0.42, -0.04] },
    { f: "tableau-de-bord.webp", w: 4.6, p: [6.4, 1.6, -2.4], r: [0.02, -0.46, 0.03] },
    { f: "adgraille-site-full.webp", w: 3.8, p: [-5.4, -2.3, 0.6], r: [-0.06, 0.5, 0.05] },
    { f: "dynastia-site-full.webp", w: 3.6, p: [5.6, -2.5, 1.2], r: [-0.04, -0.52, -0.05] },
    { f: "app-fidelite.webp", w: 1.35, p: [-2.6, 3.4, -5.5], r: [0.08, 0.25, 0.06], phone: 1 },
    { f: "excarra-site-full.webp", w: 3.4, p: [1.6, 4.1, -7.5], r: [0.12, -0.2, 0.02] },
    { f: "app-rdv.webp", w: 1.3, p: [3.0, -3.6, -4.0], r: [-0.1, -0.3, -0.06], phone: 1 },
    { f: "chiffre-affaires.webp", w: 3.6, p: [-1.2, -4.4, -8.5], r: [-0.14, 0.12, 0.02] }
  ];
  const used = shots;
  const loader = new THREE.TextureLoader();
  const cards = [];
  function rounded(w, h, r) {
    const s = new THREE.Shape();
    s.moveTo(-w / 2 + r, -h / 2); s.lineTo(w / 2 - r, -h / 2); s.quadraticCurveTo(w / 2, -h / 2, w / 2, -h / 2 + r);
    s.lineTo(w / 2, h / 2 - r); s.quadraticCurveTo(w / 2, h / 2, w / 2 - r, h / 2); s.lineTo(-w / 2 + r, h / 2);
    s.quadraticCurveTo(-w / 2, h / 2, -w / 2, h / 2 - r); s.lineTo(-w / 2, -h / 2 + r); s.quadraticCurveTo(-w / 2, -h / 2, -w / 2 + r, -h / 2);
    const geo = new THREE.ShapeGeometry(s, 10);
    const uv = geo.attributes.uv, pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) uv.setXY(i, pos.getX(i) / w + 0.5, pos.getY(i) / h + 0.5);
    return geo;
  }
  let pending = used.length;
  used.forEach((s) => {
    loader.load(base + s.f, (tex) => {
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = renderer.capabilities.getMaxAnisotropy();
      const ar = tex.image.height / tex.image.width;
      const w = s.w, h = w * ar;
      const grp = new THREE.Group();
      const pad = s.phone ? 0.09 : 0.07;
      const frame = new THREE.Mesh(rounded(w + pad * 2, h + pad * 2, s.phone ? 0.22 : 0.16),
        new THREE.MeshPhysicalMaterial({ color: s.phone ? 0x15191a : 0xf4faf7, roughness: 0.3, clearcoat: 1, transparent: true }));
      frame.position.z = -0.012;
      const screen = new THREE.Mesh(rounded(w, h, s.phone ? 0.17 : 0.1), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false, transparent: true }));
      grp.add(frame, screen);
      grp.position.set(...s.p); grp.rotation.set(...s.r);
      grp.userData = { ph: !!s.phone, p0: new THREE.Vector3(...s.p), r0: s.r, seed: Math.random() * 6.28, mats: [frame.material, screen.material] };
      scene.add(grp); cards.push(grp);
      if (--pending === 0) { root.classList.add("is-ready"); kick(); }
    }, undefined, () => { if (--pending === 0) { root.classList.add("is-ready"); kick(); } });
  });

  /* --- défilement + souris --- */
  const spread = { x: 1, y: 1, s: 1, look: 0.1, m: 1, ring: false };
  let prog = 0, target = 0, mx = 0, my = 0, tmx = 0, tmy = 0, visible = true, running = false;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const ease = (t) => 1 - Math.pow(1 - t, 3);
  function readScroll() {
    const r = root.getBoundingClientRect();
    const total = r.height - window.innerHeight;
    target = total > 0 ? clamp(-r.top / total, 0, 1) : 0;
    root.style.setProperty("--p", target.toFixed(3));
  }
  window.addEventListener("scroll", () => { readScroll(); kick(); }, { passive: true });
  if (window.matchMedia("(hover: hover)").matches) {
    window.addEventListener("pointermove", (e) => { tmx = e.clientX / window.innerWidth - 0.5; tmy = e.clientY / window.innerHeight - 0.5; kick(); }, { passive: true });
  }
  function resize() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
    const a = w / h;
    camera.userData.z = a < 0.8 ? 21 : a < 1.2 ? 19 : 17;
    spread.x = a < 0.8 ? 0.4 : a < 1.2 ? 0.7 : 0.92;
    spread.y = a < 0.8 ? 1.65 : a < 1.2 ? 1.2 : 1;
    spread.s = a < 0.8 ? 0.82 : 1;
    spread.look = a < 0.8 ? 0.45 : 0.1;
    spread.m = a < 0.8 ? 0.78 : 1;
    spread.ring = a < 0.8;
    if (spread.ring) camera.userData.z = 18.5;
  }
  window.addEventListener("resize", () => { resize(); kick(); });
  new IntersectionObserver((e) => { visible = e[0].isIntersecting; if (visible) kick(); }, { rootMargin: "100px" }).observe(root);

  const clock = new THREE.Clock();
  function frame() {
    if (!visible) { running = false; return; }
    const t = clock.getElapsedTime();
    prog += (target - prog) * (reduce ? 1 : 0.085);
    mx += (tmx - mx) * 0.06; my += (tmy - my) * 0.06;
    const p = ease(prog);

    /* le monogramme : tourne, avance, puis se pose */
    holder.rotation.y = -0.62 + p * 0.95 + mx * 0.25 + (reduce ? 0 : Math.sin(t * 0.5) * 0.04);
    holder.rotation.x = 0.12 - p * 0.14 + my * 0.12;
    holder.position.y = 0.35 + (reduce ? 0 : Math.sin(t * 0.8) * 0.06);
    holder.position.z = p * 0.8;
    const sc = (0.92 + p * 0.12) * spread.m; holder.scale.setScalar(sc);
    shadow.position.z = holder.position.z; shadow.material.opacity = 0.9 - p * 0.3;

    /* les écrans : s'écartent et passent devant la caméra */
    if (spread.ring) {
      /* téléphone : les écrans tournent en anneau autour du JD, chacun passe devant en grand */
      const n = cards.length, R = 3.5;
      cards.forEach((g, i) => {
        const u = g.userData, row = i % 2 ? 1 : -1;
        const a = (Math.floor(i / 2) / Math.ceil(n / 2)) * Math.PI * 2 + (row > 0 ? Math.PI / Math.ceil(n / 2) : 0) + prog * Math.PI * 2.2 + (reduce ? 0 : t * 0.04);
        const front = (Math.cos(a) + 1) / 2;
        g.position.set(Math.sin(a) * R, row * (2.0 + 0.2 * front) - 0.05 + (reduce ? 0 : Math.sin(t * 0.7 + u.seed) * 0.06), Math.cos(a) * R);
        g.rotation.set(-row * 0.1, a + Math.sin(a) * -0.25, 0);
        g.scale.setScalar((u.ph ? 0.95 : 0.8) * (0.75 + 0.45 * front));
        u.mats.forEach((m) => (m.opacity = 0.35 + 0.65 * front));
      });
      holder.rotation.y = -0.35 + Math.sin(prog * Math.PI * 2.2) * 0.45 + (reduce ? 0 : Math.sin(t * 0.5) * 0.04);
      holder.rotation.x = 0.08;
    } else
    cards.forEach((g, i) => {
      const u = g.userData, k = 0.5 + 0.5 * p;
      g.scale.setScalar(spread.s);
      g.position.x = u.p0.x * spread.x * k + mx * (0.3 + i * 0.04);
      g.position.y = u.p0.y * spread.y * k + 0.3 + (reduce ? 0 : Math.sin(t * 0.6 + u.seed) * 0.1) - my * 0.2;
      g.position.z = u.p0.z - 5 * (1 - p);
      g.rotation.x = u.r0[0] * (1.8 - 0.8 * p) - my * 0.08; g.rotation.y = u.r0[1] * (1.6 - 0.6 * p) + mx * 0.1; g.rotation.z = u.r0[2] * (2 - p);
    });

    camera.position.set(mx * 0.8, 0.9 + spread.look - 0.1 - my * 0.5, (camera.userData.z || 17) - p * 0.6);
    camera.lookAt(0, spread.look, 0);
    renderer.render(scene, camera);

    const settled = Math.abs(target - prog) < 0.0005 && Math.abs(tmx - mx) < 0.001 && Math.abs(tmy - my) < 0.001;
    if (settled && reduce) { running = false; return; }
    requestAnimationFrame(frame);
  }
  function kick() { if (!running && visible) { running = true; requestAnimationFrame(frame); } }

  resize(); readScroll();
  window.__jd3d = { setProgress: (v) => { target = prog = v; }, render: () => frame };
  kick();
}
