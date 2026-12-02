"""Ajoute (ou retire avec --retirer) le bandeau Offre de Noël dans les pages HTML données."""
import sys, re, os
retirer = '--retirer' in sys.argv
args = [a for a in sys.argv[1:] if a != '--retirer']
d, pages = args[0], args[1:]
CSS = '<link rel="stylesheet" href="/assets/promo-noel.css?v=20261202">'
JS = '<script src="/assets/promo-noel.js?v=20261202"></script>'
for f in pages:
    p = os.path.join(d, f); s = open(p, encoding='utf-8').read()
    if retirer:
        s = s.replace('\n' + CSS, '').replace('\n' + JS, '')
    else:
        if 'promo-noel' in s: continue
        s, n = re.subn(r'</head>', CSS + '\n</head>', s, count=1); assert n, f
        s, n = re.subn(r'(<body[^>]*>)', r'\1\n' + JS, s, count=1); assert n, f
    open(p, 'w', encoding='utf-8').write(s)
    print('ok', f)
