(() => {
  const F = [
    { id: 'double', name: 'Double pelage', sw: 'sw-double',
      breeds: 'Berger australien, spitz, samoyède, chow-chow, eurasier…',
      soins: ['Bain et séchage pour décoller le sous-poil mort', 'Brossage et démêlage complet', 'Finitions aux ciseaux : pattes, culotte, contour des oreilles'],
      quote: ['« Mon berger australien est toujours content d\'y aller. Elle fait un travail magnifique. »', 'Avis Google'],
      photos: [['275', 'Berger australien', '50% 22%'], ['273', 'Spitz', '62% 50%'], ['277', 'Chow-chow', '50% 35%'], ['282', '', '55% 50%'], ['148', 'Le sous-poil retiré au brossage', '50% 55%']] },
    { id: 'dur', name: 'Poil dur', sw: 'sw-dur',
      breeds: 'Fox terrier, westie, border terrier, schnauzer, griffon…',
      soins: ['Épilation pour garder la texture et la couleur du poil', 'Bain adapté au poil dur', 'Mise en forme de la tête et des pattes'],
      quote: null,
      photos: [['334', 'Fox terrier', '60% 15%'], ['314', '', '50% 30%'], ['313', '', '50% 40%'], ['260', 'Border terrier', '50% 45%'], ['299', 'Schnauzer', '45% 50%']] },
    { id: 'boucle', name: 'Poil bouclé', sw: 'sw-boucle',
      breeds: 'Caniche, bichon, doodle, cockapoo…',
      soins: ['Bain, séchage et brushing pour défriser avant la coupe', 'Coupe aux ciseaux, ourson ou classique', 'Hygiène : yeux, oreilles, coussinets'],
      quote: ['« Très satisfaite des soins apportés à mon bichon ! Et le petit plus, la friandise pour féliciter l\'animal d\'avoir été sage. »', 'Tite Pøp\'s'],
      photos: [['264', '', '50% 10%'], ['091', 'Caniches', '50% 30%'], ['322', '', '50% 30%'], ['168', '', '50% 50%'], ['342', '', '50% 45%']] },
    { id: 'long', name: 'Poil long', sw: 'sw-long',
      breeds: 'Yorkshire, cocker, épagneul, shih tzu, bichon maltais…',
      soins: ['Démêlage doux des nœuds', 'Coupe d\'entretien ou raccourcie selon votre choix', 'Dégagement des yeux et des coussinets'],
      quote: ['« Aline est cool et le chien le ressent : j\'ai été surpris de retrouver un chien très zen alors que c\'est une boule d\'énergie. »', 'Michael P., pour son épagneul breton'],
      photos: [['164', 'Cocker', '55% 30%'], ['030', 'Yorkshire', '50% 45%'], ['140', '', '50% 30%'], ['138', '', '50% 50%']] },
    { id: 'grand', name: 'Grand chien', sw: 'sw-grand',
      breeds: 'Bouvier bernois, golden retriever, berger allemand, labrador…',
      soins: ['Chiens de plus de 30 kg acceptés', 'Bain, séchage et brossage en profondeur', 'Toilettage adapté au gabarit et au tempérament'],
      quote: ['« Aline fait toujours un travail remarquable sur notre Bella, golden retriever. »', 'Justine D.'],
      photos: [['287', 'Bouvier bernois', '50% 55%'], ['284', 'Bouvier bernois', '55% 50%'], ['341', '', '50% 40%'], ['127', 'Golden retriever', '50% 60%']] }
  ];

  const $ = (s) => document.querySelector(s);
  const stage = $('#stage'), l0 = $('#l0'), l1 = $('#l1'), i0 = $('#i0'), i1 = $('#i1');
  const cap = $('#cap'), thumbs = $('#thumbs'), sws = $('#swatches');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let fam = 0, pic = 0, busy = false;

  // preload
  F.forEach(f => f.photos.forEach(p => { const im = new Image(); im.src = `img/p${p[0]}.webp`; }));

  F.forEach((f, k) => {
    const b = document.createElement('button');
    b.className = 'sw'; b.type = 'button'; b.setAttribute('role', 'tab');
    b.innerHTML = `<span class="fur"><img src="img/${f.sw}.webp" alt="" width="240" height="240"></span><span>${f.name}</span>`;
    b.addEventListener('click', () => setFam(k, b));
    sws.appendChild(b);
  });

  function originFrom(el) {
    const s = stage.getBoundingClientRect();
    if (!el) return [s.width / 2, s.height / 2];
    const r = el.getBoundingClientRect();
    const x = Math.min(Math.max(r.left + r.width / 2 - s.left, 0), s.width);
    const y = Math.min(Math.max(r.top + r.height / 2 - s.top, 0), s.height);
    return [x, y];
  }

  function show(src, alt, from, pos) {
    if (reduce || !i0.getAttribute('src')) { i0.src = src; i0.alt = alt; i0.style.objectPosition = pos; return; }
    busy = true;
    const [x, y] = originFrom(from);
    i1.src = src; i1.alt = alt; i1.style.objectPosition = pos;
    l1.classList.remove('go');
    l1.style.clipPath = `circle(0px at ${x}px ${y}px)`;
    const s = stage.getBoundingClientRect();
    const R = Math.hypot(Math.max(x, s.width - x), Math.max(y, s.height - y)) + 10;
    const go = () => {
      l1.classList.add('go');
      l1.style.clipPath = `circle(${R}px at ${x}px ${y}px)`;
    };
    (i1.decode ? i1.decode().catch(() => {}) : Promise.resolve()).then(() => requestAnimationFrame(() => requestAnimationFrame(go)));
    const end = () => {
      i0.src = src; i0.alt = alt; i0.style.objectPosition = pos;
      (i0.decode ? i0.decode().catch(() => {}) : Promise.resolve()).then(() => {
        l1.classList.remove('go'); l1.style.clipPath = 'circle(0% at 50% 50%)'; busy = false;
      });
    };
    setTimeout(end, 950);
  }

  function setPic(n, from) {
    const f = F[fam]; pic = n;
    const [id, label, pos] = f.photos[n];
    show(`img/p${id}.webp`, `${label || f.name} toiletté au salon`, from, pos);
    cap.textContent = label ? `${label} · ${f.name.toLowerCase()}` : f.name;
    [...thumbs.children].forEach((b, k) => b.setAttribute('aria-current', k === n ? 'true' : 'false'));
  }

  function setFam(k, from) {
    if (busy && from) return;
    fam = k;
    const f = F[k];
    [...sws.children].forEach((b, j) => b.setAttribute('aria-selected', j === k ? 'true' : 'false'));
    thumbs.innerHTML = '';
    f.photos.forEach((p, n) => {
      const b = document.createElement('button');
      b.type = 'button'; b.setAttribute('aria-label', p[1] || `Photo ${n + 1}`);
      b.innerHTML = `<img src="img/s${p[0]}.webp" alt="" loading="lazy">`;
      b.addEventListener('click', () => { if (!busy && n !== pic) setPic(n, b); });
      thumbs.appendChild(b);
    });
    setPic(0, from);
    const care = $('#care');
    $('#c-name').textContent = f.name;
    $('#c-breeds').textContent = f.breeds;
    $('#c-soins').innerHTML = f.soins.map(s => `<li>${s}</li>`).join('');
    const q = $('#c-quote');
    q.innerHTML = f.quote ? `${f.quote[0]}<cite>${f.quote[1]}</cite>` : '';
    $('#c-cta').textContent = `Rendez-vous pour un ${f.name.toLowerCase()}`;
    care.classList.remove('fade'); void care.offsetWidth; care.classList.add('fade');
    const r = document.querySelector(`#f-pelage input[value="${f.id}"]`);
    if (r) r.checked = true;
  }

  $('#c-cta').addEventListener('click', () => {
    const r = document.querySelector(`#f-pelage input[value="${F[fam].id}"]`);
    if (r) r.checked = true;
    document.querySelector('#f-animal input[value="Chien"]').checked = true;
    syncAnimal();
  });

  // ---- form ----
  const pel = $('#f-pelage');
  pel.innerHTML = F.map(f => `<label><input type="radio" name="pelage" value="${f.id}"><span><img src="img/${f.sw}.webp" alt="">${f.name}</span></label>`).join('')
    + `<label><input type="radio" name="pelage" value="nsp"><span>Je ne sais pas</span></label>`;
  function syncAnimal() {
    const chat = document.querySelector('#f-animal input:checked').value === 'Chat';
    pel.style.display = chat ? 'none' : '';
    $('#f-race').placeholder = chat ? 'Européen, persan, maine coon…' : 'Ex. berger australien';
  }
  document.querySelectorAll('#f-animal input').forEach(i => i.addEventListener('change', syncAnimal));

  const DAYS = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'];
  const MONTHS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
  const HOURS = { 2: [[9, 12.5], [14, 18]], 3: [[9, 12.5], [14, 18]], 4: [[9, 12.5], [14, 18]], 5: [[9, 12.5], [14, 18]], 6: [[8, 12]] };

  function paris() {
    const p = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Paris', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hour12: false, weekday: 'short' }).formatToParts(new Date());
    const g = (t) => p.find(x => x.type === t).value;
    const d = new Date(Date.UTC(+g('year'), +g('month') - 1, +g('day')));
    return { date: d, dow: d.getUTCDay(), h: (+g('hour') % 24) + (+g('minute')) / 60 };
  }

  const jour = $('#f-jour'), moment = $('#f-moment');
  (function fillDays() {
    const now = paris();
    let d = new Date(now.date), n = 0;
    while (n < 12) {
      d = new Date(d.getTime() + 864e5);
      const w = d.getUTCDay();
      if (!HOURS[w]) continue;
      if (d.getUTCMonth() === 0 && d.getUTCDate() === 1) continue;
      const o = document.createElement('option');
      o.value = d.toISOString().slice(0, 10); o.dataset.w = w;
      o.textContent = `${DAYS[w][0].toUpperCase() + DAYS[w].slice(1)} ${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]}`;
      jour.appendChild(o); n++;
    }
  })();
  function fillMoments() {
    const w = +jour.selectedOptions[0].dataset.w;
    moment.innerHTML = (w === 6 ? ['Samedi matin (8 h – 12 h)'] : ['Le matin (9 h – 12 h 30)', 'L\'après-midi (14 h – 18 h)']).map(t => `<option>${t}</option>`).join('');
  }
  jour.addEventListener('change', fillMoments); fillMoments();

  const form = $('#form'), err = $('#err'), done = $('#done');
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    err.textContent = '';
    const nom = $('#f-nom'), cl = $('#f-client'), tel = $('#f-tel');
    [nom, cl, tel].forEach(i => i.removeAttribute('aria-invalid'));
    if (form.site.value) return;
    const bad = [];
    if (nom.value.trim().length < 2) bad.push([nom, 'le nom de votre animal']);
    if (cl.value.trim().length < 2) bad.push([cl, 'votre nom']);
    const digits = tel.value.replace(/[^\d+]/g, '').replace(/^\+33/, '0');
    if (!/^0[1-9]\d{8}$/.test(digits)) bad.push([tel, 'un numéro de téléphone valide']);
    if (bad.length) {
      bad.forEach(b => b[0].setAttribute('aria-invalid', 'true'));
      err.textContent = 'Il manque ' + bad.map(b => b[1]).join(', ') + '.';
      bad[0][0].focus();
      return;
    }
    const animal = document.querySelector('#f-animal input:checked').value;
    const soin = document.querySelector('#f-soin input:checked').value;
    const safe = (s) => s.replace(/[<>&"]/g, c => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;' }[c]));
    done.innerHTML = `<b>Demande prête pour ${safe(nom.value.trim())}</b>${animal} · ${soin} · ${jour.selectedOptions[0].textContent}, ${moment.value.toLowerCase()}.<br>Sur le vrai site, le salon recevrait cette demande et vous rappellerait au ${safe(tel.value.trim())}. Ici, c'est une maquette : rien n'a été envoyé.`;
    done.hidden = false;
    done.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'nearest' });
  });

  // ---- live status ----
  function fmt(h) { const H = Math.floor(h), m = Math.round((h - H) * 60); return m ? `${H} h ${String(m).padStart(2, '0')}` : `${H} h`; }
  function status() {
    const { dow, h } = paris();
    const st = $('#status');
    document.querySelectorAll('#hours tr').forEach(tr => tr.classList.toggle('today', +tr.dataset.d === dow));
    const today = HOURS[dow] || [];
    const cur = today.find(([a, b]) => h >= a && h < b);
    if (cur) { st.className = 'open'; st.innerHTML = `<i></i><b>Ouvert</b> jusqu'à ${fmt(cur[1])}`; return; }
    const later = today.find(([a]) => h < a);
    if (later) { st.className = ''; st.innerHTML = `<i></i><b>Fermé</b> · rouvre à ${fmt(later[0])}`; return; }
    for (let k = 1; k <= 7; k++) {
      const w = (dow + k) % 7;
      if (HOURS[w]) { st.className = ''; st.innerHTML = `<i></i><b>Fermé</b> · rouvre ${k === 1 ? 'demain' : DAYS[w]} à ${fmt(HOURS[w][0][0])}`; return; }
    }
  }
  status(); setInterval(status, 60000);

  setFam(0, null);
  syncAnimal();
})();
