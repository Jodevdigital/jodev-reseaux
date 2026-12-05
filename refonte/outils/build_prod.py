# -*- coding: utf-8 -*-
"""Turn the preview (apercu-refonte/, folder pages, relative links) into the live site:
flat .html files at their current live names, clean absolute links, assets under /assets/site/."""
import os, re, shutil, posixpath, sys
SRC = os.environ.get("SRC", "/home/user/redesign/apercu-refonte")
OUT = sys.argv[1] if len(sys.argv) > 1 else "/home/user/redesign/prod"
A = "/assets/site/"
OG_OLD = "https://jodevdigital.com/apercu-refonte/img/"
OG_NEW = "https://jodevdigital.com/assets/site/img/"
ASSET_FILES = ["style.css", "pages.css", "app.js", "page.js", "intro.js", "manifest.webmanifest"]
ASSET_DIRS = ["fonts", "img"]

pages = {}  # preview dir ("" , "tarifs/", "en/", "en/pricing/") -> (live url path, output file)
for root, dirs, files in os.walk(SRC):
    if "index.html" not in files: continue
    rel = os.path.relpath(root, SRC).replace(os.sep, "/")
    d = "" if rel == "." else rel + "/"
    if d == "":            pages[d] = ("/", "index.html")
    elif d == "en/":       pages[d] = ("/en/", "en/index.html")
    else:                  pages[d] = ("/" + d.rstrip("/"), d.rstrip("/") + ".html")

def resolve(base_dir, href):
    path, frag = (href.split("#", 1) + [""])[:2]
    path, q = (path.split("?", 1) + [""])[:2]
    target = posixpath.normpath(posixpath.join("/" + base_dir, path)).lstrip("/")
    if path.endswith("/") or path == "" or target + "/" in pages: target = (target + "/") if target and not target.endswith("/") else target
    if target in ("", ".") or target == "./": target = ""
    if target in pages:
        url = pages[target][0]
    else:
        # asset
        if not os.path.exists(os.path.join(SRC, target)):
            raise SystemExit(f"lien introuvable: {href} depuis {base_dir} -> {target}")
        url = A + target
    if q: url += "?" + q
    if frag: url += "#" + frag
    return url

def convert(d, html):
    html = html.replace('<meta name="robots" content="noindex, nofollow">\n', "").replace('<meta name="robots" content="noindex, nofollow">', "")
    html = html.replace(OG_OLD, OG_NEW)
    def rep(m):
        attr, v = m.group(1), m.group(2)
        if re.match(r"^(https?:|mailto:|tel:|data:|#|/)", v): return m.group(0)
        return f'{attr}="{resolve(d, v)}"'
    html = re.sub(r'\b(href|src|action)="([^"]*)"', rep, html)
    html = re.sub(r'srcset="([^"]*)"', lambda m: 'srcset="' + ", ".join(
        (resolve(d, p.strip().split(" ")[0]) + (" " + " ".join(p.strip().split(" ")[1:]) if len(p.strip().split(" ")) > 1 else ""))
        for p in m.group(1).split(",")) + '"', html)
    # same-page anchors on the home stay "#x"; links to the home + anchor from the home -> "#x"
    if d in ("", "en/"):
        home = pages[d][0]
        html = re.sub(r'href="%s#' % re.escape(home), 'href="#', html)
    return html

if os.path.exists(OUT): shutil.rmtree(OUT)
os.makedirs(OUT)
for d, (url, f) in sorted(pages.items()):
    src = open(os.path.join(SRC, d, "index.html"), encoding="utf-8").read()
    out = os.path.join(OUT, f)
    os.makedirs(os.path.dirname(out) or OUT, exist_ok=True)
    open(out, "w", encoding="utf-8").write(convert(d, src))
os.makedirs(os.path.join(OUT, "assets/site"))
for a in ASSET_FILES: shutil.copy(os.path.join(SRC, a), os.path.join(OUT, "assets/site", a))
for a in ASSET_DIRS: shutil.copytree(os.path.join(SRC, a), os.path.join(OUT, "assets/site", a))
print(len(pages), "pages")
for d, (url, f) in sorted(pages.items()): print(f"  {url:32s} {f}")

# ---------- sitemap : live sitemap + new pages + FR/EN pairs ----------
import xml.etree.ElementTree as ET
sys.path.insert(0, os.path.dirname(__file__))
LIVE_SITEMAP = os.environ.get("LIVE_SITEMAP", "/tmp/bk/site/sitemap.xml")
if os.path.exists(LIVE_SITEMAP):
    import io, contextlib
    with contextlib.redirect_stdout(io.StringIO()):
        import build_pages as B
    pairs = dict(B.ALT); pairs.update({"/excarra-admin": "/en/excarra-admin"})
    rev = {v: k for k, v in pairs.items()}
    ns = {"s": "http://www.sitemaps.org/schemas/sitemap/0.9"}
    tree = ET.parse(LIVE_SITEMAP)
    entries = []
    for u in tree.getroot().findall("s:url", ns):
        loc = u.find("s:loc", ns).text.strip()
        def g(t):
            e = u.find("s:" + t, ns); return e.text.strip() if e is not None else None
        entries.append([loc, g("lastmod"), g("changefreq"), g("priority")])
    NOIDX = {"https://jodevdigital.com/merci", "https://jodevdigital.com/en/thank-you"}
    entries = [e for e in entries if e[0] not in NOIDX]
    locs = [e[0] for e in entries]
    new_paths = {url for url, f in pages.values()}
    for p in sorted(new_paths):
        full = "https://jodevdigital.com" + p
        if full not in locs and full not in NOIDX:
            entries.append([full, None, "monthly", "0.7"]); locs.append(full)
    out = ['<?xml version="1.0" encoding="UTF-8"?>', '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">']
    for loc, lm, cf, pr in entries:
        p = loc.replace("https://jodevdigital.com", "") or "/"
        if p in new_paths: lm = "2026-12-05"
        fr = p if p in pairs else rev.get(p)
        alt = ""
        if fr:
            en = pairs[fr]
            alt = f'<xhtml:link rel="alternate" hreflang="fr" href="https://jodevdigital.com{fr}"/><xhtml:link rel="alternate" hreflang="en" href="https://jodevdigital.com{en}"/><xhtml:link rel="alternate" hreflang="x-default" href="https://jodevdigital.com{fr}"/>'
        out.append(f'  <url><loc>{loc}</loc>{alt}' + (f'<lastmod>{lm}</lastmod>' if lm else "") + (f'<changefreq>{cf}</changefreq>' if cf else "") + (f'<priority>{pr}</priority>' if pr else "") + '</url>')
    out.append("</urlset>")
    open(os.path.join(OUT, "sitemap.xml"), "w", encoding="utf-8").write("\n".join(out) + "\n")
    print("sitemap:", len(entries), "urls")
