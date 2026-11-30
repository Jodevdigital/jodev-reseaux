# Applique les améliorations SEO local (Caudry / Cambrai) sur une copie des pages.
import json, re, sys, os
src, dst = sys.argv[1], sys.argv[2]
def rd(f): return open(os.path.join(src, f), encoding='utf-8').read()
def wr(f, s):
    p = os.path.join(dst, f); os.makedirs(os.path.dirname(p), exist_ok=True)
    open(p, 'w', encoding='utf-8').write(s)
def rep(s, a, b, f):
    if a not in s: raise SystemExit(f'[{f}] introuvable: {a[:80]}')
    return s.replace(a, b, 1)

ADDR = {"@type": "PostalAddress", "streetAddress": "6 rue Camille Desmoulins", "addressLocality": "Caudry",
        "postalCode": "59540", "addressRegion": "Hauts-de-France", "addressCountry": "FR"}
GEO = {"@type": "GeoCoordinates", "latitude": 50.128332, "longitude": 3.410376}
ZONES = ["Caudry", "Cambrai", "Le Cateau-Cambrésis", "Beauvois-en-Cambrésis", "Bertry", "Quiévy", "Inchy",
         "Ligny-en-Cambrésis", "Walincourt-Selvigny", "Solesmes", "Proville", "Escaudœuvres", "Neuville-Saint-Rémy"]
COMMUNES_TXT = "Caudry, Cambrai, Le Cateau-Cambrésis, Beauvois-en-Cambrésis, Bertry, Quiévy, Inchy, Ligny-en-Cambrésis, Walincourt-Selvigny, Solesmes, Proville, Escaudœuvres et Neuville-Saint-Rémy"
AUTRES = ('<h2>Autres zones d’intervention</h2><div>{liens}<a href="/creation-site-web-valenciennes">Site web Valenciennes</a>'
          '<a href="/creation-site-web-hauts-de-france">Site web Hauts-de-France</a></div>')

def local_page(f, ville, cp_txt, autre, titre, desc, panel_html, faq):
    s = rd(f)
    old_title = re.search(r'<title>.*?</title>', s).group(0)
    s = s.replace(old_title, f'<title>{titre}</title>', 1)
    old_desc = re.search(r'content="(Création de site web à ' + ville + r'[^"]*)"', s).group(1)
    s = s.replace(old_desc, desc)  # meta, og, schema
    s = s.replace(f'"Création site web {ville} | JoDev Digital"', f'"{titre}"')
    s = rep(s, f'<h1>Création site web {ville}</h1>', f'<h1>Création de site internet à {ville}</h1>', f)
    # données structurées : entreprise locale complète
    m = re.search(r'\{"@type": "ProfessionalService".*?"serviceType": "Création de site web"\}', s)
    biz = {"@type": ["LocalBusiness", "ProfessionalService"], "@id": "https://jodevdigital.com/#localbusiness",
           "name": "JoDev Digital", "url": "https://jodevdigital.com/", "email": "contact@jodevdigital.com",
           "telephone": "+33756854966", "image": "https://jodevdigital.com/assets/hero-jodev-premium.jpg",
           "address": ADDR, "geo": GEO, "areaServed": [{"@type": "City", "name": z} for z in ZONES],
           "serviceType": "Création de site internet"}
    s = s.replace(m.group(0), json.dumps(biz, ensure_ascii=False), 1)
    # nouveau bloc local visible, juste avant "Autres zones"
    s = rep(s, '<div class="seo-wrap"><div class="seo-related"><h2>Autres zones d’intervention</h2>',
            '<div class="seo-wrap seo-grid">' + panel_html + '</div>'
            '<div class="seo-wrap"><div class="seo-related"><h2>Autres zones d’intervention</h2>', f)
    old_autres = re.search(r'<h2>Autres zones d’intervention</h2><div>.*?</div>', s).group(0)
    s = s.replace(old_autres, AUTRES.format(liens=autre), 1)
    # FAQ : remplace la question "technique" par une question utile au client
    s = s.replace('Peut-on viser Google avec une page locale ?', faq[0])
    s = s.replace('Oui, si la page apporte une vraie information locale, présente les services, répond aux questions des clients et s’intègre dans un maillage interne cohérent.', faq[1])
    wr(f, s)

panel_caudry = ('<div class="seo-panel"><h2>Un créateur de sites installé à Caudry</h2>'
  '<p>JoDev Digital est basé à Caudry (59540). Vous travaillez avec une personne du coin, qui connaît la ville, '
  'ses commerces et ses habitudes, pas avec une agence lointaine.</p>'
  '<p>Le plus simple pour démarrer : décrivez votre activité par e-mail à '
  '<a href="mailto:contact@jodevdigital.com">contact@jodevdigital.com</a>, vous recevez une réponse et un devis gratuit.</p></div>'
  '<div class="seo-panel"><h2>Communes desservies autour de Caudry</h2>'
  f'<p>{COMMUNES_TXT}, et plus largement tout le Cambrésis.</p>'
  '<p>Votre site est pensé pour ces recherches : « coiffeur Caudry », « restaurant Caudry », « artisan Caudrésis »…</p></div>')
panel_cambrai = ('<div class="seo-panel"><h2>Un créateur de sites à 15 minutes de Cambrai</h2>'
  '<p>JoDev Digital est installé à Caudry, à une quinzaine de minutes de Cambrai. Vous travaillez avec un interlocuteur '
  'local, qui connaît le Cambrésis et ses commerces.</p>'
  '<p>Le plus simple pour démarrer : décrivez votre activité par e-mail à '
  '<a href="mailto:contact@jodevdigital.com">contact@jodevdigital.com</a>, vous recevez une réponse et un devis gratuit.</p></div>'
  '<div class="seo-panel"><h2>Communes desservies dans le Cambrésis</h2>'
  f'<p>{COMMUNES_TXT}, ainsi que Fontaine-Notre-Dame et Raillencourt-Sainte-Olle.</p>'
  '<p>Votre site est pensé pour ces recherches : « boulangerie Cambrai », « plombier Cambrai », « restaurant Cambrésis »…</p></div>')

local_page('creation-site-web-caudry.html', 'Caudry', '59540', '<a href="/creation-site-web-cambrai">Site web Cambrai</a>',
  'Création de site internet à Caudry | JoDev Digital',
  'Création de site internet à Caudry et dans le Caudrésis par un créateur installé sur place : site vitrine, site restaurant, référencement local. Devis gratuit.',
  panel_caudry,
  ('Peut-on se rencontrer à Caudry ?', 'Oui. JoDev Digital est installé à Caudry : on peut se voir sur place si besoin, et tout le suivi se fait aussi très bien par e-mail.'))
local_page('creation-site-web-cambrai.html', 'Cambrai', '59400', '<a href="/creation-site-web-caudry">Site web Caudry</a>',
  'Création de site internet à Cambrai | JoDev Digital',
  'Création de site internet à Cambrai et dans le Cambrésis par un créateur local basé à Caudry : site vitrine, site restaurant, référencement local. Devis gratuit.',
  panel_cambrai,
  ('Peut-on se rencontrer à Cambrai ?', 'Oui. JoDev Digital est basé à Caudry, à une quinzaine de minutes : on peut se voir à Cambrai si besoin, et tout le suivi se fait aussi très bien par e-mail.'))

# ---- Accueil
f = 'index.html'; s = rd(f)
T = 'Création de site internet à Caudry et Cambrai | JoDev Digital'
D = 'Création de sites internet, applications et référencement local à Caudry, Cambrai et dans le Cambrésis pour artisans, commerces et PME. Devis gratuit.'
s = rep(s, '<title>Création de sites web et applications | JoDev Digital</title>', f'<title>{T}</title>', f)
s = s.replace('content="Création de sites web et applications | JoDev Digital"', f'content="{T}"')
s = s.replace('content="Sites vitrines, applications web et mobiles, SEO local, QR codes et maintenance pour artisans, commerces et PME. Devis gratuit, réponse sous 24 h."', f'content="{D}"')
s = rep(s, '<p class="eyebrow">Site web, application et SEO</p>', '<p class="eyebrow">Création de sites web à Caudry et Cambrai</p>', f)
s = rep(s, '<a href="/creation-site-web-hauts-de-france">Zones d’intervention</a>',
        '<a href="/creation-site-web-caudry">Site web Caudry</a><a href="/creation-site-web-cambrai">Site web Cambrai</a>'
        '<a href="/creation-site-web-hauts-de-france">Zones d’intervention</a>', f)
# zones servies dans les données structurées
s = re.sub(r',\s*\{\s*"@type": "City",\s*"name": "Lille"\s*\}', '', s, count=1)
extra = ''.join(f',\n        {{\n          "@type": "City",\n          "name": "{z}"\n        }}' for z in ZONES[2:6])
s = re.sub(r'(\{\s*"@type": "City",\s*"name": "Cambrai"\s*\})', lambda m: m.group(1) + extra, s, count=1)
wr(f, s)

# ---- Plan du site : pages EXCARRA Admin manquantes + date de mise à jour
f = 'sitemap.xml'; s = rd(f)
if '/excarra-admin<' not in s:
    s = s.replace('  <url><loc>https://jodevdigital.com/contact</loc>',
      '  <url><loc>https://jodevdigital.com/excarra-admin</loc><xhtml:link rel="alternate" hreflang="fr" href="https://jodevdigital.com/excarra-admin"/><xhtml:link rel="alternate" hreflang="en" href="https://jodevdigital.com/en/excarra-admin"/><changefreq>monthly</changefreq><priority>0.6</priority></url>\n'
      '  <url><loc>https://jodevdigital.com/en/excarra-admin</loc><xhtml:link rel="alternate" hreflang="fr" href="https://jodevdigital.com/excarra-admin"/><xhtml:link rel="alternate" hreflang="en" href="https://jodevdigital.com/en/excarra-admin"/><changefreq>monthly</changefreq><priority>0.5</priority></url>\n'
      '  <url><loc>https://jodevdigital.com/contact</loc>', 1)
for u in ['creation-site-web-cambrai', 'creation-site-web-caudry']:
    s = s.replace(f'<loc>https://jodevdigital.com/{u}</loc><changefreq>weekly</changefreq><priority>0.7</priority>',
                  f'<loc>https://jodevdigital.com/{u}</loc><lastmod>2026-11-30</lastmod><changefreq>monthly</changefreq><priority>0.9</priority>')
s = s.replace('<loc>https://jodevdigital.com/</loc><changefreq>', '<loc>https://jodevdigital.com/</loc><lastmod>2026-11-30</lastmod><changefreq>')
wr(f, s)
print('ok')
