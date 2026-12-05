#!/usr/bin/env python3
"""Pages services de l'aperçu refonte (réutilise build_pages.page / hero / cta)."""
import json, os, sys, io, contextlib
sys.argv = ["x"]
with contextlib.redirect_stdout(io.StringIO()):
    import build_pages as B
FAQ = json.load(open("/tmp/faqs.json"))
LIVE = B.LIVE
S = [
 dict(slug="creation-site-web", title="Création de site internet professionnel | JoDev Digital",
  desc="Création de site internet professionnel, rapide et prêt pour Google pour indépendants, artisans, restaurants, commerces et PME. Dès 59 € par mois. Devis gratuit sous 24 h.",
  crumb="Création de site web", h1='Création de site <em>internet</em>.',
  lede="Un site qui rassure en quelques secondes, explique votre offre simplement et transforme vos visiteurs en demandes de devis.",
  price='59 €<span>/mois*</span> ou <span>dès</span> 599 € à l’achat',
  ben=[("Première impression","Un design crédible qui rassure vos visiteurs dès l’arrivée."),("Structure claire","Services, tarifs, réalisations et contact, faciles à trouver."),("Parfait sur téléphone","Pensé d’abord pour le mobile, puis tablette et ordinateur."),("Prêt pour Google","Titres, descriptions, vitesse et données structurées dès le départ.")],
  proof=("adgraille-site-full.webp",1018,578,"AdGraille","Restaurant à Caudry","Carte, photos et commande par WhatsApp en un clic, pensé pour transformer chaque visite en commande.","https://jodevdigital.com/adgraille/","Voir le site AdGraille"),
  steps=[("Cadrage","Votre activité, vos clients et vos objectifs."),("Structure","Des pages simples, lisibles et orientées contact."),("Création","Design sur mesure, images optimisées, tests sur téléphone."),("Mise en ligne","Vérification du référencement, des liens, du formulaire et de la vitesse.")],
  inc=["Formulaire de contact","Bouton WhatsApp","Avis Google","Carte","Réalisations","Tarifs","FAQ","Pages locales","Sécurité","Suivi après mise en ligne"],
  rel=[("Site vitrine","site-vitrine"),("SEO local","seo-local"),("Maintenance","maintenance-site-web")]),
 dict(slug="site-vitrine", title="Site vitrine professionnel | JoDev Digital, Caudry",
  desc="Création de site vitrine professionnel pour présenter votre activité, vos services et vos avis, et recevoir des demandes. Dès 59 € par mois tout compris. Devis gratuit.",
  crumb="Site vitrine", h1='Site <em>vitrine</em> professionnel.',
  lede="La base idéale pour présenter votre activité, donner confiance et recevoir des demandes, sans complexité inutile.",
  price='59 €<span>/mois*</span> tout compris ou <span>dès</span> 599 €',
  ben=[("Votre activité en valeur","Un design professionnel et rassurant, à votre image."),("Tout au même endroit","Services, photos, avis et coordonnées."),("Un point d’entrée simple","Depuis Google, Facebook, Instagram ou votre carte de visite."),("Plus de demandes","Des boutons de contact visibles sur chaque page.")],
  proof=("comptoir-alsacien-site-full.webp",960,600,"Le Comptoir Alsacien","Spécialités d’Alsace","Galerie, catalogue produits et formulaire de devis pour les événements et les coffrets CSE.","https://www.lecomptoiralsacien.com/","Voir le site"),
  steps=[("Vos pages","Accueil, services, réalisations, tarifs, contact."),("Vos textes","Rédigés ou optimisés pour expliquer votre offre clairement."),("Votre image","Un design cohérent avec votre marque et votre niveau de prestation."),("En ligne","Liens, formulaire, avis et référencement configurés.")],
  inc=["Jusqu’à 5 pages","Hébergement","Nom de domaine","Fiche Google","Mises à jour","1 h de modifications par mois","Formulaire","WhatsApp","Avis Google"],
  rel=[("Création de site web","creation-site-web"),("SEO local","seo-local"),("Tarifs","../tarifs/")]),
 dict(slug="application-mobile", title="Application mobile sur mesure iPhone et Android | JoDev Digital",
  desc="Création d’application mobile sur mesure pour iPhone et Android : réservation, commande, fidélité, espace client et outils métier. Dès 1 000 €. Devis gratuit sous 24 h.",
  crumb="Application mobile", h1='Application <em>mobile</em> sur mesure.',
  lede="Une application donne à vos clients ou à votre équipe un accès direct à vos services, avec une interface simple et pensée pour l’usage quotidien.",
  price='<span>dès</span> 1 000 €',
  ben=[("Rapide et claire","Une expérience fluide, directement depuis le téléphone."),("Vos services en poche","Commande, réservation, fidélité, espace client ou suivi."),("Image premium","Un outil plus marquant qu’un simple formulaire."),("Connectée","Reliée à un back-office ou à une application web si besoin.")],
  proof=("pack-fidelite.webp",1400,902,"Pack Fidélité","Application de fidélité","Carte de fidélité dans le téléphone des clients, QR code au comptoir et roue des cadeaux quand la carte est pleine.","https://jodevdigital.com/fidelite/demo/","Essayer la démo"),
  steps=[("Parcours","Les écrans utiles et le parcours de vos utilisateurs."),("Interface","Simple, moderne et cohérente avec votre marque."),("Développement","Les fonctions prioritaires, testées sur plusieurs téléphones."),("Lancement","Publication sur les stores, ou version web-app selon votre budget.")],
  inc=["iPhone","Android","Web-app","Notifications","Espace client","Réservation","Commande","Fidélité","Back-office"],
  rel=[("Application web","application-web"),("CRM sur mesure","crm-sur-mesure"),("Réalisations","../realisations/")]),
 dict(slug="application-web", title="Application web sur mesure | JoDev Digital",
  desc="Développement d’application web sur mesure : tableau de bord, espace client, gestion de prospects, outils internes et automatisations. Dès 800 €. Devis gratuit sous 24 h.",
  crumb="Application web", h1='Application <em>web</em> sur mesure.',
  lede="Centralisez votre activité, gagnez du temps, suivez vos données et automatisez les tâches qui prennent trop de place au quotidien.",
  price='<span>dès</span> 800 €',
  ben=[("Adaptée à vous","Un outil qui suit votre organisation, pas l’inverse."),("Tout suivre","Prospects, clients, statuts, documents et tâches dans un tableau de bord."),("Moins d’erreurs","Formulaires, historiques et automatisations."),("Évolutive","Paiements, notifications, rôles ou exports, ajoutés plus tard.")],
  proof=("excarra-site-full.webp",960,600,"EXCARRA","Plateforme de mobilité","Recherche, réservation, paiement en ligne, espace membre et tableau de bord propriétaire, avec un assistant IA en 10 langues.","https://excarra.com/fr/","Voir la plateforme"),
  steps=[("Analyse","Votre métier, les rôles des utilisateurs et les données à suivre."),("Interface","Simple, pour que l’outil soit vraiment utilisé au quotidien."),("Développement","Les fonctions prioritaires, testées sur ordinateur et téléphone."),("Mise en ligne","Accès sécurisés et accompagnement sur les évolutions.")],
  inc=["Tableau de bord","Espace client","Comptes et rôles","Paiement en ligne","Exports","Notifications","Automatisations","Version mobile"],
  rel=[("CRM sur mesure","crm-sur-mesure"),("Application mobile","application-mobile"),("Réalisations","../realisations/")]),
 dict(slug="crm-sur-mesure", title="CRM et logiciel sur mesure | JoDev Digital",
  desc="Création de CRM et de logiciel Windows sur mesure pour gérer prospects, clients, ventes, commissions, tâches et statistiques. Dès 1 000 €. Devis gratuit sous 24 h.",
  crumb="CRM sur mesure", h1='CRM et logiciel <em>sur mesure</em>.',
  lede="Suivez vos prospects, vos clients, vos ventes et vos actions, sans perdre de temps dans des outils trop complexes.",
  price='<span>dès</span> 1 000 €',
  ben=[("Tout centralisé","Prospects, clients, statuts, notes et historiques."),("Suivi commercial","Relances, commissions et documents."),("Tableaux de bord","Des chiffres simples pour piloter l’activité."),("À votre méthode","Pas un logiciel générique mal adapté.")],
  proof=("tableau-de-bord.webp",1200,690,"EXCARRA Admin","Logiciel Windows","Tableau de bord en direct, chiffre d’affaires, suivi des locations, vérification d’identité, calendrier et journal d’audit.","https://jodevdigital.com/excarra-admin","Voir la présentation"),
  steps=[("Analyse","Votre parcours commercial et les informations à suivre."),("Écrans","Prospects, pipeline, clients, tâches, documents, statistiques."),("Développement","Accès, formulaires, filtres, rôles et exports."),("Amélioration","Ajustements progressifs selon les retours de l’équipe.")],
  inc=["Logiciel Windows","Version web","Pipeline","Commissions","Import de fichiers","Exports CSV","Rôles","Statistiques","Paiements Stripe"],
  rel=[("Application web","application-web"),("Application mobile","application-mobile"),("Réalisations","../realisations/")]),
 dict(slug="seo-local", title="Référencement local Google (SEO local) | JoDev Digital",
  desc="Référencement local pour être trouvé sur Google à Caudry, Cambrai et dans le Cambrésis : pages locales, fiche Google, avis et bases techniques. Audit gratuit.",
  crumb="SEO local", h1='Référencement <em>local</em> Google.',
  lede="Être trouvé par vos futurs clients quand ils cherchent un professionnel près de chez eux, au moment où ils sont prêts à acheter.",
  price='Audit gratuit<span>, accompagnement sur devis</span>',
  ben=[("Clair pour Google","Vos services et vos zones d’intervention bien compris."),("Pages locales utiles","Des pages ville écrites pour vos clients."),("Fiche Google cohérente","Site, avis et fiche Google qui se renforcent."),("Bases techniques","Titres, descriptions, données structurées, plan du site et liens internes.")],
  proof=None,
  steps=[("Audit","Votre site, vos pages, vos mots-clés et votre présence locale."),("Corrections","Bases techniques et liens internes cohérents."),("Contenus","Des pages ciblées par service, ville ou type de client."),("Suivi","Mesure des progrès et ajout de pages utiles.")],
  inc=["Audit gratuit","Fiche Google","Pages locales","Avis Google","Données structurées","Plan du site","Search Console","Vitesse"],
  rel=[("Audit gratuit","../audit-site-gratuit/"),("Site web Caudry","../creation-site-web-caudry/"),("Site web Cambrai","../creation-site-web-cambrai/")]),
 dict(slug="maintenance-site-web", title="Maintenance de site internet : sécurité et mises à jour | JoDev Digital",
  desc="Maintenance de site internet : sécurité, sauvegardes, mises à jour, corrections et petites modifications chaque mois. Incluse dans nos formules dès 59 € par mois.",
  crumb="Maintenance", h1='Maintenance de <em>site internet</em>.',
  lede="Un site doit rester rapide, sécurisé et à jour. La maintenance évite que de petits problèmes deviennent de gros blocages, sans que vous ayez à gérer la technique.",
  price='Incluse dès 59 €<span>/mois* dans nos formules, ponctuelle sur devis</span>',
  ben=[("Surveillance","Liens cassés, formulaires, affichage mobile et images."),("Sécurité","Bonnes pratiques serveur, fichiers propres et sauvegardes."),("Mises à jour","Contenus, tarifs, photos ou pages, selon votre activité."),("Optimisation","Vitesse, référencement et confort de lecture, en continu.")],
  proof=None,
  steps=[("État des lieux","L’état actuel du site et les priorités."),("Corrections","Les problèmes techniques ou visuels urgents."),("Routine","Sauvegardes, tests, contenus et sécurité."),("Améliorations","Des propositions régulières pour garder un site utile.")],
  inc=["Sauvegardes","Sécurité","Mises à jour","1 h de modifications par mois","Surveillance","Vitesse","Hébergement","Nom de domaine"],
  rel=[("Création de site web","creation-site-web"),("Tarifs","../tarifs/"),("SEO local","seo-local")]),
 dict(slug="creation-site-restaurant", title="Création de site pour restaurant : menu, réservation, SEO local | JoDev Digital",
  desc="Site internet pour restaurant, pizzeria, snack ou traiteur : menu en ligne, photos, avis Google, réservation et commande, carte Google Maps. Dès 59 € par mois. Devis gratuit.",
  crumb="Site restaurant", h1='Un site qui donne <em>faim</em>.',
  lede="Vos clients regardent la carte, les photos et les avis avant de pousser la porte. Le site doit leur donner envie, puis les faire réserver ou commander en un geste.",
  price='59 €<span>/mois*</span>, 89 €<span>/mois* avec réservation</span>',
  ben=[("La carte toujours à jour","Plats, prix, formules et allergènes, modifiables sans réimprimer."),("Des photos qui comptent","Vos plats et votre salle mis en valeur, chargés vite sur téléphone."),("Réserver ou commander","Appel, WhatsApp, réservation en ligne ou commande à emporter, en un clic."),("Trouvé dans le quartier","Fiche Google, horaires, adresse et avis cohérents avec le site.")],
  proof=("adgraille-site-full.webp",1018,578,"AdGraille","Restaurant à Caudry","Carte, photos et commande par WhatsApp en un clic, pensé pour transformer chaque visite en commande.","https://jodevdigital.com/adgraille/","Voir le site AdGraille"),
  steps=[("Votre maison","Votre cuisine, votre ambiance et ce qui vous distingue."),("La carte","Menu clair, photos, horaires, avis et accès."),("Le téléphone d’abord","La majorité de vos clients arrivent depuis un mobile."),("En ligne","Google Maps, réseaux sociaux, QR code et réservation reliés.")],
  inc=["Menu en ligne","Galerie photos","Avis Google","Réservation","Commande à emporter","QR code de table","Horaires","Carte Google Maps","Bouton WhatsApp"],
  rel=[("QR code restaurant","qr-code-restaurant"),("Site web Caudry","../creation-site-web-caudry/"),("Tarifs","../tarifs/")]),
 dict(slug="creation-site-artisan", title="Création de site pour artisan : devis, chantiers, zone | JoDev Digital",
  desc="Site internet pour artisan du bâtiment, plombier, électricien, menuisier ou paysagiste : photos de chantiers, zone d’intervention, avis et demande de devis. Dès 59 € par mois.",
  crumb="Site artisan", h1='Vos chantiers parlent <em>pour vous</em>.',
  lede="Un client qui cherche un artisan veut voir du travail réel, savoir si vous venez chez lui et pouvoir demander un devis sans perdre de temps. Le site répond aux trois.",
  price='59 €<span>/mois*</span> ou <span>dès</span> 599 € à l’achat',
  ben=[("Vos réalisations","Photos avant/après et chantiers récents, rangés par type de travaux."),("Votre zone","Les communes où vous intervenez, claires pour le client et pour Google."),("Demande de devis","Un formulaire court : type de travaux, commune, photos, délai."),("La confiance","Avis clients, garanties, assurances et certifications mises en avant.")],
  proof=None,
  steps=[("Vos métiers","Les prestations qui vous font vivre et celles à développer."),("La structure","Une page par prestation, une page par secteur si besoin."),("Les preuves","Chantiers, avis, labels et années d’expérience."),("Mobile et Google","Rapide sur téléphone et bien référencé dans votre zone.")],
  inc=["Galerie de chantiers","Pages prestations","Zone d’intervention","Formulaire de devis","Avis Google","Bouton WhatsApp","Fiche Google","Pages locales"],
  rel=[("Site vitrine","site-vitrine"),("SEO local","seo-local"),("Site web Cambrai","../creation-site-web-cambrai/")]),
 dict(slug="qr-code-restaurant", title="QR code restaurant et menu digital | JoDev Digital",
  desc="QR code de table et menu digital pour restaurant : carte à jour sans réimpression, photos, allergènes, avis Google et réseaux sociaux. Mieux qu’un PDF. Devis gratuit.",
  crumb="QR code restaurant", h1='Le menu dans la <em>poche</em> du client.',
  lede="Un QR code bien pensé n’ouvre pas un PDF illisible. Il ouvre une vraie carte, rapide, lisible sur téléphone, que vous mettez à jour vous-même.",
  price='Sur devis<span>, inclus dans la formule site restaurant</span>',
  ben=[("Carte à jour","Un plat épuisé, un nouveau prix : changé en une minute, sans réimprimer."),("Lisible au téléphone","Catégories, photos et allergènes, sans zoomer dans un PDF."),("Avis et réseaux","Le client laisse un avis Google ou vous suit depuis la table."),("À votre image","Couleurs, typographie et photos de votre restaurant.")],
  proof=None,
  steps=[("Le contenu","Votre carte, vos formules, vos allergènes."),("La page mobile","Une carte pensée pour le pouce, rapide même en 4G."),("Le QR code","Chevalets de table, vitrine, flyers ou ticket."),("Les mises à jour","Vous modifiez, ou on s’en charge chaque mois.")],
  inc=["Menu digital","QR code de table","Photos des plats","Allergènes","Lien avis Google","Réseaux sociaux","Plusieurs langues","Mises à jour"],
  rel=[("Site restaurant","creation-site-restaurant"),("Pack Fidélité","https://jodevdigital.com/fidelite/demo/"),("Tarifs","../tarifs/")]),
]
def lk(h): return h if h.startswith(("http","../")) else f"../{h}/"
for s in S:
    ben = "".join(f'<li><span class="feat-n">0{i+1}</span><h3>{a}</h3><p>{b}</p></li>' for i,(a,b) in enumerate(s["ben"]))
    st = "".join(f'<li><strong>{a}</strong><p>{b}</p></li>' for a,b in s["steps"])
    inc = "".join(f"<li>{x}</li>" for x in s["inc"])
    faq = FAQ[s["slug"]]
    fq = "".join(f"<details><summary>{q.strip().rstrip('?').strip()}&nbsp;?</summary><p>{a}</p></details>" for q,a in faq)
    rel = "".join(f'<a class="link" href="{lk(h)}">{n}</a>' for n,h in s["rel"])
    proof = ""
    if s["proof"]:
        img,w,h,name,where,txt,url,lab = s["proof"]
        tgt = ' target="_blank" rel="noreferrer"' if "jodevdigital.com" not in url else ""
        proof = f'''
<section class="plans svc" aria-labelledby="proof-h">
  <div class="sec-head"><h2 id="proof-h" class="h2"><span class="knot">Un exemple</span> en ligne.</h2><p>Un vrai projet, pour un vrai client, utilisé tous les jours.</p></div>
  <article class="case is-in"><a class="case-shot" href="{url}"{tgt} tabindex="-1" aria-hidden="true"><span class="case-bar"><i></i><i></i><i></i></span><img src="../img/{img}" alt="" width="{w}" height="{h}" loading="lazy" decoding="async"></a>
    <div class="case-txt"><h3 class="case-h">{name}</h3><p class="case-where">{where}</p><p class="case-p">{txt}</p><p><a class="link" href="{url}"{tgt}>{lab}</a></p></div></article>
</section>'''
    body = B.hero(s["crumb"], s["h1"], s["lede"],
        f'\n    <p class="phero-price">{s["price"]}</p>\n    <div class="phero-btns"><a class="btn btn-light" href="../contact/">Demander un devis gratuit</a><a class="link link-light" href="../tarifs/">Voir les tarifs</a></div>') + f'''
<section class="plans svc" aria-labelledby="ben-h">
  <div class="sec-head"><h2 id="ben-h" class="h2"><span class="knot">Ce que</span> ça vous apporte.</h2><p>Chaque projet sert votre activité : clarifier votre offre, donner confiance et rendre le contact évident.</p></div>
  <ul class="feats">{ben}</ul>
</section>{proof}
<section class="plans svc" aria-labelledby="st-h">
  <div class="sec-head"><h2 id="st-h" class="h2"><span class="knot">Notre méthode</span> en 4 étapes.</h2><p>Un seul interlocuteur du début à la fin, et des points réguliers par email.</p></div>
  <ol class="steps4">{st}</ol>
  <h3 class="inc-h">Selon votre besoin</h3>
  <ul class="communes inc">{inc}</ul>
</section>
<section class="faq" aria-labelledby="faq-titre">
  <h2 id="faq-titre" class="h2">Questions fréquentes.</h2>
  <div class="faq-list">{fq}</div>
</section>
<section class="plans svc related"><p class="zones-more">Voir aussi : {rel}</p></section>
{B.cta()}'''
    fld = {"@type":"FAQPage","mainEntity":[{"@type":"Question","name":q.strip(),"acceptedAnswer":{"@type":"Answer","text":a}} for q,a in faq]}
    svc = {"@type":"Service","name":s["crumb"],"serviceType":s["crumb"],"description":s["desc"],"provider":{"@id":LIVE+"/#localbusiness"},
           "areaServed":[{"@type":"City","name":c} for c in ["Caudry","Cambrai","Le Cateau-Cambrésis","Solesmes","Valenciennes"]]+[{"@type":"Country","name":"France"}]}
    os.makedirs(os.path.join(B.ROOT, s["slug"]), exist_ok=True)
    open(os.path.join(B.ROOT, s["slug"], "index.html"), "w", encoding="utf-8").write(B.page(s["slug"], s["title"], s["desc"], "/"+s["slug"], "/en/", s["crumb"], body, [fld, svc]))
    print("ok", s["slug"])
