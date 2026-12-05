import re, io, contextlib, json, sys
with contextlib.redirect_stdout(io.StringIO()):
    import build_pages as B, build_services, build_offers
from en_home import T
TARGET = ["realisations","tarifs","contact","creation-site-web","site-vitrine","application-mobile","application-web","seo-local","audit-site-gratuit","reels-reseaux-sociaux"]
seen=set()
for c in B.CALLS:
    if c["slug"] not in TARGET or c["slug"] in seen: continue
    seen.add(c["slug"])
    print("=====", c["slug"], "|", c["title"], "|", c["desc"], "|", c["crumb"])
    body = re.sub(r'<script.*?</script>|<style.*?</style>', '', c["body"], flags=re.S)
    for a in re.findall(r'\b(?:alt|aria-label|placeholder|title)="([^"]*[a-zA-Z][^"]*)"', body): print("A|", a)
    for p in re.split(r'<[^>]+>', body):
        st=p.strip()
        if st and re.search(r"[a-zà-ü]{2}", st, re.I) and st not in T and st.replace("&nbsp;?","") not in T: print("T|", st)
    print("LD|", json.dumps(c["extra_ld"], ensure_ascii=False)[:3000])
