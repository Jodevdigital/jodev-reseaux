(() => {
  'use strict';
  const reduit = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Ouvert / fermé (tous les jours 8h30 – 22h) ---------- */
  const st = document.getElementById('statut');
  const majStatut = () => {
    const d = new Date(), m = d.getHours() * 60 + d.getMinutes();
    const ouvert = m >= 510 && m < 1320;
    st.classList.toggle('ferme', !ouvert);
    st.querySelector('span').textContent = ouvert
      ? 'Ouvert maintenant · jusqu\u2019à 22h'
      : 'Fermé · ouvre à 8h30';
  };
  majStatut(); setInterval(majStatut, 60000);

  /* ---------- Façade : les vraies guirlandes scintillent ---------- */
  const fig = document.querySelector('.facade');
  const cv = document.getElementById('facade');
  const gl = cv.getContext('webgl', { premultipliedAlpha: false, antialias: false });
  const charger = (src) => new Promise((ok, ko) => { const i = new Image(); i.onload = () => ok(i); i.onerror = ko; i.src = src; });
  if (gl) {
    Promise.all([charger('img/facade.jpg'), charger('img/lumieres.png')]).then(([photo, lum]) => {
      const vs = `attribute vec2 p;varying vec2 v;uniform vec2 s;uniform vec2 o;
        void main(){v=(p*.5+.5)*s+o;v.y=1.-v.y;gl_Position=vec4(p,0.,1.);}`;
      const fs = `precision mediump float;varying vec2 v;uniform sampler2D a;uniform sampler2D b;uniform float t;
        float h(vec2 q){return fract(sin(dot(floor(q),vec2(12.9898,78.233)))*43758.5453);}
        void main(){
          vec3 c=texture2D(a,v).rgb; vec3 l=texture2D(b,v).rgb;
          float r=h(v*vec2(180.,240.)); float r2=h(v*vec2(61.,83.)+7.);
          float tw=.5+.5*sin(t*(1.3+2.2*r)+r2*40.);
          tw=pow(tw,2.2);
          float bul=l.r; float neo=l.g;
          c+=bul*tw*vec3(1.,.82,.5)*.42;
          c-=bul*(1.-tw)*.16;
          float hum=.96+.04*sin(t*9.)+.02*sin(t*23.);
          c=mix(c,c*hum+neo*vec3(.05,.1,.14),neo);
          gl_FragColor=vec4(c,1.);
        }`;
      const sh = (ty, src) => { const x = gl.createShader(ty); gl.shaderSource(x, src); gl.compileShader(x); return x; };
      const pr = gl.createProgram();
      gl.attachShader(pr, sh(gl.VERTEX_SHADER, vs)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, fs));
      gl.linkProgram(pr);
      if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return;
      gl.useProgram(pr);
      const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1,1,-1,-1,1,1,1]), gl.STATIC_DRAW);
      const lp = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(lp); gl.vertexAttribPointer(lp, 2, gl.FLOAT, false, 0, 0);
      const tex = (img, u) => { const x = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + u); gl.bindTexture(gl.TEXTURE_2D, x);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, img); };
      tex(photo, 0); tex(lum, 1);
      gl.uniform1i(gl.getUniformLocation(pr, 'a'), 0); gl.uniform1i(gl.getUniformLocation(pr, 'b'), 1);
      const uS = gl.getUniformLocation(pr, 's'), uO = gl.getUniformLocation(pr, 'o'), uT = gl.getUniformLocation(pr, 't');
      const IW = 900, IH = 1200;
      const taille = () => {
        const r = cv.getBoundingClientRect(), dpr = Math.min(devicePixelRatio || 1, 2);
        cv.width = Math.round(r.width * dpr); cv.height = Math.round(r.height * dpr);
        gl.viewport(0, 0, cv.width, cv.height);
        const ra = r.width / r.height, ri = IW / IH;
        let sx = 1, sy = 1; if (ra > ri) sy = ri / ra; else sx = ra / ri;
        gl.uniform2f(uS, sx, sy); gl.uniform2f(uO, (1 - sx) / 2, (1 - sy) * 0.35);
      };
      taille(); addEventListener('resize', taille);
      fig.classList.add('gl');
      let visible = true;
      new IntersectionObserver(([e]) => { visible = e.isIntersecting; }).observe(fig);
      const t0 = performance.now();
      const boucle = (now) => {
        if (visible) { gl.uniform1f(uT, reduit ? 0 : (now - t0) / 1000); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); }
        if (!reduit) requestAnimationFrame(boucle);
      };
      requestAnimationFrame(boucle);
    }).catch(() => {});
  }

  /* ---------- L'ardoise : leurs vrais plats du jour ---------- */
  const B = ['Bavette de boeuf', 'Sauce au choix · frites · salade'];
  const O = ['Onglet de boeuf', 'Sauce au choix · frites · salade'];
  const jours = [
    { c: 'Mer. 16/12', d: 'Mercredi 16 décembre', p: [['Linguine bolognaise', ''], ['Émincé de poulet', 'au chorizo · frites · salade'], B] },
    { c: 'Lun. 14/12', d: 'Lundi 14 décembre', p: [['Aubergine farcie', 'semoule · sauce tomate'], ['Saucisse de Toulouse', 'sauce à l\u2019échalote · purée'], B] },
    { c: 'Mar. 8/12', d: 'Mardi 8 décembre', p: [['Sot-l\u2019y-laisse de dinde', 'à la crème de morilles · riz · poêlée primeur'], ['Filet mignon', 'mariné au barbecue · gratin dauphinois · sauce au choix'], O] },
    { c: 'Lun. 7/12', d: 'Lundi 7 décembre', p: [['Filet mignon', 'de porc mariné · gratin dauphinois · salade'], ['Coq au vin', 'frites · salade'], O] },
    { c: 'Jeu. 3/12', d: 'Jeudi 3 décembre', p: [['Tajine de poulet', 'au citron confit · semoule'], ['Carré de porc', 'sauce charcutière · frites · salade'], B] },
    { c: 'Mar. 1/12', d: 'Mardi 1er décembre', p: [['Tripes', 'frites'], ['Araignée de porc', 'marinée · riz · haricots verts'], ['Parmentier de canard', 'salade'], B] },
    { c: 'Jeu. 26/11', d: 'Jeudi 26 novembre', p: [['Crépinette de dinde', 'à l\u2019échalote · frites · salade'], ['Sauté de dinde', 'sauce forestière · fondue de poireaux · frites'], B] },
    { c: 'Mar. 24/11', d: 'Mardi 24 novembre', p: [['Daube de boeuf', 'au vin blanc · carottes · pommes de terre'], ['Rôti de porc', 'sauce à l\u2019oignon · gratin dauphinois · salade'], B] }
  ];
  const zj = document.getElementById('jours'), ul = document.getElementById('plats'), ruban = document.getElementById('ruban');
  const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const montrer = (i) => {
    const j = jours[i];
    zj.querySelectorAll('button').forEach((b, k) => b.setAttribute('aria-selected', k === i ? 'true' : 'false'));
    ruban.textContent = j.d;
    ul.classList.remove('ecrit');
    ul.innerHTML = j.p.map(([n, s]) => `<li><strong>${esc(n)}</strong>${s ? `<span>${esc(s)}</span>` : ''}</li>`).join('');
    void ul.offsetWidth; ul.classList.add('ecrit');
  };
  jours.forEach((j, i) => {
    const b = document.createElement('button');
    b.type = 'button'; b.setAttribute('role', 'tab'); b.textContent = i === 0 ? 'Dernière ardoise' : j.c;
    b.addEventListener('click', () => montrer(i));
    zj.appendChild(b);
  });
  montrer(0);

  /* ---------- Vitrine : glisser à la souris ---------- */
  const df = document.getElementById('defile');
  let x0 = 0, s0 = 0, glisse = false;
  df.addEventListener('pointerdown', (e) => { if (e.pointerType !== 'mouse') return; glisse = true; x0 = e.clientX; s0 = df.scrollLeft; df.classList.add('drag'); });
  addEventListener('pointermove', (e) => { if (glisse) df.scrollLeft = s0 - (e.clientX - x0); });
  addEventListener('pointerup', () => { if (glisse) { glisse = false; df.classList.remove('drag'); } });

  /* ---------- Réservation (démo, rien n'est envoyé) ---------- */
  const f = document.getElementById('form'), nb = document.getElementById('nb'), ok = document.getElementById('ok');
  const jour = f.querySelector('[name=jour]');
  const auj = new Date(); jour.min = auj.toISOString().slice(0, 10);
  let n = 2;
  f.querySelectorAll('.couverts button').forEach((b) => b.addEventListener('click', () => { n = Math.max(1, Math.min(30, n + +b.dataset.d)); nb.textContent = n; }));
  f.addEventListener('submit', (e) => {
    e.preventDefault();
    if (f.site.value) return;
    const manque = [...f.querySelectorAll('[required]')].find((x) => !x.value.trim());
    if (manque) { manque.focus(); return; }
    const d = new Date(jour.value + 'T12:00');
    const txt = d.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' });
    const ou = { salle: 'en salle', terrasse: 'en terrasse', egal: '' }[f.ou.value];
    ok.textContent = `Demande prête : ${n} couvert${n > 1 ? 's' : ''} ${txt} à ${f.heure.value}${ou ? ' ' + ou : ''}. Sur le vrai site, Le Paris la reçoit et vous confirme.`;
    ok.hidden = false;
  });

  /* ---------- Barre mobile ---------- */
  const barre = document.getElementById('barre');
  let vHero = true, vRes = false;
  const majB = () => barre.classList.toggle('cache', vHero || vRes);
  new IntersectionObserver(([e]) => { vHero = e.isIntersecting; majB(); }).observe(document.querySelector('.hero-txt'));
  new IntersectionObserver(([e]) => { vRes = e.isIntersecting; majB(); }, { threshold: .15 }).observe(document.getElementById('reserver'));
  majB();
})();
