#!/usr/bin/env python3
# Page Réalisations : carte large avec aperçu pour chaque logiciel (sauvegarde avant modification).
import os, shutil, sys
HOME = os.path.expanduser('~'); PUB = os.path.join(HOME, 'public')
BAK = os.path.join(HOME, 'sauvegardes-site', '2026-11-29-logiciels-carte-large')
p = os.path.join(PUB, 'realisations.html')
s = open(p, encoding='utf-8', newline='').read()
if 'logiciels-grid' in s:
    print('Déjà fait.'); sys.exit(0)
a = s.index('<h2>Nos logiciels à essayer</h2>')
g0 = s.index('<div class="seo-card-grid demo-grid-seo">', a)
g1 = s.index('</article></div>', g0) + len('</article></div>')
assert '/fidelite/demo/' in s[g0:g1] and s[g0:g1].count('<article') == 1
NEW = ('<div class="logiciels-grid"><article class="seo-card logiciel-card"><div class="logiciel-txt"><span class="num">01</span>'
 '<h3>Pack Fidélité, la carte de fidélité sur téléphone</h3>'
 '<p>La carte de fidélité du commerce dans le téléphone de ses clients : un QR code au comptoir, chaque passage validé par le code du commerçant, une roue des cadeaux quand la carte est pleine, et un lien direct vers les avis Google, sans contrepartie.</p>'
 '<p>Inclus : carte aux couleurs du commerce, espace commerçant avec statistiques, présentoirs QR à imprimer, version française et anglaise.</p>'
 '<a class="seo-btn primary" href="/fidelite/demo/">Essayer la démo</a></div>'
 '<a class="logiciel-img" href="/fidelite/demo/" aria-label="Ouvrir la démo Pack Fidélité"><img src="/assets/logiciels/pack-fidelite.webp" width="1400" height="902" loading="lazy" alt="Aperçu du Pack Fidélité : espace commerçant et roue des cadeaux sur téléphone"></a>'
 '</article></div>')
s2 = s[:g0] + NEW + s[g1:]
assert s2.count('</head>') == 1
s2 = s2.replace('</head>', '<link rel="stylesheet" href="/assets/logiciels.css?v=1"></head>')
os.makedirs(BAK); shutil.copy2(p, os.path.join(BAK, 'realisations.html'))
open(p, 'w', encoding='utf-8', newline='').write(s2)
print('modifié : realisations.html (sauvegarde dans %s)' % BAK)
