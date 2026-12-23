/* NBM Entretien Plus : la neige sur l'affiche.
   Champ de hauteur de neige (grille), ombrage par la pente, pelle qui pousse la neige
   (la neige s'accumule devant la lame et s'éboule sur les côtés), flocons qui retombent. */
(function () {
  'use strict';
  var cv = document.getElementById('neige');
  if (!cv || !cv.getContext) return;
  var ctx = cv.getContext('2d');
  var reduit = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  var W = 0, H = 0, dpr = 1, C = 4, gw = 0, gh = 0;
  var h = null, grain = null;           // hauteur de neige, grain fixe
  var off = document.createElement('canvas'), octx = off.getContext('2d');
  var img = null;
  var dirty = true, visible = true, raf = 0, last = 0, frame = 0;

  /* ---------- bruit ---------- */
  function hash(x, y) { var n = x * 374761393 + y * 668265263; n = (n ^ (n >>> 13)) * 1274126177; return ((n ^ (n >>> 16)) >>> 0) / 4294967295; }
  function lisse(t) { return t * t * (3 - 2 * t); }
  function vnoise(x, y) {
    var xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi;
    var a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    var u = lisse(xf), v = lisse(yf);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function fbm(x, y) { return vnoise(x, y) * .55 + vnoise(x * 2.1 + 17, y * 2.1 + 5) * .3 + vnoise(x * 4.3 + 3, y * 4.3 + 41) * .15; }

  /* ---------- grille ---------- */
  function construire() {
    var r = cv.getBoundingClientRect();
    if (r.width < 10) return;
    var oldH = h, ow = gw, oh = gh;
    W = r.width; H = r.height;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    C = W < 700 ? 3 : 4;
    gw = Math.ceil(W / C) + 2; gh = Math.ceil(H / C) + 2;
    h = new Float32Array(gw * gh); grain = new Float32Array(gw * gh);
    off.width = gw; off.height = gh; img = octx.createImageData(gw, gh);
    var s = 7 / gw * (W / 1170 * 1.2 + .4);
    for (var y = 0; y < gh; y++) for (var x = 0; x < gw; x++) {
      var i = y * gw + x;
      grain[i] = hash(x * 7 + 3, y * 13 + 1);
      if (oldH) { // on garde la neige déjà poussée
        h[i] = oldH[Math.min(oh - 1, Math.floor(y / gh * oh)) * ow + Math.min(ow - 1, Math.floor(x / gw * ow))];
        continue;
      }
      var fx = x / gw, fy = y / gh;
      var n1 = fbm(x * s, y * s), n2 = fbm(x * s * .55 + 50, y * s * .55 + 20), n3 = vnoise(x * .55 + 9, y * .55 + 3);
      var v = .08 + .62 * Math.max(0, n1 - .28);                // couche inégale, soufflée par le vent
      v += Math.max(0, n2 - .52) * 2.4;                         // congères
      v += .7 * Math.exp(-fy / .1);                             // neige accumulée en haut
      v += .55 * Math.exp(-(1 - fy) / .14);                     // et sur le bandeau du bas
      v += .5 * (Math.exp(-fx / .07) + Math.exp(-(1 - fx) / .07));
      var cx = (fx - .5) / .34, cy = (fy - .46) / .36;
      v -= .3 * Math.exp(-(cx * cx + cy * cy));                // plus mince au centre : l'affiche se devine
      v += (n3 - .5) * .025;                                    // petit relief de surface
      if (v < 0) v = 0;
      h[i] = v;
    }
    dirty = true;
    rendre();
  }

  /* ---------- rendu ---------- */
  function rendre() {
    var d = img.data, i, x, y, p;
    for (y = 1; y < gh - 1; y++) {
      for (x = 1; x < gw - 1; x++) {
        i = y * gw + x; p = i * 4;
        var v = h[i];
        var a = v <= .03 ? 0 : v >= .2 ? 1 : (function (t) { return t * t * (3 - 2 * t); })((v - .03) / .17);
        // ombre portée de la neige plus haute (lumière en haut à gauche)
        var vo = h[i - 2 * gw - 2], sh = vo > v ? Math.min(.55, (vo - v) * 1.4) : 0;
        if (a === 0 && sh === 0) { d[p + 3] = 0; continue; }
        var dx = h[i + 1] - h[i - 1], dy = h[i + gw] - h[i - gw];
        var shade = 1 - (dx * -.6 + dy * -.8) * 2.4;
        if (shade < .55) shade = .55; else if (shade > 1.18) shade = 1.18;
        var g = (grain[i] - .5) * 5;
        var r, gg, b;
        if (shade < 1) { var t = (1 - shade) * 2.1; if (t > 1) t = 1; r = 247 - 82 * t; gg = 250 - 64 * t; b = 255 - 30 * t; }
        else { var u = (shade - 1) * 5; r = 247 + 8 * u; gg = 250 + 5 * u; b = 255; }
        if (v < .2) { var q = (.2 - v) / .2; r -= 20 * q; gg -= 12 * q; b -= 4 * q; } // neige fine : un peu bleutée, translucide
        r += g; gg += g; b += g * .5;
        var fa = a + sh * (1 - a);
        var k = sh * (1 - a);
        d[p] = (r * a + 22 * k) / fa; d[p + 1] = (gg * a + 38 * k) / fa; d[p + 2] = (b * a + 78 * k) / fa;
        d[p + 3] = fa * 255;
      }
    }
    octx.putImageData(img, 0, 0);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, cv.width, cv.height);
    ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(off, 0, 0, gw, gh, 0, 0, gw * C * dpr, gh * C * dpr);
  }

  /* ---------- éboulement (angle de repos) ---------- */
  function ebouler(x0, y0, x1, y1, iters) {
    x0 = Math.max(1, x0); y0 = Math.max(1, y0); x1 = Math.min(gw - 2, x1); y1 = Math.min(gh - 2, y1);
    var T = .3;
    for (var it = 0; it < iters; it++) {
      for (var y = y0; y <= y1; y++) for (var x = x0; x <= x1; x++) {
        var i = y * gw + x, v = h[i];
        if (v < T) continue;
        var nb = [i - 1, i + 1, i - gw, i + gw];
        for (var k = 0; k < 4; k++) {
          var j = nb[k], diff = v - h[j];
          if (diff > T) { var m = (diff - T) * .22; h[i] -= m; h[j] += m; v = h[i]; }
        }
      }
    }
  }

  /* ---------- la pelle ---------- */
  var pelle = { on: false, x: 0, y: 0, dx: 1, dy: 0, charge: 0, vitesse: 0, survol: false, pousse: 0 };
  function lame() { return W < 700 ? 24 : 36; }
  function pousser(px, py, dx, dy) {
    var B = lame(), D = W < 700 ? 7 : 10;
    var nx = -dy, ny = dx;
    var R = B + D + C * 3;
    var cx0 = Math.floor((px - R) / C), cx1 = Math.ceil((px + R) / C), cy0 = Math.floor((py - R) / C), cy1 = Math.ceil((py + R) / C);
    var front = [], pris = 0;
    for (var y = Math.max(1, cy0); y <= Math.min(gh - 2, cy1); y++) for (var x = Math.max(1, cx0); x <= Math.min(gw - 2, cx1); x++) {
      var rx = x * C + C / 2 - px, ry = y * C + C / 2 - py;
      var al = rx * dx + ry * dy, ac = rx * nx + ry * ny;
      if (Math.abs(ac) > B) continue;
      var i = y * gw + x;
      if (al >= -D && al <= D * .3) {
        var reste = .012 + grain[i] * .022;          // la lame laisse un film de neige
        if (h[i] > reste) { pris += h[i] - reste; h[i] = reste; }
      } else if (al > D * .3 && al <= D * .3 + C * 2.2 && Math.abs(ac) < B * .96) {
        front.push(i);
      }
    }
    pelle.charge += pris;
    pelle.pousse += pris;
    if (front.length) {
      var dep = pelle.charge * .24, part = dep / front.length;
      for (var f = 0; f < front.length; f++) h[front[f]] += part;
      pelle.charge -= dep;
    }
    ebouler(cx0 - 3, cy0 - 3, cx1 + 3, cy1 + 3, 2);
    dirty = true;
  }
  function vider() { // on relâche : la charge reste en tas devant la lame
    if (pelle.charge <= 0) return;
    var B = lame() * .7, cx = pelle.x + pelle.dx * 14, cy = pelle.y + pelle.dy * 14;
    var r = Math.ceil(B / C), gx = Math.round(cx / C), gy = Math.round(cy / C), tot = 0, w = [];
    for (var y = -r; y <= r; y++) for (var x = -r; x <= r; x++) {
      var e = Math.exp(-(x * x + y * y) / (r * r * .35)); w.push(e); tot += e;
    }
    var k = 0;
    for (y = -r; y <= r; y++) for (x = -r; x <= r; x++, k++) {
      var X = gx + x, Y = gy + y; if (X < 1 || Y < 1 || X >= gw - 1 || Y >= gh - 1) continue;
      h[Y * gw + X] += pelle.charge * w[k] / tot;
    }
    pelle.charge = 0;
    ebouler(gx - r - 4, gy - r - 4, gx + r + 4, gy + r + 4, 6);
    dirty = true;
  }
  function pos(e) { var r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; }
  cv.addEventListener('pointerdown', function (e) {
    var p = pos(e); pelle.on = true; pelle.x = p[0]; pelle.y = p[1];
    try { cv.setPointerCapture(e.pointerId); } catch (_) {}
    if (son.actif) son.demarrer();
    cacherAide();
    e.preventDefault();
  });
  cv.addEventListener('pointermove', function (e) {
    var p = pos(e);
    pelle.survol = e.pointerType === 'mouse';
    if (!pelle.on) { pelle.x = p[0]; pelle.y = p[1]; dirty = true; return; }
    var ddx = p[0] - pelle.x, ddy = p[1] - pelle.y, dist = Math.hypot(ddx, ddy);
    if (dist < .8) return;
    var ux = ddx / dist, uy = ddy / dist;
    // la lame tourne doucement vers la direction du geste
    pelle.dx += (ux - pelle.dx) * .5; pelle.dy += (uy - pelle.dy) * .5;
    var n = Math.hypot(pelle.dx, pelle.dy) || 1; pelle.dx /= n; pelle.dy /= n;
    var pas = Math.ceil(dist / (C * .8));
    for (var s = 1; s <= pas; s++) pousser(pelle.x + ddx * s / pas, pelle.y + ddy * s / pas, pelle.dx, pelle.dy);
    pelle.x = p[0]; pelle.y = p[1];
    pelle.vitesse = Math.min(1, pelle.vitesse * .6 + dist / 40);
  });
  function fin() { if (!pelle.on) return; pelle.on = false; vider(); }
  cv.addEventListener('mousedown', function (e) { e.preventDefault(); });
  cv.addEventListener('pointerup', fin);
  cv.addEventListener('pointercancel', fin);
  cv.addEventListener('pointerleave', function () { pelle.survol = false; dirty = true; });

  function dessinerLame() {
    if (!(pelle.on || pelle.survol)) return;
    var B = lame();
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.translate(pelle.x, pelle.y);
    ctx.rotate(Math.atan2(pelle.dy, pelle.dx) + Math.PI / 2);
    ctx.lineCap = 'round';
    ctx.strokeStyle = 'rgba(13,36,89,.55)'; ctx.lineWidth = 7;
    ctx.beginPath(); ctx.moveTo(-B, 0); ctx.lineTo(B, 0); ctx.stroke();
    ctx.strokeStyle = pelle.on ? '#a6e07f' : '#fff'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(-B, 0); ctx.lineTo(B, 0); ctx.stroke();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
  }

  /* ---------- flocons ---------- */
  var sprite = document.createElement('canvas'); sprite.width = sprite.height = 32;
  (function () { var s = sprite.getContext('2d'), g = s.createRadialGradient(16, 16, 0, 16, 16, 16);
    g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.35, 'rgba(255,255,255,.85)'); g.addColorStop(1, 'rgba(255,255,255,0)');
    s.fillStyle = g; s.fillRect(0, 0, 32, 32); })();
  var flocons = [], tempete = 0;
  function nouveau(f, haut) {
    f.z = .25 + Math.random() * .75;
    f.x = Math.random() * W; f.y = haut ? -10 - Math.random() * 40 : Math.random() * H;
    f.sol = H * (.05 + Math.random() * .95);
    f.ph = Math.random() * 6.28; f.vx = (Math.random() - .5) * 12;
    return f;
  }
  function initFlocons() { flocons = []; var n = W < 700 ? 70 : 150; for (var k = 0; k < n; k++) flocons.push(nouveau({}, false)); }
  function deposer(x, y, q) {
    var gx = Math.round(x / C), gy = Math.round(y / C);
    for (var j = -1; j <= 1; j++) for (var i = -1; i <= 1; i++) {
      var X = gx + i, Y = gy + j; if (X < 1 || Y < 1 || X >= gw - 1 || Y >= gh - 1) continue;
      h[Y * gw + X] += q * (i === 0 && j === 0 ? .4 : .075);
    }
  }
  function flocons_(dt) {
    var actifs = tempete > 0 ? flocons.length : Math.round(flocons.length * .45);
    var vent = Math.sin(last / 3200) * 18 + (tempete > 0 ? 40 : 0);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    for (var k = 0; k < actifs; k++) {
      var f = flocons[k];
      f.y += (22 + 46 * f.z) * dt * (tempete > 0 ? 1.6 : 1);
      f.x += (vent * f.z + f.vx + Math.sin(f.ph + f.y / 38) * 14) * dt;
      if (f.y > f.sol) { deposer(f.x, f.y, .018 * f.z * (tempete > 0 ? 3 : 1)); dirty = true; nouveau(f, true); continue; }
      if (f.x < -20) f.x += W + 40; else if (f.x > W + 20) f.x -= W + 40;
      var s = 2 + 5 * f.z;
      ctx.globalAlpha = .45 + .5 * f.z;
      ctx.drawImage(sprite, f.x - s / 2, f.y - s / 2, s, s);
    }
    ctx.globalAlpha = 1;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
  }

  /* ---------- reflets ---------- */
  var reflets = [];
  function reflets_(dt) {
    if (Math.random() < .5) {
      var x = 1 + Math.floor(Math.random() * (gw - 2)), y = 1 + Math.floor(Math.random() * (gh - 2));
      var v = h[y * gw + x];
      if (v > .55 && h[y * gw + x - 1] < v + .02) reflets.push({ x: x * C, y: y * C, t: 0 });
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    for (var k = reflets.length - 1; k >= 0; k--) {
      var r = reflets[k]; r.t += dt * 1.6;
      if (r.t >= 1) { reflets.splice(k, 1); continue; }
      ctx.globalAlpha = Math.sin(r.t * Math.PI) * .9;
      ctx.drawImage(sprite, r.x - 2.5, r.y - 2.5, 5, 5);
    }
    ctx.globalAlpha = 1;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
  }

  /* ---------- jauge ---------- */
  var jf = document.getElementById('jaugeFill'), jv = document.getElementById('jaugeVal'), hint = document.getElementById('hint');
  var dejaBravo = false, aideCachee = false;
  function cacherAide() { aideCachee = true; }
  function mesurer() {
    var libre = 0, tot = 0;
    for (var y = 2; y < gh - 2; y += 2) for (var x = 2; x < gw - 2; x += 2) { tot++; if (h[y * gw + x] < .09) libre++; }
    var pc = Math.round(libre / tot * 100);
    jf.style.width = pc + '%'; jv.textContent = pc + ' %';
    if (pc >= 80 && !dejaBravo) {
      dejaBravo = true;
      hint.innerHTML = '<span class="pelle" aria-hidden="true"></span>Bien déneigé ! Chez vous, Nicholas s\'en occupe : <a href="#soumission" style="color:#a6e07f;font-weight:700">soumission gratuite</a>.';
    }
    if (pc < 40) dejaBravo = false;
  }

  /* ---------- son de pelle (bruit filtré) ---------- */
  var son = {
    actif: false, ac: null, gain: null,
    demarrer: function () {
      if (this.ac) { if (this.ac.state === 'suspended') this.ac.resume(); return; }
      var AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
      var ac = this.ac = new AC();
      var buf = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate), d = buf.getChannelData(0), b = 0;
      for (var i = 0; i < d.length; i++) { b = b * .6 + (Math.random() * 2 - 1) * .4; d[i] = b * (Math.random() < .02 ? 2.2 : 1); }
      var src = ac.createBufferSource(); src.buffer = buf; src.loop = true;
      var bp = ac.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 900; bp.Q.value = .7;
      var lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 3200;
      this.gain = ac.createGain(); this.gain.gain.value = 0;
      src.connect(bp); bp.connect(lp); lp.connect(this.gain); this.gain.connect(ac.destination); src.start();
    },
    regler: function () {
      if (!this.gain) return;
      var v = this.actif && pelle.on ? Math.min(.55, pelle.vitesse * .35 + Math.min(1, pelle.pousse * 2) * .3) : 0;
      this.gain.gain.setTargetAtTime(v, this.ac.currentTime, .05);
      pelle.pousse *= .5; pelle.vitesse *= .9;
    }
  };
  var bSon = document.getElementById('son');
  bSon.addEventListener('click', function () {
    son.actif = !son.actif; bSon.setAttribute('aria-pressed', son.actif); bSon.textContent = 'Son : ' + (son.actif ? 'oui' : 'non');
    if (son.actif) son.demarrer();
  });
  document.getElementById('tempete').addEventListener('click', function () {
    if (reduit) { for (var i = 0; i < h.length; i++) h[i] += .35 + grain[i] * .1; dirty = true; mesurer(); if (!raf) boucle(performance.now()); return; }
    tempete = 6;
  });

  /* ---------- boucle ---------- */
  function boucle(t) {
    raf = 0;
    var dt = Math.min(.05, (t - (last || t)) / 1000); last = t; frame++;
    if (tempete > 0) { tempete -= dt; var q = .14 * dt; for (var i = 0; i < h.length; i++) h[i] += q * (.6 + grain[i] * .8); dirty = true; }
    rendre();
    if (!reduit) { reflets_(dt); flocons_(dt); }
    dessinerLame();
    son.regler();
    if (frame % 12 === 0) mesurer();
    dirty = false;
    if (visible && !reduit) raf = requestAnimationFrame(boucle);
    else if (visible && reduit && (pelle.on || pelle.survol)) raf = requestAnimationFrame(boucle);
  }
  function relancer() { if (!raf && visible) raf = requestAnimationFrame(boucle); }
  if (reduit) cv.addEventListener('pointermove', relancer);

  new IntersectionObserver(function (es) { visible = es[0].isIntersecting && !document.hidden; relancer(); }, { threshold: 0 }).observe(cv);
  document.addEventListener('visibilitychange', function () { visible = !document.hidden; relancer(); });
  var rt; window.addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(function () { construire(); initFlocons(); relancer(); }, 150); });

  // expose pour les tests
  window.__neige = { h: function () { return h; }, mesurer: mesurer };

  construire(); initFlocons(); mesurer(); relancer();
})();
