/* Bandeau « Offre de Noël » JoDev Digital : disparaît tout seul le 1er janvier 2027 (heure de Paris) */
(function () {
  var FIN = Date.UTC(2026, 11, 31, 23, 0, 0); // 1er janvier 2027, 00:00 à Paris
  var CLE = "jodev-promo-noel-2026";
  if (Date.now() >= FIN || !document.body) return;
  try {
    var ferme = Number(localStorage.getItem(CLE) || 0);
    if (ferme && Date.now() - ferme < 2 * 864e5) return; // refermé il y a moins de 2 jours
  } catch (e) {}

  var en = (document.documentElement.lang || "").toLowerCase().indexOf("en") === 0 || /^\/en(\/|$)/.test(location.pathname);
  var t = en ? {
    titre: "Christmas offer",
    titreCourt: "Christmas",
    long: "<b>−30%</b> on website or app development, <b>−20%</b> on subscriptions for a year",
    court: "<b>−30%</b> build · <b>−20%</b> plans",
    date: "for any request before 31 December",
    cta: "Get the offer",
    ctaCourt: "",
    lien: "/en/#contact",
    fermer: "Close the offer"
  } : {
    titre: "Offre de Noël",
    titreCourt: "Noël",
    long: "<b>−30 %</b> sur la création de site ou d’application, <b>−20 %</b> sur les abonnements pendant un an",
    court: "<b>−30 %</b> création · <b>−20 %</b> abonnements",
    date: "pour toute demande avant le 31 décembre",
    cta: "En profiter",
    ctaCourt: "",
    lien: "/contact",
    fermer: "Fermer l’offre"
  };

  var bar = document.createElement("div");
  bar.className = "promo-noel";
  bar.setAttribute("role", "region");
  bar.setAttribute("aria-label", t.titre);
  bar.innerHTML =
    '<a class="promo-noel__lien" href="' + t.lien + '">' +
      '<span class="promo-noel__titre"><span class="promo-noel__long">' + t.titre + '</span><span class="promo-noel__court">' + t.titreCourt + '</span></span>' +
      '<span class="promo-noel__sep" aria-hidden="true"></span>' +
      '<span class="promo-noel__texte"><span class="promo-noel__long">' + t.long + ' <span class="promo-noel__date">· ' + t.date + '</span></span>' +
      '<span class="promo-noel__court">' + t.court + '</span></span>' +
      '<span class="promo-noel__cta"><span class="promo-noel__long">' + t.cta + '</span><span class="promo-noel__court">' + t.ctaCourt + '</span> <i aria-hidden="true">→</i></span>' +
    '</a>' +
    '<button class="promo-noel__fermer" type="button" aria-label="' + t.fermer + '">' +
      '<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M1 1l10 10M11 1L1 11" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/></svg>' +
    '</button>';
  document.body.insertBefore(bar, document.body.firstChild);
  document.body.classList.add("promo-noel-on");

  var root = document.documentElement, attente = false;
  function caler() {
    attente = false;
    var h = bar.offsetHeight;
    root.style.setProperty("--pn-decalage", Math.max(0, h - window.scrollY) + "px");
  }
  function auDefilement() { if (!attente) { attente = true; requestAnimationFrame(caler); } }
  caler();
  window.addEventListener("scroll", auDefilement, { passive: true });
  window.addEventListener("resize", auDefilement);

  bar.querySelector(".promo-noel__fermer").addEventListener("click", function () {
    try { localStorage.setItem(CLE, String(Date.now())); } catch (e) {}
    window.removeEventListener("scroll", auDefilement);
    window.removeEventListener("resize", auDefilement);
    bar.remove();
    document.body.classList.remove("promo-noel-on");
    root.style.removeProperty("--pn-decalage");
  });
})();
