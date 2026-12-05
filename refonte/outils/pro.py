# -*- coding: utf-8 -*-
"""Passe de finition « pro » (critique impeccable du 2026-12-05) : textes et détails, sans changer le design.
À lancer après en_pages.py et build_rest.py, avant build_prod.py. Idempotent."""
import glob, re
ROOT = "/home/user/redesign/apercu-refonte"

REMOVE = [  # paragraphes d'introduction répétés sur toutes les pages
 "<p>Chaque projet sert votre activité : clarifier votre offre, donner confiance et rendre le contact évident.</p>",
 "<p>Every project serves your business: clarify your offer, build trust and make contacting you obvious.</p>",
 "<p>Un vrai projet, pour un vrai client, utilisé tous les jours.</p>",
 "<p>A real project, for a real client, used every day.</p>",
]
REPL = [
 # insister sur « vrai » fait douter : on donne les faits
 ("Pas de modèles achetés ni de démos inventées. Chaque projet a été conçu pour un vrai client, qui s'en sert tous les jours.",
  "Six projets en ligne : des commerces de la région, une plateforme de location, son logiciel de gestion et un jeu vidéo."),
 ("No bought templates, no made-up demos. Every project was built for a real client who uses it every day.",
  "Six projects live: local businesses, a rental platform, its management software and a video game."),
 ("Sites, plateformes et logiciels conçus pour de vrais clients, qui s’en servent tous les jours. Pas de modèles achetés, pas de démos inventées.",
  "Sites, plateformes et logiciels conçus pour des commerces et des entreprises, en ligne et utilisés au quotidien."),
 ("Websites, platforms and software built for real clients who use them every day. No bought templates, no made-up demos.",
  "Websites, platforms and software built for shops and companies, live and in daily use."),
 ("Des projets réels, en ligne et utilisés tous les jours", "Nos dernières mises en ligne"),
 ("Real projects, live and used every day", "Recently launched"),
 ("Pas de sous-traitance en cascade. La même équipe conçoit, code, met en ligne et assure le suivi, que vous ayez besoin d'un site, d'une application ou d'un logiciel.",
  "Nous concevons, codons, mettons en ligne et suivons chaque projet nous-mêmes, sans sous-traitant, que vous ayez besoin d'un site, d'une application ou d'un logiciel."),
 ("No chain of subcontractors. The same team designs, codes, launches and maintains your project, whether you need a website, an app or software.",
  "We design, code, launch and maintain every project ourselves, with no subcontractors, whether you need a website, an app or software."),
 ('<span class="knot" data-knot>La carte.</span> Des prix clairs, affichés', '<span class="knot" data-knot>La carte</span> des prix'),
 ('<span class="knot" data-knot>The menu.</span> Clear prices, on display', '<span class="knot" data-knot>Our</span> price list'),
 # jargon d'agence dans les FAQ
 ("JoDev Digital propose une direction claire avant le démarrage avec un devis adapté.", "Vous recevez un devis détaillé et gratuit avant tout démarrage."),
 ("JoDev Digital gives you a clear direction before starting, with a tailored quote.", "You receive a detailed, free quote before any work starts."),
 ("titres, descriptions, structure, maillage interne, rapidité et contenu clair. Le référencement progresse ensuite avec du contenu ciblé et de la régularité.",
  "titres, descriptions, structure, liens entre les pages, rapidité et textes clairs. La position sur Google progresse ensuite avec des contenus réguliers."),
 ("titles, descriptions, structure, internal links, speed and clear content. Rankings then improve with targeted content and consistency.",
  "titles, descriptions, structure, links between pages, speed and clear text. Rankings then improve with regular content."),
 ("Oui s’il est clair, rapide, bien structuré et relié à vos canaux d’acquisition. Il doit aussi expliquer votre valeur et guider vers le contact.",
  "Oui, s’il est clair, rapide et relié à votre fiche Google et à vos réseaux. Il doit dire en quelques secondes ce que vous faites, et comment vous joindre."),
 ("Yes, if it is clear, fast, well structured and linked to your marketing channels. It also has to explain your value and guide visitors to contact you.",
  "Yes, if it is clear, fast and linked to your Google Business Profile and social pages. It has to say what you do, and how to reach you, within seconds."),
 ("Oui, les avis peuvent être intégrés en section de confiance, avec un design réaliste et lisible.", "Oui. Vos avis Google peuvent être affichés sur le site, avec un lien vers votre fiche."),
 ("Yes, reviews can be shown in a trust section, with a realistic, readable design.", "Yes. Your Google reviews can be shown on the website, with a link to your profile."),
 ("Bases techniques et liens internes cohérents.", "Bases techniques et liens entre vos pages."),
 ("Technical basics and consistent internal links.", "Technical basics and links between your pages."),
]

def fix(s):
    for r in REMOVE: s = s.replace(r, "")
    for a, b in REPL: s = s.replace(a, b)
    # pastille « Disponible pour de nouveaux projets » (point vert clignotant) : retirée
    s = re.sub(r'\s*<p class="status">.*?</p>', "", s, count=1, flags=re.S)
    # point final des titres h1/h2 (« Questions fréquentes. »), y compris après le mot en couleur
    s = re.sub(r"(<h[12]\b[^>]*>(?:(?!</h[12]>).)*?)\.((?:</em>|</span>)*)(</h[12]>)", r"\1\2\3", s, flags=re.S)
    return s

if __name__ == "__main__":
    n = 0
    for f in glob.glob(ROOT + "/**/index.html", recursive=True):
        s = open(f, encoding="utf-8").read(); t = fix(s)
        if t != s: open(f, "w", encoding="utf-8").write(t); n += 1
    print("pages retouchées :", n)
