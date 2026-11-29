#!/usr/bin/env python3
# Bouton de langue FR / EN plus visible sur les pages Réalisations et EXCARRA Admin (sauvegarde avant modification).
import os, shutil, sys
HOME = os.path.expanduser('~'); PUB = os.path.join(HOME, 'public')
BAK = os.path.join(HOME, 'sauvegardes-site', '2026-11-29-bouton-langue')
SVG = open(os.path.join(HOME, 'svg-langue.txt'), encoding='utf-8').read().strip()
CSS = '<link rel="stylesheet" href="/assets/langue.css?v=2">'
def sw(fr, en, cur, lab):
    a = '<a href="%s" lang="fr" hreflang="fr"%s>FR</a><a href="%s" lang="en" hreflang="en"%s>EN</a>' % (fr, ' aria-current="true"' if cur == 'fr' else '', en, ' aria-current="true"' if cur == 'en' else '')
    return '</nav><div class="lang-switch" aria-label="%s">%s%s</div>' % (lab, SVG, a)
JOBS = [
 ('realisations.html', '<a href="/en/realisations" lang="en" hreflang="en">EN</a></nav>', sw('/realisations', '/en/realisations', 'fr', 'Langue')),
 ('excarra-admin.html', '<a href="/en/excarra-admin" lang="en">EN</a></nav>', sw('/excarra-admin', '/en/excarra-admin', 'fr', 'Langue')),
 ('en/excarra-admin.html', '<a href="/excarra-admin" lang="fr">FR</a></nav>', sw('/excarra-admin', '/en/excarra-admin', 'en', 'Language')),
]
for p, old, new in JOBS:
    f = os.path.join(PUB, p); s = open(f, encoding='utf-8', newline='').read()
    if 'class="lang-switch"' in s:
        if 'langue.css?v=1' in s: open(f, 'w', encoding='utf-8', newline='').write(s.replace('langue.css?v=1', 'langue.css?v=2')); print('version css :', p)
        else: print('déjà fait :', p)
        continue
    assert s.count(old) == 1 and s.count('</head>') == 1, p
    d = os.path.join(BAK, p); os.makedirs(os.path.dirname(d), exist_ok=True); shutil.copy2(f, d)
    s = s.replace(old, new).replace('</head>', CSS + '</head>')
    open(f, 'w', encoding='utf-8', newline='').write(s); print('modifié :', p)
