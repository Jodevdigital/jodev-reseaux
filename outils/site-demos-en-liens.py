#!/usr/bin/env python3
# Démos en anglais : le logo ramène vers le site anglais (au lieu de l'accueil français). Sauvegarde avant modification.
import os, shutil
HOME = os.path.expanduser('~'); PUB = os.path.join(HOME, 'public')
BAK = os.path.join(HOME, 'sauvegardes-site', '2026-11-29-demos-en-liens')
OLD = '<a class="logo" href="https://jodevdigital.com/">'
NEW = '<a class="logo" href="https://jodevdigital.com/en/realisations">'
for p in ['fidelite/demo/en/index.html', 'rendez-vous/demo/en/index.html']:
    f = os.path.join(PUB, p); s = open(f, encoding='utf-8', newline='').read()
    if NEW in s: print('déjà fait :', p); continue
    assert s.count(OLD) == 1, p
    d = os.path.join(BAK, p); os.makedirs(os.path.dirname(d), exist_ok=True); shutil.copy2(f, d)
    open(f, 'w', encoding='utf-8', newline='').write(s.replace(OLD, NEW)); print('modifié :', p)
