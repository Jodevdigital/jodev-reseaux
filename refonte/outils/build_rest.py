# -*- coding: utf-8 -*-
"""Dernières pages au nouveau design : villes (Valenciennes, Hauts-de-France), EXCARRA Admin,
pages légales, pages merci. FR + EN. Lancer après en_pages.py."""
import os, re, io, contextlib, html as H
with contextlib.redirect_stdout(io.StringIO()):
    import build_pages as B
LIVE = B.LIVE
OLD = os.environ.get("OLD_SITE", "/tmp/bk/site")

def write(path, html):
    d = os.path.join(B.ROOT, path)
    os.makedirs(d, exist_ok=True)
    open(os.path.join(d, "index.html"), "w", encoding="utf-8").write(html)
    print("ok", path)

def noindex(html):  # pages merci : jamais dans Google (build_prod ne retire que "noindex, nofollow")
    return html.replace('<meta name="robots" content="noindex, nofollow">', '<meta name="robots" content="noindex, follow">')

def hero_en(crumb, h1, lede, extra=""):
    return B.hero(crumb, h1, lede, extra, lang="en")

def cta_en(t="Got a project in mind?", p="Describe what you need in a few lines. A clear answer and a free quote by email, within 24 hours.", btn="Get my free quote"):
    return B.cta(t, p, btn).replace('href="../contact/"', 'href="../contact/"')

# ---------------- Villes ----------------
body, ld = B.city("Valenciennes", "Valenciennois",
  '<span class="knot">Être trouvé</span> dans le Valenciennois.',
  "Valenciennes et son agglomération forment un bassin à part entière : commerces du centre et de la place d’Armes, artisans, restaurants, entreprises liées à l’industrie et à l’université. Les clients y cherchent un prestataire proche, pas forcément à Lille. Une page qui parle de Valenciennes et des communes voisines aide Google à vous associer à votre vraie zone de clientèle.",
  '<span class="knot">À une demi-heure</span> de Valenciennes.',
  "JoDev Digital est installé à Caudry, à une trentaine de minutes de Valenciennes. Le projet avance par étapes, validées par email, et on peut se rencontrer sur place si besoin. Pour démarrer, décrivez votre activité à <a href=\"mailto:contact@jodevdigital.com\">contact@jodevdigital.com</a> : vous recevez une réponse et un devis gratuit.",
  [("Artisan.","Zones d’intervention, galerie de chantiers et formulaire de devis."),("Restaurant ou traiteur.","Carte en ligne, photos, horaires et avis Google."),("PME.","Site multi-pages, pages services détaillées et maintenance mensuelle.")],
  ["Valenciennes","Anzin","Marly","Saint-Saulve","Onnaing","Denain","Trith-Saint-Léger","Raismes","Bruay-sur-l’Escaut","Saint-Amand-les-Eaux","Condé-sur-l’Escaut","Aulnoy-lez-Valenciennes","Famars"],
  "« plombier Valenciennes », « restaurant Valenciennes », « coiffeur Anzin »",
  [("Intervenez-vous à Valenciennes&nbsp;?","Oui. JoDev Digital accompagne les entreprises de Valenciennes et du Valenciennois, à distance ou sur place."),("Quel type de site créer pour une activité locale&nbsp;?","Le plus efficace est souvent un site vitrine rapide avec pages services, avis, photos, formulaire, WhatsApp, carte et contenu local clair."),("Peut-on viser Google avec une page locale&nbsp;?","Oui, si la page apporte une vraie information locale, présente vos services, répond aux questions des clients et s’intègre dans des liens internes cohérents.")],
  [("Caudry","../creation-site-web-caudry/"),("Cambrai","../creation-site-web-cambrai/"),("Hauts-de-France","../creation-site-web-hauts-de-france/")])
html = B.page("creation-site-web-valenciennes", "Création de site internet à Valenciennes | JoDev Digital",
  "Création de site internet à Valenciennes et dans le Valenciennois : site vitrine, site restaurant, référencement local, par une agence web basée à Caudry. Devis gratuit sous 24 h.",
  "/creation-site-web-valenciennes", None, "Site web Valenciennes", body, ld)
write("creation-site-web-valenciennes", html)

body, ld = B.city("@HDF@", "Nord",
  '<span class="knot">Toute la région</span>, à distance.',
  "Des Flandres au Hainaut, de la métropole lilloise à l’Artois, à la Côte d’Opale ou à la Somme, les Hauts-de-France regroupent des réalités très différentes. Un commerce d’Arras, un artisan de Dunkerque ou un restaurant d’Amiens n’ont pas les mêmes clients, mais ils ont le même besoin : être trouvés par les gens de leur secteur.",
  '<span class="knot">Basés</span> dans le Cambrésis.',
  "JoDev Digital est installé à Caudry, au centre de la région. Le travail se fait à distance : échanges par email, maquette en ligne à valider, puis mise en ligne. Vous suivez l’avancement sans vous déplacer. Pour démarrer, écrivez à <a href=\"mailto:contact@jodevdigital.com\">contact@jodevdigital.com</a>.",
  [("Site vitrine avec pages locales.","Une page pour chaque ville où vous intervenez."),("Application web ou CRM.","Suivre vos clients, vos devis et vos équipes au même endroit."),("Maintenance.","Un site rapide, à jour et protégé, sans vous occuper de la technique.")],
  ["Lille","Roubaix","Tourcoing","Arras","Amiens","Dunkerque","Calais","Boulogne-sur-Mer","Valenciennes","Douai","Lens","Béthune","Cambrai","Caudry","Maubeuge","Saint-Quentin"],
  "« site internet Lille », « agence web Arras », « création site Amiens »",
  [("Travaillez-vous dans toute la région&nbsp;?","Oui. JoDev Digital accompagne des entreprises de tous les Hauts-de-France, à distance, et peut se déplacer dans le Cambrésis et le Valenciennois."),("Comment se passe un projet à distance&nbsp;?","Vous décrivez votre besoin par email, vous recevez une maquette en ligne à tester sur votre téléphone, vous demandez les retouches, puis le site est mis en ligne."),("Peut-on avoir une page par ville&nbsp;?","Oui, si chaque page apporte une vraie information locale. Des pages copiées-collées n’aident pas, ni vos clients ni Google.")],
  [("Caudry","../creation-site-web-caudry/"),("Cambrai","../creation-site-web-cambrai/"),("Valenciennes","../creation-site-web-valenciennes/")])
def hdf(s):
    s = s.replace("à <em>@HDF@</em>", "dans les <em>Hauts-de-France</em>")
    s = s.replace("entreprises de @HDF@ et du Nord", "entreprises de toute la région")
    s = s.replace("une entreprise à @HDF@", "une entreprise près de chez lui")
    s = s.replace("à @HDF@", "dans les Hauts-de-France").replace("Site web @HDF@", "Site web Hauts-de-France").replace("@HDF@", "Hauts-de-France")
    return s
body = hdf(body)
ld[1]["name"] = "Création de site internet dans les Hauts-de-France"
ld[1]["areaServed"] = [{"@type": "AdministrativeArea", "name": "Hauts-de-France"}] + ld[1]["areaServed"]
write("creation-site-web-hauts-de-france", B.page("creation-site-web-hauts-de-france",
  "Création de site internet dans les Hauts-de-France | JoDev Digital",
  "Création de site internet dans les Hauts-de-France : Lille, Arras, Amiens, Valenciennes, Cambrai. Site vitrine, application, référencement local. Agence web basée à Caudry. Devis gratuit.",
  "/creation-site-web-hauts-de-france", None, "Site web Hauts-de-France", body, ld))

# ---------------- EXCARRA Admin ----------------
SHOTS = [("tableau-de-bord", "Tableau de bord : alertes prioritaires et indicateurs en direct", "Dashboard: priority alerts and live indicators"),
         ("chiffre-affaires", "Chiffre d’affaires : commission, reversements et export CSV", "Revenue: commission, owner payouts and CSV export"),
         ("locations", "Locations : toutes les réservations, filtres et recherche", "Rentals: every booking, with filters and search"),
         ("paiements-stripe", "Stripe : solde, paiements et virements vers la banque", "Stripe: balance, payments and bank payouts")]
def excarra(lang, up):
    fr = lang == "fr"
    T = (lambda a, b: a if fr else b)
    shots = "".join(f'''<figure class="shot{' shot-wide' if i == 0 else ''}"><a href="{up}img/{f}.webp" class="case-shot" aria-label="{T('Agrandir','Enlarge')} : {H.escape(c if fr else e)}"><span class="case-bar"><i></i><i></i><i></i></span><img src="{up}img/{f}.webp" alt="EXCARRA Admin, {H.escape(c if fr else e)}" width="1200" height="690" loading="{'eager' if i == 0 else 'lazy'}" decoding="async"></a><figcaption><span>0{i+1}</span>{c if fr else e}</figcaption></figure>''' for i, (f, c, e) in enumerate(SHOTS))
    feats = [(T("Pilotage en direct", "Live overview"), T("Alertes sur les réservations sans réponse, le support en attente et les annonces à valider. Indicateurs sur 7 jours, 30 jours, 90 jours ou 12 mois.", "Alerts for unanswered bookings, pending support and listings to approve. Indicators over 7 days, 30 days, 90 days or 12 months.")),
             (T("Finances", "Finances"), T("Chiffre d’affaires, commission EXCARRA et sommes reversées aux propriétaires, par période. Suivi du compte Stripe et export CSV.", "Revenue, EXCARRA commission and owner payouts per period. Stripe account tracking and CSV export.")),
             (T("Opérations", "Operations"), T("Locations, annonces, comptes utilisateurs, vérification des pièces d’identité, support, comptes pros et offre Fleet.", "Rentals, listings, user accounts, ID document checks, support, pro accounts and the Fleet offer.")),
             (T("Équipe et sécurité", "Team and security"), T("File de travail personnelle, messages internes, rappels, calendrier et journal d’audit de chaque action.", "Personal work queue, internal messages, reminders, calendar and an audit log of every action."))]
    fh = "".join(f'<li><span class="feat-n">0{i+1}</span><h3>{a}</h3><p>{b}</p></li>' for i, (a, b) in enumerate(feats))
    chips = "".join(f"<li>{x}</li>" for x in (["Logiciel Windows", "Tableau de bord", "Paiements Stripe", "Sur mesure"] if fr else ["Windows software", "Dashboard", "Stripe payments", "Custom-built"]))
    plat = "https://excarra.com/fr/" if fr else "https://excarra.com/en/"
    h = B.hero(T("EXCARRA Admin", "EXCARRA Admin"), T('Le logiciel qui fait tourner <em>EXCARRA</em>.', 'The software that runs <em>EXCARRA</em>.'),
        T("Un logiciel Windows conçu sur mesure pour piloter la plateforme de location EXCARRA : l’activité, les finances et les opérations réunies dans un seul outil.",
          "Custom Windows software built to run the EXCARRA rental platform: activity, finances and operations in a single tool."),
        f'\n    <ul class="phero-chips">{chips}</ul>\n    <div class="phero-btns"><a class="btn btn-light" href="../contact/">{T("Demander un logiciel sur mesure", "Ask for custom software")}</a><a class="link link-light" href="{plat}" target="_blank" rel="noreferrer">{T("Voir la plateforme EXCARRA", "Visit the EXCARRA platform")}</a></div>', lang=lang)
    return h + f'''
<section class="local need">
  <div class="local-in">
    <div><h2 class="h2">{T('<span class="knot">Le besoin</span>', '<span class="knot">The need</span>')}</h2></div>
    <div><p>{T("EXCARRA met en relation des loueurs, particuliers et professionnels, avec des conducteurs. Chaque jour, l’équipe doit répondre aux réservations, valider les annonces, vérifier les pièces d’identité, traiter le support et suivre les paiements.", "EXCARRA connects owners, private and professional, with drivers. Every day the team answers bookings, approves listings, checks ID documents, handles support and tracks payments.")}</p>
    <p>{T("L’objectif : tout voir et tout traiter depuis un seul écran, sans jongler entre le back-office du site, le compte Stripe et des tableurs.", "The goal: see and handle everything from one screen, instead of juggling the website back office, the Stripe account and spreadsheets.")}</p></div>
  </div>
</section>
<section class="plans svc" aria-labelledby="shots-h">
  <div class="sec-head"><h2 id="shots-h" class="h2">{T('Aperçu du logiciel', 'Inside the software')}</h2><p>{T("Captures réalisées avec des données de démonstration.", "Screenshots taken with demo data.")}</p></div>
  <div class="shots">{shots}</div>
</section>
<section class="plans svc" aria-labelledby="feat-h">
  <div class="sec-head"><h2 id="feat-h" class="h2">{T('Fonctions clés', 'Key features')}</h2><p>{T("Quatre espaces, pensés pour le travail réel de l’équipe.", "Four areas, built around the team’s real daily work.")}</p></div>
  <ul class="feats">{fh}</ul>
</section>
{B.cta(T("Un outil de gestion pour votre activité&nbsp;?", "A management tool for your business?"), T("Logiciels et tableaux de bord sur mesure, reliés aux outils que vous utilisez déjà. Devis gratuit par email, sous 24 h.", "Custom software and dashboards, connected to the tools you already use. Free quote by email, within 24 hours."), T("Parler de mon projet", "Talk about my project"))}'''

def soft_ld(lang):
    return [{"@type": "SoftwareApplication", "name": "EXCARRA Admin", "operatingSystem": "Windows", "applicationCategory": "BusinessApplication",
             "creator": {"@id": LIVE + "/#localbusiness"}, "description": "Logiciel de gestion sur mesure de la plateforme de location EXCARRA." if lang == "fr" else "Custom management software for the EXCARRA rental platform."}]
write("excarra-admin", B.page("excarra-admin", "EXCARRA Admin, logiciel de gestion sur mesure | JoDev Digital",
  "Étude de cas : EXCARRA Admin, le logiciel Windows conçu par JoDev Digital pour piloter la plateforme de location EXCARRA (chiffre d’affaires, locations, paiements Stripe, vérifications).",
  "/excarra-admin", None, "EXCARRA Admin", excarra("fr", "../"), soft_ld("fr"), current="realisations"))
write("en/excarra-admin", B.page("excarra-admin", "EXCARRA Admin, custom management software | JoDev Digital",
  "Case study: EXCARRA Admin, the Windows software built by JoDev Digital to run the EXCARRA rental platform (revenue, rentals, Stripe payments, ID checks).",
  "/en/excarra-admin", None, "EXCARRA Admin", excarra("en", "../../").replace('href="../contact/"', 'href="../contact/"'), soft_ld("en"), current="realisations", lang="en", depth=2, alt_path="/excarra-admin"))

# ---------------- Pages légales ----------------
def slugify(t):
    t = re.sub(r"^\d+\.\s*", "", H.unescape(re.sub(r"<[^>]+>", "", t))).lower()
    t = t.translate(str.maketrans("àâäéèêëîïôöùûüç’'", "aaaeeeeiioouuuc--"))
    return re.sub(r"[^a-z0-9]+", "-", t).strip("-")

def legal_body(src, lang, crumb, h1, lede):
    s = open(os.path.join(OLD, src), encoding="utf-8").read()
    m = re.search(r'<div class="(?:legal|terms)-content">', s)
    c = s[m.end():]
    c = c[:c.rindex("</div>", 0, c.index("</section>"))]
    c = re.sub(r"\s+", " ", c).strip()
    heads = re.findall(r"<h3>(.*?)</h3>", c)
    c = re.sub(r"<h3>(.*?)</h3>", lambda m: f'<h2 id="{slugify(m.group(1))}">{m.group(1)}</h2>', c)
    c = c.replace("<article>", '<article class="legal-art">').replace("<br/>", "<br>").replace(" </p>", "</p>").replace("<p> ", "<p>").replace('<p class="terms-intro">', '<p class="legal-intro">')
    toc = ""
    if len(heads) > 5:
        toc = '<nav class="legal-toc" aria-label="%s"><p>%s</p><ol>%s</ol></nav>' % (
            "Sommaire" if lang == "fr" else "Contents", "Sommaire" if lang == "fr" else "Contents",
            "".join(f'<li><a href="#{slugify(h)}">{re.sub(r"^\d+\.\s*", "", h)}</a></li>' for h in heads))
    return B.hero(crumb, h1, lede, lang=lang) + f'''
<section class="legal">
  <div class="legal-in">{toc}<div class="legal-text">{c}</div></div>
</section>'''

LEG = [
 ("mentions-legales", "en/legal-notice", "mentions-legales.html", "en/legal-notice.html",
  ("Mentions légales | JoDev Digital", "Mentions légales du site jodevdigital.com : éditeur, hébergeur, propriété intellectuelle et responsabilité.", "Mentions légales", 'Mentions <em>légales</em>.', "Qui édite ce site, où il est hébergé et ce que vous pouvez en faire."),
  ("Legal notice | JoDev Digital", "Legal notice for jodevdigital.com: publisher, hosting provider, intellectual property and liability.", "Legal notice", 'Legal <em>notice</em>.', "Who publishes this website, where it is hosted and how its content may be used.")),
 ("cgv", "en/terms", "cgv.html", "en/terms.html",
  ("Conditions générales de vente | JoDev Digital", "Conditions générales de vente de JoDev Digital : prestations, devis, paiement, délais, propriété intellectuelle, rétractation et résiliation.", "CGV", 'Conditions générales de <em>vente</em>.', "Les règles qui encadrent nos devis, nos prestations et nos abonnements."),
  ("Terms and conditions | JoDev Digital", "JoDev Digital terms and conditions: services, quotes, payment, timelines, intellectual property, withdrawal and termination.", "Terms", 'Terms and <em>conditions</em>.', "The rules that apply to our quotes, services and subscriptions.")),
 ("confidentialite", "en/privacy", "confidentialite.html", "en/privacy.html",
  ("Politique de confidentialité | JoDev Digital", "Politique de confidentialité de JoDev Digital : données collectées, finalités, durée de conservation, cookies et vos droits (RGPD).", "Confidentialité", 'Politique de <em>confidentialité</em>.', "Quelles données nous recevons, pourquoi, combien de temps, et comment exercer vos droits."),
  ("Privacy policy | JoDev Digital", "JoDev Digital privacy policy: data collected, purposes, retention, cookies and your rights (GDPR).", "Privacy", 'Privacy <em>policy</em>.', "What data we receive, why, for how long, and how to exercise your rights.")),
]
for fr_slug, en_slug, fr_src, en_src, F, E in LEG:
    t, d, cr, h1, le = F
    write(fr_slug, B.page(fr_slug, t, d, "/" + fr_slug, None, cr, legal_body(fr_src, "fr", cr, h1, le)))
    t, d, cr, h1, le = E
    write(en_slug, B.page(en_slug[3:], t, d, "/" + en_slug, None, cr, legal_body(en_src, "en", cr, h1, le), lang="en", depth=2, alt_path="/" + fr_slug))

# ---------------- Merci ----------------
def merci(lang):
    fr = lang == "fr"
    T = (lambda a, b: a if fr else b)
    steps = [(T("Nous lisons votre demande", "We read your request"), T("Votre activité, votre objectif et la solution la plus adaptée.", "Your business, your goal and the solution that fits best.")),
             (T("Vous recevez une réponse", "You get an answer"), T("Par email, sous 24 h ouvrées, avec les premières priorités et la prochaine étape.", "By email, within 24 business hours, with the first priorities and the next step.")),
             (T("Un devis clair", "A clear quote"), T("Si le projet vous convient, un devis simple et précis avant tout démarrage.", "If the project suits you, a simple, precise quote before any work starts."))]
    st = "".join(f"<li><strong>{a}</strong><p>{b}</p></li>" for a, b in steps)
    home = "../"
    return B.hero(T("Demande envoyée", "Request sent"), T('Message <em>reçu</em>.', 'Message <em>received</em>.'),
        T("Merci. Votre demande est bien arrivée chez JoDev Digital, et une vraie personne va la lire.", "Thank you. Your request has reached JoDev Digital, and a real person is going to read it."), lang=lang) + f'''
<section class="plans svc thanks" aria-labelledby="next-h">
  <div class="sec-head"><h2 id="next-h" class="h2">{T("La suite", "What happens next")}</h2><p>{T("Un oubli, une photo ou une capture à ajouter&nbsp;? Écrivez simplement à", "Forgot something, or want to add a photo or screenshot? Just write to")} <a class="link" href="mailto:contact@jodevdigital.com">contact@jodevdigital.com</a>.</p></div>
  <ol class="steps4 steps3">{st}</ol>
  <p class="zones-more">{T("En attendant", "Meanwhile")} : <a class="link" href="{home}realisations/">{T("nos réalisations", "our work")}</a><a class="link" href="{home}{T('tarifs/', 'pricing/')}">{T("nos tarifs", "our pricing")}</a><a class="link" href="{home}">{T("l’accueil", "home")}</a></p>
</section>'''
write("merci", noindex(B.page("merci", "Demande envoyée | JoDev Digital", "Votre demande a bien été envoyée à JoDev Digital.", "/merci", None, "Demande envoyée", merci("fr"))))
write("en/thank-you", noindex(B.page("thank-you", "Request sent | JoDev Digital", "Your request has been sent to JoDev Digital.", "/en/thank-you", None, "Request sent", merci("en"), lang="en", depth=2, alt_path="/merci")))
