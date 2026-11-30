import sys, re, os
d = sys.argv[1]
for f in sys.argv[2:]:
    p = os.path.join(d, f); s = open(p, encoding='utf-8').read()
    if 'entete-legal.css' in s: continue
    m = re.search(r'<link[^>]*styles\.css[^>]*>', s); assert m, f
    s = s.replace(m.group(0), m.group(0) + '\n<link rel="stylesheet" href="/assets/entete-legal.css?v=20261130">', 1)
    open(p, 'w', encoding='utf-8').write(s)
print('ok')
