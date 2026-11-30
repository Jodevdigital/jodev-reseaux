# Redirige Lille/Roubaix/Tourcoing vers la page Hauts-de-France (choix de JoDev, 30/11/2026).
import re, sys, os
d = sys.argv[1]
V = ['lille', 'roubaix', 'tourcoing']
p = os.path.join(d, '.htaccess'); s = open(p, encoding='utf-8').read()
regle = '  RewriteRule ^creation-site-web-(lille|roubaix|tourcoing)(\\.html)?/?$ /creation-site-web-hauts-de-france [R=301,L]\n'
if 'creation-site-web-(lille' not in s:
    a = '  RewriteRule ^ https://%{HTTP_HOST}%{REQUEST_URI} [L,R=301]\n'
    assert a in s; s = s.replace(a, a + '\n' + regle, 1)
open(p, 'w', encoding='utf-8').write(s)
p = os.path.join(d, 'sitemap.xml'); s = open(p, encoding='utf-8').read()
s = re.sub(r'  <url><loc>https://jodevdigital.com/creation-site-web-(?:lille|roubaix|tourcoing)</loc>.*?</url>\n', '', s)
open(p, 'w', encoding='utf-8').write(s)
for f in ['creation-site-web-caudry.html', 'creation-site-web-cambrai.html', 'creation-site-web-hauts-de-france.html', 'creation-site-web-valenciennes.html']:
    p = os.path.join(d, f); s = open(p, encoding='utf-8').read()
    for v in V:
        s = re.sub(r'<a href="/creation-site-web-' + v + r'">[^<]*</a>', '', s)
    open(p, 'w', encoding='utf-8').write(s)
print('ok')
