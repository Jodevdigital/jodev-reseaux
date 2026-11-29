#!/usr/bin/env python3
# Page Réalisations en anglais : liens FR <-> EN, hreflang, plan du site (sauvegarde avant modification).
import os, shutil, sys
HOME = os.path.expanduser('~'); PUB = os.path.join(HOME, 'public')
BAK = os.path.join(HOME, 'sauvegardes-site', '2026-11-29-realisations-en')
def rd(p): return open(os.path.join(PUB, p), encoding='utf-8', newline='').read()
def wr(p, s): open(os.path.join(PUB, p), 'w', encoding='utf-8', newline='').write(s)
os.makedirs(BAK, exist_ok=True)
for p in ['realisations.html', 'en/index.html', 'sitemap.xml']:
    d = os.path.join(BAK, p); os.makedirs(os.path.dirname(d), exist_ok=True)
    if not os.path.exists(d): shutil.copy2(os.path.join(PUB, p), d)

# 1) page française : hreflang + bouton EN
s = rd('realisations.html')
if 'hreflang="en"' not in s:
    c = '<link rel="canonical" href="https://jodevdigital.com/realisations">'
    assert s.count(c) == 1
    s = s.replace(c, c + '<link rel="alternate" hreflang="fr" href="https://jodevdigital.com/realisations"><link rel="alternate" hreflang="en" href="https://jodevdigital.com/en/realisations"><link rel="alternate" hreflang="x-default" href="https://jodevdigital.com/realisations">')
    n = '<a href="/contact">Contact</a></nav>'
    assert s.count(n) == 1
    s = s.replace(n, '<a href="/contact">Contact</a><a href="/en/realisations" lang="en" hreflang="en">EN</a></nav>')
    wr('realisations.html', s); print('modifié : realisations.html')

# 2) accueil anglais : liens Portfolio vers la page anglaise
s = rd('en/index.html')
k = s.count('href="/realisations"')
if k:
    assert k == 2, k
    wr('en/index.html', s.replace('href="/realisations"', 'href="/en/realisations"')); print('modifié : en/index.html')

# 3) plan du site : page anglaise + hreflang des deux versions
s = rd('sitemap.xml')
if '/en/realisations' not in s:
    s = s.replace('<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">', '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">', 1)
    alt = '<xhtml:link rel="alternate" hreflang="fr" href="https://jodevdigital.com/realisations"/><xhtml:link rel="alternate" hreflang="en" href="https://jodevdigital.com/en/realisations"/>'
    old = '<url><loc>https://jodevdigital.com/realisations</loc><changefreq>weekly</changefreq><priority>0.8</priority></url>'
    assert s.count(old) == 1
    s = s.replace(old, '<url><loc>https://jodevdigital.com/realisations</loc>' + alt + '<changefreq>weekly</changefreq><priority>0.8</priority></url>\n  <url><loc>https://jodevdigital.com/en/realisations</loc>' + alt + '<changefreq>weekly</changefreq><priority>0.7</priority></url>')
    wr('sitemap.xml', s); print('modifié : sitemap.xml')
print('sauvegarde : %s' % BAK)
