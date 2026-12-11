#!/usr/bin/env python3
"""Refonte « studio » de jodevdigital.com (décembre 2026).

Source du contenu : refonte/prod (copie exacte du site en ligne, prix du 11/12).
Sorties :
  out/prod/      pages plates aux mêmes noms que le site en ligne (+ assets/studio/)
  out/apercu/    aperçu privé noindex, servi sous /apercu-refonte-2/<page>/
Lancer : python3 refonte-studio/build.py

L'adresse email de contact n'est écrite nulle part ici : elle est relue dans la page
contact du site en ligne (refonte/prod/contact.html) et remplace le jeton {{MAIL}}.
"""
import copy, html, os, re, shutil, sys
from bs4 import BeautifulSoup

ROOT = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, ROOT)
SRC = os.path.join(ROOT, "..", "refonte", "prod")
OUT = os.path.join(ROOT, "out")
V = "4"  # version des fichiers CSS/JS (à augmenter à chaque changement, cache 1 mois)
PREVIEW_BASE = "/apercu-refonte-2"

from content import HOME, HOME_C, WORK, PRICING, CONTACT, UI  # textes FR/EN

MAIL = re.search(r'mailto:([^"?]+)', open(os.path.join(SRC, "contact.html"), encoding="utf-8").read()).group(1)


def soup(s):
    return BeautifulSoup(s, "html.parser")


def esc(s):
    return html.escape(s, quote=True)


PAGES = sorted([f for f in os.listdir(SRC) if f.endswith(".html")]) + \
        sorted(["en/" + f for f in os.listdir(os.path.join(SRC, "en")) if f.endswith(".html")])
PAGE_PATHS = {}
for f in PAGES:
    p = "/" + f[:-5]
    if p == "/index": p = "/"
    if p == "/en/index": p = "/en/"
    PAGE_PATHS[p] = f
PATH_OF = {v: k for k, v in PAGE_PATHS.items()}

MONO = ('<svg viewBox="8 12 47 35" aria-hidden="true" focusable="false">'
        '<path d="M17 14h10.2v21.2c0 6.6-4 10.3-10.3 10.3-2.9 0-5.6-.7-7.5-2l2.8-7.4c1.1.7 2.4 1.1 3.7 1.1 2.1 0 3.2-1.1 3.2-3.6V14Z" fill="currentColor"/>'
        '<path d="M31 14h8.1c8.6 0 14.4 5.5 14.4 14.5S47.7 43 39.1 43H31V14Zm8.1 21c3.6 0 6-2.3 6-6.5s-2.4-6.5-6-6.5h-.2v13h.2Z" fill="#1d3bff"/></svg>')
MONO_FOOT = MONO.replace('fill="#1d3bff"', 'fill="currentColor"').replace('aria-hidden="true"', 'aria-hidden="true" class="foot-mono"')
ARR = '<span class="arr" aria-hidden="true">→</span>'
STAR = '<svg viewBox="0 0 20 20" aria-hidden="true"><path fill="currentColor" d="M10 1.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L10 14.9l-5.2 2.7 1-5.8L1.5 7.7l5.9-.9z"/></svg>'


def home_of(lang):
    return "/en/" if lang == "en" else "/"


def contact_of(lang):
    return "/en/contact" if lang == "en" else "/contact"


def crumb(lang, label):
    return ('<nav class="crumb" aria-label="%s"><a href="%s">%s</a><span aria-hidden="true">/</span><span aria-current="page">%s</span></nav>'
            % (UI[lang]["crumb"], home_of(lang), UI[lang]["home"], label))


# ---------------------------------------------------------------- en-tête, pied de page
def nav_items(lang):
    if lang == "en":
        return [("/en/realisations", "Work"), ("/en/#services", "Services"), ("/en/#process", "Process"), ("/en/pricing", "Pricing"), ("/en/contact", "Contact")]
    return [("/realisations", "Projets"), ("/#services", "Services"), ("/#methode", "Méthode"), ("/tarifs", "Tarifs"), ("/contact", "Contact")]


def header(lang, path, alt):
    u = UI[lang]
    nav = "".join('<a href="%s"%s>%s</a>' % (h, ' aria-current="page"' if h == path else "", t) for h, t in nav_items(lang))
    fr_href, en_href = (alt, path) if lang == "en" else (path, alt)
    langsw = ('<div class="lang" role="group" aria-label="%s"><a href="%s"%s lang="fr" hreflang="fr">FR</a><span aria-hidden="true">/</span><a href="%s"%s lang="en" hreflang="en">EN</a></div>'
              % (u["lang"], fr_href, ' aria-current="true"' if lang == "fr" else "", en_href, ' aria-current="true"' if lang == "en" else ""))
    menu_links = "".join('<a href="%s">%s</a>' % (h, t) for h, t in [(home_of(lang), u["home"])] + nav_items(lang))
    return f'''<a class="skip" href="#contenu">{u["skip"]}</a>
{{PROMO}}
<header class="top" id="top">
  <div class="wrap top-in">
    <a class="brand" href="{home_of(lang)}" aria-label="{u["brand_label"]}"><img src="/assets/site/img/logo-jodevdigital.svg" alt="" width="44" height="44"><span>JoDev Digital</span></a>
    <nav class="nav" aria-label="{u["nav_label"]}">{nav}</nav>
    {langsw}
    <button class="burger" type="button" aria-expanded="false" aria-controls="menu" aria-label="{u["menu_open"]}"><span></span><span></span></button>
  </div>
</header>
<div class="menu" id="menu" hidden>
  {menu_links}
  <div class="menu-foot"><a class="btn" href="{contact_of(lang)}">{u["cta"]} {ARR}</a><a href="mailto:{{{{MAIL}}}}">{{{{MAIL}}}}</a><a href="{alt}" lang="{"fr" if lang == "en" else "en"}">{u["other_lang"]}</a></div>
</div>'''


def promo(src_soup, lang):
    p = src_soup.find(id="promo")
    if not p:
        return ""
    para = p.find("p")
    link = p.find("a")
    return (f'<div class="promo" id="promo"><div class="wrap promo-in">{str(para)}'
            f'<a href="{contact_of(lang)}">{link.get_text(strip=True)}</a></div></div>')


def footer(src_soup, lang):
    u = UI[lang]
    cols = src_soup.find(class_="foot-cols")
    cols = str(cols) if cols else ""
    zones = src_soup.find(class_="foot-zones")
    zones_txt = zones.decode_contents() if zones else ""
    legal = src_soup.find(class_="foot-legal")
    links = "".join(str(a) for a in legal.find_all("a")) if legal else ""
    copy_txt = legal.find("span").get_text(strip=True) if legal else "© 2026 JoDev Digital"
    mono_light = MONO.replace('fill="#1d3bff"', 'fill="#8b9cff"')
    return f'''<footer class="foot">
  <div class="wrap">
    <div class="foot-top">
      <div class="foot-id">
        <a class="brand" href="{home_of(lang)}"><img src="/assets/site/img/logo-jodevdigital.svg" alt="" width="44" height="44"><span>JoDev Digital</span></a>
        <p>{zones_txt}</p>
        <a class="foot-mail" href="mailto:{{{{MAIL}}}}">{{{{MAIL}}}}</a>
      </div>
      {cols}
    </div>
    <div class="foot-base"><span>{copy_txt}</span><nav aria-label="{u["legal_label"]}">{links}</nav></div>
  </div>
</footer>
<a class="wa" href="https://wa.me/33756854966" aria-label="{u["wa_label"]}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.2a9.7 9.7 0 0 0-8.4 14.6L2.3 21.7l5-1.3A9.7 9.7 0 1 0 12 2.2Zm0 17.7a8 8 0 0 1-4.1-1.1l-.3-.2-3 .8.8-2.9-.2-.3A8 8 0 1 1 12 19.9Zm4.4-6c-.2-.1-1.4-.7-1.7-.8-.2-.1-.4-.1-.5.1l-.8 1c-.1.2-.3.2-.5.1a6.6 6.6 0 0 1-3.3-2.9c-.2-.4.3-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.5-.4h-.5a.9.9 0 0 0-.6.3 2.7 2.7 0 0 0-.9 2c0 1.2.9 2.4 1 2.5.1.2 1.7 2.7 4.2 3.8 1.6.7 2.2.7 3 .6.5-.1 1.4-.6 1.6-1.1.2-.6.2-1 .1-1.1l-.5-.6Z"/></svg><span>WhatsApp</span></a>'''


def head_html(src_soup, preview):
    h = copy.copy(src_soup.head)
    for el in h.find_all("link", rel="stylesheet"): el.decompose()
    for el in h.find_all("link", rel="preload"): el.decompose()
    for el in h.find_all("script", src=True): el.decompose()
    tc = h.find("meta", attrs={"name": "theme-color"})
    if tc: tc["content"] = "#14171f"
    extra = (f'<link rel="preload" href="/assets/studio/fonts/merriweather-latin-400-normal.woff2" as="font" type="font/woff2" crossorigin>\n'
             f'<link rel="stylesheet" href="/assets/studio/studio.css?v={V}">\n'
             f'<link rel="stylesheet" href="/assets/studio/classique.css?v={V}">\n'
             f'<script src="/assets/studio/studio.js?v={V}" defer></script>\n'
             f'<script src="/assets/studio/classique.js?v={V}" defer></script>\n')
    if preview:
        rb = h.find("meta", attrs={"name": "robots"})
        if rb: rb.decompose()
        extra = '<meta name="robots" content="noindex, nofollow">\n' + extra
    inner = h.decode_contents()
    i = inner.find(">", inner.find('name="viewport"')) + 1
    return inner[:i] + "\n" + extra + inner[i:]


def alt_of(src_soup, lang):
    other = "fr" if lang == "en" else "en"
    l = src_soup.head.find("link", hreflang=other)
    if l:
        return re.sub(r"^https://jodevdigital\.com", "", l["href"]) or "/"
    return "/" if lang == "en" else "/en/"


# ---------------------------------------------------------------- pages intérieures (contenu du site en ligne)
def as_btn(a):
    txt = a.get_text(" ", strip=True).replace("→", "").strip()
    return '<a class="btn" href="%s">%s %s</a>' % (a["href"], esc(txt), ARR)


def phead_from(phero, lang):
    crumb_el = phero.find(class_="crumb")
    h1 = phero.find("h1")
    for em in h1.find_all("em"): em.unwrap()
    lede = phero.find(class_="phero-lede")
    price = phero.find(class_="phero-price")
    chips = phero.find(class_="phero-chips")
    btns = phero.find(class_="phero-btns")
    fig = phero.find("figure")
    side = []
    if lede: side.append('<p class="lede">%s</p>' % lede.decode_contents())
    if price: side.append('<p class="phead-price">%s</p>' % price.decode_contents())
    if chips: side.append('<ul class="phead-chips">%s</ul>' % chips.decode_contents())
    if btns:
        acts = []
        for a in btns.find_all("a"):
            if "btn" in a.get("class", []):
                acts.append(as_btn(a))
            else:
                extra = "".join(' %s="%s"' % (k, v if isinstance(v, str) else " ".join(v)) for k, v in a.attrs.items() if k in ("target", "rel"))
                acts.append('<a class="link" href="%s"%s>%s</a>' % (a["href"], extra, a.get_text(strip=True)))
        side.append('<div class="phead-act">%s</div>' % "".join(acts))
    cls = "phead has-fig" if fig else "phead"
    figure = '<div class="phead-fig">%s</div>' % str(fig) if fig else ""
    return f'<section class="{cls}"><div class="wrap grid">{str(crumb_el) if crumb_el else ""}<h1>{h1.decode_contents()}</h1>{figure}<div class="phead-side">{"".join(side)}</div></div></section>'


def clean_fragment(el):
    """retire les ornements de l'ancien design, garde tout le contenu"""
    for k in el.select(".knot"): k.unwrap()
    for k in el.select(".feat-n, .case-bar, .report-scan"): k.decompose()
    for k in el.select(".case-n"):
        span = k.find("span")
        k.replace_with(soup('<p class="case-where">%s</p>' % span.get_text(strip=True)) if span else "")
    for k in el.select("ul.communes"):
        k["class"] = ["inline-list"]
    for k in el.select("a.btn"):
        k.replace_with(soup(as_btn(k)))
    for k in el.select(".link-light"):
        k["class"] = ["link"]
    for k in el.select("h2.h2"):
        del k["class"]
    for a in el.select("a.case-shot"):
        a["class"] = ["shot", "rise"]
    for sh in el.select("figure.shot"):
        sh["class"] = ["wide"] if "shot-wide" in sh.get("class", []) else []
        cap = sh.find("figcaption")
        if cap and cap.find("span"): cap.find("span").decompose()
        a = sh.find("a")
        if a: a["class"] = []
    for st in el.select("ol.steps3"):
        st["class"] = ["steps4"]
    return el


def blk(head_html_, body_html, extra_cls="", sid=""):
    idattr = ' id="%s"' % sid if sid else ""
    return f'<section class="blk {extra_cls}"{idattr}><div class="wrap blk-in"><div class="blk-head">{head_html_}</div><div class="blk-body">{body_html}</div></div></section>'


def ending(lang, h2=None, p=None):
    u = UI[lang]
    return f'''<section class="ending night"><div class="wrap grid">
  <p class="label" style="grid-column:1/-1">{u["contact_label"]}</p>
  <h2>{h2 or u["end_h"]}</h2>
  <p class="lede">{p or u["end_p"]}</p>
  <div class="ending-act"><a class="btn" href="{contact_of(lang)}">{u["cta"]} {ARR}</a><a class="link" href="mailto:{{{{MAIL}}}}">{{{{MAIL}}}}</a></div>
</div></section>'''


def form_restyle(form):
    form["class"] = ["form"]
    for b in form.find_all("button"):
        b["class"] = ["btn"]; t = b.get_text(strip=True); b.clear(); b.append(soup("%s %s" % (esc(t), ARR)))
    for n in form.select(".oform-note"):
        n["class"] = ["form-note"]
    return form


def transform_generic(src_soup, lang):
    main = src_soup.find("main")
    out = []
    for sec in main.find_all("section", recursive=False):
        cls = sec.get("class", [])
        sid = sec.get("id", "")
        clean_fragment(sec)
        if "phero" in cls:
            out.append(phead_from(sec, lang)); continue
        if "pcta" in cls:
            h2 = sec.find("h2"); p = sec.find("p")
            out.append(ending(lang, h2.decode_contents() if h2 else None, p.decode_contents() if p else None)); continue
        if "faq" in cls:
            h2 = sec.find("h2"); fl = sec.find(class_="faq-list")
            out.append(blk("<h2>%s</h2>" % h2.decode_contents(), str(fl), "blk-faq", sid)); continue
        if "legal" in cls:
            toc = sec.find(class_="legal-toc"); txt = sec.find(class_="legal-text")
            for a in txt.select(".legal-art"): a.name = "section"; del a["class"]
            out.append('<div class="wrap legal-wrap">%s<div class="legal-text">%s</div></div>' % (str(toc) if toc else "", txt.decode_contents()))
            continue
        if "contact" in cls:
            copy_ = sec.find(class_="contact-copy"); form = sec.find("form")
            form_restyle(form)
            out.append(f'<section class="blk" id="{sid or "contact"}"><div class="wrap contact-grid"><div class="contact-copy">{copy_.decode_contents()}</div>{str(form)}</div></section>')
            continue
        if "local" in cls:
            inner = sec.find(class_="local-in")
            divs = inner.find_all("div", recursive=False)
            if len(divs) == 2 and divs[0].find("h2") and divs[1].find("h2"):
                out.append('<section class="blk"><div class="wrap"><div class="duo">%s</div></div></section>' % "".join(str(d) for d in divs))
            else:
                out.append(blk(divs[0].decode_contents(), divs[1].decode_contents()))
            continue
        head = sec.find(class_="sec-head", recursive=False)
        if head:
            head_inner = head.decode_contents(); head.decompose()
            out.append(blk(head_inner, sec.decode_contents(), "", sid))
            continue
        kids = sec.find_all(recursive=False)
        if sec.find(class_="zones-more") and len(kids) == 1:
            out.append('<section class="blk blk-full"><div class="wrap blk-in"><div class="blk-body">%s</div></div></section>' % sec.decode_contents())
            continue
        h2 = sec.find("h2")
        if h2:
            h = str(h2); h2.decompose()
            out.append(blk(h, sec.decode_contents(), "", sid))
        else:
            out.append('<section class="blk blk-full"><div class="wrap blk-in"><div class="blk-body">%s</div></div></section>' % sec.decode_contents())
    return "\n".join(out)


# ---------------------------------------------------------------- pages sur mesure
def img_tag(im, alt, sizes, eager=False):
    srcset = ' srcset="%s" sizes="%s"' % (im["srcset"], sizes) if im.get("srcset") else ""
    load = ' fetchpriority="high"' if eager else ' loading="lazy"'
    return f'<img src="{im["src"]}"{srcset} alt="{esc(alt)}" width="{im["w"]}" height="{im["h"]}"{load} decoding="async">'


def home(src, lang):
    t = HOME[lang]
    cards = {c["key"]: c for c in WORK[lang]["projects"]}

    def card(key, cls, ratio="r-16-10", sizes="(max-width: 860px) 100vw, 60vw", eager=False, rise=True):
        c = cards[key]
        im = c.get("home_img") or c["img"]
        target = ' target="_blank" rel="noreferrer"' if c["url"].startswith("http") else ""
        cur = ("View" if lang == "en" else "Voir") if c["url"].startswith("http") else ("Case study" if lang == "en" else "L’étude")
        return f'''<a class="work {cls}" href="{c["url"]}"{target} data-cursor="{cur}">
  <span class="shot {ratio}{" rise" if rise else ""}">{img_tag(im, c["alt"], sizes, eager)}</span>
  <span class="work-cap"><h3>{c["name"]}</h3><span class="kind">{c["kind"]}</span><p>{c["short"]}</p></span>
</a>'''
    projects = (card("excarra", "w-a", sizes="(max-width: 860px) 100vw, 66vw") +
                card("adgraille", "w-b", "r-4-5", sizes="(max-width: 860px) 100vw, 32vw") +
                card("admin", "w-c", sizes="(max-width: 860px) 100vw, 58vw") +
                card("comptoir", "w-d", sizes="(max-width: 860px) 100vw, 50vw") +
                card("dynastia", "w-e", sizes="(max-width: 860px) 100vw, 50vw"))
    nad = cards["nadine"]
    hero_fig = f'''<a class="hero-fig" href="{nad["url"]}" target="_blank" rel="noreferrer" data-cursor="{"View" if lang == "en" else "Voir"}">
    <span class="shot"><picture><source media="(max-width: 700px)" srcset="/assets/studio/img/nadine-mobile-390.webp" width="390" height="844"><img src="{nad["img"]["src"]}" srcset="{nad["img"]["srcset"]}" sizes="(max-width: 1080px) 100vw, 40vw" alt="{esc(nad["alt"])}" width="1440" height="900" fetchpriority="high" decoding="async"></picture></span>
    <span class="hero-cap"><b>{nad["name"]}</b><span>{nad["kind"]}</span></span>
  </a>'''
    services = ""
    for s in t["services"]:
        items = "".join('<li><a href="%s">%s</a><span class="p">%s</span></li>' % (h, n, p) for n, h, p in s["items"])
        services += f'''<div class="svc-row"><h3>{s["name"]}<span class="svc-from">{s["from"]}</span></h3>
  <div class="svc-txt"><p>{s["txt"]}</p><p class="muted">{s["deliv"]}</p></div>
  <ul class="svc-items">{items}</ul></div>'''
    steps = "".join('<li><span class="when">%s</span><h3>%s</h3><p>%s</p></li>' % s for s in t["steps"])
    revs = t["reviews"]
    side = "".join('<figure><blockquote>%s</blockquote><figcaption class="v-who"><b>%s</b>, %s</figcaption></figure>' % (r["text"], r["name"], r["when"]) for r in revs[1:])
    return f'''<section class="hero"><div class="wrap grid">
  <p class="label">{t["label"]}</p>
  <h1>{t["h1"]}</h1>
  <div class="hero-side">
    <p class="lede">{t["lede"]}</p>
    <div class="hero-act"><a class="btn" href="#contact">{UI[lang]["cta"]} {ARR}</a><a class="link" href="#projets">{t["see_work"]}</a></div>
  </div>
  {hero_fig}
</div></section>

<section class="plate" id="projets" aria-labelledby="projets-h"><div class="wrap">
  <div class="plate-head"><h2 id="projets-h" class="label">{t["work_label"]}</h2><a class="link" href="{t["work_all_href"]}">{t["work_all"]}</a></div>
  <div class="grid works">{projects}</div>
</div></section>

<div class="band" aria-hidden="true"><div class="band-track">{t["band"] * 4}</div></div>

<section class="section" id="services" aria-labelledby="services-h"><div class="wrap">
  <div class="sec-top"><p class="label">{t["svc_label"]}</p><h2 id="services-h">{t["svc_h"]}</h2><p class="lede">{t["svc_p"]}</p></div>
  <div class="svc-list">{services}</div>
  <div class="svc-also"><p>{t["svc_also"]}</p></div>
</div></section>

<section class="section night" id="{t["method_id"]}" aria-labelledby="methode-h"><div class="wrap">
  <div class="sec-top"><p class="label">{t["method_label"]}</p><h2 id="methode-h">{t["method_h"]}</h2><p class="lede">{t["method_p"]}</p></div>
  <ol class="steps">{steps}</ol>
</div></section>

<section class="section" id="avis" aria-labelledby="avis-h"><div class="wrap">
  <div class="sec-top"><p class="label">{t["rev_label"]}</p><h2 id="avis-h">{t["rev_h"]}</h2></div>
  <div class="voices">
    <figure class="v-main"><blockquote class="scrub">{revs[0]["text"]}</blockquote><figcaption class="v-who"><b>{revs[0]["name"]}</b>, {revs[0]["when"]}</figcaption></figure>
    <div class="v-side">{side}</div>
    <div class="v-score"><span class="n">5,0</span><span class="stars" aria-hidden="true">{STAR * 5}</span><span>{t["rev_score"]}</span><a class="link" href="https://share.google/q4X2vjofs7EDtCbCH" target="_blank" rel="noreferrer">{t["rev_link"]}</a></div>
  </div>
</div></section>

{contact_section(lang, home=True)}'''


QUOTE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M9.6 5C6 6.6 3.8 9.6 3.8 13.6c0 3 1.8 5.2 4.3 5.2 2.2 0 3.8-1.6 3.8-3.7 0-2-1.4-3.5-3.3-3.6.4-1.9 1.9-3.6 3.9-4.6L9.6 5Zm9 0c-3.6 1.6-5.8 4.6-5.8 8.6 0 3 1.8 5.2 4.3 5.2 2.2 0 3.8-1.6 3.8-3.7 0-2-1.4-3.5-3.3-3.6.4-1.9 1.9-3.6 3.9-4.6L18.6 5Z"/></svg>'
CHECK = '<svg viewBox="0 0 20 20" aria-hidden="true"><path fill="currentColor" d="M8 13.6 4.4 10l-1.4 1.4L8 16.4l9-9-1.4-1.4z"/></svg>'


def home_c(src, lang):
    """accueil « classique » : photo sombre, titres serif, bleu marine (d'après la page Webador de JoDev)"""
    t, h, u = HOME_C[lang], HOME[lang], UI[lang]
    contact = contact_of(lang)
    trust = "".join("<li>%s%s</li>" % (CHECK, x) for x in t["trust"])
    cards = ""
    for c, sv in zip(t["cards"], h["services"]):
        items = "".join('<li><a href="%s">%s</a><span>%s</span></li>' % (hh, n, p) for n, hh, p in sv["items"])
        cards += f'''<article class="c-card rise">
  <a class="c-card-img" href="{c["href"]}" tabindex="-1" aria-hidden="true"><img src="{c["img"]}" srcset="{c["img_s"]} 600w, {c["img"]} 900w" sizes="(max-width: 700px) 100vw, (max-width: 1100px) 50vw, 25vw" alt="" width="900" height="675" loading="lazy" decoding="async"></a>
  <div class="c-card-body">
    <h3><a href="{c["href"]}">{sv["name"]}</a></h3>
    <p class="c-from">{sv["from"]}</p>
    <p>{sv["txt"]}</p>
    <ul class="c-items">{items}</ul>
    <a class="c-more" href="{c["href"]}">{t["more"]} {ARR}</a>
  </div>
</article>'''
    steps = "".join('<li><span class="c-n">%d</span><div><h3>%s <small>%s</small></h3><p>%s</p></div></li>' % (i + 1, s[1], s[0], s[2]) for i, s in enumerate(h["steps"]))
    projs = ""
    for c in WORK[lang]["projects"]:
        im = c.get("home_img") or c["img"]
        target = ' target="_blank" rel="noreferrer"' if c["url"].startswith("http") else ""
        srcset = ' srcset="%s" sizes="(max-width: 700px) 100vw, 33vw"' % im["srcset"] if im.get("srcset") else ""
        projs += f'''<a class="c-proj rise" href="{c["url"]}"{target}>
  <span class="c-proj-img"><img src="{im["src"]}"{srcset} alt="{esc(c["alt"])}" width="{im["w"]}" height="{im["h"]}" loading="lazy" decoding="async"></span>
  <span class="c-proj-txt"><b>{c["name"]}</b><span>{c["kind"]}</span></span>
</a>'''
    revs = "".join(f'''<figure class="c-rev rise"><span class="c-q">{QUOTE}</span><blockquote>{r["text"]}</blockquote><figcaption><b>{r["name"]}</b><span>{r["when"]}</span></figcaption></figure>''' for r in h["reviews"])
    return f'''<section class="c-hero">
  <picture class="c-hero-bg"><source media="(max-width: 760px)" srcset="/assets/studio/img/p-hero-m.webp"><img src="/assets/studio/img/p-hero-1920.webp" srcset="/assets/studio/img/p-hero-1100.webp 1100w, /assets/studio/img/p-hero-1920.webp 1920w" sizes="100vw" alt="" width="1920" height="1080" fetchpriority="high" decoding="async"></picture>
  <div class="wrap c-hero-in">
    <div class="c-hero-txt">
      <h1>{t["h1"]}</h1>
      <p class="c-lede">{t["lede"]}</p>
      <div class="c-act"><a class="btn c-btn" href="{contact}">{u["cta"]}</a><a class="btn c-btn-ghost" href="#projets">{t["btn2"]}</a></div>
      <ul class="c-trust">{trust}</ul>
    </div>
  </div>
  <svg class="c-curve" viewBox="0 0 1440 80" preserveAspectRatio="none" aria-hidden="true"><path d="M0 80V40C240 0 480 0 720 20S1200 60 1440 28V80Z" fill="currentColor"/></svg>
</section>

<section class="c-sec" id="services" aria-labelledby="services-h"><div class="wrap">
  <div class="c-head rise"><h2 id="services-h">{t["sol_h"]}</h2><p>{t["sol_p"]}</p></div>
  <div class="c-cards">{cards}</div>
  <p class="c-also rise">{h["svc_also"]}</p>
</div></section>

<section class="c-split" id="{h["method_id"]}" aria-labelledby="part-h">
  <div class="c-split-img"><img src="/assets/studio/img/p-bureau-900.webp" srcset="/assets/studio/img/p-bureau-600.webp 600w, /assets/studio/img/p-bureau-900.webp 900w" sizes="(max-width: 900px) 100vw, 50vw" alt="{esc(t["part_img_alt"])}" width="900" height="675" loading="lazy" decoding="async"></div>
  <div class="c-split-txt rise">
    <h2 id="part-h">{t["part_h"]}</h2>
    <p>{t["part_p"]}</p>
    <ol class="c-steps">{steps}</ol>
    <a class="btn c-btn" href="{contact}">{u["cta"]}</a>
  </div>
</section>

<section class="c-sec c-tint" id="projets" aria-labelledby="projets-h"><div class="wrap">
  <div class="c-head rise"><h2 id="projets-h">{t["work_h"]}</h2><p>{t["work_p"]}</p></div>
  <div class="c-projs">{projs}</div>
  <p class="c-center rise"><a class="btn c-btn-line" href="{h["work_all_href"]}">{t["work_all"]}</a></p>
</div></section>

<section class="c-sec" id="avis" aria-labelledby="avis-h"><div class="wrap">
  <div class="c-head rise"><h2 id="avis-h">{t["rev_h"]}</h2></div>
  <div class="c-revs">{revs}</div>
  <p class="c-center c-note rise"><span class="c-stars" aria-hidden="true">{STAR * 5}</span> {t["rev_note"]} <a href="https://share.google/q4X2vjofs7EDtCbCH" target="_blank" rel="noreferrer">{h["rev_link"]}</a></p>
</div></section>

<section class="c-end" id="contact" aria-labelledby="end-h"><div class="wrap rise">
  <h2 id="end-h">{t["end_h"]}</h2>
  <p>{t["end_p"]}</p>
  <a class="btn c-btn-light" href="{contact}">{t["end_btn"]}</a>
  <p class="c-or">{t["end_or"]} <a href="mailto:{{{{MAIL}}}}">{{{{MAIL}}}}</a></p>
</div></section>'''


def contact_section(lang, home=False):
    c = CONTACT[lang]
    steps = "".join("<li><b>%s</b><span>%s</span></li>" % s for s in c["next"])
    top = (f'<div class="sec-top"><p class="label">{c["label"]}</p><h2 id="contact-h">{c["h"]}</h2><p class="lede">{c["p"]}</p></div>' if home else "")
    rating = "" if home else f'<p class="muted"><a class="link" href="https://share.google/q4X2vjofs7EDtCbCH" target="_blank" rel="noreferrer">{c["rating"]}</a></p>'
    lab = "" if home else f'<p class="label">{c["write"]}</p>'
    return f'''<section class="section" id="contact"{' aria-labelledby="contact-h"' if home else ""}><div class="wrap">
  {top}
  <div class="contact-grid">
    <div class="contact-copy">
      {lab}
      <a class="mail" href="mailto:{{{{MAIL}}}}">{{{{MAIL}}}}</a>
      <p class="muted">{c["alt"]}</p>
      <ol class="next">{steps}</ol>
      {rating}
    </div>
    {c["form"]}
  </div>
</div></section>'''


def work_page(src, lang):
    t = WORK[lang]
    rows = ""
    for i, c in enumerate(t["projects"]):
        im = c["img"]
        target = ' target="_blank" rel="noreferrer"' if c["url"].startswith("http") else ""
        dl = "".join('<div><dt>%s</dt><dd>%s</dd></div>' % (k, v) for k, v in [(t["need"], c["need"]), (t["role"], c["role"]), (t["delivered"], c["delivered"])])
        note = '<p class="pj-note">%s</p>' % c["note"] if c.get("note") else ""
        todo = "\n<!-- À COMPLÉTER : %s -->" % c["todo"] if c.get("todo") else ""
        rows += f'''<article class="pj{" flip" if i % 2 else ""}" id="{c["key"]}">{todo}
  <figure class="pj-fig"><a class="shot r-16-10{"" if i == 0 else " rise"}" href="{c["url"]}"{target} tabindex="-1" aria-hidden="true">{img_tag(im, "", "(max-width: 960px) 100vw, 64vw", i == 0)}</a><figcaption>{c["caption"]}</figcaption></figure>
  <div class="pj-txt"><p class="pj-kind">{c["kind"]}</p><h2>{c["name"]}</h2><p>{c["context"]}</p><dl class="pj-dl">{dl}</dl>{note}<p><a class="link" href="{c["url"]}"{target}>{c["link"]}</a></p></div>
</article>
'''
    softs = "".join(f'''<article class="soft"><img src="{s["img"]}" alt="{esc(s["alt"])}" width="{s["w"]}" height="{s["h"]}" loading="lazy"><div class="soft-txt"><p class="pj-kind">{s["kind"]}</p><h3>{s["name"]}</h3><p>{s["txt"]}</p><p class="soft-price">{s["price"]}</p><p><a class="btn btn-sm" href="{s["url"]}">{s["cta"]} {ARR}</a></p></div></article>''' for s in t["softs"])
    return f'''<section class="phead"><div class="wrap grid">{crumb(lang, t["crumb"])}<h1>{t["h1"]}</h1><div class="phead-side"><p class="lede">{t["lede"]}</p></div></div></section>
<div class="wrap">{rows}</div>
{blk("<h2>%s</h2><p>%s</p>" % (t["soft_h"], t["soft_p"]), '<div class="softs">%s</div><p class="fine">%s</p>' % (softs, t["fine"]), "", "logiciels")}
{ending(lang, t["end_h"], t["end_p"])}'''


def pricing_page(src, lang):
    t = PRICING[lang]
    plans = ""
    for p in t["plans"]:
        lis = "".join("<li>%s</li>" % x for x in p["list"])
        plans += f'''<article class="plan{" is-main" if p.get("main") else ""}"><p class="plan-tag">{p["tag"]}</p><h3>{p["name"]}</h3><p class="plan-price">{p["price"]}</p><p>{p["txt"]}</p><ul>{lis}</ul><a class="btn{"" if p.get("main") else " btn-ghost"}" href="{p.get("href", contact_of(lang))}">{p["cta"]} {ARR}</a></article>'''
    tables = ""
    for tb in t["tables"]:
        rows = "".join('<tr><th scope="row">%s</th><td class="d">%s</td><td class="p">%s</td></tr>' % r for r in tb["rows"])
        tables += '<table class="ptable"><caption>%s</caption><tbody>%s</tbody></table>' % (tb["name"], rows)
    terms = "".join("<li>%s</li>" % x for x in t["terms"])
    m = src.find("main")
    faq = m.find(class_="faq")
    faq_html = ""
    if faq:
        faq_html = blk("<h2>%s</h2>" % faq.find("h2").get_text(strip=True), str(faq.find(class_="faq-list")), "blk-faq")
    return f'''<section class="phead"><div class="wrap grid">{crumb(lang, t["crumb"])}<h1>{t["h1"]}</h1><div class="phead-side"><p class="lede">{t["lede"]}</p><ul class="terms">{terms}</ul></div></div></section>
{blk("<h2>%s</h2><p>%s</p>" % (t["plans_h"], t["plans_p"]), '<div class="plans3">%s</div>' % plans, "blk-wide")}
{blk("<h2>%s</h2><p>%s</p>" % (t["all_h"], t["all_p"]), '<div class="ptables">%s</div><p class="fine">%s</p>' % (tables, t["fine"]), "blk-wide")}
{faq_html}
{ending(lang)}'''


def contact_page(src, lang):
    c = CONTACT[lang]
    return f'''<section class="phead"><div class="wrap grid">{crumb(lang, "Contact")}<h1>{c["page_h1"]}</h1><div class="phead-side"><p class="lede">{c["p"]}</p></div></div></section>
{contact_section(lang)}'''


def typo_fr(doc):
    """espaces insécables françaises dans le texte (pas dans les balises ni dans head/script)"""
    head_end = doc.find("<body")
    def fix_text(m):
        t = m.group(0)
        t = re.sub(r" ([:;!?»%])", "\u00a0\\1", t)
        t = t.replace("« ", "«\u00a0")
        t = re.sub(r"(\d) (h\b|€|min\b|s\b|jours?\b|mois\b|pages?\b|points\b|langues\b|avis\b)", "\\1\u00a0\\2", t)
        return t
    body = re.sub(r">[^<]+<", fix_text, doc[head_end:])
    return doc[:head_end] + body


# ---------------------------------------------------------------- liens et sortie
def rewrite_links(doc, preview):
    def page_url(path, frag):
        if preview:
            if path == "/":
                return PREVIEW_BASE + "/" + frag
            return PREVIEW_BASE + path.rstrip("/") + "/" + frag
        return path + frag

    def fix(m):
        attr, url = m.group(1), m.group(2)
        u = re.sub(r"^https://jodevdigital\.com(?=/|$)", "", url) or "/"
        if not u.startswith("/") or u.startswith("//"):
            return m.group(0)
        path, _, frag = u.partition("#")
        frag = "#" + frag if frag else ""
        path = path or "/"
        if path in PAGE_PATHS:
            return '%s="%s"' % (attr, page_url(path, frag))
        return m.group(0)
    doc = re.sub(r'(href|src)="([^"]+)"', fix, doc)
    if preview:
        doc = re.sub(r'(?<=["\s])/assets/studio/', PREVIEW_BASE + "/assets/studio/", doc)
    return doc


def build_page(f, preview):
    src = soup(open(os.path.join(SRC, f), encoding="utf-8").read())
    lang = "en" if f.startswith("en/") else "fr"
    path = PATH_OF[f]
    alt = alt_of(src, lang)
    name = os.path.basename(f)
    if name == "index.html":
        main, body_cls = home_c(src, lang), "home-c"
    elif name == "realisations.html":
        main, body_cls = work_page(src, lang), "work-page"
    elif name in ("tarifs.html", "pricing.html"):
        main, body_cls = pricing_page(src, lang), "pricing"
    elif name == "contact.html":
        main, body_cls = contact_page(src, lang), "contact-page"
    else:
        main, body_cls = transform_generic(src, lang), "inner"
    hdr = header(lang, path, alt).replace("{PROMO}", promo(src, lang))
    doc = f'''<!DOCTYPE html>
<html lang="{lang}">
<head>
{head_html(src, preview)}
</head>
<body class="{body_cls}">
{hdr}
<main id="contenu">
{main}
</main>
{footer(src, lang)}
</body>
</html>
'''
    doc = doc.replace("{{MAIL}}", MAIL)
    if lang == "fr":
        doc = typo_fr(doc)
    return rewrite_links(doc, preview)


def main():
    if os.path.isdir(OUT):
        shutil.rmtree(OUT)
    for preview, sub in ((False, "prod"), (True, "apercu")):
        base = os.path.join(OUT, sub)
        for f in PAGES:
            doc = build_page(f, preview)
            p = PATH_OF[f]
            if preview:
                dest = os.path.join(base, "index.html") if p == "/" else os.path.join(base, p.strip("/"), "index.html")
            else:
                dest = os.path.join(base, f)
            os.makedirs(os.path.dirname(dest), exist_ok=True)
            open(dest, "w", encoding="utf-8").write(doc)
        shutil.copytree(os.path.join(ROOT, "assets", "studio"), os.path.join(base, "assets", "studio"))
        if preview:
            open(os.path.join(base, "robots.txt"), "w").write("User-agent: *\nDisallow: /\n")
        else:
            shutil.copy(os.path.join(SRC, "sitemap.xml"), os.path.join(base, "sitemap.xml"))
    print("pages :", len(PAGES))


if __name__ == "__main__":
    main()
