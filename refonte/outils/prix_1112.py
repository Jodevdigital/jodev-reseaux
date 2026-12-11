"""Nouvelle grille de prix (Stratège, 11/12/2026). Usage : python3 prix_1112.py [--retirer-noel]"""
import re, glob, sys, os
ROOT = os.path.join(os.path.dirname(__file__), '..', 'prod')
NOEL = '--retirer-noel' in sys.argv
FR = {'49':'39','59':'49','89':'69','599':'420','299':'199','799':'590','1 000':'790','800':'590','300':'149','15':'10','25':'19','60':'49'}
EN = {'49':'39','59':'49','89':'69','599':'420','299':'199','799':'590','1,000':'790','800':'590','300':'149','15':'10','25':'19','60':'49'}
CTX = [  # cas particuliers, avant la passe générale
  ('Boutique en ligne</dt><dd><span>dès</span> 1 000 €', 'Boutique en ligne</dt><dd><span>dès</span> 650 €'),
  ('Online shop</dt><dd><span>from</span> €1,000', 'Online shop</dt><dd><span>from</span> €650'),
  ('dès</span> 15 €<span>/mois', 'dès</span> 9 €<span>/mois'),
  ('from</span> €15<span>/month', 'from</span> €9<span>/month'),
  ('dès</span> 100 €', 'dès</span> 79 €'), ('from</span> €100', 'from</span> €79'),
  ('Frais de mise en service : de 0 à 150 €', 'Frais de mise en service offerts'),
  ('Setup fee: €0 to €150', 'Setup fee: free'),
  ('Frais de mise en service de 0 à 150 €.', 'Frais de mise en service offerts.'),
  ('Setup fee from €0 to €150.', 'No setup fee.'),
  ('"price": "49"', '"price": "39"'),
]
n_files = 0
for f in sorted(glob.glob(os.path.join(ROOT, '**/*.html'), recursive=True)):
    t = open(f, encoding='utf-8').read(); o = t
    legal = os.path.basename(f) in ('cgv.html', 'terms.html')
    for a, b in ([] if legal else CTX): t = t.replace(a, b)
    if not legal: t = re.sub(r'(?<![\d,.])(\d{1,3}(?:[   ]\d{3})?)(?=[   ]?€)', lambda m: FR.get(m.group(1).replace(' ',' ').replace(' ',' '), m.group(1)), t)
    if not legal: t = re.sub(r'€(\d{1,3}(?:,\d{3})?)(?!\d|,\d)', lambda m: '€' + EN.get(m.group(1), m.group(1)), t)
    if NOEL: t = re.sub(r'<div class="promo" id="promo">.*?</div>\n?', '', t, flags=re.S)
    if t != o:
        open(f, 'w', encoding='utf-8').write(t); n_files += 1
print('fichiers modifiés :', n_files)
