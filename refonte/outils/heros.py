# -*- coding: utf-8 -*-
"""Ajoute un visuel de vrais projets (écrans) dans le bandeau des pages services et villes.
À lancer après en_pages.py et build_rest.py, avant build_prod.py. Idempotent."""
import os, re
ROOT = "/home/user/redesign/apercu-refonte"
W = lambda img, w, h: ("win", img, w, h)
P = lambda img, w, h: ("phone", img, w, h)
AD, CO, NA, EX = W("adgraille-site-full.webp", 1018, 578), W("comptoir-alsacien-site-full.webp", 960, 600), W("nadine-brusselle-site-full.webp", 960, 600), W("excarra-site-full.webp", 960, 600)
ADM, FID, RDV = P("adgraille-mobile.webp", 273, 614), P("app-fidelite.webp", 326, 726), P("app-rdv.webp", 318, 728)
VIS = {
 "creation-site-web": (AD, CO), "en/website-creation": (AD, CO),
 "site-vitrine": (CO, NA), "en/business-website": (CO, NA),
 "application-mobile": (FID, RDV), "en/mobile-application": (FID, RDV),
 "application-web": (W("rendez-vous.webp", 1400, 902), RDV), "en/web-application": (W("rendez-vous.webp", 1400, 902), RDV),
 "crm-sur-mesure": (W("tableau-de-bord.webp", 1200, 690), W("chiffre-affaires.webp", 1200, 690)),
 "seo-local": (NA, ADM), "en/local-seo": (NA, ADM),
 "maintenance-site-web": (EX, NA),
 "creation-site-restaurant": (AD, ADM),
 "creation-site-artisan": (CO, EX),
 "qr-code-restaurant": (AD, FID),
 "creation-site-web-caudry": (AD, ADM), "creation-site-web-cambrai": (CO, NA),
 "creation-site-web-valenciennes": (NA, EX), "creation-site-web-hauts-de-france": (EX, CO),
}

def item(k, img, w, h, up, cls):
    src = f'{up}img/{img}'
    if k == "phone":
        return f'<div class="pv pv-phone {cls}"><img src="{src}" alt="" width="{w}" height="{h}" decoding="async"></div>'
    return f'<div class="pv pv-win {cls}"><span class="case-bar"><i></i><i></i><i></i></span><img src="{src}" alt="" width="{w}" height="{h}" decoding="async"></div>'

for page, (a, b) in VIS.items():
    f = os.path.join(ROOT, page, "index.html")
    s = open(f, encoding="utf-8").read()
    if "phero-vis" in s: continue
    up = "../../" if page.startswith("en/") else "../"
    both_phones = a[0] == "phone" and b[0] == "phone"
    vis = f'''
  <div class="phero-vis{' is-phones' if both_phones else ''}" aria-hidden="true">{item(*a, up, "pv-back")}{item(*b, up, "pv-front")}</div>'''
    s = s.replace('<section class="phero">\n  <div class="phero-in">', '<section class="phero has-vis">\n  <div class="phero-in">', 1)
    # le visuel se place à la fin de .phero-in
    i = s.index('<section class="phero has-vis">')
    j = s.index("\n  </div>\n</section>", i)
    s = s[:j] + vis + s[j:]
    s = s.replace('<div class="phero-in">', '<div class="phero-in"><div class="phero-txt">', 1)
    s = s[:s.index(vis)] + "\n  </div>" + s[s.index(vis):]
    open(f, "w", encoding="utf-8").write(s)
print("visuels :", len(VIS))
