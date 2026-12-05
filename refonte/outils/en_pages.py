# -*- coding: utf-8 -*-
"""Build the English sub-pages of the redesign preview from the French ones."""
import re, io, os, contextlib, copy
with contextlib.redirect_stdout(io.StringIO()):
    import build_pages as B, build_services, build_offers
import en_home, en_strings as S

TT = dict(en_home.T); TT.update(S.T)
EN_SLUG = {k: v[3] for k, v in S.PAGE.items()}
LIVE = B.LIVE

def link(m):
    attr, target = m.group(1), m.group(2)
    if target == "../": return m.group(0)
    if target.startswith("../img/"): return f'{attr}="../{target}"'
    t = target[3:].strip("/")
    if t in EN_SLUG: return f'{attr}="../{EN_SLUG[t]}/"'
    return f'{attr}="../../{t}/"'

LIVE_MAP = {
 "https://jodevdigital.com/excarra-admin": "https://jodevdigital.com/en/excarra-admin",
 "https://jodevdigital.com/fidelite/demo/": "https://jodevdigital.com/fidelite/demo/en/",
 "https://jodevdigital.com/rendez-vous/demo/": "https://jodevdigital.com/rendez-vous/demo/en/",
 "https://excarra.com/fr/": "https://excarra.com/en/",
 "https://jodevdigital.com/merci": "https://jodevdigital.com/en/thank-you",
 "https://jodevdigital.com/contact": "https://jodevdigital.com/en/contact",
 "https://jodevdigital.com/audit-site-gratuit?contact=error#demande": "https://jodevdigital.com/en/free-website-audit?contact=error#demande",
 "https://jodevdigital.com/reels-reseaux-sociaux?contact=error#demande": "https://jodevdigital.com/en/social-media-reels?contact=error#demande",
}

def tr_text(st, pt, miss):
    if st in pt: return pt[st]
    if st in TT: return TT[st]
    for suf in ("&nbsp;?", "\xa0?", " ?"):
        if st.endswith(suf) and st[:-len(suf)] in TT: return TT[st[:-len(suf)]] + "?"
    if re.search(r"[a-zà-ü]{3}", st, re.I) and not re.fullmatch(r"[\w.@:/-]+\.(?:com|fr)|[A-Z][\w' &-]*", st): miss.add(st)
    return st

def euro(s):
    def f(m):
        n = m.group(1).replace(" ", "").replace("\xa0", "").replace(" ", "")
        n = "{:,}".format(int(n))
        return "€" + n
    return re.sub(r"(\d{1,3}(?:[  \xa0]\d{3})*|\d+)[  \xa0]?€", f, s)

def body_en(slug, body, miss):
    for a, b in S.RAW["*"] + S.RAW.get(slug, []):
        body = body.replace(a, b)
    body = re.sub(r'\b(href|src)="(\.\./[^"]*)"', link, body)
    body = re.sub(r'(srcset=")([^"]*)"', lambda m: m.group(1) + m.group(2).replace("../img/", "../../img/") + '"', body)
    for a, b in LIVE_MAP.items(): body = body.replace(f'"{a}"', f'"{b}"')
    body = body.replace('name="lang" value="fr"', 'name="lang" value="en"')
    pt = S.PT.get(slug, {})
    def attr(m):
        v = m.group(2)
        return '%s="%s"' % (m.group(1), pt.get(v, TT.get(v, en_home.A.get(v, v))))
    body = re.sub(r'\b(alt|aria-label|title|placeholder)="([^"]*)"', attr, body)
    parts = re.split(r'(<script\b.*?</script>|<style\b.*?</style>|<[^>]+>)', body, flags=re.S)
    for i, p in enumerate(parts):
        if not p or p.startswith("<"): continue
        st = p.strip()
        if st: parts[i] = p.replace(st, tr_text(st, pt, miss))
    body = "".join(parts)
    body = euro(body).replace("/mois", "/month").replace("&nbsp;?", "?").replace("5,0", "5.0")
    return body

def ld_en(x, miss):
    if isinstance(x, dict): return {k: ld_en(v, miss) for k, v in x.items()}
    if isinstance(x, list): return [ld_en(v, miss) for v in x]
    if isinstance(x, str):
        if x.startswith(LIVE):
            p = x[len(LIVE):]
            base = p.split("#")[0]
            if base in B.ALT: return LIVE + B.ALT[base] + p[len(base):]
            return x
        if x in ("fr-FR",): return "en"
        if re.search(r"[a-zà-ü]{3}", x, re.I):
            y = tr_text(x, {}, set())
            if y == x and x not in TT:
                y = euro(x)
                if re.search(r"[éèàùç]| le | la | et | de | des ", x): miss.add("LD: " + x[:90])
            return y
    return x

LD_T = {
 "4 Reels par mois à partir de vos photos.": "4 Reels a month made from your photos.",
 "Audit de site sur 20 points avec rapport par email.": "A 20-point website audit with a report by email.",
 "Audit gratuit de site internet": "Free website audit",
}

def build():
    miss = set(); done = set()
    TT.update(LD_T)
    for c in B.CALLS:
        if c["slug"] in S.PAGE: TT.setdefault(c["desc"], S.PAGE[c["slug"]][1])
    for c in B.CALLS:
        slug = c["slug"]
        if slug not in S.PAGE or slug in done: continue
        done.add(slug)
        title, desc, crumb, en = S.PAGE[slug]
        body = body_en(slug, c["body"], miss)
        ld = ld_en(copy.deepcopy(c["extra_ld"]), miss) if c["extra_ld"] else None
        cur = {"realisations": "realisations", "tarifs": "pricing", "contact": "contact"}.get(slug, "")
        html = B.page(en, title, desc, "/en/" + en, None, crumb, body, ld, current=cur, lang="en", depth=2, alt_path=c["live_path"])
        out = os.path.join(B.ROOT, "en", en)
        os.makedirs(out, exist_ok=True)
        open(os.path.join(out, "index.html"), "w", encoding="utf-8").write(html)
    return miss

if __name__ == "__main__":
    en_home.build()
    m = build()
    print("untranslated:", len(m))
    for x in sorted(m): print("  ", x[:120])
