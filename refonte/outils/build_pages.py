#!/usr/bin/env python3
"""Génère les pages secondaires de l'aperçu refonte (même design que l'accueil)."""
import json, os, html
ROOT = "/home/user/redesign/apercu-refonte"
V = "7"
LIVE = "https://jodevdigital.com"
STARS = '<span class="stars" aria-hidden="true"><svg viewBox="0 0 100 20"><use href="#s"/><use href="#s" x="20"/><use href="#s" x="40"/><use href="#s" x="60"/><use href="#s" x="80"/></svg></span>'
DEFS = open(os.path.join(ROOT, "index.html"), encoding="utf-8").read()
DEFS = DEFS[DEFS.index('<svg width="0" height="0" class="defs"'):]
DEFS = DEFS[:DEFS.index("</svg>") + 6]

WA = DEFS_SRC = None
_h = open(os.path.join(ROOT, "index.html"), encoding="utf-8").read()
WA = _h[_h.index('<a class="wa"'):_h.index("</a>", _h.index('<a class="wa"')) + 4]

def esc(s): return html.escape(s, quote=True)

U = {
 "fr": dict(html="fr", locale="fr_FR", home="Accueil", skip="Aller au contenu", nav_lbl="Navigation principale", lang_lbl="Langue",
   promo='<strong>Offre de Noël</strong><span class="long"> −30 % sur la création de site ou d\'application, −20 % sur les abonnements d\'un an, pour toute demande avant le 31 décembre.</span><span class="court"> −30 % création, −20 % abonnements</span>',
   promo_cta="En profiter", quote="Demander un devis", open="Ouvrir le menu", home_lbl="JoDev Digital, accueil",
   nav=[("Expertises","#metiers",""),("Réalisations","realisations/","realisations"),("Tarifs","tarifs/","tarifs"),("Avis","#avis",""),("Contact","contact/","contact")],
   menu_extra=("English",), foot_lbl="Pied de page",
   foot=[("Réalisations","realisations/"),("Tarifs","tarifs/"),("Audit gratuit","audit-site-gratuit/"),("Reels","reels-reseaux-sociaux/"),("Site web Caudry","creation-site-web-caudry/"),("Site web Cambrai","creation-site-web-cambrai/"),("Contact","contact/")],
   zones='Agence web basée à Caudry. Nous créons sites internet, applications et logiciels pour les entreprises de <a href="{up}creation-site-web-caudry/">Caudry</a>, <a href="{up}creation-site-web-cambrai/">Cambrai</a>, <a href="{up}creation-site-web-valenciennes/">Valenciennes</a> et de tous les <a href="{up}creation-site-web-hauts-de-france/">Hauts-de-France</a>.',
   legal=[("Mentions légales","/mentions-legales"),("CGV","/cgv"),("Confidentialité","/confidentialite")], wa="Nous écrire sur WhatsApp", crumb_lbl="Fil d'Ariane"),
 "en": dict(html="en", locale="en_GB", home="Home", skip="Skip to content", nav_lbl="Main navigation", lang_lbl="Language",
   promo='<strong>Christmas offer</strong><span class="long"> −30% on website or app creation, −20% on one-year subscriptions, for any request before 31 December.</span><span class="court"> −30% creation, −20% subscriptions</span>',
   promo_cta="Get the offer", quote="Get a quote", open="Open the menu", home_lbl="JoDev Digital, home",
   nav=[("Expertise","#metiers",""),("Work","realisations/","realisations"),("Pricing","pricing/","pricing"),("Reviews","#avis",""),("Contact","contact/","contact")],
   menu_extra=("Français",), foot_lbl="Footer",
   foot=[("Work","realisations/"),("Pricing","pricing/"),("Free audit","free-website-audit/"),("Reels","social-media-reels/"),("Contact","contact/")],
   zones='Web agency based in Caudry, northern France. We build websites, mobile apps and custom software for businesses in France and abroad, in French and English.',
   legal=[("Legal notice","/en/legal-notice"),("Terms","/en/terms"),("Privacy","/en/privacy")], wa="Message us on WhatsApp", crumb_lbl="Breadcrumb"),
}

CALLS = []
ALT = {"/": "/en/", "/realisations": "/en/realisations", "/tarifs": "/en/pricing", "/contact": "/en/contact",
       "/creation-site-web": "/en/website-creation", "/site-vitrine": "/en/business-website",
       "/application-mobile": "/en/mobile-application", "/application-web": "/en/web-application",
       "/seo-local": "/en/local-seo", "/audit-site-gratuit": "/en/free-website-audit",
       "/reels-reseaux-sociaux": "/en/social-media-reels", "/excarra-admin": "/en/excarra-admin",
       "/mentions-legales": "/en/legal-notice", "/cgv": "/en/terms", "/confidentialite": "/en/privacy", "/merci": "/en/thank-you"}

def page(slug, title, desc, live_path, en_path, crumb, body, extra_ld=None, current="", lang="fr", depth=1, alt_path=None):
    """lang: page language. live_path: this page's live URL path. alt_path: the other-language live path (None = none).
    depth: folder depth below the preview root (fr subpage=1, en home=1, en subpage=2)."""
    L = U[lang]
    up = "../" * depth                      # to preview root (assets)
    home = up + ("en/" if lang == "en" else "")   # to this language's home
    navh = "".join(f'<a href="{home}{h}"{" aria-current=\"page\" class=\"is-active\"" if k and k == current else ""}>{n}</a>' for n, h, k in L["nav"])
    other_lang = "en" if lang == "fr" else "fr"
    if lang == "fr":
        CALLS.append(dict(slug=slug, title=title, desc=desc, live_path=live_path, crumb=crumb, body=body, extra_ld=extra_ld, current=current))
        alt_path = ALT.get(live_path)
    # language switch stays inside the preview
    if lang == "fr":
        alt_url = up + "en/" + (alt_path[4:].strip("/") + "/" if alt_path and alt_path != "/en/" else "")
    else:
        alt_url = up + (alt_path.strip("/") + "/" if alt_path and alt_path != "/" else "")
    hreflang = f'<link rel="alternate" hreflang="{lang}" href="{LIVE}{live_path}">\n'
    if alt_path:
        hreflang += f'<link rel="alternate" hreflang="{other_lang}" href="{LIVE}{alt_path}">\n'
    xdef = live_path if lang == "fr" else (alt_path or live_path)
    hreflang += f'<link rel="alternate" hreflang="x-default" href="{LIVE}{xdef}">'
    ld = {"@context": "https://schema.org", "@graph": [
        {"@type": "WebPage", "@id": LIVE + live_path + "#webpage", "url": LIVE + live_path, "name": title, "description": desc,
         "isPartOf": {"@id": LIVE + "/#website"}, "about": {"@id": LIVE + "/#localbusiness"}, "inLanguage": "fr-FR" if lang == "fr" else "en",
         "breadcrumb": {"@id": LIVE + live_path + "#breadcrumb"}},
        {"@type": "BreadcrumbList", "@id": LIVE + live_path + "#breadcrumb", "itemListElement": [
            {"@type": "ListItem", "position": 1, "name": L["home"], "item": LIVE + ("/en/" if lang == "en" else "/")},
            {"@type": "ListItem", "position": 2, "name": crumb, "item": LIVE + live_path}]}]}
    if extra_ld: ld["@graph"] += extra_ld
    og = LIVE + "/apercu-refonte/img/og-jodev-digital.jpg"
    fr_btn = f'<a href="{alt_url}">FR</a>' if lang == "en" else '<a href="#" aria-current="true">FR</a>'
    en_btn = f'<a href="{alt_url}">EN</a>' if lang == "fr" else '<a href="#" aria-current="true">EN</a>'
    menu = "".join(f'<a href="{home}{h}">{n}</a>' for n, h, k in [(L["home"], "", "")] + L["nav"]) + f'<a href="{alt_url}">{L["menu_extra"][0]}</a>'
    foot = "".join(f'<a href="{home}{h}">{n}</a>' for n, h in L["foot"])
    legal = "".join(f'<a href="{LIVE}{h}">{n}</a>' for n, h in L["legal"])
    zones = L["zones"].replace("{up}", up).replace("{LIVE}", LIVE)
    contact = home + "contact/"
    return f'''<!DOCTYPE html>
<html lang="{L["html"]}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<title>{esc(title)}</title>
<meta name="description" content="{esc(desc)}">
<link rel="canonical" href="{LIVE}{live_path}">
{hreflang}
<meta property="og:type" content="website">
<meta property="og:locale" content="{L["locale"]}">
<meta property="og:site_name" content="JoDev Digital">
<meta property="og:title" content="{esc(title)}">
<meta property="og:description" content="{esc(desc)}">
<meta property="og:url" content="{LIVE}{live_path}">
<meta property="og:image" content="{og}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#0a1713">
<link rel="preload" href="{up}fonts/bricolage.woff2" as="font" type="font/woff2" crossorigin>
<link rel="icon" href="{up}img/logo-jodevdigital.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="{up}img/apple-touch-icon.png">
<link rel="manifest" href="{up}manifest.webmanifest">
<link rel="stylesheet" href="{up}style.css?v=15">
<link rel="stylesheet" href="{up}pages.css?v={V}">
<script src="{up}page.js?v={V}" defer></script>
<script type="application/ld+json">{json.dumps(ld, ensure_ascii=False)}</script>
</head>
<body class="sub">
<a class="skip" href="#contenu">{L["skip"]}</a>
<div class="promo" id="promo">
  <p>{L["promo"]}</p>
  <a href="{contact}">{L["promo_cta"]}</a>
</div>
<header class="top is-dark" id="top">
  <a class="brand" href="{home}" aria-label="{L["home_lbl"]}"><img src="{up}img/logo-jodevdigital.svg" alt="" width="34" height="34"><span>JoDev Digital</span></a>
  <nav class="nav" aria-label="{L["nav_lbl"]}">{navh}</nav>
  <div class="top-end">
    <div class="lang" role="group" aria-label="{L["lang_lbl"]}">{fr_btn}{en_btn}</div>
    <a class="btn btn-light btn-sm" href="{contact}">{L["quote"]}</a>
    <button class="burger" type="button" aria-expanded="false" aria-controls="menu" aria-label="{L["open"]}"><span></span><span></span></button>
  </div>
</header>
<div class="readbar" aria-hidden="true"><span id="readbar"></span></div>
<div class="menu" id="menu" hidden>
  {menu}
</div>
<main id="contenu">
{body}
</main>
<footer class="foot">
  <p class="foot-mark" aria-hidden="true">JoDev Digital</p>
  <div class="foot-row">
    <a class="brand" href="{home}"><img src="{up}img/logo-jodevdigital.svg" alt="" width="28" height="28"><span>JoDev Digital</span></a>
    <nav aria-label="{L["foot_lbl"]}">{foot}</nav>
  </div>
  <p class="foot-zones">{zones}</p>
  <div class="foot-row foot-legal">
    <span>© 2026 JoDev Digital, Caudry</span>
    <span>{legal}</span>
  </div>
</footer>
{WA.replace('aria-label="Nous écrire sur WhatsApp"', 'aria-label="' + L["wa"] + '"')}
{DEFS}
</body>
</html>
'''

def hero(crumb, h1, lede, extra="", lang="fr"):
    L = U[lang]
    return f'''<section class="phero">
  <div class="phero-in">
    <nav class="crumb" aria-label="{L["crumb_lbl"]}"><a href="../">{L["home"]}</a><span aria-hidden="true">/</span><span aria-current="page">{crumb}</span></nav>
    <h1 class="phero-h">{h1}</h1>
    <p class="phero-lede">{lede}</p>{extra}
  </div>
</section>'''

def cta(t="Un projet en tête&nbsp;?", p="Décrivez votre besoin en quelques lignes. Réponse claire et devis gratuit par email, sous 24 h.", btn="Demander mon devis gratuit"):
    return f'''<section class="pcta">
  <div class="pcta-in">
    <h2 class="h2">{t}</h2>
    <p>{p}</p>
    <div class="pcta-btns"><a class="btn btn-light" href="../contact/">{btn}</a><a class="link link-light" href="mailto:contact@jodevdigital.com">contact@jodevdigital.com</a></div>
  </div>
</section>'''

# ---------- Réalisations ----------
cases = [
 ("01","AdGraille","Restaurant à Caudry","Site vitrine","adgraille-site-full.webp",1018,578,"https://jodevdigital.com/adgraille/","Voir le site AdGraille",
  "Un restaurant de kapsalons, burgers et sandwichs en livraison. Objectif : transformer chaque visite en commande, avec la carte, les prix et les boutons Appeler, WhatsApp et Snapchat visibles dès l’arrivée sur mobile.",
  ["Design sur mesure","Carte avec photos","Commande en un clic","Référencement local à Caudry"]),
 ("02","Le Comptoir Alsacien","Spécialités d’Alsace","Site vitrine","comptoir-alsacien-site-full.webp",960,600,"https://www.lecomptoiralsacien.com/","Voir le site Le Comptoir Alsacien",
  "Un spécialiste des produits 100 % alsaciens présent sur les marchés de Noël, les salons et en traiteur. Objectif : présenter les prestations et les produits, et recevoir des demandes de devis pour les événements et les coffrets CSE.",
  ["Design sur mesure et logo","Galerie photos","Catalogue produits","Formulaire de devis et WhatsApp"]),
 ("03","Nadine Brusselle","Conseillère parfums ONIKHA","Site immersif","nadine-brusselle-site-full.webp",960,600,"https://nadinebrusselle.fr/","Voir le site Nadine Brusselle",
  "Une conseillère indépendante en parfums ONIKHA. Objectif : faire découvrir l’univers de la marque et amener les visiteuses vers sa boutique en ligne, avec son code conseillère.",
  ["Récit animé au défilement","Notes olfactives","Aperçu de la collection","Liens directs vers la boutique"]),
 ("04","EXCARRA","Plateforme de mobilité","Plateforme web","excarra-site-full.webp",960,600,"https://excarra.com/fr/","Voir le site EXCARRA",
  "Location de véhicules entre particuliers et professionnels, avec covoiturage et programme de fidélité. Objectif : réunir loueurs et conducteurs sur un seul compte, du premier filtre jusqu’au retour du véhicule.",
  ["Recherche et réservation","Paiement en ligne","Espace membre et tableau de bord","Assistant IA en 10 langues"]),
 ("05","EXCARRA Admin","Logiciel de gestion","Logiciel Windows","tableau-de-bord.webp",1200,690,"https://jodevdigital.com/excarra-admin","Voir la présentation",
  "Un logiciel Windows sur mesure pour l’équipe EXCARRA. Objectif : piloter toute la plateforme depuis un seul outil, sans jongler entre le back-office, Stripe et les tableurs.",
  ["Tableau de bord en direct","Chiffre d’affaires et exports CSV","Suivi des locations et vérification d’identité","Calendrier, rappels et journal d’audit"]),
 ("06","Dynastia","Site d’un jeu vidéo MMORPG","Projet maison","dynastia-site-full.webp",960,600,"https://dynastiammorpg.com/","Voir le site Dynastia",
  "Le site officiel d’un MMORPG fantasy en bêta fermée. Objectif : faire découvrir l’univers du jeu, recruter des testeurs et accompagner les joueurs, en 11 langues.",
  ["Carte interactive des trois royaumes","Galerie et bande-son","Candidature à la bêta","Comptes joueurs et support"]),
]
cs = ""
for n, name, where, tag, img, w, h, url, label, txt, inc in cases:
    ext = not url.startswith("https://jodevdigital.com/excarra-admin")
    tgt = ' target="_blank" rel="noreferrer"' if ext else ""
    lis = "".join(f"<li>{i}</li>" for i in inc)
    cs += f'''  <article class="case">
    <a class="case-shot" href="{url}"{tgt} tabindex="-1" aria-hidden="true"><span class="case-bar"><i></i><i></i><i></i></span><img src="../img/{img}" alt="" width="{w}" height="{h}" loading="lazy" decoding="async"></a>
    <div class="case-txt">
      <p class="case-n">{n} <span>{tag}</span></p>
      <h3 class="case-h">{name}</h3>
      <p class="case-where">{where}</p>
      <p class="case-p">{txt}</p>
      <ul class="case-inc">{lis}</ul>
      <a class="link" href="{url}"{tgt}>{label}</a>
    </div>
  </article>
'''
soft = '''  <div class="soft">
    <article class="soft-card">
      <div class="soft-phone"><img src="../img/app-fidelite.webp" alt="Pack Fidélité sur téléphone" width="326" height="726" loading="lazy"></div>
      <div class="soft-txt">
        <p class="case-n">01 <span>Logiciel en ligne</span></p>
        <h3 class="case-h">Pack Fidélité</h3>
        <p class="case-p">La carte de fidélité du commerce dans le téléphone de ses clients : un QR code au comptoir, chaque passage validé par le commerçant, une roue des cadeaux quand la carte est pleine, et un lien direct vers les avis Google.</p>
        <p class="soft-price">25 €<span>/mois*</span> <small>15 €/mois avec un site JoDev Digital</small></p>
        <a class="btn btn-ink btn-sm" href="https://jodevdigital.com/fidelite/demo/">Essayer la démo</a>
      </div>
    </article>
    <article class="soft-card">
      <div class="soft-phone"><img src="../img/app-rdv.webp" alt="Prise de rendez-vous sur téléphone" width="318" height="728" loading="lazy"></div>
      <div class="soft-txt">
        <p class="case-n">02 <span>Logiciel en ligne</span></p>
        <h3 class="case-h">Rendez-vous</h3>
        <p class="case-p">Les clients réservent seuls, jour et nuit, depuis le site, Facebook ou la fiche Google. Le commerçant voit tout dans son agenda, et chaque client reçoit un rappel la veille.</p>
        <p class="soft-price">25 €<span>/mois*</span> <small>15 €/mois avec un site JoDev Digital</small></p>
        <a class="btn btn-ink btn-sm" href="https://jodevdigital.com/rendez-vous/demo/">Essayer la démo</a>
      </div>
    </article>
  </div>'''
real_body = hero("Réalisations", 'Des projets <em>réels</em>, en ligne.', "Sites, plateformes et logiciels conçus pour de vrais clients, qui s’en servent tous les jours. Pas de modèles achetés, pas de démos inventées.",
                 '\n    <ul class="phero-stats"><li><strong>6</strong> projets en ligne</li><li><strong>2</strong> logiciels à essayer</li><li><strong>5,0</strong> sur Google</li></ul>') + f'''
<section class="cases" aria-labelledby="cases-h">
  <div class="sec-head"><h2 id="cases-h" class="h2"><span class="knot">Projets</span> en ligne</h2><p>Du site d’un commerce de Caudry au logiciel qui pilote une plateforme de location.</p></div>
{cs}</section>
<section class="softs" aria-labelledby="soft-h">
  <div class="sec-head"><h2 id="soft-h" class="h2"><span class="knot">Nos logiciels</span> à essayer</h2><p>Conçus par JoDev Digital pour les commerces. Chaque démo se teste de bout en bout, avant de vous abonner.</p></div>
{soft}
  <p class="fine">* Prix indicatifs, tarif final sur devis.</p>
</section>
{cta("Une démo adaptée à votre métier&nbsp;?", "Nous pouvons partir d’un exemple existant ou concevoir une maquette dédiée à votre activité. Devis gratuit par email, sous 24 h.")}'''
items = [{"@type":"ListItem","position":i+1,"name":c[1],"url":c[7]} for i,c in enumerate(cases)]

# ---------- Tarifs ----------
def board(title, rows):
    r = "".join(f'<div><dt>{a}{f" <small>{b}</small>" if b else ""}</dt><dd>{c}</dd></div>' for a, b, c in rows)
    return f'<div class="board-col"><h3 class="board-h">{title}</h3><dl class="board">{r}</dl></div>'
D = lambda p: f"<span>dès</span> {p}"
faq_t = [("Pourquoi les prix sont-ils indiqués « à partir de »&nbsp;?","Le budget dépend du nombre de pages, des contenus, du design, des intégrations, de l’automatisation et du niveau de maintenance attendu. Le prix final est fixé sur devis gratuit."),
         ("Que comprend l’abonnement à 59 € par mois&nbsp;?","Un site jusqu’à 5 pages, l’hébergement, le nom de domaine, la fiche Google, les mises à jour et jusqu’à 1 heure de modifications par mois (textes, photos, prix, horaires). Engagement 12 mois, puis sans engagement."),
         ("La maintenance est-elle obligatoire&nbsp;?","Non, mais elle est recommandée pour garder le site stable, à jour, sauvegardé et simple à faire évoluer."),
         ("Pouvez-vous reprendre ou refondre un site existant&nbsp;?","Oui. Une refonte peut améliorer le design, la vitesse, le référencement, l’affichage sur téléphone et la clarté des boutons d’action."),
         ("Le devis inclut-il le référencement Google&nbsp;?","Les fondations du référencement sont prévues dans chaque site. Un accompagnement plus poussé peut être ajouté pour le référencement local, les pages services et les contenus.")]
faqh = "".join(f"<details><summary>{q}</summary><p>{a}</p></details>" for q, a in faq_t)
tar_body = hero("Tarifs", 'Des prix <em>clairs</em>, affichés.', "Un site tout compris pour un petit prix chaque mois, ou un projet acheté une fois pour toutes. Le tarif final est toujours fixé sur devis gratuit, selon votre projet.") + f'''
<section class="plans" aria-labelledby="plans-h">
  <div class="sec-head"><h2 id="plans-h" class="h2"><span class="knot">Formules</span> mensuelles</h2><p>Votre site tout compris, sans gros investissement de départ.</p></div>
  <div class="plan-grid">
    <article class="plan">
      <h3>Formule Site</h3>
      <p class="plan-price">59 €<span>/mois*</span></p>
      <p class="plan-p">Un site professionnel jusqu’à 5 pages, prêt pour Google.</p>
      <ul><li>Hébergement et nom de domaine</li><li>Fiche Google</li><li>Mises à jour et sécurité</li><li>1 h de modifications par mois</li></ul>
      <a class="btn btn-ink" href="../contact/">Demander un devis</a>
    </article>
    <article class="plan plan-star">
      <p class="plan-tag">Le plus choisi</p>
      <h3>Formule Réservation</h3>
      <p class="plan-price">89 €<span>/mois*</span></p>
      <p class="plan-p">Tout le contenu de la Formule Site, plus la réservation ou la commande en ligne.</p>
      <ul><li>Toute la Formule Site</li><li>Réservation ou commande en ligne</li><li>Rappels automatiques par email</li><li>Agenda en direct</li></ul>
      <a class="btn btn-light" href="../contact/">Demander un devis</a>
    </article>
    <article class="plan">
      <h3>Logiciels JoDev</h3>
      <p class="plan-price">+15 €<span>/mois*</span></p>
      <p class="plan-p">Pack Fidélité ou prise de rendez-vous, ajouté à votre site JoDev. 25 €/mois sans site.</p>
      <ul><li>Aux couleurs de votre commerce</li><li>Espace commerçant et statistiques</li><li>Version française et anglaise</li><li>Démo gratuite à tester</li></ul>
      <a class="btn btn-ink" href="../realisations/">Voir les démos</a>
    </article>
  </div>
  <ul class="plan-terms"><li>Frais de mise en service : de 0 à 150 €</li><li>Engagement 12 mois, puis sans engagement</li><li>Site livré en 3 semaines environ après réception de vos contenus</li></ul>
</section>
<section class="offers poffers" aria-labelledby="carte-h">
  <div class="offers-inner">
    <div class="sec-head"><h2 id="carte-h" class="h2"><span class="knot">La carte</span> complète</h2><p>Les prix de départ de chaque prestation, pour cadrer votre budget avant le devis.</p></div>
    <div class="menu-board">
      {board("Sites à l’achat", [("Landing page","Une page qui convertit",D("299 €")),("Site vitrine","Prêt pour Google",D("599 €")),("Site multi-pages","Pour les entreprises",D("799 €")),("Boutique en ligne","",D("1 000 €")),("Refonte d’un site existant","","sur devis")])}
      {board("Applications et logiciels", [("Application web sur mesure","",D("800 €")),("Application mobile","iPhone et Android",D("1 000 €")),("CRM sur mesure","",D("1 000 €")),("Automatisation IA","",D("300 €")),("Bot Discord ou Telegram","","sur devis")])}
      {board("Visibilité et services", [("Audit de votre site","20 points vérifiés","offert"),("Reels clés en main","Vidéos prêtes à publier",'49 €<span>/mois*</span>'),("Gestion des réseaux sociaux","",D('60 €<span>/mois</span>')),("Logo","",D("30 €")),("QR code professionnel","",D("20 €")),("Hébergement seul","",D('15 €<span>/mois</span>'))])}
    </div>
    <div class="menu-board menu-board-2">
      {board("Sécurité et maintenance", [("Audit sécurité","",D("100 €")),("Protection et optimisation","","sur devis")])}
      {board("Serveurs", [("Maintenance serveur ou VPS","","sur devis"),("Sauvegardes et surveillance","","sur devis")])}
    </div>
    <div class="offers-cta"><a class="btn btn-ink" href="../contact/">Recevoir mon devis gratuit</a><span>Réponse par email sous 24 h</span></div>
    <p class="fine">* Prix indicatifs, tarif final sur devis gratuit, selon votre projet.</p>
  </div>
</section>
<section class="faq" aria-labelledby="faq-titre">
  <h2 id="faq-titre" class="h2">Questions avant le devis.</h2>
  <div class="faq-list">{faqh}</div>
</section>
{cta()}'''
clean = lambda x: html.unescape(x.replace("&nbsp;", " "))
faq_ld = {"@type":"FAQPage","mainEntity":[{"@type":"Question","name":clean(q),"acceptedAnswer":{"@type":"Answer","text":clean(a)}} for q,a in faq_t]}

# ---------- Contact ----------
home = open(os.path.join(ROOT, "index.html"), encoding="utf-8").read()
_fs = home.index('<form class="form"'); form = home[_fs:home.index("</form>", _fs) + 7]
con_body = hero("Contact", 'Parlons de <em>votre projet</em>.', "Décrivez votre besoin en quelques lignes. Vous recevez une réponse claire et un devis gratuit par email, sous 24 h.") + f'''
<section class="contact pcontact" id="contact" aria-labelledby="contact-titre">
  <div class="contact-copy">
    <h2 id="contact-titre" class="h2">Écrivez-nous.</h2>
    <p class="clock" id="clock" hidden><span class="dot" aria-hidden="true"></span><span id="clock-txt"></span></p>
    <a class="mail" href="mailto:contact@jodevdigital.com">contact@jodevdigital.com</a>
    <p class="contact-alt">Ou sur <a href="https://www.facebook.com/share/1RMiptRF8k/?mibextid=wwXIfr" target="_blank" rel="noreferrer">Messenger</a>.</p>
    <ol class="next">
      <li><strong>Sous 24 h</strong> Nous lisons votre demande et vous répondons par email, avec nos questions s’il en manque.</li>
      <li><strong>Devis gratuit</strong> Un prix clair, sans engagement. Vous choisissez l’achat ou l’abonnement.</li>
      <li><strong>C’est parti</strong> Vous recevez une première version à tester sur votre téléphone.</li>
    </ol>
    <a class="rating" href="https://share.google/q4X2vjofs7EDtCbCH" target="_blank" rel="noreferrer"><svg class="g-logo" viewBox="0 0 48 48" aria-hidden="true"><use href="#g"/></svg>{STARS}<span><strong>5,0 sur Google</strong>, 12 avis clients</span></a>
  </div>
  {form}
</section>'''

pages = [
 ("realisations","Réalisations : sites, applications et logiciels | JoDev Digital","Sites internet, plateformes web et logiciels réalisés par JoDev Digital pour de vrais clients à Caudry et ailleurs, plus deux logiciels à essayer gratuitement.","/realisations","/en/realisations","Réalisations",real_body,[{"@type":"ItemList","name":"Projets en ligne","itemListElement":items}]),
 ("tarifs","Tarifs création de site internet et application | JoDev Digital","Site internet dès 59 € par mois ou dès 599 € à l’achat, applications dès 800 €, logiciels JoDev dès 15 € par mois. Prix clairs, devis gratuit sous 24 h.","/tarifs","/en/pricing","Tarifs",tar_body,[faq_ld]),
 ("contact","Contact et devis gratuit | JoDev Digital, Caudry","Demandez votre devis gratuit pour un site internet, une application ou un logiciel. Réponse par email sous 24 h. Agence web basée à Caudry.","/contact","/en/contact","Contact",con_body,None),
]
for slug, t, d, lp, ep, cr, body, ld in pages:
    os.makedirs(os.path.join(ROOT, slug), exist_ok=True)
    open(os.path.join(ROOT, slug, "index.html"), "w", encoding="utf-8").write(page(slug, t, d, lp, ep, cr, body, ld, current=slug))
    print("ok", slug)

# ---------- Pages villes ----------
def city(ville, zone, h_local, p_local, h_me, p_me, examples, communes, searches, faq, others):
    feats = [("Design crédible","Un rendu professionnel qui inspire confiance dès les premières secondes."),
             ("Référencement local","Une structure qui aide Google à comprendre votre activité, vos services et votre zone."),
             ("Contact rapide","Des boutons visibles pour écrire, envoyer un message ou demander un devis."),
             ("Évolutions futures","Réservation, application, CRM ou pages ciblées, à ajouter quand vous en avez besoin.")]
    fh = "".join(f'<li><span class="feat-n">0{i+1}</span><h3>{a}</h3><p>{b}</p></li>' for i,(a,b) in enumerate(feats))
    ex = "".join(f"<li><strong>{a}</strong> {b}</li>" for a,b in examples)
    co = "".join(f"<li>{c}</li>" for c in communes)
    fq = "".join(f"<details><summary>{q}</summary><p>{a}</p></details>" for q,a in faq)
    oz = "".join(f'<a class="link" href="{h}">{n}</a>' for n,h in others)
    body = hero(f"Site web {ville}", f'Création de site internet à <em>{ville}</em>.',
                f"Sites vitrines, sites de restaurant, applications et référencement local pour les entreprises de {ville} et du {zone}, par une agence web installée à Caudry. Devis gratuit par email, sous 24 h.",
                '\n    <div class="phero-btns"><a class="btn btn-light" href="../contact/">Demander un devis gratuit</a><a class="link link-light" href="../realisations/">Voir nos réalisations</a></div>') + f'''
<section class="plans city" aria-labelledby="loc-h">
  <div class="sec-head"><h2 id="loc-h" class="h2"><span class="knot">Un site pensé</span> pour les recherches locales.</h2><p>Quand un client cherche une entreprise à {ville}, il compare vite les résultats. Un site professionnel rassure, explique vos services et montre que votre activité est sérieuse, avant même le premier message.</p></div>
  <ul class="feats">{fh}</ul>
</section>
<section class="local">
  <div class="local-in">
    <div><h2 class="h2">{h_local}</h2><p>{p_local}</p></div>
    <div><h2 class="h2">{h_me}</h2><p>{p_me}</p></div>
  </div>
</section>
<section class="plans city" aria-labelledby="ex-h">
  <div class="sec-head"><h2 id="ex-h" class="h2"><span class="knot">Exemples</span> de projets à {ville}.</h2><p>Artisans, restaurants, coiffeurs, commerces, professions libérales et PME : le site commence simplement, puis évolue avec vous.</p></div>
  <ul class="examples">{ex}</ul>
  <div class="price-strip"><p><strong>59 €<span>/mois*</span></strong> site vitrine tout compris</p><p><strong>89 €<span>/mois*</span></strong> avec réservation en ligne</p><a class="link" href="../tarifs/">Voir tous les tarifs</a></div>
  <p class="fine">* Prix indicatifs, tarif final sur devis gratuit.</p>
</section>
<section class="plans city" aria-labelledby="zone-h">
  <div class="sec-head"><h2 id="zone-h" class="h2"><span class="knot">Communes</span> desservies.</h2><p>Votre site est pensé pour les recherches de vos clients : {searches}.</p></div>
  <ul class="communes">{co}</ul>
  <p class="zones-more">Autres zones : {oz}</p>
</section>
<section class="faq" aria-labelledby="faq-titre">
  <h2 id="faq-titre" class="h2">Questions fréquentes.</h2>
  <div class="faq-list">{fq}</div>
</section>
{cta(f"Plus visible à {ville}&nbsp;?", "Présentez votre activité avec un site clair, rapide et pensé pour vos clients du coin. Réponse et devis gratuit par email, sous 24 h.")}'''
    fld = {"@type":"FAQPage","mainEntity":[{"@type":"Question","name":clean(q),"acceptedAnswer":{"@type":"Answer","text":clean(a)}} for q,a in faq]}
    svc = {"@type":"Service","name":f"Création de site internet à {ville}","serviceType":"Création de site internet","provider":{"@id":LIVE+"/#localbusiness"},
           "areaServed":[{"@type":"City","name":c} for c in communes]}
    return body, [fld, svc]

cities = {
 "creation-site-web-caudry": city("Caudry","Caudrésis",
   '<span class="knot">Être trouvé</span> dans le Caudrésis.',
   "Caudry, connue pour sa dentelle, vit aussi grâce à ses commerces de centre-ville, ses restaurants, ses artisans et ses entreprises de services. Les habitants du Caudrésis cherchent d’abord un professionnel proche de chez eux, et Google le sait. Une page qui parle de Caudry et des communes autour aide Google à vous montrer aux bons clients.",
   '<span class="knot">Installés</span> à Caudry.',
   "JoDev Digital est basé à Caudry. Vous travaillez avec une équipe du coin, qui connaît la ville, ses commerces et ses habitudes, pas avec une agence lointaine. Pour démarrer, décrivez votre activité par email à <a href=\"mailto:contact@jodevdigital.com\">contact@jodevdigital.com</a> : vous recevez une réponse et un devis gratuit.",
   [("Restaurant.","C’est le cas d’<a href=\"https://jodevdigital.com/adgraille/\">AdGraille</a>, restaurant de Caudry : carte en ligne, photos et commande rapide."),("Artisan.","Zones d’intervention, photos de chantiers et demande de devis."),("Commerce.","Horaires, produits phares, avis Google et bouton WhatsApp.")],
   ["Caudry","Cambrai","Le Cateau-Cambrésis","Beauvois-en-Cambrésis","Bertry","Quiévy","Inchy","Ligny-en-Cambrésis","Walincourt-Selvigny","Solesmes","Proville","Escaudœuvres","Neuville-Saint-Rémy"],
   "« coiffeur Caudry », « restaurant Caudry », « artisan Caudrésis »",
   [("Intervenez-vous à Caudry&nbsp;?","Oui. JoDev Digital accompagne les entreprises de Caudry et du Caudrésis, sur place ou à distance."),("Quel type de site créer pour une activité locale&nbsp;?","Le plus efficace est souvent un site vitrine rapide avec pages services, avis, photos, formulaire, WhatsApp, carte et contenu local clair."),("Peut-on se rencontrer à Caudry&nbsp;?","Oui. JoDev Digital est installé à Caudry : on peut se voir sur place si besoin, et tout le suivi se fait aussi très bien par email.")],
   [("Cambrai","../creation-site-web-cambrai/"),("Valenciennes","../creation-site-web-valenciennes/"),("Hauts-de-France","../creation-site-web-hauts-de-france/")]),
 "creation-site-web-cambrai": city("Cambrai","Cambrésis",
   '<span class="knot">Être trouvé</span> dans le Cambrésis.',
   "Cambrai, ville des bêtises et capitale du Cambrésis, concentre commerces, restaurants, artisans, professions libérales et PME autour du centre et de la place Aristide-Briand. Les clients y comparent les professionnels locaux directement sur Google. Une page dédiée à Cambrai et aux communes voisines aide Google à vous associer à votre zone.",
   '<span class="knot">À 15 minutes</span> de Cambrai.',
   "JoDev Digital est installé à Caudry, à une quinzaine de minutes de Cambrai. Vous travaillez avec une équipe locale, qui connaît le Cambrésis et ses commerces. Pour démarrer, décrivez votre activité par email à <a href=\"mailto:contact@jodevdigital.com\">contact@jodevdigital.com</a> : vous recevez une réponse et un devis gratuit.",
   [("Restaurant ou boulangerie.","Carte en ligne, horaires, photos et avis Google."),("Artisan du bâtiment.","Réalisations, communes desservies et formulaire de devis."),("Profession libérale ou PME.","Site multi-pages clair et maintenance mensuelle.")],
   ["Cambrai","Caudry","Proville","Escaudœuvres","Neuville-Saint-Rémy","Fontaine-Notre-Dame","Raillencourt-Sainte-Olle","Le Cateau-Cambrésis","Beauvois-en-Cambrésis","Bertry","Quiévy","Solesmes","Walincourt-Selvigny"],
   "« boulangerie Cambrai », « plombier Cambrai », « restaurant Cambrésis »",
   [("Intervenez-vous à Cambrai&nbsp;?","Oui. JoDev Digital accompagne les entreprises de Cambrai et du Cambrésis, sur place ou à distance."),("Quel type de site créer pour une activité locale&nbsp;?","Le plus efficace est souvent un site vitrine rapide avec pages services, avis, photos, formulaire, WhatsApp, carte et contenu local clair."),("Peut-on se rencontrer à Cambrai&nbsp;?","Oui. JoDev Digital est basé à Caudry, à une quinzaine de minutes : on peut se voir à Cambrai si besoin, et tout le suivi se fait aussi très bien par email.")],
   [("Caudry","../creation-site-web-caudry/"),("Valenciennes","../creation-site-web-valenciennes/"),("Hauts-de-France","../creation-site-web-hauts-de-france/")]),
}
meta = {
 "creation-site-web-caudry": ("Création de site internet à Caudry | JoDev Digital","Création de site internet à Caudry et dans le Caudrésis par une agence web installée sur place : site vitrine, site restaurant, référencement local. Devis gratuit sous 24 h.","/creation-site-web-caudry","/en/","Site web Caudry"),
 "creation-site-web-cambrai": ("Création de site internet à Cambrai | JoDev Digital","Création de site internet à Cambrai et dans le Cambrésis par une agence web basée à Caudry : site vitrine, site restaurant, référencement local. Devis gratuit sous 24 h.","/creation-site-web-cambrai","/en/","Site web Cambrai"),
}
for slug,(body,ld) in cities.items():
    t,dsc,lp,ep,cr = meta[slug]
    os.makedirs(os.path.join(ROOT, slug), exist_ok=True)
    open(os.path.join(ROOT, slug, "index.html"), "w", encoding="utf-8").write(page(slug, t, dsc, lp, ep, cr, body, ld, current=""))
    print("ok", slug)
