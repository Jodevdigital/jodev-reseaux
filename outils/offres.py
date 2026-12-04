#!/usr/bin/env python3
"""Génère les pages « Audit gratuit » et « Reels clés en main » (FR + EN)
et ajoute la section « Nouveau » sur les deux pages d'accueil.

Usage : python3 outils/offres.py <dossier_live> <dossier_sortie>
Le dossier live est une copie fidèle du site en ligne (jamais la copie locale du PC).
"""
import re
import sys
from pathlib import Path

LIVE, OUT = Path(sys.argv[1]), Path(sys.argv[2])
V = "20261204"

GLOBE = ('<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true">'
         '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9c-2.5-2.6-3.8-5.6-3.8-9S9.5 5.6 12 3z"/></svg>')
ARROW = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>'
ICONS = ('<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 21s-7.5-4.6-9.6-9.3C.9 8.2 3.1 4.5 6.8 4.5c2 0 3.6 1.1 5.2 3 1.6-1.9 3.2-3 5.2-3 3.7 0 5.9 3.7 4.4 7.2C19.5 16.4 12 21 12 21z"/></svg>'
         '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 3C6.5 3 2 6.9 2 11.6c0 2.4 1.2 4.6 3.1 6.1L4.4 21l3.8-1.9c1.2.4 2.5.6 3.8.6 5.5 0 10-3.9 10-8.6S17.5 3 12 3z"/></svg>'
         '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M21.7 3.3 2.9 10.6c-.9.4-.9 1.6 0 1.9l4.6 1.6 1.7 5.4c.3.9 1.4 1.1 2 .4l2.6-2.8 4.8 3.5c.7.5 1.7.1 1.9-.7l3.2-15.3c.2-1-.8-1.7-2-1.3z"/></svg>')

T = {
 "fr": dict(
   home="/", base="", foot_aria="Pied de page", lang_aria="Langue",
   nav='<a href="/#services">Services</a><a href="/tarifs">Tarifs</a><a href="/realisations">Réalisations</a><a href="/#avis">Avis</a><a href="/contact">Contact</a>',
   footer='<footer class="site-footer footer-v2 footer-v3"><div class="footer-top"><div class="footer-brand"><span class="footer-name">JoDevDigital</span><a class="footer-mail" href="mailto:contact@jodevdigital.com">contact@jodevdigital.com</a></div><nav class="footer-links" aria-label="Pied de page"><a href="/#services">Services</a><a href="/audit-site-gratuit">Audit gratuit</a><a href="/reels-reseaux-sociaux">Reels</a><a href="/realisations">Réalisations</a><a href="/tarifs">Tarifs</a><a href="/creation-site-web-hauts-de-france">Zones d’intervention</a><a href="/contact">Contact</a><a href="https://www.facebook.com/share/1RMiptRF8k/?mibextid=wwXIfr">Facebook</a></nav></div><div class="footer-bottom"><span>© 2026 JoDev Digital, Caudry</span><a href="/mentions-legales">Mentions légales</a><a href="/cgv">CGV</a><a href="/confidentialite">Confidentialité</a></div></footer>',
   ok="/merci", err_audit="/audit-site-gratuit?contact=error#demande", err_reels="/reels-reseaux-sociaux?contact=error#demande",
   audit_mock=dict(url="votre-commerce.fr", title="Rapport d’audit", sub="20 points vérifiés", rows=[("ko","Vitesse sur mobile","4,8 s"),("","Description Google","absente"),("ok","Affichage mobile","correct"),("ko","Liens cassés","3")]),
   reel_caps=["Pain chaud <mark>dès 6&nbsp;h</mark>","La tarte <mark>du mois</mark> est arrivée","Commandez <mark>avant 10&nbsp;h</mark>"],
   reel_user="@votre.commerce", reel_sound="Son original · Voix off",
 ),
 "en": dict(
   home="/en/", base="/en", foot_aria="Footer", lang_aria="Language",
   nav='<a href="/en/#services">Services</a><a href="/en/pricing">Pricing</a><a href="/en/realisations">Portfolio</a><a href="/en/#reviews">Reviews</a><a href="/en/#contact">Contact</a>',
   footer='<footer class="site-footer footer-v2 footer-v3"><div class="footer-top"><div class="footer-brand"><span class="footer-name">JoDevDigital</span><a class="footer-mail" href="mailto:contact@jodevdigital.com">contact@jodevdigital.com</a></div><nav class="footer-links" aria-label="Footer"><a href="/en/#services">Services</a><a href="/en/free-website-audit">Free audit</a><a href="/en/social-media-reels">Reels</a><a href="/en/pricing">Pricing</a><a href="/en/#contact">Contact</a><a href="https://www.facebook.com/share/1RMiptRF8k/?mibextid=wwXIfr">Facebook</a><a href="/">Français</a></nav></div><div class="footer-bottom"><span>© 2026 JoDev Digital, Caudry</span><a href="/en/legal-notice">Legal notice</a><a href="/en/terms">Terms</a><a href="/en/privacy">Privacy</a></div></footer>',
   ok="/en/thank-you", err_audit="/en/free-website-audit?contact=error#request", err_reels="/en/social-media-reels?contact=error#request",
   audit_mock=dict(url="your-business.com", title="Audit report", sub="20 points checked", rows=[("ko","Mobile speed","4.8 s"),("","Google description","missing"),("ok","Mobile layout","good"),("ko","Broken links","3")]),
   reel_caps=["Fresh bread <mark>from 6&nbsp;am</mark>","This month’s <mark>tart</mark> is here","Order <mark>before 10&nbsp;am</mark>"],
   reel_user="@your.business", reel_sound="Original sound · Voice-over",
 ),
}

PAGES = {
 ("fr", "audit"): "/audit-site-gratuit", ("en", "audit"): "/en/free-website-audit",
 ("fr", "reels"): "/reels-reseaux-sociaux", ("en", "reels"): "/en/social-media-reels",
}


def audit_mock(l):
    m = T[l]["audit_mock"]
    rows = "".join(f'<li class="{c}">{a}<em>{b}</em></li>' for c, a, b in m["rows"])
    return (f'<div class="am" aria-hidden="true"><div class="am-bar"><i></i><i></i><i></i><span class="am-url">{m["url"]}</span></div>'
            f'<div class="am-main"><div class="am-ring"><b>58<small>/100</small></b></div><div><p class="am-title">{m["title"]}</p><p class="am-sub">{m["sub"]}</p></div></div>'
            f'<ul class="am-rows">{rows}</ul><span class="am-scan"></span></div>')


def reel_mock(l):
    t = T[l]
    caps = "".join(f"<span>{c}</span>" for c in t["reel_caps"])
    return (f'<span class="rm-ghost l" aria-hidden="true"></span><span class="rm-ghost r" aria-hidden="true"></span>'
            f'<div class="rm" aria-hidden="true"><div class="rm-screen"><div class="rm-photo"></div>'
            f'<div class="rm-bars"><i></i><i></i><i></i></div><div class="rm-caps">{caps}</div>'
            f'<div class="rm-side">{ICONS}</div>'
            f'<div class="rm-foot"><b>{t["reel_user"]}</b>{t["reel_sound"]}<div class="rm-wave"><i></i><i></i><i></i><i></i><i></i></div></div></div></div>')


def form(l, kind, fields_html, button, note):
    t = T[l]
    project = {"audit": {"fr": "Audit gratuit de site", "en": "Free website audit"},
               "reels": {"fr": "Reels clés en main", "en": "Done-for-you Reels"}}[kind][l]
    err = t["err_audit"] if kind == "audit" else t["err_reels"]
    hp = "Site web" if l == "fr" else "Website"
    return (f'<form class="op-form" action="/send-contact.php" method="post">'
            f'<input type="hidden" name="lang" value="{l}"><input type="hidden" name="redirect_success" value="{t["ok"]}">'
            f'<input type="hidden" name="redirect_error" value="{err}"><input type="hidden" name="project" value="{project}">'
            f'<label class="hp-field" aria-hidden="true">{hp}<input type="text" name="website" tabindex="-1" autocomplete="off"></label>'
            f'{fields_html}<button class="op-btn main" type="submit">{button}</button><small>{note}</small></form>')


def page(l, kind, c):
    t = T[l]
    path = PAGES[(l, kind)]
    other = PAGES[("en" if l == "fr" else "fr", kind)]
    fr_url, en_url = PAGES[("fr", kind)], PAGES[("en", kind)]
    url = "https://jodevdigital.com" + path
    switch = (f'<div class="lang-switch" aria-label="{t["lang_aria"]}">{GLOBE}'
              + (f'<a href="{fr_url}" lang="fr" hreflang="fr" aria-current="true">FR</a><a href="{en_url}" lang="en" hreflang="en">EN</a>' if l == "fr"
                 else f'<a href="{fr_url}" lang="fr" hreflang="fr">FR</a><a href="{en_url}" lang="en" hreflang="en" aria-current="true">EN</a>')
              + '</div>')
    ld = c["ld"].replace("{url}", url)
    return f'''<!doctype html><html lang="{l}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>{c["title"]}</title><meta name="description" content="{c["desc"]}"><meta name="robots" content="index, follow, max-image-preview:large"><link rel="canonical" href="{url}"><link rel="alternate" hreflang="fr" href="https://jodevdigital.com{fr_url}"><link rel="alternate" hreflang="en" href="https://jodevdigital.com{en_url}"><link rel="alternate" hreflang="x-default" href="https://jodevdigital.com{fr_url}"><meta property="og:type" content="website"><meta property="og:title" content="{c["title"]}"><meta property="og:description" content="{c["desc"]}"><meta property="og:url" content="{url}"><meta property="og:image" content="https://jodevdigital.com/assets/hero-jodev-premium.jpg"><link rel="icon" href="/assets/logo-jodevdigital.svg" type="image/svg+xml"><link rel="stylesheet" href="/styles.css?v=20261108a"><link rel="stylesheet" href="/seo-pages.css?v=20261030b"><link rel="stylesheet" href="/assets/langue.css?v=20261129"><link rel="stylesheet" href="/assets/offres.css?v={V}"><script type="application/ld+json">{ld}</script><link rel="stylesheet" href="/assets/promo-noel.css?v=20261202">
</head><body class="seo-page op-page">
<script src="/assets/promo-noel.js?v=20261202"></script><header class="site-header is-scrolled"><a class="brand" href="{t["home"]}"><img class="brand-logo" src="/assets/logo-jodevdigital.svg" alt="JoDevDigital"><span class="brand-name">JoDevDigital</span></a><nav class="site-nav is-static">{t["nav"]}</nav>{switch}</header>
<main class="op">
{c["body"]}
</main>{t["footer"]}<script src="/script.js?v=20261030b"></script></body></html>
'''


# ---------------------------------------------------------------- contenus
def audit_fr():
    fields = ('<label>Nom de votre commerce<input type="text" name="name" autocomplete="organization" placeholder="Ex. : Boulangerie du Centre" required></label>'
              '<label>Adresse de votre site<input type="text" name="message" inputmode="url" placeholder="www.votre-commerce.fr" required></label>'
              '<label>Votre email<input type="email" name="contact" autocomplete="email" placeholder="vous@exemple.fr" required></label>')
    return dict(
      title="Audit gratuit de votre site web | JoDev Digital",
      desc="Audit gratuit de votre site sur 20 points : vitesse, Google, affichage mobile, liens cassés. Rapport clair envoyé par email, sans engagement.",
      ld='{"@context":"https://schema.org","@graph":[{"@type":"Service","name":"Audit gratuit de site web","serviceType":"Audit de site web","provider":{"@type":"ProfessionalService","name":"JoDev Digital","url":"https://jodevdigital.com/","email":"contact@jodevdigital.com"},"areaServed":["Caudry","Cambrai","Hauts-de-France","France"],"url":"{url}","offers":{"@type":"Offer","price":"0","priceCurrency":"EUR"}},{"@type":"BreadcrumbList","itemListElement":[{"@type":"ListItem","position":1,"name":"Accueil","item":"https://jodevdigital.com/"},{"@type":"ListItem","position":2,"name":"Audit gratuit","item":"{url}"}]}]}',
      body=f'''<section class="op-hero"><div class="op-wrap"><div>
<p class="op-kicker">Audit gratuit · sans engagement</p>
<h1>Votre site vous fait-il perdre des clients&nbsp;?</h1>
<p class="op-lead">Un site lent, mal placé sur Google ou difficile à lire sur téléphone fait fuir les visiteurs avant même qu’ils vous contactent. Nous vérifions votre site sur 20 points et vous envoyons un rapport clair, avec les corrections qui comptent vraiment.</p>
<ul class="op-facts"><li>100 % gratuit</li><li>Rapport par email</li><li>Aucun appel</li></ul>
<div class="op-actions"><a class="op-btn main" href="#demande">Demander mon audit {ARROW}</a><a class="op-btn ghost" href="#points">Ce que l’on vérifie</a></div>
</div><div class="op-visual">{audit_mock("fr")}<div class="am-note" aria-hidden="true"><i>01</i><div><b>Compresser les images</b><span>−3 s de chargement</span></div></div></div></div></section>

<section class="op-section" id="points"><div class="op-wrap">
<div class="op-title"><div><p class="op-kicker">Les 20 points</p><h2>Ce que l’on vérifie sur votre site.</h2></div><p>Les mêmes contrôles que ceux d’une agence, expliqués sans jargon. Vous savez exactement ce qui freine votre site et par quoi commencer.</p></div>
<div class="op-checks">
<article class="op-check"><header><h3>Vitesse</h3><span>05</span></header><ul><li>Temps de chargement sur mobile</li><li>Poids des images</li><li>Mise en cache</li><li>Stabilité de l’affichage</li><li>Qualité de l’hébergement</li></ul></article>
<article class="op-check"><header><h3>Google</h3><span>05</span></header><ul><li>Titre et description des pages</li><li>Structure des titres</li><li>Fiche Google Business Profile</li><li>Données structurées</li><li>Sitemap et indexation</li></ul></article>
<article class="op-check"><header><h3>Mobile</h3><span>05</span></header><ul><li>Lisibilité des textes</li><li>Boutons faciles à toucher</li><li>Affichage sans débordement</li><li>Contact visible tout de suite</li><li>Formulaires utilisables</li></ul></article>
<article class="op-check"><header><h3>Fiabilité</h3><span>05</span></header><ul><li>Liens cassés</li><li>Certificat HTTPS</li><li>Mentions légales et RGPD</li><li>Formulaire de contact testé</li><li>Erreurs techniques</li></ul></article>
</div></div></section>

<section class="op-section tint"><div class="op-wrap">
<div class="op-title"><div><p class="op-kicker">Comment ça se passe</p><h2>Trois étapes, tout par email.</h2></div><p>Vous n’avez rien à installer et rien à préparer. Nous n’avons besoin que de l’adresse de votre site.</p></div>
<ol class="op-steps"><li><h3>Vous nous envoyez l’adresse</h3><p>Via le formulaire ci-dessous ou par email à contact@jodevdigital.com.</p></li><li><h3>Nous analysons votre site</h3><p>Les 20 points sont contrôlés sur ordinateur et sur téléphone.</p></li><li><h3>Vous recevez le rapport</h3><p>Un document clair, par email, avec les corrections classées par priorité.</p></li></ol>
</div></section>

<section class="op-section" id="demande"><div class="op-wrap op-ask"><div>
<p class="op-kicker">Demande d’audit</p><h2>Recevez votre audit gratuit.</h2>
<p>Après le rapport, vous êtes libre : corriger vous-même, faire appel à votre prestataire ou nous demander un devis gratuit.</p>
<ul class="op-promise"><li>Aucun engagement</li><li>Réponse par email uniquement</li><li>Votre site peut venir d’une autre agence</li></ul>
</div>{form("fr","audit",fields,"Recevoir mon audit gratuit","Vous pouvez aussi écrire à contact@jodevdigital.com")}</div></section>

<section class="op-section tint"><div class="op-wrap">
<div class="op-title"><div><p class="op-kicker">Questions fréquentes</p><h2>Avant de demander votre audit.</h2></div><p></p></div>
<div class="op-faq">
<details open><summary>L’audit est-il vraiment gratuit&nbsp;?</summary><p>Oui. Il n’y a rien à payer et aucun engagement. Le rapport vous appartient, vous en faites ce que vous voulez.</p></details>
<details><summary>Allez-vous m’appeler&nbsp;?</summary><p>Non. Tout se fait par email : la demande, le rapport et vos éventuelles questions.</p></details>
<details><summary>Mon site a été fait par une autre agence. Est-ce un problème&nbsp;?</summary><p>Aucun. Nous auditons tous les sites, quel que soit l’outil utilisé (WordPress, Wix, Shopify, site sur mesure…).</p></details>
<details><summary>Et après le rapport&nbsp;?</summary><p>Si vous le souhaitez, nous corrigeons les points relevés ou nous créons un nouveau site. Vous recevez d’abord un devis gratuit, à l’achat ou en abonnement mensuel.</p></details>
</div>
<div class="op-more"><div><strong>Pas encore de site&nbsp;?</strong><p>Nous créons aussi des sites vitrines, des applications mobiles, des logiciels Windows, et nous gérons vos réseaux sociaux, votre référencement et votre hébergement.</p></div><a href="/#services">Voir nos services →</a></div>
</div></section>''')


def audit_en():
    fields = ('<label>Business name<input type="text" name="name" autocomplete="organization" placeholder="e.g. Corner Bakery" required></label>'
              '<label>Your website address<input type="text" name="message" inputmode="url" placeholder="www.your-business.com" required></label>'
              '<label>Your email<input type="email" name="contact" autocomplete="email" placeholder="you@example.com" required></label>')
    return dict(
      title="Free website audit | JoDev Digital",
      desc="Free 20-point audit of your website: speed, Google, mobile display, broken links. A clear report sent by email, no commitment.",
      ld='{"@context":"https://schema.org","@graph":[{"@type":"Service","name":"Free website audit","serviceType":"Website audit","provider":{"@type":"ProfessionalService","name":"JoDev Digital","url":"https://jodevdigital.com/","email":"contact@jodevdigital.com"},"areaServed":["France","Philippines"],"url":"{url}","offers":{"@type":"Offer","price":"0","priceCurrency":"EUR"}},{"@type":"BreadcrumbList","itemListElement":[{"@type":"ListItem","position":1,"name":"Home","item":"https://jodevdigital.com/en/"},{"@type":"ListItem","position":2,"name":"Free website audit","item":"{url}"}]}]}',
      body=f'''<section class="op-hero"><div class="op-wrap"><div>
<p class="op-kicker">Free audit · no commitment</p>
<h1>Is your website costing you customers?</h1>
<p class="op-lead">A slow site, poorly ranked on Google or hard to read on a phone drives visitors away before they ever contact you. We check your site on 20 points and send you a clear report with the fixes that really matter.</p>
<ul class="op-facts"><li>100% free</li><li>Report by email</li><li>No phone calls</li></ul>
<div class="op-actions"><a class="op-btn main" href="#request">Get my free audit {ARROW}</a><a class="op-btn ghost" href="#points">What we check</a></div>
</div><div class="op-visual">{audit_mock("en")}<div class="am-note" aria-hidden="true"><i>01</i><div><b>Compress the images</b><span>−3 s loading time</span></div></div></div></div></section>

<section class="op-section" id="points"><div class="op-wrap">
<div class="op-title"><div><p class="op-kicker">The 20 points</p><h2>What we check on your website.</h2></div><p>The same checks an agency runs, explained without jargon. You know exactly what is holding your site back and where to start.</p></div>
<div class="op-checks">
<article class="op-check"><header><h3>Speed</h3><span>05</span></header><ul><li>Mobile loading time</li><li>Image weight</li><li>Caching</li><li>Layout stability</li><li>Hosting quality</li></ul></article>
<article class="op-check"><header><h3>Google</h3><span>05</span></header><ul><li>Page titles and descriptions</li><li>Heading structure</li><li>Google Business Profile</li><li>Structured data</li><li>Sitemap and indexing</li></ul></article>
<article class="op-check"><header><h3>Mobile</h3><span>05</span></header><ul><li>Text readability</li><li>Easy-to-tap buttons</li><li>No overflowing content</li><li>Contact visible right away</li><li>Usable forms</li></ul></article>
<article class="op-check"><header><h3>Reliability</h3><span>05</span></header><ul><li>Broken links</li><li>HTTPS certificate</li><li>Legal notice and privacy</li><li>Contact form tested</li><li>Technical errors</li></ul></article>
</div></div></section>

<section class="op-section tint"><div class="op-wrap">
<div class="op-title"><div><p class="op-kicker">How it works</p><h2>Three steps, all by email.</h2></div><p>Nothing to install, nothing to prepare. All we need is your website address.</p></div>
<ol class="op-steps"><li><h3>Send us your address</h3><p>Through the form below or by email to contact@jodevdigital.com.</p></li><li><h3>We analyse your site</h3><p>All 20 points are checked on desktop and on mobile.</p></li><li><h3>You get the report</h3><p>A clear document, by email, with fixes ranked by priority.</p></li></ol>
</div></section>

<section class="op-section" id="request"><div class="op-wrap op-ask"><div>
<p class="op-kicker">Audit request</p><h2>Get your free audit.</h2>
<p>After the report, it is up to you: fix it yourself, ask your current provider, or request a free quote from us.</p>
<ul class="op-promise"><li>No commitment</li><li>We reply by email only</li><li>Your site can come from another agency</li></ul>
</div>{form("en","audit",fields,"Get my free audit","You can also write to contact@jodevdigital.com")}</div></section>

<section class="op-section tint"><div class="op-wrap">
<div class="op-title"><div><p class="op-kicker">FAQ</p><h2>Before you request your audit.</h2></div><p></p></div>
<div class="op-faq">
<details open><summary>Is the audit really free?</summary><p>Yes. There is nothing to pay and no commitment. The report is yours to use however you like.</p></details>
<details><summary>Will you call me?</summary><p>No. Everything happens by email: the request, the report and any questions you have.</p></details>
<details><summary>My site was built by another agency. Is that a problem?</summary><p>Not at all. We audit every kind of site (WordPress, Wix, Shopify, custom-built…).</p></details>
<details><summary>What happens after the report?</summary><p>If you wish, we fix the issues or build you a new website. You first get a free quote, as a one-off purchase or a monthly plan.</p></details>
</div>
<div class="op-more"><div><strong>No website yet?</strong><p>We also build websites, mobile apps and Windows software, and we manage your social media, SEO and hosting.</p></div><a href="/en/#services">See our services →</a></div>
</div></section>''')


def reels_fr():
    fields = ('<label>Nom de votre commerce<input type="text" name="name" autocomplete="organization" placeholder="Ex. : Salon Élégance" required></label>'
              '<label>Votre email<input type="email" name="contact" autocomplete="email" placeholder="vous@exemple.fr" required></label>'
              '<label>Votre activité et vos réseaux<textarea name="message" rows="4" placeholder="Votre activité, le lien de votre page Facebook ou Instagram…" required></textarea></label>')
    return dict(
      title="Reels clés en main pour commerçants | JoDev Digital",
      desc="4 Reels par mois créés à partir de vos photos, avec textes, musique et voix off. Sans vous filmer. 99 € par mois.",
      ld='{"@context":"https://schema.org","@graph":[{"@type":"Service","name":"Reels clés en main","serviceType":"Création de vidéos courtes pour les réseaux sociaux","provider":{"@type":"ProfessionalService","name":"JoDev Digital","url":"https://jodevdigital.com/","email":"contact@jodevdigital.com"},"areaServed":["Caudry","Cambrai","Hauts-de-France","France"],"url":"{url}","offers":{"@type":"Offer","price":"99","priceCurrency":"EUR","description":"4 Reels par mois"}},{"@type":"BreadcrumbList","itemListElement":[{"@type":"ListItem","position":1,"name":"Accueil","item":"https://jodevdigital.com/"},{"@type":"ListItem","position":2,"name":"Reels clés en main","item":"{url}"}]}]}',
      body=f'''<section class="op-hero"><div class="op-wrap"><div>
<p class="op-kicker">Reels clés en main</p>
<h1>Des vidéos qui font parler de vous, sans vous filmer.</h1>
<p class="op-lead">Chaque mois, nous transformons vos photos en 4 Reels prêts à publier sur Facebook, Instagram et TikTok : textes accrocheurs, musique, voix off. Vous restez derrière votre comptoir, votre commerce reste visible.</p>
<ul class="op-facts"><li>4 Reels par mois</li><li>À partir de vos photos</li><li>Prêts à publier</li></ul>
<div class="op-actions"><a class="op-btn main" href="#demande">Demander un devis gratuit {ARROW}</a><a class="op-btn ghost" href="#inclus">Ce qui est inclus</a></div>
</div><div class="op-visual">{reel_mock("fr")}<div class="op-price"><b>99 €<small> / mois</small></b><span>4 Reels prêts à publier</span></div></div></div></section>

<section class="op-section" id="inclus"><div class="op-wrap">
<div class="op-title"><div><p class="op-kicker">Ce qui est inclus</p><h2>Tout est fait pour vous, chaque mois.</h2></div><p>Les Reels sont les vidéos les plus montrées par Facebook et Instagram. Encore faut-il en publier régulièrement : c’est exactement ce que nous prenons en charge.</p></div>
<div class="op-incl">
<div><h3>4 Reels par mois</h3><p>Format vertical, 15 à 30 secondes, pensés pour capter l’attention dès la première seconde.</p></div>
<div><h3>Vos vraies photos</h3><p>Vos produits, votre boutique, votre équipe. Pas d’images génériques.</p></div>
<div><h3>Textes à l’écran</h3><p>Grands sous-titres lisibles, même sans le son.</p></div>
<div><h3>Musique et voix off</h3><p>Musique libre de droits et voix off naturelle en français.</p></div>
<div><h3>Votre identité</h3><p>Vos couleurs, votre logo et votre ton, sur chaque vidéo.</p></div>
<div><h3>Validation avant publication</h3><p>Vous recevez les Reels par email et demandez les retouches avant de publier.</p></div>
</div>
<div class="op-for"><span>Restaurants</span><span>Boulangeries</span><span>Coiffeurs</span><span>Instituts de beauté</span><span>Boutiques</span><span>Artisans</span><span>Garages</span></div>
</div></section>

<section class="op-section tint"><div class="op-wrap">
<div class="op-title"><div><p class="op-kicker">Comment ça se passe</p><h2>Vous envoyez des photos, nous faisons le reste.</h2></div><p>Pas de tournage, pas de logiciel, pas de temps perdu.</p></div>
<ol class="op-steps"><li><h3>Vous envoyez vos photos</h3><p>Par email, quand vous voulez. Nous pouvons aussi partir de celles déjà publiées sur vos réseaux, avec votre accord.</p></li><li><h3>Nous créons vos 4 Reels</h3><p>Idées, textes, montage, musique et voix off, adaptés à votre activité et au moment de l’année.</p></li><li><h3>Vous validez et publiez</h3><p>Vous recevez les vidéos prêtes à publier, avec le texte de la publication.</p></li></ol>
</div></section>

<section class="op-section" id="demande"><div class="op-wrap op-ask"><div>
<p class="op-kicker">Devis gratuit</p><h2>Parlez-nous de votre commerce.</h2>
<p>Nous vous répondons par email avec une proposition adaptée. L’offre peut s’ajouter à votre site JoDev Digital ou se prendre seule.</p>
<ul class="op-promise"><li>99 € par mois pour 4 Reels</li><li>Réponse par email uniquement</li><li>Aucun tournage de votre part</li></ul>
</div>{form("fr","reels",fields,"Demander mon devis gratuit","Vous pouvez aussi écrire à contact@jodevdigital.com")}</div></section>

<section class="op-section tint"><div class="op-wrap">
<div class="op-title"><div><p class="op-kicker">Questions fréquentes</p><h2>Les questions que l’on nous pose.</h2></div><p></p></div>
<div class="op-faq">
<details open><summary>Dois-je me filmer ou apparaître dans les vidéos&nbsp;?</summary><p>Non. Les Reels sont créés uniquement à partir de vos photos, avec du texte, de la musique et une voix off.</p></details>
<details><summary>Sur quels réseaux puis-je les publier&nbsp;?</summary><p>Facebook, Instagram et TikTok. Le format vertical fonctionne aussi pour les stories et YouTube Shorts.</p></details>
<details><summary>Combien de photos faut-il envoyer&nbsp;?</summary><p>Une dizaine de photos par mois suffit. Plus vous en envoyez, plus les vidéos sont variées.</p></details>
<details><summary>Faut-il avoir un site JoDev Digital&nbsp;?</summary><p>Non. L’offre Reels se prend seule ou en complément d’un site, d’un référencement ou d’une gestion de vos réseaux sociaux.</p></details>
</div>
<div class="op-more"><div><strong>Votre site est-il à la hauteur de vos vidéos&nbsp;?</strong><p>Faites-le vérifier gratuitement : vitesse, Google, mobile et liens cassés, rapport envoyé par email.</p></div><a href="/audit-site-gratuit">Demander l’audit gratuit →</a></div>
</div></section>''')


def reels_en():
    fields = ('<label>Business name<input type="text" name="name" autocomplete="organization" placeholder="e.g. Elegance Salon" required></label>'
              '<label>Your email<input type="email" name="contact" autocomplete="email" placeholder="you@example.com" required></label>'
              '<label>Your business and social pages<textarea name="message" rows="4" placeholder="What you do, a link to your Facebook or Instagram page…" required></textarea></label>')
    return dict(
      title="Done-for-you Reels for local businesses | JoDev Digital",
      desc="4 Reels a month made from your photos, with captions, music and voice-over. No filming needed. €99 per month.",
      ld='{"@context":"https://schema.org","@graph":[{"@type":"Service","name":"Done-for-you Reels","serviceType":"Short social media videos","provider":{"@type":"ProfessionalService","name":"JoDev Digital","url":"https://jodevdigital.com/","email":"contact@jodevdigital.com"},"areaServed":["France","Philippines"],"url":"{url}","offers":{"@type":"Offer","price":"99","priceCurrency":"EUR","description":"4 Reels per month"}},{"@type":"BreadcrumbList","itemListElement":[{"@type":"ListItem","position":1,"name":"Home","item":"https://jodevdigital.com/en/"},{"@type":"ListItem","position":2,"name":"Done-for-you Reels","item":"{url}"}]}]}',
      body=f'''<section class="op-hero"><div class="op-wrap"><div>
<p class="op-kicker">Done-for-you Reels</p>
<h1>Videos that get people talking, without filming yourself.</h1>
<p class="op-lead">Every month, we turn your photos into 4 Reels ready to post on Facebook, Instagram and TikTok: catchy captions, music and voice-over. You stay behind the counter, your business stays visible.</p>
<ul class="op-facts"><li>4 Reels a month</li><li>Made from your photos</li><li>Ready to post</li></ul>
<div class="op-actions"><a class="op-btn main" href="#request">Get a free quote {ARROW}</a><a class="op-btn ghost" href="#included">What’s included</a></div>
</div><div class="op-visual">{reel_mock("en")}<div class="op-price"><b>€99<small> / month</small></b><span>4 Reels ready to post</span></div></div></div></section>

<section class="op-section" id="included"><div class="op-wrap">
<div class="op-title"><div><p class="op-kicker">What’s included</p><h2>Everything done for you, every month.</h2></div><p>Reels are the videos Facebook and Instagram show the most. The hard part is posting them regularly: that is exactly what we take care of.</p></div>
<div class="op-incl">
<div><h3>4 Reels a month</h3><p>Vertical format, 15 to 30 seconds, built to catch attention in the first second.</p></div>
<div><h3>Your real photos</h3><p>Your products, your shop, your team. No generic images.</p></div>
<div><h3>On-screen captions</h3><p>Big, readable captions, even with the sound off.</p></div>
<div><h3>Music and voice-over</h3><p>Royalty-free music and a natural-sounding voice-over.</p></div>
<div><h3>Your brand</h3><p>Your colours, your logo and your tone on every video.</p></div>
<div><h3>Approval before posting</h3><p>You receive the Reels by email and ask for changes before posting.</p></div>
</div>
<div class="op-for"><span>Restaurants</span><span>Bakeries</span><span>Hair salons</span><span>Beauty salons</span><span>Shops</span><span>Tradespeople</span><span>Garages</span></div>
</div></section>

<section class="op-section tint"><div class="op-wrap">
<div class="op-title"><div><p class="op-kicker">How it works</p><h2>You send photos, we do the rest.</h2></div><p>No filming, no software, no wasted time.</p></div>
<ol class="op-steps"><li><h3>Send your photos</h3><p>By email, whenever you like. We can also start from photos already on your social pages, with your permission.</p></li><li><h3>We create your 4 Reels</h3><p>Ideas, captions, editing, music and voice-over, tailored to your business and the season.</p></li><li><h3>Approve and post</h3><p>You receive ready-to-post videos, with the post text included.</p></li></ol>
</div></section>

<section class="op-section" id="request"><div class="op-wrap op-ask"><div>
<p class="op-kicker">Free quote</p><h2>Tell us about your business.</h2>
<p>We reply by email with a tailored proposal. The plan can be added to your JoDev Digital website or taken on its own.</p>
<ul class="op-promise"><li>€99 a month for 4 Reels</li><li>We reply by email only</li><li>No filming on your side</li></ul>
</div>{form("en","reels",fields,"Get my free quote","You can also write to contact@jodevdigital.com")}</div></section>

<section class="op-section tint"><div class="op-wrap">
<div class="op-title"><div><p class="op-kicker">FAQ</p><h2>Questions we often get.</h2></div><p></p></div>
<div class="op-faq">
<details open><summary>Do I have to film myself or appear in the videos?</summary><p>No. The Reels are made only from your photos, with captions, music and a voice-over.</p></details>
<details><summary>Where can I post them?</summary><p>Facebook, Instagram and TikTok. The vertical format also works for stories and YouTube Shorts.</p></details>
<details><summary>How many photos should I send?</summary><p>About ten photos a month is enough. The more you send, the more varied the videos.</p></details>
<details><summary>Do I need a JoDev Digital website?</summary><p>No. The Reels plan can be taken on its own or alongside a website, SEO or social media management.</p></details>
</div>
<div class="op-more"><div><strong>Is your website as good as your videos?</strong><p>Get it checked for free: speed, Google, mobile and broken links, with a report sent by email.</p></div><a href="/en/free-website-audit">Get the free audit →</a></div>
</div></section>''')


# ---------------------------------------------------------------- accueil
def home_section(l):
    if l == "fr":
        head = ('<p class="od-kicker">Nouveau</p><h2 id="offres-titre">Deux nouvelles façons de gagner des clients.</h2>',
                '<p>Un audit gratuit pour savoir ce qui freine votre site, et des Reels prêts à publier pour faire vivre vos réseaux sociaux sans y passer vos soirées.</p>')
        a = ('/audit-site-gratuit', 'Audit gratuit de votre site', 'Gratuit', 'Vitesse, Google, affichage mobile et liens cassés : 20 points vérifiés et un rapport clair envoyé par email.', 'Demander mon audit')
        r = ('/reels-reseaux-sociaux', 'Reels clés en main', '<strong>99 €</strong> / mois', '4 vidéos courtes par mois, créées à partir de vos photos, avec textes, musique et voix off. Sans vous filmer.', 'Découvrir l’offre')
    else:
        head = ('<p class="od-kicker">New</p><h2 id="offres-titre">Two new ways to win customers.</h2>',
                '<p>A free audit to find out what is holding your website back, and ready-to-post Reels to keep your social media alive without spending your evenings on it.</p>')
        a = ('/en/free-website-audit', 'Free website audit', 'Free', 'Speed, Google, mobile display and broken links: 20 points checked and a clear report sent by email.', 'Get my audit')
        r = ('/en/social-media-reels', 'Done-for-you Reels', '<strong>€99</strong> / month', '4 short videos a month made from your photos, with captions, music and voice-over. No filming needed.', 'See the offer')

    def card(c, visual, cls):
        href, h3, chip, p, go = c
        return (f'<a class="od-card {cls} reveal" href="{href}"><div class="od-stage">{visual}</div>'
                f'<div class="od-body"><h3>{h3}</h3><span class="od-chip">{chip}</span><p>{p}</p>'
                f'<span class="od-go"><span>{ARROW}</span>{go}</span></div></a>')
    return (f'\n      <section class="od" id="{"offres" if l == "fr" else "offers"}" aria-labelledby="offres-titre">\n'
            f'        <div class="od-inner">\n          <div class="od-head reveal"><div>{head[0]}</div>{head[1]}</div>\n'
            f'          <div class="od-grid">{card(a, audit_mock(l), "od-audit")}{card(r, reel_mock(l), "od-reels")}</div>\n'
            f'        </div>\n      </section>\n')


def patch_home(l):
    src = LIVE / ("index.html" if l == "fr" else "en/index.html")
    html = src.read_text(encoding="utf-8")
    assert "offres.css" not in html, "déjà appliqué"
    anchor = '<section class="feature-section" id="approche">' if l == "fr" else '<section class="feature-section" id="approach">'
    assert html.count(anchor) == 1
    i = html.index(anchor)
    i = html.rindex("\n", 0, i) + 1
    html = html[:i] + home_section(l).lstrip("\n") + "\n" + html[i:]
    css = ('    <link rel="stylesheet" href="/assets/offres.css?v=%s" />\n' % V)
    k = html.index('<script type="application/ld+json">')
    k = html.rindex("\n", 0, k) + 1
    html = html[:k] + css + html[k:]
    if l == "fr":
        old = '<option value="SEO local">SEO local</option>'
        new = old + '\n                  <option value="Audit gratuit de site">Audit gratuit de mon site</option>\n                  <option value="Reels clés en main">Reels clés en main</option>'
        fa, fb = '<a href="/tarifs">Tarifs</a><a href="/crm-sur-mesure">CRM</a>', '<a href="/audit-site-gratuit">Audit gratuit</a><a href="/reels-reseaux-sociaux">Reels</a><a href="/tarifs">Tarifs</a><a href="/crm-sur-mesure">CRM</a>'
    else:
        old = '<option value="Local SEO">Local SEO</option>'
        new = old + '\n                  <option value="Free website audit">Free website audit</option>\n                  <option value="Done-for-you Reels">Done-for-you Reels</option>'
        fa, fb = '<a href="/en/pricing">Pricing</a><a href="/en/#contact">Contact</a>', '<a href="/en/free-website-audit">Free audit</a><a href="/en/social-media-reels">Reels</a><a href="/en/pricing">Pricing</a><a href="/en/#contact">Contact</a>'
    assert html.count(old) == 1 and html.count(fa) == 1
    html = html.replace(old, new).replace(fa, fb)
    dst = OUT / src.relative_to(LIVE)
    dst.parent.mkdir(parents=True, exist_ok=True)
    dst.write_text(html, encoding="utf-8")


def patch_sitemap():
    s = (LIVE / "sitemap.xml").read_text(encoding="utf-8")
    add = "".join(f'  <url><loc>https://jodevdigital.com{p}</loc><lastmod>2026-12-04</lastmod><changefreq>monthly</changefreq><priority>0.8</priority></url>\n'
                  for p in ["/audit-site-gratuit", "/reels-reseaux-sociaux", "/en/free-website-audit", "/en/social-media-reels"])
    assert "audit-site-gratuit" not in s
    (OUT / "sitemap.xml").write_text(s.replace("</urlset>", add + "</urlset>"), encoding="utf-8")


for (l, kind), fn in {("fr", "audit"): audit_fr, ("en", "audit"): audit_en, ("fr", "reels"): reels_fr, ("en", "reels"): reels_en}.items():
    p = OUT / (PAGES[(l, kind)].lstrip("/") + ".html")
    p.parent.mkdir(parents=True, exist_ok=True)
    p.write_text(page(l, kind, fn()), encoding="utf-8")
patch_home("fr")
patch_home("en")
patch_sitemap()
print("ok")
