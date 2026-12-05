#!/usr/bin/env python3
import os, sys, io, contextlib, html
with contextlib.redirect_stdout(io.StringIO()):
    import build_pages as B
LIVE = B.LIVE
def faqh(f): return "".join(f"<details><summary>{q}</summary><p>{a}</p></details>" for q,a in f)
def fld(f): return {"@type":"FAQPage","mainEntity":[{"@type":"Question","name":B.clean(q),"acceptedAnswer":{"@type":"Answer","text":B.clean(a)}} for q,a in f]}
def form(project, err, fields, btn):
    return f'''<form class="form oform" action="{LIVE}/send-contact.php" method="post">
      <input type="hidden" name="lang" value="fr"><input type="hidden" name="redirect_success" value="{LIVE}/merci"><input type="hidden" name="redirect_error" value="{LIVE}{err}"><input type="hidden" name="project" value="{project}">
      <div class="hp" aria-hidden="true"><label>Site web <input type="text" name="website" tabindex="-1" autocomplete="off"></label></div>
      {fields}
      <button class="btn btn-ink" type="submit">{btn}</button>
      <p class="oform-note">Vous pouvez aussi écrire à <a href="mailto:contact@jodevdigital.com">contact@jodevdigital.com</a></p>
    </form>'''
def hero2(crumb, h1, lede, chips, btns, visual):
    ch = "".join(f"<li>{c}</li>" for c in chips)
    return f'''<section class="phero phero-2">
  <div class="phero-in">
    <div>
      <nav class="crumb" aria-label="Fil d'Ariane"><a href="../">Accueil</a><span aria-hidden="true">/</span><span aria-current="page">{crumb}</span></nav>
      <h1 class="phero-h">{h1}</h1>
      <p class="phero-lede">{lede}</p>
      <ul class="phero-chips">{ch}</ul>
      <div class="phero-btns">{btns}</div>
    </div>
    {visual}
  </div>
</section>'''

# ---- Audit ----
pts = [("Vitesse",["Temps de chargement sur mobile","Poids des images","Mise en cache","Stabilité de l’affichage","Qualité de l’hébergement"]),
       ("Google",["Titre et description des pages","Structure des titres","Fiche Google Business Profile","Données structurées","Plan du site et indexation"]),
       ("Téléphone",["Lisibilité des textes","Boutons faciles à toucher","Affichage sans débordement","Contact visible tout de suite","Formulaires utilisables"]),
       ("Sécurité et fiabilité",["Liens cassés","Certificat HTTPS","Mentions légales et RGPD","Formulaire de contact testé","Erreurs techniques"])]
ptsh = "".join(f'<div class="pt-col"><h3>{t}</h3><ol start="{i*5+1}">' + "".join(f"<li>{x}</li>" for x in l) + "</ol></div>" for i,(t,l) in enumerate(pts))
report = '''<figure class="report" aria-label="Exemple de rapport d'audit">
      <div class="report-top"><span class="report-url">votre-commerce.fr</span><span class="report-tag">Exemple</span></div>
      <div class="report-score"><svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="52" class="ring-bg"/><circle cx="60" cy="60" r="52" class="ring" pathLength="100"/></svg><p><strong>58</strong><span>/100</span></p></div>
      <ul class="report-list">
        <li class="bad"><span>Vitesse sur mobile</span><b>4,8 s</b></li>
        <li class="bad"><span>Description Google</span><b>absente</b></li>
        <li class="ok"><span>Affichage mobile</span><b>correct</b></li>
        <li class="bad"><span>Liens cassés</span><b>3</b></li>
      </ul>
      <p class="report-fix"><span>Priorité 01</span>Compresser les images <b>−3 s de chargement</b></p>
    </figure>'''
faq_a = [("L’audit est-il vraiment gratuit&nbsp;?","Oui. Il n’y a rien à payer et aucun engagement. Le rapport vous appartient, vous en faites ce que vous voulez."),
         ("Allez-vous m’appeler&nbsp;?","Non. Tout se fait par email : la demande, le rapport et vos éventuelles questions."),
         ("Mon site a été fait par une autre agence. Est-ce un problème&nbsp;?","Aucun. Nous auditons tous les sites, quel que soit l’outil utilisé (WordPress, Wix, Shopify, site sur mesure…)."),
         ("Et après le rapport&nbsp;?","Si vous le souhaitez, nous corrigeons les points relevés ou nous créons un nouveau site. Vous recevez d’abord un devis gratuit, à l’achat ou en abonnement mensuel.")]
fa = form("Audit gratuit de site","/audit-site-gratuit?contact=error#demande",
  '<label class="field"><span>Nom de votre commerce</span><input type="text" name="name" autocomplete="organization" placeholder="Ex. : Boulangerie du Centre" required></label>\n      <label class="field"><span>Adresse de votre site</span><input type="text" name="message" inputmode="url" placeholder="www.votre-commerce.fr" required></label>\n      <label class="field"><span>Votre email</span><input type="email" name="contact" autocomplete="email" placeholder="vous@exemple.fr" required></label>',
  "Recevoir mon audit gratuit")
audit = hero2("Audit gratuit", 'Votre site vous fait&#8209;il <em>perdre des clients</em>&nbsp;?',
  "Un site lent, mal placé sur Google ou difficile à lire sur téléphone fait fuir les visiteurs avant même qu’ils vous contactent. Nous vérifions votre site sur 20 points et vous envoyons un rapport clair, avec les corrections qui comptent vraiment.",
  ["100 % gratuit","Rapport par email","Aucun appel"],
  '<a class="btn btn-light" href="#demande">Demander mon audit</a><a class="link link-light" href="#points">Ce que l’on vérifie</a>', report) + f'''
<section class="plans svc" id="points" aria-labelledby="pts-h">
  <div class="sec-head"><h2 id="pts-h" class="h2"><span class="knot">Les 20 points</span> vérifiés.</h2><p>Les mêmes contrôles que ceux d’une agence, expliqués sans jargon. Vous savez exactement ce qui freine votre site et par quoi commencer.</p></div>
  <div class="pts">{ptsh}</div>
</section>
<section class="plans svc" aria-labelledby="st-h">
  <div class="sec-head"><h2 id="st-h" class="h2"><span class="knot">Trois étapes,</span> tout par email.</h2><p>Rien à installer, rien à préparer. Nous n’avons besoin que de l’adresse de votre site.</p></div>
  <ol class="steps4 steps3"><li><strong>Vous envoyez l’adresse</strong><p>Avec le formulaire ci-dessous, ou par email.</p></li><li><strong>Nous analysons</strong><p>Les 20 points sont contrôlés sur ordinateur et sur téléphone.</p></li><li><strong>Vous recevez le rapport</strong><p>Un document clair, par email, avec les corrections classées par priorité.</p></li></ol>
</section>
<section class="contact pcontact" id="demande" aria-labelledby="dem-h">
  <div class="contact-copy">
    <h2 id="dem-h" class="h2">Recevez votre audit gratuit.</h2>
    <p>Après le rapport, vous êtes libre : corriger vous-même, faire appel à votre prestataire ou nous demander un devis gratuit.</p>
    <ul class="checks"><li>Aucun engagement</li><li>Réponse par email uniquement</li><li>Votre site peut venir d’une autre agence</li></ul>
  </div>
  {fa}
</section>
<section class="faq" aria-labelledby="faq-titre">
  <h2 id="faq-titre" class="h2">Avant de demander votre audit.</h2>
  <div class="faq-list">{faqh(faq_a)}</div>
</section>
<section class="plans svc related"><p class="zones-more">Pas encore de site&nbsp;? <a class="link" href="../creation-site-web/">Création de site web</a><a class="link" href="../seo-local/">SEO local</a><a class="link" href="../tarifs/">Tarifs</a></p></section>'''

# ---- Reels ----
phone = '''<figure class="reel" aria-label="Exemple de Reel">
      <div class="reel-phone">
        <div class="reel-screen">
          <span class="reel-cap c1">Pain chaud dès 6 h</span>
          <span class="reel-cap c2">La tarte du mois est arrivée</span>
          <span class="reel-cap c3">Commandez avant 10 h</span>
          <span class="reel-user">@votre.commerce</span>
          <span class="reel-sound">♪ Son original · Voix off</span>
          <span class="reel-bar"><i></i></span>
        </div>
      </div>
      <p class="reel-price"><strong>49 €</strong><span>/mois</span> 4 Reels prêts à publier</p>
    </figure>'''
inc = [("4 Reels par mois","Format vertical, 15 à 30 secondes, pensés pour capter l’attention dès la première seconde."),("Vos vraies photos","Vos produits, votre boutique, votre équipe. Pas d’images génériques."),("Textes à l’écran","Grands sous-titres lisibles, même sans le son."),("Musique et voix off","Musique libre de droits et voix off naturelle en français."),("Votre identité","Vos couleurs, votre logo et votre ton, sur chaque vidéo."),("Validation avant publication","Vous recevez les Reels par email et demandez les retouches avant de publier.")]
inch = "".join(f'<li><span class="feat-n">0{i+1}</span><h3>{a}</h3><p>{b}</p></li>' for i,(a,b) in enumerate(inc))
faq_r = [("Dois-je me filmer ou apparaître dans les vidéos&nbsp;?","Non. Les Reels sont créés uniquement à partir de vos photos, avec du texte, de la musique et une voix off."),
         ("Sur quels réseaux puis-je les publier&nbsp;?","Facebook, Instagram et TikTok. Le format vertical fonctionne aussi pour les stories et YouTube Shorts."),
         ("Combien de photos faut-il envoyer&nbsp;?","Une dizaine de photos par mois suffit. Plus vous en envoyez, plus les vidéos sont variées."),
         ("Faut-il avoir un site JoDev Digital&nbsp;?","Non. L’offre Reels se prend seule ou en complément d’un site, d’un référencement ou d’une gestion de vos réseaux sociaux.")]
fr_ = form("Reels clés en main","/reels-reseaux-sociaux?contact=error#demande",
  '<label class="field"><span>Nom de votre commerce</span><input type="text" name="name" autocomplete="organization" placeholder="Ex. : Salon Élégance" required></label>\n      <label class="field"><span>Votre email</span><input type="email" name="contact" autocomplete="email" placeholder="vous@exemple.fr" required></label>\n      <label class="field"><span>Votre activité et vos réseaux</span><textarea name="message" rows="4" placeholder="Votre activité, le lien de votre page Facebook ou Instagram…" required></textarea></label>',
  "Demander mon devis gratuit")
reels = hero2("Reels", 'Des vidéos qui font parler de vous, <em>sans vous filmer</em>.',
  "Chaque mois, nous transformons vos photos en 4 Reels prêts à publier sur Facebook, Instagram et TikTok : textes accrocheurs, musique, voix off. Vous restez derrière votre comptoir, votre commerce reste visible.",
  ["4 Reels par mois","À partir de vos photos","Prêts à publier"],
  '<a class="btn btn-light" href="#demande">Demander un devis gratuit</a><a class="link link-light" href="#inclus">Ce qui est inclus</a>', phone) + f'''
<section class="plans svc" id="inclus" aria-labelledby="inc-h">
  <div class="sec-head"><h2 id="inc-h" class="h2"><span class="knot">Tout est fait</span> pour vous, chaque mois.</h2><p>Les Reels sont les vidéos les plus montrées par Facebook et Instagram. Encore faut-il en publier régulièrement : c’est exactement ce que nous prenons en charge.</p></div>
  <ul class="feats feats-3">{inch}</ul>
  <h3 class="inc-h">Pour qui</h3>
  <ul class="communes inc"><li>Restaurants</li><li>Boulangeries</li><li>Coiffeurs</li><li>Instituts de beauté</li><li>Boutiques</li><li>Artisans</li><li>Garages</li></ul>
</section>
<section class="plans svc" aria-labelledby="st-h">
  <div class="sec-head"><h2 id="st-h" class="h2"><span class="knot">Vous envoyez</span> des photos, nous faisons le reste.</h2><p>Pas de tournage, pas de logiciel, pas de temps perdu.</p></div>
  <ol class="steps4 steps3"><li><strong>Vous envoyez vos photos</strong><p>Par email, quand vous voulez. Nous pouvons aussi partir de celles déjà publiées sur vos réseaux, avec votre accord.</p></li><li><strong>Nous créons vos 4 Reels</strong><p>Idées, textes, montage, musique et voix off, adaptés à votre activité et au moment de l’année.</p></li><li><strong>Vous validez et publiez</strong><p>Vous recevez les vidéos prêtes à publier, avec le texte de la publication.</p></li></ol>
</section>
<section class="contact pcontact" id="demande" aria-labelledby="dem-h">
  <div class="contact-copy">
    <h2 id="dem-h" class="h2">Parlez-nous de votre commerce.</h2>
    <p>Nous vous répondons par email avec une proposition adaptée. L’offre peut s’ajouter à votre site JoDev Digital ou se prendre seule.</p>
    <ul class="checks"><li>49 € par mois pour 4 Reels</li><li>Réponse par email uniquement</li><li>Aucun tournage de votre part</li></ul>
  </div>
  {fr_}
</section>
<section class="faq" aria-labelledby="faq-titre">
  <h2 id="faq-titre" class="h2">Les questions que l’on nous pose.</h2>
  <div class="faq-list">{faqh(faq_r)}</div>
</section>
<section class="plans svc related"><p class="zones-more">Votre site est-il à la hauteur de vos vidéos&nbsp;? <a class="link" href="../audit-site-gratuit/">Demander l’audit gratuit</a></p></section>'''

svc = lambda n,d,price=None: {"@type":"Service","name":n,"description":d,"provider":{"@id":LIVE+"/#localbusiness"},"areaServed":{"@type":"Country","name":"France"},
    **({"offers":{"@type":"Offer","price":price,"priceCurrency":"EUR"}} if price is not None else {})}
P = [("audit-site-gratuit","Audit gratuit de votre site internet | JoDev Digital","Audit gratuit de votre site sur 20 points : vitesse, Google, affichage mobile, liens cassés. Rapport clair envoyé par email, sans engagement et sans appel.","/audit-site-gratuit","/en/free-website-audit","Audit gratuit",audit,[fld(faq_a),svc("Audit gratuit de site internet","Audit de site sur 20 points avec rapport par email.","0")]),
     ("reels-reseaux-sociaux","Reels clés en main pour commerçants, 49 € par mois | JoDev Digital","4 Reels par mois créés à partir de vos photos, avec textes, musique et voix off, prêts pour Facebook, Instagram et TikTok. Sans vous filmer. 49 € par mois.","/reels-reseaux-sociaux","/en/social-media-reels","Reels",reels,[fld(faq_r),svc("Reels clés en main","4 Reels par mois à partir de vos photos.","49")])]
for slug,t,d,lp,ep,cr,body,ld in P:
    os.makedirs(os.path.join(B.ROOT, slug), exist_ok=True)
    open(os.path.join(B.ROOT, slug, "index.html"), "w", encoding="utf-8").write(B.page(slug,t,d,lp,ep,cr,body,ld))
    print("ok", slug)
