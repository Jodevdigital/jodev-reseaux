(() => {
  const $ = s => document.querySelector(s);

  /* ---------- horaires ---------- */
  const H = { 1: [540, 1080], 2: [540, 1080], 3: null, 4: [540, 1080], 5: [540, 1080], 6: [480, 840], 0: null };
  const X = { '2026-12-30': null, '2026-12-31': [540, 840], '2027-01-01': null, '2027-01-02': null };
  const DAYS = ['Dimanche', 'Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi'];
  const hm = m => Math.floor(m / 60) + 'h' + (m % 60 ? String(m % 60).padStart(2, '0') : '');
  const now = new Date(new Date().toLocaleString('en-US', { timeZone: 'Europe/Paris' }));
  const key = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  const slot = d => (key(d) in X) ? X[key(d)] : H[d.getDay()];
  const label = (d, i) => i === 0 ? "aujourd'hui" : i === 1 ? 'demain' : DAYS[d.getDay()].toLowerCase() + ' ' + d.getDate();

  function status() {
    const t = new Date(new Date().toLocaleString('en-US', { timeZone: 'Europe/Paris' }));
    const m = t.getHours() * 60 + t.getMinutes(), s = slot(t);
    const pill = $('#pill'), ps = pill.querySelector('span');
    let v, n;
    if (s && m >= s[0] && m < s[1]) {
      pill.className = 'pill open'; ps.textContent = 'Ouvert, sans rendez-vous';
      v = "Ouvert jusqu'à " + hm(s[1]); n = 'Entrez directement, sans rendez-vous.';
    } else {
      pill.className = 'pill';
      let nx = null;
      for (let i = 0; i < 10; i++) { const d = new Date(t); d.setDate(t.getDate() + i); const z = slot(d); if (z && (i > 0 || m < z[0])) { nx = [d, i, z]; break; } }
      ps.textContent = nx ? 'Fermé · ouvre ' + label(nx[0], nx[1]) + ' à ' + hm(nx[2][0]) : 'Fermé';
      v = s ? (m < s[0] ? 'Ouvre à ' + hm(s[0]) : "Fermé pour aujourd'hui") : "Fermé aujourd'hui";
      n = nx ? 'Prochaine ouverture : ' + label(nx[0], nx[1]) + ', ' + hm(nx[2][0]) + ' – ' + hm(nx[2][1]) + '.' : '';
    }
    $('#todayV').textContent = v; $('#todayN').textContent = n;
  }
  function hours() {
    $('#hours').innerHTML = [1, 2, 3, 4, 5, 6, 0].map(d => `<tr class="${d === now.getDay() ? 'now' : ''} ${H[d] ? '' : 'x'}"><td>${DAYS[d]}</td><td>${H[d] ? hm(H[d][0]) + ' – ' + hm(H[d][1]) : 'Fermé'}</td></tr>`).join('');
    const ks = Object.keys(X).filter(k => k >= key(now));
    if (ks.length) {
      const f = $('#fetesH'); f.hidden = false;
      f.innerHTML = '<b>Horaires des fêtes</b><ul>' + ks.map(k => { const [y, mo, da] = k.split('-').map(Number); const d = new Date(y, mo - 1, da); return `<li><span>${DAYS[d.getDay()]} ${da}/${String(mo).padStart(2, '0')}</span><span>${X[k] ? hm(X[k][0]) + ' – ' + hm(X[k][1]) : 'Fermé'}</span></li>`; }).join('') + '</ul>';
    }
  }
  status(); hours(); setInterval(status, 60000);

  /* ---------- header ---------- */
  const top = $('#top'), hero = $('.hero');
  const onScroll = () => top.classList.toggle('fix', scrollY > hero.offsetTop + hero.offsetHeight - 90);
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  /* ---------- qui s'assoit au fauteuil ---------- */
  const P = {
    hommes: {
      t: 'Pour lui', imgs: ['lui1', 'lui2'], alts: ['Coupe homme dégradée, vue de profil', 'Dégradé court, vue de dos'],
      l: [['Coupe homme', 'aux ciseaux et à la tondeuse'], ['Dégradé', 'net sur la nuque et les côtés'], ['Coiffage', 'conseils et produits pour la maison']],
      q: ['Un super salon avec un bon accueil à chaque fois. Rapport qualité prix au top.', 'Yohan L.']
    },
    femmes: {
      t: 'Pour elle', imgs: ['long', 'elle2', 'gris', 'elle4'], alts: ['Cheveux longs lissés', 'Carré plongeant blond polaire', 'Coupe courte sur cheveux gris', 'Boucles blond polaire'],
      l: [['Coupe et brushing', 'courts, carrés, longs'], ['Couleur', 'coloration, patine, gris assumé'], ['Mèches et balayage', 'du plus naturel au plus lumineux'], ['Soins', 'Lothmann Paris, au bac']],
      q: ['Elle maîtrise parfaitement les colorations, le résultat est toujours naturel et soigné. On se sent écoutée et en confiance.', 'Linda L.']
    },
    enfants: {
      t: 'Pour les petits', imgs: ['tresses', 'tresses2', 'enf3'], alts: ['Tresses collées sur une petite fille', 'Tresses collées, vue de dos', 'Tresses avec perles'],
      l: [['Première coupe', 'en douceur, à son rythme'], ['Coupe enfant', 'filles et garçons'], ['Tresses', 'collées, avec ou sans perles'], ['Soin anti-poux', 'préventif et curatif']],
      q: ['Grande première pour mon petit garçon. Mon petit de 2 ans était bien content de sa toute nouvelle coiffure. Elle s’est montrée très douce et patiente.', 'Lucie']
    },
    jours: {
      t: 'Pour les grands jours', imgs: ['mariee', 'chignon', 'jour3'], alts: ['Attache romantique fleurie', 'Chignon bouclé rouge avec fleurs', 'Boucles rouges et bijou de tête'],
      l: [['Chignons', 'mariage, communion, cérémonie'], ['Attaches romantiques', 'boucles, bijoux et fleurs'], ['Tresses de fête', 'pour les petites'], ['Conseil', 'passez en parler quelques jours avant']],
      q: ['Je recommande cette coiffeuse les yeux fermés ! Elle prend le temps de conseiller, respecte nos envies tout en apportant son regard d’experte.', 'Catherine D.']
    }
  };
  const order = Object.keys(P);
  const tabs = [...document.querySelectorAll('.band button')];
  const main = $('#stMain'), mini = $('#stMini'), txt = $('#stTxt');
  order.forEach(k => P[k].imgs.forEach(i => { const im = new Image(); im.src = `img/${i}.webp`; }));
  let curK = null;

  function showImg(k, j) {
    const p = P[k];
    main.classList.add('out');
    setTimeout(() => { main.src = `img/${p.imgs[j]}.webp`; main.alt = p.alts[j]; const done = () => main.classList.remove('out'); if (main.complete) done(); else main.onload = done; }, 200);
    [...mini.children].forEach((b, i) => b.setAttribute('aria-current', i === j));
  }
  function show(k, first) {
    if (k === curK) return; curK = k;
    const p = P[k], i = order.indexOf(k);
    tabs.forEach(b => b.setAttribute('aria-selected', b.dataset.k === k));
    const fill = () => {
      $('#stN').textContent = String(i + 1).padStart(2, '0') + ' / ' + String(order.length).padStart(2, '0');
      $('#stT').textContent = p.t;
      $('#stL').innerHTML = p.l.map(([a, b]) => `<li><b>${a}</b><span>${b}</span></li>`).join('');
      $('#stQ').innerHTML = `« ${p.q[0]} »<cite>${p.q[1]}, avis Google</cite>`;
      mini.innerHTML = p.imgs.map((im, j) => `<button aria-label="${p.alts[j]}" data-j="${j}"><img src="img/${im}.webp" alt=""></button>`).join('');
      txt.classList.remove('out');
    };
    if (first) { fill(); main.src = `img/${p.imgs[0]}.webp`; main.alt = p.alts[0]; mini.children[0].setAttribute('aria-current', true); return; }
    txt.classList.add('out');
    setTimeout(fill, 220);
    setTimeout(() => showImg(k, 0), 0);
  }
  tabs.forEach(b => b.addEventListener('click', () => show(b.dataset.k)));
  $('.band').addEventListener('keydown', e => {
    const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (!d) return;
    const i = (order.indexOf(curK) + d + order.length) % order.length; show(order[i]); tabs[i].focus();
  });
  mini.addEventListener('click', e => { const b = e.target.closest('button'); if (b) showImg(curK, +b.dataset.j); });
  show('hommes', true);

  /* ---------- avant / après ---------- */
  const N = 16, wall = $('#wall');
  const SHOW = () => matchMedia('(max-width:600px)').matches ? 6 : 8;
  wall.innerHTML = Array.from({ length: N }, (_, i) => `<button aria-label="Agrandir l'avant / après ${i + 1}"><img src="img/aa/a${String(i).padStart(2, '0')}.webp" alt="Avant et après, photo publiée par le salon" loading="lazy"></button>`).join('');
  const lim = () => [...wall.children].forEach((b, i) => b.classList.toggle('hide', !wall.dataset.all && i >= SHOW()));
  lim();
  $('#more').addEventListener('click', e => { wall.dataset.all = 1; lim(); e.target.remove(); });
  const lb = $('#lb'), lbi = $('#lbImg');
  wall.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; lbi.src = b.querySelector('img').src; lb.hidden = false; lb.querySelector('.lb-x').focus(); });
  const close = () => { lb.hidden = true; };
  lb.addEventListener('click', e => { if (e.target !== lbi) close(); });
  addEventListener('keydown', e => { if (e.key === 'Escape' && !lb.hidden) close(); });
})();
