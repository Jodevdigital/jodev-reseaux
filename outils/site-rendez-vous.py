#!/usr/bin/env python3
# Page Réalisations : ajoute la carte « Rendez-vous » dans « Nos logiciels à essayer » (sauvegarde avant modification).
import os, shutil, sys
HOME = os.path.expanduser('~'); PUB = os.path.join(HOME, 'public')
BAK = os.path.join(HOME, 'sauvegardes-site', '2026-11-29-logiciel-rendez-vous')
p = os.path.join(PUB, 'realisations.html')
s = open(p, encoding='utf-8', newline='').read()
if '/rendez-vous/demo/' in s:
    print('Déjà fait.'); sys.exit(0)
g0 = s.index('<div class="logiciels-grid">')
end = s.index('</article></div>', g0) + len('</article>')
assert '/fidelite/demo/' in s[g0:end]
NEW = ('<article class="seo-card logiciel-card"><div class="logiciel-txt"><span class="num">02</span>'
 '<h3>Rendez-vous, la prise de rendez-vous en ligne</h3>'
 '<p>Les clients réservent seuls, jour et nuit, depuis le site, Facebook ou la fiche Google. Le commerçant voit tout dans son agenda, et chaque client reçoit un rappel automatique la veille pour ne plus oublier son rendez-vous.</p>'
 '<p>Pour les coiffeurs, esthéticiennes, garages, toiletteurs et tous les métiers sur rendez-vous. Inclus : page de réservation aux couleurs du commerce, agenda en direct, rappel par e-mail, version française et anglaise.</p>'
 '<a class="seo-btn primary" href="/rendez-vous/demo/">Essayer la démo</a></div>'
 '<a class="logiciel-img" href="/rendez-vous/demo/" aria-label="Ouvrir la démo Rendez-vous"><img src="/assets/logiciels/rendez-vous.webp" width="1400" height="902" loading="lazy" alt="Aperçu du logiciel Rendez-vous : agenda du commerçant et réservation sur téléphone"></a>'
 '</article>')
s2 = s[:end] + NEW + s[end:]
os.makedirs(BAK, exist_ok=True); shutil.copy2(p, os.path.join(BAK, 'realisations.html'))
open(p, 'w', encoding='utf-8', newline='').write(s2)
print('modifié : realisations.html (sauvegarde dans %s)' % BAK)
