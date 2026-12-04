#!/usr/bin/env python3
"""Copie d'aperçu (noindex) des nouvelles pages, servie sous /apercu-offres/ pour validation par JoDev."""
import re, shutil
from pathlib import Path
SRC, OUT = Path("offres/nouveau"), Path("offres/apercu")
shutil.rmtree(OUT, ignore_errors=True)
MAP = {"/audit-site-gratuit": "/apercu-offres/audit-site-gratuit.html", "/reels-reseaux-sociaux": "/apercu-offres/reels-reseaux-sociaux.html",
       "/en/free-website-audit": "/apercu-offres/en/free-website-audit.html", "/en/social-media-reels": "/apercu-offres/en/social-media-reels.html"}
FILES = {"audit-site-gratuit.html": None, "reels-reseaux-sociaux.html": None, "en/free-website-audit.html": None, "en/social-media-reels.html": None,
         "index.html": "/", "en/index.html": "/en/"}
for f, base in FILES.items():
    h = (SRC / f).read_text(encoding="utf-8")
    for a, b in MAP.items():
        h = re.sub(r'href="%s(#[^"]*)?"' % re.escape(a), lambda m: 'href="%s%s"' % (b, m.group(1) or ""), h)
    h = re.sub(r'<meta name="robots"[^>]*>', '', h)
    head = '<meta name="robots" content="noindex, nofollow">' + (f'<base href="{base}">' if base else '')
    h = h.replace("<head>", "<head>" + head, 1) if "<head>" in h else re.sub(r"(<head[^>]*>)", r"\1" + head, h, count=1)
    dst = OUT / (f.replace("index.html", "accueil.html"))
    dst.parent.mkdir(parents=True, exist_ok=True)
    dst.write_text(h, encoding="utf-8")
print("ok")
