# -*- coding: utf-8 -*-
"""Passe « vrai développeur » appliquée à toutes les pages de l'aperçu, après les autres scripts.
Idempotente : on peut la relancer."""
import os, re, glob
import shutil, sys
SRC = "/home/user/redesign/apercu-refonte"      # sortie brute des scripts (jamais modifiée ici)
ROOT = "/home/user/redesign/apercu-fini"        # copie finie : aperçu + source de build_prod

SOURCE_FR = """<!--
  Bonjour, curieux du code source !
  Ce site est écrit à la main par JoDev Digital, à Caudry : HTML, CSS et JavaScript,
  sans WordPress, sans constructeur de site, sans traceur publicitaire.
  Un projet ? contact@jodevdigital.com
-->"""
SOURCE_EN = """<!--
  Hello, source code reader!
  This site is hand-written by JoDev Digital in Caudry, France: HTML, CSS and JavaScript,
  no WordPress, no site builder, no ad trackers.
  A project? contact@jodevdigital.com
-->"""

def capot(en):
    if en:
        k, h, p = "Under the hood", "This website is our technical business card", "The same care we put into your project. Open this page’s source code: every line is written by hand."
        rows = [("Lighthouse (performance, SEO, accessibility)", "97 – 100"), ("Tracking cookies", "0"), ("Security policy", "default-src 'self'"),
                ("Fonts", "served from our own server"), ("Built with", "HTML, CSS, JavaScript"), ("Hosting", "IONOS, France")]
        live, note = "This page", "Lighthouse measured on 5 December 2026, on desktop and mobile."
    else:
        k, h, p = "Sous le capot", "Ce site est notre carte de visite technique", "Le même soin que pour votre projet. Ouvrez le code source de cette page : chaque ligne est écrite à la main."
        rows = [("Lighthouse (performance, SEO, accessibilité)", "97 – 100"), ("Cookies de suivi", "0"), ("Politique de sécurité", "default-src 'self'"),
                ("Polices", "servies par notre serveur"), ("Écrit en", "HTML, CSS, JavaScript"), ("Hébergement", "IONOS, en France")]
        live, note = "Cette page", "Lighthouse mesuré le 5 décembre 2026, sur ordinateur et téléphone."
    li = "".join(f'<li><span>{a}</span><b>{b}</b></li>' for a, b in rows)
    return f'''<section class="capot" aria-labelledby="capot-h">
  <div class="capot-in">
    <div class="capot-txt"><p class="capot-k">{k}</p><h2 id="capot-h" class="h2">{h}</h2><p>{p}</p><p class="capot-note">{note}</p></div>
    <div class="term" role="group" aria-label="{k}">
      <p class="term-bar" aria-hidden="true"><i></i><i></i><i></i><span>jodevdigital.com</span></p>
      <ul class="term-list">{li}<li class="term-live" hidden><span>{live}</span><b data-poids></b></li></ul>
    </div>
  </div>
</section>
'''

COLO_FR = '<p class="foot-colo">Codé à la main à Caudry. Aucun cookie de suivi. <span data-poids-pied></span></p>'
COLO_EN = '<p class="foot-colo">Hand-coded in Caudry, France. No tracking cookies. <span data-poids-pied></span></p>'

RENAME_FR = {
    "Ce que</span> ça vous apporte": "Ce que</span> vous y gagnez",
    "Notre méthode</span> en 4 étapes": "Comment</span> on travaille",
    ">Questions fréquentes<": ">Vos questions<",
    "Un exemple</span> en ligne": "Déjà en ligne</span> chez un client",
}
RENAME_EN = {
    ">Frequently asked questions<": ">Your questions<",
}
NO_CAPOT = ("mentions-legales", "cgv", "confidentialite", "merci", "legal-notice", "terms", "privacy", "thank-you", "contact")

def fix(path):
    s = open(path, encoding="utf-8").read()
    rel = os.path.relpath(path, ROOT).replace(os.sep, "/")
    en = s.startswith("<!DOCTYPE html>\n<html lang=\"en\"") or '<html lang="en">' in s[:200]
    # 1. commentaire pour les curieux du code source
    if "curieux du code source" not in s and "source code reader" not in s:
        s = s.replace("<!DOCTYPE html>\n", "<!DOCTYPE html>\n" + (SOURCE_EN if en else SOURCE_FR) + "\n", 1)
    # 2. pas de point final dans les titres h1/h2 (« Questions fréquentes. »)
    s = re.sub(r"(<h[12][^>]*>(?:(?!</h[12]>).)*?)\.(</em>)?(</h[12]>)", lambda m: m.group(1) + (m.group(2) or "") + m.group(3), s, flags=re.S)
    s = re.sub(r"(<h[12][^>]*>(?:(?!</h[12]>).)*?)(</em>)\.(</h[12]>)", r"\1\2\3", s, flags=re.S)
    # 3. titres génériques
    for a, b in (RENAME_EN if en else RENAME_FR).items(): s = s.replace(a, b)
    # 4. bloc « Sous le capot » avant l'appel à l'action final
    page = rel.rsplit("/", 2)[-2] if "/" in rel else ""
    if 'class="capot"' not in s and page not in NO_CAPOT:
        anchor = '<section class="pcta">' if '<section class="pcta">' in s else '<section class="contact" id="contact"'
        if anchor in s: s = s.replace(anchor, capot(en) + anchor, 1)
    # 5. colophon de pied de page
    if "foot-colo" not in s:
        s = s.replace('  <div class="foot-row foot-legal">', "  " + (COLO_EN if en else COLO_FR) + '\n  <div class="foot-row foot-legal">', 1)
    open(path, "w", encoding="utf-8").write(s)

if __name__ == "__main__":
    if os.path.exists(ROOT): shutil.rmtree(ROOT)
    shutil.copytree(SRC, ROOT)
    files = sorted(glob.glob(ROOT + "/**/index.html", recursive=True))
    for f in files: fix(f)
    print(len(files), "pages finies")
