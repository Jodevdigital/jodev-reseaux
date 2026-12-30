(() => {
  'use strict';
  const $ = s => document.querySelector(s);
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Horaires réels (Google Maps) ---------- */
  const H = { 0: [[540, 720]] };
  for (let d = 1; d <= 6; d++) H[d] = [[540, 720], [900, 1140]];
  const fmt = m => Math.floor(m / 60) + 'h' + (m % 60 ? String(m % 60).padStart(2, '0') : '');
  const J = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'];
  function statut() {
    const n = new Date(), d = n.getDay(), m = n.getHours() * 60 + n.getMinutes();
    for (const [a, b] of H[d]) if (m >= a && m < b) return { open: true, txt: 'Ouvert jusqu’à ' + fmt(b) };
    for (const [a] of H[d]) if (m < a) return { open: false, txt: 'Fermé, ouvre à ' + fmt(a) };
    const dd = (d + 1) % 7;
    return { open: false, txt: 'Fermé, ouvre demain à ' + fmt(H[dd][0][0]) };
  }
  function maj() {
    const s = statut(), d = new Date().getDay();
    const live = $('#live'); live.classList.toggle('open', s.open); live.querySelector('span').textContent = s.txt;
    const pill = $('#pill'); pill.classList.toggle('open', s.open); pill.querySelector('span').textContent = s.open ? 'Ouvert maintenant' : 'Ouvert 7 j/7';
    $('#today').textContent = H[d].map(([a, b]) => fmt(a) + '–' + fmt(b)).join(', ');
    document.querySelectorAll('#hours tr').forEach(tr => tr.classList.toggle('today', (+tr.dataset.d === 0) === (d === 0)));
  }
  maj(); setInterval(maj, 60000);

  /* ---------- La boutique en relief (vraie photo + carte de profondeur) ---------- */
  const fig = $('#relief'), cv = $('#relief-gl');
  function relief() {
    const gl = cv.getContext('webgl', { antialias: false, premultipliedAlpha: false });
    if (!gl) return;
    const load = src => new Promise((ok, ko) => { const i = new Image(); i.onload = () => ok(i); i.onerror = ko; i.src = src; });
    Promise.all([load('img/boutique.webp'), load('img/boutique-relief.png')]).then(([im, dp]) => {
      const vs = 'attribute vec2 p;varying vec2 v;void main(){v=p*.5+.5;v.y=1.-v.y;gl_Position=vec4(p,0,1);}';
      const fs = `precision highp float;varying vec2 v;uniform sampler2D I,D;uniform vec2 O,S;uniform float Z;
        void main(){
          vec2 uv=(v-.5)*S+.5;
          vec2 q=uv;
          for(int i=0;i<8;i++){
            float d=texture2D(D,q).r;
            vec2 c=vec2(.5,.56);
            q=c+(uv-c)/(1.+Z*d)-O*(d-.32);
          }
          q=clamp(q,vec2(.001),vec2(.999));
          gl_FragColor=vec4(texture2D(I,q).rgb,1.);
        }`;
      const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); return o; };
      const pr = gl.createProgram();
      gl.attachShader(pr, sh(gl.VERTEX_SHADER, vs)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, fs)); gl.linkProgram(pr);
      if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return;
      gl.useProgram(pr);
      const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
      const loc = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
      const tex = (img, u, n) => {
        const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + n); gl.bindTexture(gl.TEXTURE_2D, t);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        gl.uniform1i(gl.getUniformLocation(pr, u), n);
      };
      tex(im, 'I', 0); tex(dp, 'D', 1);
      const uO = gl.getUniformLocation(pr, 'O'), uS = gl.getUniformLocation(pr, 'S'), uZ = gl.getUniformLocation(pr, 'Z');
      let W = 0, Hh = 0;
      function size() {
        const r = fig.getBoundingClientRect(), dpr = Math.min(devicePixelRatio || 1, 2);
        W = cv.width = Math.round(r.width * dpr); Hh = cv.height = Math.round(r.height * dpr);
        gl.viewport(0, 0, W, Hh);
        const ar = (r.width / r.height) / (im.width / im.height); // object-fit: cover
        gl.uniform2f(uS, ar > 1 ? 1 : ar, ar > 1 ? 1 / ar : 1);
      }
      size(); addEventListener('resize', size);
      let tx = 0, ty = 0, x = 0, y = 0, z = 0, tz = 0, inView = true;
      const AMP = .022;
      fig.addEventListener('pointermove', e => {
        const r = fig.getBoundingClientRect();
        tx = ((e.clientX - r.left) / r.width - .5) * 2; ty = ((e.clientY - r.top) / r.height - .5) * 2;
      });
      fig.addEventListener('pointerleave', () => { tx = 0; ty = 0; });
      addEventListener('deviceorientation', e => {
        if (e.gamma == null) return;
        tx = Math.max(-1, Math.min(1, e.gamma / 25)); ty = Math.max(-1, Math.min(1, (e.beta - 45) / 25));
      });
      addEventListener('scroll', () => {
        const r = fig.getBoundingClientRect();
        tz = Math.max(0, Math.min(1, -r.top / r.height)) ;
      }, { passive: true });
      new IntersectionObserver(es => { inView = es[0].isIntersecting; }).observe(fig);
      function frame() {
        if (inView) {
          x += (tx - x) * .07; y += (ty - y) * .07; z += (tz - z) * .1;
          gl.uniform2f(uO, x * AMP, y * AMP * .6);
          gl.uniform1f(uZ, .06 + z * .35);
          gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
        }
        requestAnimationFrame(frame);
      }
      frame(); fig.classList.add('gl');
    }).catch(() => {});
  }
  if (!RM) relief();

  /* ---------- Formulaire (démo) ---------- */
  $('#form').addEventListener('submit', e => {
    e.preventDefault();
    const f = e.target, m = $('#form-msg');
    if (!f.nom.value.trim() || !f.contact.value.trim()) { m.textContent = 'Indiquez votre prénom et un moyen de vous répondre.'; return; }
    m.textContent = 'Démonstration : aucune donnée n’est envoyée. Sur le vrai site, la boutique reçoit votre message.';
  });
})();
