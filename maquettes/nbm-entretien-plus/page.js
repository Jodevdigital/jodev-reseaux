(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };

  var SERVICES = {
    hiver: ['Déneigement manuel', 'Déneigement des stationnements', 'Déneigement des toitures', 'Épandage de sel et de sable', 'Pelletage des entrées et des marches', 'Sablage des surfaces glissantes'],
    ete: ['Lavage à basse pression', 'Nettoyage de gouttières', 'Lavage de vitres int. / ext.', 'Nettoyage de stationnement', 'Entretien extérieur']
  };
  var FREQ = {
    hiver: ['Après chaque chute de neige', 'Contrat pour la saison', 'Une seule fois'],
    ete: ['Une seule fois', 'Au printemps et à l\'automne', 'Contrat pour la saison']
  };
  var saison = 'hiver';

  /* ---------- saisons ---------- */
  var tabs = document.querySelectorAll('.saison button'), curseur = document.querySelector('.saison-curseur');
  function placerCurseur() {
    var b = document.querySelector('.saison button[aria-selected="true"]');
    curseur.style.width = b.offsetWidth + 'px';
    curseur.style.transform = 'translateX(' + (b.offsetLeft - 4) + 'px)';
  }
  function choisirSaison(s, focus) {
    saison = s;
    document.body.classList.toggle('ete', s === 'ete');
    document.body.classList.toggle('hiver', s === 'hiver');
    tabs.forEach(function (t) {
      var on = t.dataset.saison === s;
      t.setAttribute('aria-selected', on); t.tabIndex = on ? 0 : -1;
      $('liste-' + t.dataset.saison).hidden = !on;
      if (on && focus) t.focus();
    });
    placerCurseur();
    remplirChoix();
  }
  tabs.forEach(function (t, k) {
    t.addEventListener('click', function () { choisirSaison(t.dataset.saison); });
    t.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); choisirSaison(tabs[(k + 1) % 2].dataset.saison, true); }
    });
  });
  window.addEventListener('resize', placerCurseur);
  if (document.fonts) document.fonts.ready.then(placerCurseur);

  /* ---------- météo neige (Open-Meteo, sans clé) ---------- */
  function meteo() {
    var url = 'https://api.open-meteo.com/v1/forecast?latitude=45.4765&longitude=-75.7013&daily=snowfall_sum,temperature_2m_max,temperature_2m_min&timezone=America%2FToronto&forecast_days=7';
    var liste = $('jours'), msg = $('meteoMsg');
    fetch(url).then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (j) {
      var d = j.daily, max = 4, tot = 0, gros = null;
      d.snowfall_sum.forEach(function (v) { max = Math.max(max, v || 0); });
      liste.innerHTML = '';
      d.time.forEach(function (t, k) {
        var cm = Math.round((d.snowfall_sum[k] || 0) * 10) / 10; tot += cm;
        var date = new Date(t + 'T12:00:00');
        var nom = k === 0 ? 'Aujourd\'hui' : k === 1 ? 'Demain' : date.toLocaleDateString('fr-CA', { weekday: 'long' });
        var li = document.createElement('li'); li.className = 'jour' + (cm >= 5 ? ' tempete' : '');
        li.innerHTML = '<span class="jour-n"></span><span class="jour-d"></span><span class="jour-col"><span class="jour-bar"></span></span>' +
          '<span class="jour-cm"></span><span class="jour-t"></span>';
        li.querySelector('.jour-n').textContent = nom;
        li.querySelector('.jour-d').textContent = date.toLocaleDateString('fr-CA', { day: 'numeric', month: 'long' });
        li.querySelector('.jour-bar').style.height = Math.max(2, cm / max * 76) + 'px';
        li.querySelector('.jour-cm').innerHTML = (cm > 0 ? String(cm).replace('.', ',') : '0') + '<small>cm</small>';
        li.querySelector('.jour-t').textContent = Math.round(d.temperature_2m_min[k]) + '° / ' + Math.round(d.temperature_2m_max[k]) + '°';
        if (cm >= 5 && !gros) gros = nom.toLowerCase();
        liste.appendChild(li);
      });
      tot = Math.round(tot);
      if (gros) msg.innerHTML = 'Une bonne bordée est annoncée <b>' + (gros === 'aujourd\'hui' || gros === 'demain' ? gros : 'pour ' + gros) + '</b>. Les places partent vite pendant les tempêtes : <a href="#soumission">réservez votre déneigement</a>.';
      else if (tot > 0) msg.innerHTML = 'Environ <b>' + tot + ' cm</b> attendus sur la semaine. C\'est le bon moment pour régler votre contrat avant la prochaine tempête.';
      else msg.textContent = 'Pas de neige annoncée cette semaine : profitez-en pour réserver votre place avant la prochaine tempête.';
      $('meteoSrc').textContent = 'Prévisions pour Gatineau, mises à jour à chaque visite (Open-Meteo).';
    }).catch(function () {
      liste.innerHTML = '<li class="jour vide">Les prévisions ne sont pas disponibles pour le moment.</li>';
    });
  }
  meteo();

  /* ---------- bon de soumission ---------- */
  var choix = $('choix'), bTravaux = $('bTravaux'), coches = {};
  function remplirChoix() {
    choix.innerHTML = '';
    SERVICES[saison].forEach(function (s) {
      var l = document.createElement('label'), i = document.createElement('input');
      i.type = 'checkbox'; i.name = 'services'; i.value = s; i.checked = !!coches[s];
      i.addEventListener('change', function () { coches[s] = i.checked; majBon(s); });
      l.appendChild(i); l.appendChild(document.createTextNode(s));
      choix.appendChild(l);
    });
    var f = $('fFreq'), v = f.value; f.innerHTML = '';
    FREQ[saison].forEach(function (o) { var op = document.createElement('option'); op.textContent = o; f.appendChild(op); });
    if (FREQ[saison].indexOf(v) >= 0) f.value = v;
    majBon();
  }
  function txt(el, v) { el.textContent = v || '—'; el.classList.toggle('vide', !v); }
  function majBon(nouveau) {
    txt($('bNom'), $('fNom').value.trim());
    txt($('bAdr'), $('fAdresse').value.trim());
    $('bLieu').textContent = $('fType').value + ', ' + $('fSecteur').value;
    $('bFreq').textContent = $('fFreq').value;
    $('bNotes').textContent = $('fNotes').value.trim();
    var liste = SERVICES[saison].filter(function (s) { return coches[s]; });
    bTravaux.innerHTML = '';
    if (!liste.length) { bTravaux.innerHTML = '<li class="vide">Cochez au moins un service</li>'; return; }
    liste.forEach(function (s) { var li = document.createElement('li'); li.textContent = s; if (s === nouveau) li.className = 'neuf'; bTravaux.appendChild(li); });
  }
  ['fNom', 'fAdresse', 'fType', 'fSecteur', 'fFreq', 'fNotes', 'fMail'].forEach(function (id) {
    $(id).addEventListener('input', function () { $(id).classList.remove('erreur'); majBon(); });
  });
  var now = new Date();
  $('bDate').textContent = now.toLocaleDateString('fr-CA', { day: 'numeric', month: 'long', year: 'numeric' });
  $('bNo').textContent = 'N° ' + String(now.getFullYear()).slice(2) + String(now.getMonth() + 1).padStart(2, '0') + '-' + String(Math.floor(100 + Math.random() * 900));

  $('bonForm').addEventListener('submit', function (e) {
    e.preventDefault();
    var ok = true;
    ['fNom', 'fMail'].forEach(function (id) { var el = $(id); if (!el.value.trim() || (el.type === 'email' && !el.checkValidity())) { el.classList.add('erreur'); ok = false; } });
    if (!ok) { document.querySelector('.erreur').focus(); return; }
    var t = $('tampon'); t.classList.remove('pose'); void t.offsetWidth; t.classList.add('pose');
    var demo = document.querySelector('.demo');
    demo.textContent = 'Démonstration : rien n\'a été envoyé. Sur le vrai site, la demande arrive directement dans la boîte courriel de NBM Entretien Plus.';
    if (window.innerWidth < 980) $('bonPapier').scrollIntoView({ behavior: 'smooth', block: 'center' });
  });

  var m = now.getMonth();
  choisirSaison(m >= 3 && m <= 9 ? 'ete' : 'hiver');
})();
