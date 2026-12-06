#!/usr/bin/env python3
"""Toutes les offres partout (JoDev 06/12) : 4e métier « Visibilité » sur l'accueil FR/EN,
pied de page à colonnes de services sur les 41 pages, gestion des réseaux sociaux (Reels + tarifs
de l'accueil), démo Rendez-vous sur Application mobile, titres SEO trop longs.
S'applique sur refonte/prod (idempotent). À relancer après build_prod.py."""
import os, re, sys
P = sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "prod")
P = os.path.abspath(P)

def rd(f): return open(os.path.join(P, f), encoding="utf-8").read()
def wr(f, s): open(os.path.join(P, f), "w", encoding="utf-8").write(s)
def rep(s, a, b, f, n=1):
    if b in s and a not in s: return s
    c = s.count(a)
    if c < n: sys.exit(f"[{f}] introuvable : {a[:80]!r}")
    return s.replace(a, b)

# ---------- 1. Accueil : 4e métier ----------
HOME = {
 "fr": dict(f="index.html",
  h2=("Trois métiers,</span> un seul interlocuteur", "Quatre métiers,</span> un seul interlocuteur"),
  count=('<span id="tv-n">1</span> / 3', '<span id="tv-n">1</span> / 4'),
  fig=('<strong data-count="3">3</strong><span>métiers', '<strong data-count="4">4</strong><span>métiers'),
  audit="audit-carte", reel="reel-telephone",
  toast='<div class="toast"><span class="toast-ic">SEO</span><span><strong>Rapport d’audit envoyé</strong>votre-commerce.fr · 20 points vérifiés</span><em>exemple</em></div>',
  chapter='''        <li class="chapter" data-chapter="3">
          <h3>Visibilité</h3>
          <p class="ch-lead">Qu’on vous trouve, et qu’on vous choisisse.</p>
          <p>Un beau site ne suffit pas : il faut qu’on le trouve et qu’on parle de vous. Nous vérifions votre site, travaillons votre place sur Google et animons vos réseaux sociaux, sans que vous ayez à vous filmer.</p>
          <ul><li>Audit gratuit de votre site</li><li>Référencement local sur Google</li><li>Reels clés en main chaque mois</li><li>Posts et gestion de vos réseaux sociaux</li></ul>
          <div class="ch-duo"><img src="/assets/site/img/audit-carte.webp" alt="Exemple de rapport d’audit de site" width="800" height="917" loading="lazy"><img src="/assets/site/img/reel-telephone.webp" alt="Exemple de Reel pour un commerce" width="560" height="1050" loading="lazy"></div>
          <span class="ch-links"><a class="link" href="/audit-site-gratuit">Demander l’audit gratuit</a><a class="link" href="/reels-reseaux-sociaux">Reels et réseaux sociaux</a><a class="link" href="/seo-local">Référencement local</a></span>
        </li>
''',
  also_re=r'<p class="also">.*?</p>',
  also='<p class="also">Et aussi : hébergement et maintenance, QR code pour restaurant, logo, sécurité et serveurs. <a href="/tarifs">Tous nos services et tarifs</a>.</p>',
  board_after='<div><dt>Reels clés en main <small>Vidéos prêtes à publier</small></dt><dd>49 €<span>/mois*</span></dd></div>',
  board_row='<div><dt>Gestion des réseaux sociaux <small>Posts réguliers, vous validez tout</small></dt><dd><span>dès</span> 60 €<span>/mois*</span></dd></div>',
 ),
 "en": dict(f="en/index.html",
  h2=("Three crafts,</span> one point of contact", "Four crafts,</span> one point of contact"),
  count=('<span id="tv-n">1</span> / 3', '<span id="tv-n">1</span> / 4'),
  fig=None,
  audit="audit-carte-en", reel="reel-telephone-en",
  toast='<div class="toast"><span class="toast-ic">SEO</span><span><strong>Audit report sent</strong>your-business.com · 20 checkpoints</span><em>example</em></div>',
  chapter='''        <li class="chapter" data-chapter="3">
          <h3>Visibility</h3>
          <p class="ch-lead">Get found, and get chosen.</p>
          <p>A good website is not enough: people need to find it and talk about you. We check your website, work on your Google ranking and keep your social media active, without you ever having to film yourself.</p>
          <ul><li>Free website audit</li><li>Local Google SEO</li><li>Done-for-you Reels every month</li><li>Social media posts and management</li></ul>
          <div class="ch-duo"><img src="/assets/site/img/audit-carte-en.webp" alt="Example of a website audit report" width="800" height="917" loading="lazy"><img src="/assets/site/img/reel-telephone-en.webp" alt="Example of a Reel for a local business" width="560" height="1050" loading="lazy"></div>
          <span class="ch-links"><a class="link" href="/en/free-website-audit">Get the free audit</a><a class="link" href="/en/social-media-reels">Reels and social media</a><a class="link" href="/en/local-seo">Local SEO</a></span>
        </li>
''',
  also_re=r'<p class="also">.*?</p>',
  also='<p class="also">Also: hosting and maintenance, restaurant QR codes, logos, security and servers. <a href="/en/pricing">All our services and prices</a>.</p>',
  board_after='<div><dt>Done-for-you Reels <small>Videos ready to post</small></dt><dd>€49<span>/month*</span></dd></div>',
  board_row='<div><dt>Social media management <small>Regular posts, you approve everything</small></dt><dd><span>from</span> €60<span>/month*</span></dd></div>',
 ),
}
for lang, H in HOME.items():
    f = H["f"]; s = rd(f)
    if 'data-chapter="3"' not in s:
        s = rep(s, *H["h2"], f); s = rep(s, *H["count"], f)
        if H["fig"]: s = rep(s, *H["fig"], f)
        slide = (f'          <div class="tv-slide" data-slide="3">\n'
                 f'            <img loading="lazy" decoding="async" class="tv-audit" src="/assets/site/img/{H["audit"]}.webp" alt="" width="800" height="917">\n'
                 f'            <img loading="lazy" decoding="async" class="tv-reel" src="/assets/site/img/{H["reel"]}.webp" alt="" width="560" height="1050">\n'
                 f'            {H["toast"]}\n          </div>\n')
        k = s.index('<div class="tv-slide" data-slide="2">')
        end = s.index("          </div>\n", k) + len("          </div>\n")
        s = s[:end] + slide + s[end:]
        k = s.index('<li class="chapter" data-chapter="2">'); end = s.index("        </li>\n", k) + len("        </li>\n")
        s = s[:end] + H["chapter"] + s[end:]
        s = re.sub(H["also_re"], H["also"], s, count=1, flags=re.S)
        s = rep(s, H["board_after"], H["board_after"] + H["board_row"], f)
    wr(f, s)

# figures EN (libellé possible différent)
s = rd("en/index.html")
s = re.sub(r'<strong data-count="3">3</strong><span>(crafts|services|trades)', r'<strong data-count="4">4</strong><span>\1', s)
wr("en/index.html", s)

# ---------- 2. Pied de page à colonnes (toutes les pages) ----------
COLS_FR = '''<div class="foot-cols">
    <div><p class="foot-h">Sites web</p><a href="/creation-site-web">Création de site internet</a><a href="/site-vitrine">Site vitrine</a><a href="/creation-site-restaurant">Site pour restaurant</a><a href="/creation-site-artisan">Site pour artisan</a><a href="/maintenance-site-web">Hébergement et maintenance</a></div>
    <div><p class="foot-h">Applications et logiciels</p><a href="/application-mobile">Application mobile</a><a href="/application-web">Application web</a><a href="/crm-sur-mesure">Logiciel et CRM sur mesure</a><a href="https://jodevdigital.com/fidelite/demo/">Pack Fidélité</a><a href="https://jodevdigital.com/rendez-vous/demo/">Prise de rendez-vous</a></div>
    <div><p class="foot-h">Visibilité</p><a href="/audit-site-gratuit">Audit gratuit</a><a href="/seo-local">Référencement local Google</a><a href="/reels-reseaux-sociaux">Reels et réseaux sociaux</a><a href="/qr-code-restaurant">QR code restaurant</a></div>
    <div><p class="foot-h">L’agence</p><a href="/realisations">Réalisations</a><a href="/tarifs">Tarifs</a><a href="/creation-site-web-caudry">Site internet à Caudry</a><a href="/creation-site-web-cambrai">Site internet à Cambrai</a><a href="/contact">Contact</a></div>
  </div>
  '''
COLS_EN = '''<div class="foot-cols">
    <div><p class="foot-h">Websites</p><a href="/en/website-creation">Website creation</a><a href="/en/business-website">Business website</a><a href="/en/realisations">Our work</a></div>
    <div><p class="foot-h">Apps and software</p><a href="/en/mobile-application">Mobile apps</a><a href="/en/web-application">Web apps</a><a href="/en/excarra-admin">Custom software</a><a href="https://jodevdigital.com/fidelite/demo/en/">Pack Fidélité</a><a href="https://jodevdigital.com/rendez-vous/demo/en/">Online booking</a></div>
    <div><p class="foot-h">Visibility</p><a href="/en/free-website-audit">Free website audit</a><a href="/en/local-seo">Local Google SEO</a><a href="/en/social-media-reels">Reels and social media</a></div>
    <div><p class="foot-h">Agency</p><a href="/en/pricing">Pricing</a><a href="/en/contact">Contact</a><a href="/">Version française</a></div>
  </div>
  '''
pages = sorted(os.path.relpath(os.path.join(d, x), P) for d, _, fs in os.walk(P) for x in fs if x.endswith(".html"))
for f in pages:
    s = rd(f); en = f.startswith("en/")
    if 'class="foot-cols"' not in s:
        s = re.sub(r'<nav aria-label="(Pied de page|Footer)">.*?</nav>',
                   '<a class="foot-mail" href="mailto:contact@jodevdigital.com">contact@jodevdigital.com</a>', s, count=1, flags=re.S)
        s = rep(s, '<p class="foot-zones">', (COLS_EN if en else COLS_FR) + '<p class="foot-zones">', f)
    wr(f, s)

# ---------- 3. Gestion des réseaux sociaux sur la page Reels ----------
RS = {
 "reels-reseaux-sociaux.html": '''<section class="plans svc" id="reseaux" aria-labelledby="rs-h">
  <div class="sec-head"><h2 id="rs-h" class="h2"><span class="knot">Et vos réseaux</span> au quotidien</h2><p>Envie d’aller plus loin que les Reels ? Nous gérons aussi vos publications sur Facebook et Instagram, dès 60 € par mois. Tarif final sur devis gratuit.</p></div>
  <ul class="feats feats-3"><li><span class="feat-n">01</span><h3>Posts réguliers</h3><p>Des publications chaque semaine : nouveautés, offres, coulisses, événements.</p></li><li><span class="feat-n">02</span><h3>À vos couleurs</h3><p>Visuels et textes créés à partir de vos photos, avec votre logo et votre ton.</p></li><li><span class="feat-n">03</span><h3>Vous validez tout</h3><p>Vous voyez chaque publication avant sa mise en ligne. Rien ne part sans votre accord.</p></li></ul>
</section>
''',
 "en/social-media-reels.html": '''<section class="plans svc" id="social" aria-labelledby="rs-h">
  <div class="sec-head"><h2 id="rs-h" class="h2"><span class="knot">And your social media,</span> every week</h2><p>Want more than Reels? We also manage your Facebook and Instagram posts, from €60 a month. Final price on a free quote.</p></div>
  <ul class="feats feats-3"><li><span class="feat-n">01</span><h3>Regular posts</h3><p>New posts every week: news, offers, behind the scenes, events.</p></li><li><span class="feat-n">02</span><h3>Your brand</h3><p>Visuals and captions made from your photos, with your logo and your tone.</p></li><li><span class="feat-n">03</span><h3>You approve everything</h3><p>You see every post before it goes live. Nothing is published without your OK.</p></li></ul>
</section>
''',
}
for f, block in RS.items():
    s = rd(f)
    if 'aria-labelledby="rs-h"' not in s:
        k = s.index('<section class="contact pcontact"'); s = s[:k] + block + s[k:]
    wr(f, s)

# ---------- 4. Démo Rendez-vous sur Application mobile ----------
RDV = {
 "application-mobile.html": '''  <article class="case is-in"><a class="case-shot" href="https://jodevdigital.com/rendez-vous/demo/" tabindex="-1" aria-hidden="true"><span class="case-bar"><i></i><i></i><i></i></span><img src="/assets/site/img/rendez-vous.webp" alt="" width="1400" height="902" loading="lazy" decoding="async"></a>
    <div class="case-txt"><h3 class="case-h">Prise de rendez-vous</h3><p class="case-where">Application de réservation</p><p class="case-p">Vos clients réservent en ligne à toute heure et reçoivent un rappel automatique par email la veille.</p><p><a class="link" href="https://jodevdigital.com/rendez-vous/demo/">Essayer la démo</a></p></div></article>
''',
 "en/mobile-application.html": '''  <article class="case is-in"><a class="case-shot" href="https://jodevdigital.com/rendez-vous/demo/en/" tabindex="-1" aria-hidden="true"><span class="case-bar"><i></i><i></i><i></i></span><img src="/assets/site/img/rendez-vous.webp" alt="" width="1400" height="902" loading="lazy" decoding="async"></a>
    <div class="case-txt"><h3 class="case-h">Online booking</h3><p class="case-where">Booking app</p><p class="case-p">Customers book online at any time and get an automatic email reminder the day before.</p><p><a class="link" href="https://jodevdigital.com/rendez-vous/demo/en/">Try the demo</a></p></div></article>
''',
}
for f, block in RDV.items():
    s = rd(f)
    if "case-txt\"><h3 class=\"case-h\">Prise de rendez-vous" not in s and "case-h\">Online booking" not in s:
        k = s.index("fidelite/demo"); end = s.index("</article>\n", k) + len("</article>\n"); s = s[:end] + block + s[end:]
    wr(f, s)

# ---------- 5. SEO : titres et descriptions trop longs ----------
SEO = {
 "creation-site-artisan.html": [("Création de site pour artisan : devis, chantiers, zone | JoDev Digital", "Site internet pour artisan : chantiers et devis | JoDev Digital")],
 "creation-site-restaurant.html": [("Création de site pour restaurant : menu, réservation, SEO local | JoDev Digital", "Site internet pour restaurant : menu, réservation | JoDev Digital")],
 "maintenance-site-web.html": [("Maintenance de site internet : sécurité et mises à jour | JoDev Digital", "Maintenance et hébergement de site internet | JoDev Digital")],
 "creation-site-web-hauts-de-france.html": [
   ("Création de site internet dans les Hauts-de-France | JoDev Digital", "Création de site internet en Hauts-de-France | JoDev Digital"),
   ("Création de site internet dans les Hauts-de-France : Lille, Arras, Amiens, Valenciennes, Cambrai. Site vitrine, application, référencement local. Agence web basée à Caudry. Devis gratuit.",
    "Création de site internet dans les Hauts-de-France : Lille, Arras, Amiens, Valenciennes, Cambrai. Sites, applications, SEO local. Agence basée à Caudry.")],
 "excarra-admin.html": [("Étude de cas : EXCARRA Admin, le logiciel Windows conçu par JoDev Digital pour piloter la plateforme de location EXCARRA (chiffre d’affaires, locations, paiements Stripe, vérifications).",
    "Étude de cas : EXCARRA Admin, le logiciel Windows sur mesure qui pilote la plateforme de location EXCARRA : chiffre d’affaires, locations, paiements Stripe.")],
 "index.html": [("Sites internet, applications mobiles et logiciels sur mesure pour les commerces, artisans et PME de Caudry, Cambrai et du Cambrésis. Note 5,0 sur Google, devis gratuit sous 24 h.",
    "Sites internet, applications, logiciels et visibilité sur Google et les réseaux sociaux pour les commerces de Caudry, Cambrai et du Cambrésis. Devis gratuit.")],
}
for f, pairs in SEO.items():
    s = rd(f)
    for a, b in pairs:
        if a in s: s = s.replace(a, b)
        elif b not in s: sys.exit(f"[{f}] SEO introuvable {a[:50]}")
    wr(f, s)
# offre réseaux sociaux dans les données structurées de l'accueil
s = rd("index.html")
if '"name": "Gestion des réseaux sociaux"' not in s:
    a = '{"@type": "Offer", "itemOffered": {"@type": "Service", "name": "Reels pour les réseaux sociaux"'
    s = rep(s, a, '{"@type": "Offer", "itemOffered": {"@type": "Service", "name": "Gestion des réseaux sociaux", "url": "https://jodevdigital.com/reels-reseaux-sociaux#reseaux"}}, ' + a, "index.html")
    wr("index.html", s)

# ---------- 6. sitemap : date ----------
s = rd("sitemap.xml"); wr("sitemap.xml", re.sub(r"<lastmod>2026-12-0[0-9]</lastmod>", "<lastmod>2026-12-06</lastmod>", s))

# ---------- 7. CSS ----------
CSS = '''
/* toutes les offres (JoDev 06/12) : 4e métier + pied de page à colonnes */
.tv-audit{position:absolute;left:0;top:6%;width:56%;filter:drop-shadow(0 40px 50px rgba(13,31,26,.28))}
.tv-reel{position:absolute;left:53%;top:0;width:37%;filter:drop-shadow(0 50px 60px rgba(13,31,26,.45))}
.tv-slide[data-slide="3"] .toast{left:6%;bottom:10%}
.ch-duo{display:none}
@media (max-width:900px){.ch-duo{display:flex;gap:1rem;align-items:flex-start;margin:.6rem 0}.ch-duo img{filter:drop-shadow(0 20px 30px rgba(13,31,26,.3))}.ch-duo img:first-child{width:58%}.ch-duo img:last-child{width:34%;margin-top:1rem}}
.foot{padding-bottom:5.5rem}
.foot-mail{color:var(--fog,#eaf3ef);font-weight:500}
.foot-cols{max-width:var(--max);margin:clamp(2rem,4vw,3rem) auto 0;display:grid;grid-template-columns:repeat(4,1fr);gap:2rem 1.5rem;padding:clamp(1.5rem,3vw,2rem) 0;border-top:1px solid rgba(234,243,239,.1)}
.foot-cols p.foot-h{margin:0 0 .6rem;font-family:var(--display);font-weight:650;font-stretch:88%;font-size:1.05rem;color:#fff;letter-spacing:-.01em}
.foot-cols a{display:block;padding:.38rem 0;font-size:.95rem;color:rgba(234,243,239,.72)}
.foot-cols a:hover{color:#fff}
@media (max-width:760px){.foot-cols{grid-template-columns:1fr 1fr}}
'''
for f in ["assets/site/style.css"]:
    s = rd(f)
    if ".foot-cols{" not in s: s += CSS
    wr(f, s)
v = rd("index.html"); old = re.search(r"style\.css\?v=(\d+)", v).group(1)
if old == "15":
    for f in pages:
        s = rd(f); wr(f, s.replace("style.css?v=15", "style.css?v=16"))
print("offres.py : OK", len(pages), "pages")
