# Vérification hebdomadaire de jodevdigital.com : pages en erreur, liens cassés, SEO de base.
import re, sys, json, time, urllib.request, urllib.error, urllib.parse, html
BASE = 'https://jodevdigital.com'
UA = {'User-Agent': 'Mozilla/5.0 (verification JoDev Digital)'}
def get(url, body=True):
    req = urllib.request.Request(url, headers=UA, method='GET' if body else 'HEAD')
    class NoRedir(urllib.request.HTTPRedirectHandler):
        def redirect_request(self, *a, **k): return None
    op = urllib.request.build_opener(NoRedir)
    t = time.time()
    try:
        r = op.open(req, timeout=25); code = r.status; data = r.read().decode('utf-8', 'ignore') if body else ''; loc = None
    except urllib.error.HTTPError as e:
        code = e.code; data = ''; loc = e.headers.get('Location')
    except Exception as e:
        return 0, '', None, str(e)[:80], 0
    return code, data, loc, '', time.time() - t

sitemap = get(BASE + '/sitemap.xml')[1]
pages = re.findall(r'<loc>([^<]+)</loc>', sitemap)
seen, links, problems, notes, slow = {}, {}, [], [], []
titles = {}
for u in pages:
    code, s, loc, err, dt = get(u)
    seen[u] = code
    if code != 200:
        problems.append(f'Page du plan du site en erreur : {u} (code {code or err}{" vers " + loc if loc else ""})'); continue
    if dt > 3: slow.append(f'{u} ({dt:.1f} s)')
    t = re.search(r'<title>(.*?)</title>', s, re.S)
    d = re.search(r'<meta[^>]*name="description"[^>]*>', s, re.S) or re.search(r'<meta\s+name="description"', s)
    if not t: problems.append(f'Pas de titre : {u}')
    else:
        tt = html.unescape(t.group(1).strip()); titles.setdefault(tt, []).append(u)
        if len(tt) > 65: notes.append(f'Titre un peu long ({len(tt)} caractères) : {u}')
    if not d and '/en/' not in u: notes.append(f'Pas de description Google : {u}')
    if re.search(r'name="robots" content="[^"]*noindex', s): problems.append(f'Page du plan du site cachée à Google (noindex) : {u}')
    if s.count('<h1') != 1: notes.append(f'{s.count("<h1")} grands titres (h1) au lieu de 1 : {u}')
    for h in re.findall(r'(?:href|src)="([^"#]+)"', s):
        if h.startswith(('mailto:', 'tel:', 'javascript:', 'data:')): continue
        full = urllib.parse.urljoin(u if u.endswith('/') else u.rsplit('/', 1)[0] + '/', h) if not h.startswith('/') else BASE + h
        if h.startswith('http') : full = h
        links.setdefault(full.split('#')[0], set()).add(u)
for t, us in titles.items():
    if len(us) > 1: notes.append(f'Même titre sur {len(us)} pages : « {t} »')
cache = {}
for l, origin in sorted(links.items()):
    host = urllib.parse.urlparse(l).netloc
    if host not in ('jodevdigital.com', 'www.jodevdigital.com'): continue
    code = seen.get(l)
    if code is None:
        code, _, loc, err, _ = get(l, body=False)
        if code in (405, 403, 0): code, _, loc, err, _ = get(l)
    if code >= 400 or code == 0:
        problems.append(f'Lien cassé : {l} (code {code}) sur {", ".join(sorted(origin)[:3])}')
for path, want in [('/robots.txt', 200), ('/http-test', None)]:
    pass
code = get('http://jodevdigital.com/')[0]
if code not in (301, 302, 308): problems.append(f'La version http:// ne redirige pas vers https:// (code {code})')
ok = not problems
out = [f'# Vérification du site jodevdigital.com, {time.strftime("%d/%m/%Y")}', '',
       f'Pages du plan du site vérifiées : {len(pages)}. Liens internes vérifiés : {sum(1 for l in links if "jodevdigital.com" in l)}.', '',
       '## Problèmes à corriger', *(['- ' + p for p in problems] or ['- Aucun']), '',
       '## Points à améliorer', *(['- ' + n for n in notes] or ['- Aucun']), '',
       '## Pages lentes (plus de 3 s)', *(['- ' + x for x in slow] or ['- Aucune'])]
open(sys.argv[1], 'w', encoding='utf-8').write('\n'.join(out) + '\n')
print('\n'.join(out))
