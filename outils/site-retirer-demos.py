#!/usr/bin/env python3
# Retire les anciennes démos du site et met en avant la démo Pack Fidélité.
# Rien n'est supprimé : copies de sauvegarde + dossier demo/ déplacé hors du site.
import os, re, shutil, sys
HOME = os.path.expanduser('~')
PUB = os.path.join(HOME, 'public')
BAK = os.path.join(HOME, 'sauvegardes-site', '2026-11-29-anciennes-demos')

NEW_SECTION = ('<h2>Nos logiciels à essayer</h2><p class="seo-intro-light">Les logiciels en ligne conçus par JoDev Digital pour les commerces et les entreprises. Chaque démo se teste de bout en bout, avant de vous abonner.</p>'
 '<div class="seo-card-grid demo-grid-seo"><article class="seo-card"><span class="num">01</span><h3>Pack Fidélité, la carte de fidélité sur téléphone</h3>'
 '<p>La carte de fidélité du commerce dans le téléphone de ses clients : un QR code au comptoir, chaque passage validé par le code du commerçant, une roue des cadeaux quand la carte est pleine, et un lien direct vers les avis Google, sans contrepartie.</p>'
 '<p>Inclus : carte aux couleurs du commerce, espace commerçant avec statistiques, présentoirs QR à imprimer, version française et anglaise.</p>'
 '<a class="seo-mini-link" href="/fidelite/demo/">Essayer la démo Pack Fidélité</a></article></div>')

def patch_realisations(s):
    a = s.index('<h2>Démos prêtes à présenter aux clients</h2>')
    b = s.index('<div class="seo-cta">', a)
    old = s[a:b]
    for k in ('/demo/restauration/', '/demo/artisan/', '/demo/pointage/', 'Solutions sur mesure'):
        assert k in old, 'section inattendue: ' + k
    assert old.endswith('</article></div>')
    return s[:a] + NEW_SECTION + s[b:]

def patch_sitemap(s):
    out, n = re.subn(r'[ \t]*<url><loc>https://jodevdigital\.com/demo/[^<]*</loc>.*?</url>\r?\n', '', s)
    assert n == 4, 'sitemap: %d lignes' % n
    return out

P_FR = "<p>Les pages de démonstration du site (<em>/demo/</em>) intègrent encore des ressources servies par Google (polices d'écriture, carte de localisation) : lors de leur consultation, votre adresse IP peut être transmise à Google. Ces appels externes sont en cours de suppression au profit de fichiers hébergés localement.</p>"
P_EN = "<p>The demonstration pages of this website (<em>/demo/</em>) still include resources served by Google (web fonts, location map): when you view them, your IP address may be sent to Google. These external calls are being removed in favour of locally hosted files.</p>"
def drop(p):
    def f(s):
        assert s.count(p) == 1, 'paragraphe introuvable'
        return s.replace(p, '')
    return f

jobs = [('realisations.html', patch_realisations), ('sitemap.xml', patch_sitemap),
        ('confidentialite.html', drop(P_FR)), ('en/privacy.html', drop(P_EN))]

if os.path.exists(BAK):
    print('Déjà fait (sauvegarde présente) : rien à faire.'); sys.exit(0)
new = {}
for rel, fn in jobs:
    src = open(os.path.join(PUB, rel), encoding='utf-8', newline='').read()
    new[rel] = fn(src)  # tout est vérifié avant la moindre écriture
os.makedirs(BAK)
for rel in new:
    dst = os.path.join(BAK, 'fichiers-avant', rel); os.makedirs(os.path.dirname(dst), exist_ok=True)
    shutil.copy2(os.path.join(PUB, rel), dst)
for rel, s in new.items():
    open(os.path.join(PUB, rel), 'w', encoding='utf-8', newline='').write(s)
    print('modifié :', rel)
if os.path.isdir(os.path.join(PUB, 'demo')):
    shutil.move(os.path.join(PUB, 'demo'), os.path.join(BAK, 'demo'))
    print('dossier demo/ rangé dans', BAK)
