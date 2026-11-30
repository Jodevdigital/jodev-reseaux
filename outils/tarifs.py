# Met à jour les tarifs affichés (formules par abonnement approuvées le 2026-11-28).
import re, sys, os
src, dst = sys.argv[1], sys.argv[2]
def rd(f):
    p = os.path.join(dst, f)
    return open(p if os.path.exists(p) else os.path.join(src, f), encoding='utf-8').read()
def wr(f, s):
    p = os.path.join(dst, f); os.makedirs(os.path.dirname(p), exist_ok=True); open(p, 'w', encoding='utf-8').write(s)
def rep(s, a, b, f):
    if a not in s: raise SystemExit(f'[{f}] introuvable: {a[:90]}')
    return s.replace(a, b, 1)

# ---- Tarifs FR
f = 'tarifs.html'; s = rd(f)
old = re.search(r'<p class="section-kicker">Formules mensuelles</p>.*?</ul>', s, re.S).group(0)
new = ('<p class="section-kicker">Formules mensuelles</p>\n<h2>Votre site tout compris, sans gros investissement</h2>\n</div>\n'
 '<div class="pricing-grid">\n'
 '<div class="pricing-plan">\n<h3>Formule Site</h3>\n<p class="pricing-amount">59&nbsp;€/mois*</p>\n'
 '<p>Site jusqu’à 5 pages, hébergement, nom de domaine, fiche Google et mises à jour.</p>\n</div>\n'
 '<div class="pricing-plan">\n<h3>Formule Réservation</h3>\n<p class="pricing-amount">89&nbsp;€/mois*</p>\n'
 '<p>Tout le contenu de la Formule Site, plus la réservation ou la commande en ligne.</p>\n</div>\n'
 '<div class="pricing-plan">\n<h3>Logiciels JoDev</h3>\n<p class="pricing-amount">+15&nbsp;€/mois</p>\n'
 '<p>Pack Fidélité ou Prise de rendez-vous avec votre site JoDev (25&nbsp;€/mois sans site).</p>\n</div>\n'
 '</div>\n<ul class="pricing-list">\n'
 '<li>* Prix indicatifs : le tarif final est fixé sur devis gratuit, selon votre projet</li>\n'
 '<li>Frais de mise en service : de 0 à 150 €</li>\n'
 '<li>Jusqu’à 1 heure de modifications par mois incluse (textes, photos, prix, horaires)</li>\n'
 '<li>Engagement 12 mois, puis sans engagement</li>\n'
 '<li>Site livré en 3 semaines environ après réception de vos contenus</li>\n</ul>')
s = s.replace(old, new, 1)
s = rep(s, '<p class="section-kicker">Sites web</p>\n<h2>Création et refonte de site web</h2>',
        '<p class="section-kicker">Sites web à l’achat</p>\n<h2>Vous préférez acheter votre site ?</h2>', f)
s = s.replace('<div class="pricing-row"><span>Hébergement seul</span><strong>à partir de 15 €/mois</strong></div>', '')
wr(f, s)

# ---- Tarifs EN (mêmes formules, en euros)
f = 'en/pricing.html'; s = rd(f)
old = re.search(r'<p class="section-kicker">Monthly plans</p>.*?</ul>', s, re.S).group(0)
new = ('<p class="section-kicker">Monthly plans</p>\n              <h2>Your website, all included</h2>\n            </div>\n'
 '            <div class="pricing-grid">\n'
 '              <div class="pricing-plan">\n                <h3>Website plan</h3>\n                <p class="pricing-amount">59&nbsp;&euro;/month*</p>\n'
 '                <p>Showcase site up to 5 pages, hosting, domain name, https, Google profile and monthly updates.</p>\n              </div>\n'
 '              <div class="pricing-plan">\n                <h3>Booking plan</h3>\n                <p class="pricing-amount">89&nbsp;&euro;/month*</p>\n'
 '                <p>Everything in the Website plan, plus online booking or ordering.</p>\n              </div>\n'
 '              <div class="pricing-plan">\n                <h3>JoDev software</h3>\n                <p class="pricing-amount">+15&nbsp;&euro;/month</p>\n'
 '                <p>Loyalty Pack or Appointment booking with your JoDev website (25&nbsp;&euro;/month on its own).</p>\n              </div>\n'
 '            </div>\n            <ul class="pricing-list">\n'
 '              <li>* Guide prices: the final price is set in a free quote, based on your project</li>\n'
 '              <li>Setup fee: 0 to 150&nbsp;&euro;</li>\n'
 '              <li>Up to 1 hour of edits per month included</li>\n'
 '              <li>12-month commitment, then month to month</li>\n'
 '              <li>Site delivered in about 3 weeks once we have your content</li>\n            </ul>')
s = s.replace(old, new, 1)
s = re.sub(r'\s*<div class="pricing-row"><span>Hosting only</span><strong>from 15&nbsp;&euro;/month</strong></div>', '', s)
wr(f, s)

# ---- Accueil
f = 'index.html'; s = rd(f)
s = rep(s, '<a href="/tarifs">Site vitrine d&egrave;s 599&nbsp;&euro;</a>', '<a href="/tarifs">Site vitrine en abonnement mensuel</a>', f)
s = rep(s, 'Une landing page commence &agrave; 299&nbsp;&euro;, un site vitrine professionnel &agrave; 599&nbsp;&euro;. Le prix final d&eacute;pend du nombre de pages, des contenus, du design et des fonctionnalit&eacute;s.',
        'Un site vitrine tout compris (h&eacute;bergement, nom de domaine, mises &agrave; jour) co&ucirc;te environ 59&nbsp;&euro; par mois, ou 89&nbsp;&euro; par mois avec r&eacute;servation en ligne. Vous pouvez aussi acheter votre site. Ces prix sont indicatifs : le tarif final est fix&eacute; sur devis gratuit, selon votre projet.', f)
s = s.replace('Une landing page commence à 299 €, un site vitrine professionnel à 599 €. Le prix final dépend du nombre de pages, des contenus, du design et des fonctionnalités.',
              'Un site vitrine tout compris (hébergement, nom de domaine, mises à jour) coûte environ 59 € par mois, ou 89 € par mois avec réservation en ligne. Vous pouvez aussi acheter votre site. Ces prix sont indicatifs : le tarif final est fixé sur devis gratuit, selon votre projet.')
wr(f, s)

# ---- Pages villes
for f in [x for x in os.listdir(src) if x.startswith('creation-site-web-')]:
    s = rd(f)
    s = s.replace('Tarifs indicatifs : landing page dès 299 €, site vitrine dès 599 €, maintenance dès 39 €/mois.',
                  'Tarifs indicatifs : site vitrine tout compris autour de 59 €/mois (hébergement et mises à jour inclus), 89 €/mois avec réservation en ligne. Prix final sur devis gratuit.')
    wr(f, s)
print('ok')
