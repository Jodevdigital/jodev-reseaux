#!/usr/bin/env python3
"""Ajoute le paiement en 3 fois (40/30/30) sur /tarifs et /en/pricing. Idempotent."""
import json, re, sys, pathlib
PROD = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else 'refonte/prod')

CSS = """<style id="pay3-css">
.pay3{margin-top:clamp(2.6rem,5vw,3.8rem);padding-top:clamp(1.6rem,3vw,2.2rem);border-top:2px solid var(--ink);display:grid;grid-template-columns:minmax(0,1fr) minmax(0,2fr);gap:clamp(1.6rem,4vw,4rem);align-items:start}
.pay3-h{font-family:var(--display);font-weight:650;font-stretch:88%;font-size:clamp(1.35rem,2.2vw,1.7rem);line-height:1.12;letter-spacing:-.01em;margin:0 0 .7rem}
.pay3-lead{margin:0;color:#22433a;max-width:34ch}
.pay3-steps{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:4fr 3fr 3fr;counter-reset:p3}
.pay3-steps li{position:relative;padding:0 clamp(.8rem,2vw,1.6rem) 0 0}
.pay3-steps li+li{padding-left:clamp(.8rem,2vw,1.6rem);border-left:1px solid rgba(13,31,26,.18)}
.pay3-pct{display:block;font-family:var(--display);font-weight:700;font-stretch:82%;font-size:clamp(2.6rem,5.4vw,4rem);line-height:1;letter-spacing:-.04em;font-variant-numeric:tabular-nums}
.pay3-pct small{font-size:.42em;letter-spacing:0;margin-left:.04em}
.pay3-when{display:block;font-weight:600;margin:.7rem 0 .25rem}
.pay3-what{display:block;font-size:.92rem;color:#2c4d43;line-height:1.45}
.pay3-bar{grid-column:1/-1;display:flex;height:6px;border-radius:99px;overflow:hidden;margin:0 0 1.4rem;background:rgba(13,31,26,.12)}
.pay3-bar i{display:block;height:100%;background:var(--ink)}
.pay3-bar i:nth-child(1){flex:40}.pay3-bar i:nth-child(2){flex:30;opacity:.55}.pay3-bar i:nth-child(3){flex:30;opacity:.28}
.pay3-ex{grid-column:1/-1;margin:1.3rem 0 0;font-size:.92rem;color:#2c4d43;font-variant-numeric:tabular-nums}
.pay3-ex strong{color:var(--ink);font-weight:600}
.pay3-right{display:grid}
@media (max-width:900px){.pay3{grid-template-columns:1fr}.pay3-lead{max-width:none}}
@media (max-width:560px){.pay3-steps{grid-template-columns:1fr;gap:0}.pay3-steps li,.pay3-steps li+li{padding:1rem 0;border-left:0;border-bottom:1px solid rgba(13,31,26,.18);display:grid;grid-template-columns:5.2rem 1fr;column-gap:1rem;align-items:baseline}.pay3-steps li:first-child{padding-top:0}.pay3-pct{grid-row:span 2;font-size:2.6rem}.pay3-when{margin:0 0 .2rem}}
</style>"""

T = {
 'tarifs.html': dict(
  h='Un projet à l’achat\u00a0? Réglez-le en\u00a03\u00a0fois, sans frais',
  lead='Pour les sites, applications et logiciels achetés une fois pour toutes. Vous payez au rythme du projet, à chaque étape que vous avez vue et validée.',
  aria='Répartition du paiement : 40 %, 30 %, 30 %',
  steps=[('40','À la commande','Le devis est signé, le projet démarre.'),
         ('30','Maquette validée','Vous avez vu votre site et vous dites oui.'),
         ('30','Mise en ligne','Votre site est en ligne, à votre nom.')],
  pct='\u202f<small>%</small>',
  ex='Exemple pour un site vitrine à 420\u00a0€\u00a0: <strong>168\u00a0€</strong> à la commande, <strong>126\u00a0€</strong> à la validation de la maquette, <strong>126\u00a0€</strong> à la mise en ligne. Les formules mensuelles, elles, se règlent simplement chaque mois.',
  q='Peut-on payer un projet en plusieurs fois\u00a0?',
  a='Oui. Un projet acheté (site, application ou logiciel) se règle en 3 fois sans frais\u00a0: 40\u00a0% à la commande, 30\u00a0% quand vous validez la maquette et 30\u00a0% à la mise en ligne.',
  anchor='<div class="offers-cta"><a class="btn btn-ink" href="/contact">'),
 'en/pricing.html': dict(
  h='Buying a project outright? Pay in\u00a03\u00a0instalments, at no extra cost',
  lead='For websites, apps and software you buy once and own. You pay as the project moves forward, at each step you have seen and approved.',
  aria='Payment split: 40%, 30%, 30%',
  steps=[('40','When you order','The quote is signed, the project starts.'),
         ('30','Mockup approved','You have seen your website and you say yes.'),
         ('30','Go-live','Your website is online, in your name.')],
  pct='<small>%</small>',
  ex='Example for a €420 business website: <strong>€168</strong> when you order, <strong>€126</strong> when you approve the mockup, <strong>€126</strong> at go-live. Monthly plans are simply paid each month.',
  q='Can I pay for a project in instalments?',
  a='Yes. A project you buy (website, app or software) can be paid in 3 instalments at no extra cost: 40% when you order, 30% when you approve the mockup and 30% at go-live.',
  anchor='<div class="offers-cta"><a class="btn btn-ink" href="/en/contact">'),
}

for name, t in T.items():
    p = PROD / name
    s = p.read_text(encoding='utf-8')
    if 'id="pay3-css"' in s:
        print('déjà fait', name); continue
    s = s.replace('</head>', CSS + '\n</head>', 1)
    lis = ''.join(f'<li><span class="pay3-pct">{n}{t["pct"]}</span><span class="pay3-when">{w}</span><span class="pay3-what">{d}</span></li>' for n, w, d in t['steps'])
    block = (f'<div class="pay3" id="paiement-3-fois" aria-labelledby="pay3-h">'
             f'<div><h3 class="pay3-h" id="pay3-h">{t["h"]}</h3><p class="pay3-lead">{t["lead"]}</p></div>'
             f'<div class="pay3-right"><div class="pay3-bar" role="img" aria-label="{t["aria"]}"><i></i><i></i><i></i></div>'
             f'<ol class="pay3-steps">{lis}</ol><p class="pay3-ex">{t["ex"]}</p></div></div>\n    ')
    assert s.count(t['anchor']) == 1, name
    s = s.replace(t['anchor'], block + t['anchor'], 1)
    # FAQ visible : après la 2e question (abonnement)
    faq = f'<details><summary>{t["q"]}</summary><p>{t["a"]}</p></details>'
    m = list(re.finditer(r'</details>', s))
    s = s[:m[1].end()] + faq + s[m[1].end():]
    # FAQ JSON-LD
    m = re.search(r'<script type="application/ld\+json">(.*?)</script>', s, re.S)
    data = json.loads(m.group(1))
    for node in data['@graph']:
        if node.get('@type') == 'FAQPage':
            node['mainEntity'].insert(2, {'@type': 'Question', 'name': t['q'].replace('\u00a0', ' '),
                'acceptedAnswer': {'@type': 'Answer', 'text': t['a'].replace('\u00a0', ' ')}})
    s = s[:m.start(1)] + json.dumps(data, ensure_ascii=False) + s[m.end(1):]
    p.write_text(s, encoding='utf-8')
    print('ok', name)
