# -*- coding: utf-8 -*-
"""Build en/index.html from index.html (English version of the redesign homepage)."""
import re, json, os
ROOT = os.path.join(os.path.dirname(__file__), "..", "apercu-refonte")

T = {
"Création de site internet à Caudry et Cambrai | JoDev Digital": "Websites, mobile apps and custom software in France | JoDev Digital",
"Aller au contenu": "Skip to content",
"Offre de Noël": "Christmas offer",
"−30 % sur la création de site ou d'application, −20 % sur les abonnements d'un an, pour toute demande avant le 31 décembre.": "−30% on website or app creation, −20% on one-year subscriptions, for any request before 31 December.",
"−30 % création, −20 % abonnements": "−30% creation, −20% subscriptions",
"En profiter": "Get the offer",
"Expertises": "Expertise",
"Réalisations": "Work",
"Offres et tarifs": "Offers and pricing",
"Méthode": "Process",
"Avis": "Reviews",
"Demander un devis": "Get a quote",
"Contact": "Contact",
"English": "Français",
"Sites web,": "Websites,",
"applications mobiles": "mobile apps",
"et logiciels": "and software,",
"sur mesure.": "made to measure.",
"Disponible pour de nouveaux projets": "Available for new projects",
"Du site d'un commerce de Caudry au logiciel qui pilote une plateforme de location, nous concevons, développons et faisons vivre les outils numériques des entreprises.": "From a local shop's website to the software that runs a rental platform, we design, build and look after the digital tools businesses rely on.",
"Votre adresse email": "Your email address",
"Recevoir mon devis gratuit": "Get my free quote",
"Réponse par email sous 24 h, sans engagement.": "Email reply within 24 hours, no commitment.",
"5,0 sur Google": "5.0 on Google",
", 12 avis clients": ", 12 client reviews",
"Logiciel Windows": "Windows software",
"Site web": "Website",
"Application mobile": "Mobile app",
"Ils nous font confiance": "They trust us",
"Trois métiers,": "Three crafts,",
"un seul interlocuteur.": "one point of contact.",
"Pas de sous-traitance en cascade. La même équipe conçoit, code, met en ligne et assure le suivi, que vous ayez besoin d'un site, d'une application ou d'un logiciel.": "No chain of subcontractors. The same team designs, codes, launches and maintains your project, whether you need a website, an app or software.",
"RDV": "BOOKING",
"Nouvelle réservation": "New booking",
"Camille D. · mer. 2 déc., 16:30": "Camille D. · Wed 2 Dec, 4:30 pm",
"démo": "demo",
"Sites web": "Websites",
"Un site qui vend pour vous, même quand vous êtes fermé.": "A website that sells for you, even when you're closed.",
"Sites vitrines, sites avec réservation ou commande en ligne, boutiques et refontes. Rapides, pensés pour le téléphone et préparés pour Google dès le premier jour.": "Business websites, sites with online booking or ordering, shops and redesigns. Fast, built for phones and ready for Google from day one.",
"Site vitrine et site multi-pages": "Business website, single or multi-page",
"Réservation, commande, e-commerce": "Booking, ordering, e-commerce",
"Référencement local Caudry, Cambrai": "Local SEO on Google",
"Hébergement et mises à jour inclus": "Hosting and updates included",
"Voir les sites réalisés": "See our websites",
"Création de site web": "Website creation",
"Applications mobiles": "Mobile apps",
"Une application dans la poche de vos clients.": "An app in your customers' pocket.",
"Applications pour iPhone et Android, et applications web qui s'installent sur l'écran d'accueil. Carte de fidélité, prise de rendez-vous, espace client, commandes.": "iPhone and Android apps, plus web apps that install on the home screen. Loyalty cards, appointment booking, customer areas, orders.",
"Application iPhone et Android": "iPhone and Android app",
"Carte de fidélité et avis Google": "Loyalty card and Google reviews",
"Rendez-vous avec rappel automatique": "Appointments with automatic reminders",
"Espace client et notifications": "Customer area and notifications",
"Essayer Pack Fidélité": "Try Pack Fidélité",
"Essayer la prise de rendez-vous": "Try appointment booking",
"Application mobile sur mesure": "Custom mobile app",
"Logiciels sur mesure": "Custom software",
"Le logiciel qui fait le travail répétitif à votre place.": "Software that does the repetitive work for you.",
"Logiciels Windows, CRM et tableaux de bord construits autour de votre façon de travailler. Chiffre d'affaires, clients, réservations, paiements : tout réuni au même endroit.": "Windows software, CRMs and dashboards built around the way you work. Revenue, customers, bookings, payments: all in one place.",
"Logiciel Windows sur mesure": "Custom Windows software",
"CRM et gestion des clients": "CRM and customer management",
"Tableaux de bord et statistiques": "Dashboards and statistics",
"Paiements Stripe, exports, automatisations": "Stripe payments, exports, automation",
"Découvrir EXCARRA Admin": "Discover EXCARRA Admin",
"CRM sur mesure": "Custom CRM",
"Et aussi : référencement Google, hébergement et maintenance, Reels pour vos réseaux sociaux,": "Also: Google SEO, hosting and maintenance, Reels for your social media,",
"audit gratuit de votre site": "a free audit of your website",
"projets en ligne, sites et logiciels": "live projects, websites and software",
"24 h": "24 h",
"pour recevoir votre devis par email": "to receive your quote by email",
"sur Google, 12 avis clients": "on Google, 12 client reviews",
"métiers, un seul interlocuteur": "crafts, one point of contact",
"Des projets réels, en ligne et utilisés tous les jours.": "Real projects, live and used every day.",
"Pas de modèles achetés ni de démos inventées. Chaque projet a été conçu pour un vrai client, qui s'en sert tous les jours.": "No bought templates, no made-up demos. Every project was built for a real client who uses it every day.",
"Site vitrine": "Business website",
"Restaurant, Caudry": "Restaurant, Caudry",
"Carte, commande par WhatsApp en un clic, référencement local.": "Menu, one-tap WhatsApp ordering, local SEO.",
"Traiteur et marchés de Noël": "Caterer and Christmas markets",
"Galerie, catalogue, coffrets CSE et demande de devis.": "Gallery, catalogue, corporate gift boxes and quote requests.",
"Site immersif": "Immersive website",
"Conseillère en parfums": "Fragrance advisor",
"Récit animé au défilement, univers olfactifs, accès boutique.": "Scroll-animated story, scent families, shop access.",
"Plateforme web": "Web platform",
"Location de véhicules": "Vehicle rental",
"Recherche, réservation, paiement, espace membre, assistant en 10 langues.": "Search, booking, payment, member area, assistant in 10 languages.",
"Logiciel sur mesure": "Custom software",
"Chiffre d'affaires, locations, paiements Stripe et support réunis.": "Revenue, rentals, Stripe payments and support in one place.",
"Site multilingue": "Multilingual website",
"Jeu vidéo, projet maison": "Video game, in-house project",
"Site officiel traduit en 11 langues, carte interactive, bande-son.": "Official site in 11 languages, interactive map, soundtrack.",
"Toutes nos réalisations": "All our work",
"Voir la page": "View page",
"La carte.": "The menu.",
"Des prix clairs, affichés.": "Clear prices, on display.",
"Un site tout compris pour un petit prix chaque mois, ou un projet acheté une fois pour toutes. Le tarif final est toujours fixé sur devis gratuit.": "An all-inclusive website for a small monthly price, or a project you buy once and own. The final price is always set in a free quote.",
"Site vitrine tout compris": "All-inclusive business website",
"Hébergement, nom de domaine, mises à jour": "Hosting, domain name, updates",
"/mois*": "/month*",
"Site avec réservation en ligne": "Website with online booking",
"Rendez-vous ou commandes, rappels par email": "Appointments or orders, email reminders",
"Site acheté une fois": "Website bought once",
"Il vous appartient": "You own it",
"dès": "from",
"Boutique en ligne": "Online shop",
"Applications et logiciels": "Apps and software",
"Application web sur mesure": "Custom web app",
"iPhone et Android": "iPhone and Android",
"CRM et logiciel Windows": "CRM and Windows software",
"Pack Fidélité ou Rendez-vous": "Pack Fidélité or Booking",
"15 €/mois avec un site JoDev Digital": "€15/month with a JoDev Digital website",
"Visibilité": "Visibility",
"Audit de votre site": "Audit of your website",
"20 points vérifiés, rapport par email": "20 checkpoints, report by email",
"offert": "free",
"Reels clés en main": "Done-for-you Reels",
"Vidéos prêtes à publier": "Videos ready to post",
"Référencement local Google": "Local Google SEO",
"sur devis": "on quote",
"Refonte d'un site existant": "Redesign of an existing website",
"Voir tous les tarifs": "See all prices",
"* Prix indicatifs, tarif final sur devis. Abonnements sur 12 mois, puis sans engagement. Frais de mise en service de 0 à 150 €.": "* Indicative prices, final price on quote. 12-month subscriptions, then no commitment. Setup fee from €0 to €150.",
"Trois étapes,": "Three steps,",
"et votre projet est en ligne.": "and your project is live.",
"Sous 24 h": "Within 24 hours",
"On parle de votre projet": "We talk about your project",
"Par email, à votre rythme. Vos clients, vos besoins, ce qui doit changer. Vous recevez un devis clair et gratuit.": "By email, at your own pace. Your customers, your needs, what has to change. You receive a clear, free quote.",
"En 3 semaines environ": "In about 3 weeks",
"Nous créons, vous validez": "We build, you approve",
"Une première version avec vos vraies photos et vos vrais textes, à tester sur votre téléphone. On ajuste jusqu'à ce qu'elle vous ressemble.": "A first version with your real photos and texts, to test on your phone. We adjust it until it feels like you.",
"Chaque mois": "Every month",
"Nous nous occupons du reste": "We take care of the rest",
"Mise en ligne, hébergement, sécurité, Google et petites modifications. Vous, vous gérez votre activité.": "Launch, hosting, security, Google and small changes. You focus on running your business.",
"Avis Google": "Google reviews",
"Avis Google de nos clients": "Our clients' Google reviews",
"12 avis, tous à 5 étoiles, sur notre fiche Google.": "12 reviews, all 5 stars, on our Google profile.",
"Voir sur Google": "See on Google",
"Laisser un avis": "Leave a review",
"Avis Google, mai 2026": "Google review, May 2026",
"mai 2026": "May 2026",
"juin 2026": "June 2026",
"5 étoiles sur 5": "5 out of 5 stars",
"Lire la suite": "Read more",
"Traduit de l’anglais par Google": "Original review in English",
"Vos questions, nos réponses.": "Your questions, answered.",
"Combien coûte un site professionnel": "How much does a professional website cost",
"Un site vitrine tout compris coûte environ 59 € par mois, ou 89 € par mois avec la réservation en ligne. Vous pouvez aussi l'acheter, à partir de 599 €. Le prix final est fixé sur devis gratuit, selon votre projet.": "An all-inclusive business website costs about €59 per month, or €89 per month with online booking. You can also buy it outright, from €599. The final price is set in a free quote, based on your project.",
"Combien de temps faut-il pour être en ligne": "How long does it take to go live",
"Environ trois semaines après réception de vos textes et photos. Nous pouvons vous aider à les préparer.": "About three weeks after we receive your texts and photos. We can help you prepare them.",
"Que se passe-t-il après la mise en ligne": "What happens after launch",
"Avec l'abonnement, nous gardons votre site rapide, sécurisé et à jour, et nous faisons vos petites modifications chaque mois (horaires, photos, textes).": "With the subscription, we keep your website fast, secure and up to date, and we make your small changes every month (opening hours, photos, texts).",
"Créez-vous aussi des applications et des logiciels": "Do you also build apps and software",
"Oui. Applications pour iPhone et Android, applications web, logiciels Windows, CRM et tableaux de bord. Par exemple EXCARRA Admin, le logiciel qui pilote la plateforme de location EXCARRA. Chaque projet commence par un devis gratuit.": "Yes. iPhone and Android apps, web apps, Windows software, CRMs and dashboards. For example EXCARRA Admin, the software that runs the EXCARRA rental platform. Every project starts with a free quote.",
"Mon site sera-t-il visible sur Google": "Will my website show up on Google",
"Oui. Chaque site est préparé pour Google dès le départ : titres, descriptions, vitesse, affichage mobile et fiche d'établissement. Pour aller plus loin, nous proposons un accompagnement en référencement local.": "Yes. Every website is prepared for Google from the start: titles, descriptions, speed, mobile display and business profile. To go further, we offer local SEO support.",
"Intervenez-vous à Caudry et à Cambrai": "Do you work with clients outside France",
"Oui. Nous sommes basés à Caudry et nous accompagnons les commerces, artisans et PME de Caudry, Cambrai, Le Cateau-Cambrésis, Solesmes, Valenciennes et de tout le Cambrésis. Nous travaillons aussi à distance, partout en France.": "Yes. We are based in Caudry, in northern France, and we work remotely with businesses everywhere, in French or in English. Everything happens by email, at your own pace.",
"Parlons de": "Let's talk about",
"votre projet.": "your project.",
"Décrivez votre besoin en quelques lignes. Vous recevez une réponse claire et un devis gratuit par email, sous 24 h.": "Describe what you need in a few lines. You'll get a clear answer and a free quote by email within 24 hours.",
"Ou sur": "Or on",
"Nom ou entreprise": "Name or company",
"Email": "Email",
"Votre projet": "Your project",
"Site avec réservation": "Website with booking",
"Logiciel sur mesure / CRM": "Custom software / CRM",
"Application web": "Web app",
"Audit gratuit de mon site": "Free audit of my website",
"Reels pour mes réseaux": "Reels for my social media",
"SEO local": "Local SEO",
"Autre demande": "Other request",
"Votre besoin": "What you need",
"Envoyer ma demande": "Send my request",
"Tarifs": "Pricing",
"Audit gratuit": "Free audit",
"Site web Caudry": "Website Caudry",
"Site web Cambrai": "Website Cambrai",
"Agence web basée à Caudry. Nous créons sites internet, applications et logiciels pour les entreprises de": "Web studio based in Caudry, France. We build websites, apps and software for businesses in",
"et de tous les": "and across",
"© 2026 JoDev Digital, Caudry": "© 2026 JoDev Digital, Caudry, France",
"Mentions légales": "Legal notice",
"CGV": "Terms",
"Confidentialité": "Privacy",
}
A = {
"JoDev Digital, accueil": "JoDev Digital, home",
"Navigation principale": "Main navigation",
"Langue": "Language",
"Ouvrir le menu": "Open menu",
"Trois exemples réels : un logiciel Windows, un site web et deux applications mobiles": "Three real examples: Windows software, a website and two mobile apps",
"Logiciel Windows EXCARRA Admin : tableau de bord": "EXCARRA Admin Windows software: dashboard",
"Site web de Nadine Brusselle": "Nadine Brusselle's website",
"Application de prise de rendez-vous": "Appointment booking app",
"Application Pack Fidélité sur téléphone": "Pack Fidélité app on a phone",
"Site du restaurant AdGraille": "AdGraille restaurant website",
"Application Pack Fidélité": "Pack Fidélité app",
"Logiciel EXCARRA Admin : chiffre d'affaires": "EXCARRA Admin software: revenue",
"JoDev Digital en chiffres": "JoDev Digital in figures",
"Votre activité, ce que vous attendez du site…": "Your business, what you expect from the project…",
"Pied de page": "Footer",
"Votre adresse email": "Your email address",
"Nous écrire sur WhatsApp": "Message us on WhatsApp",
"5 étoiles sur 5": "5 out of 5 stars",
"JoDev Digital, sites web, applications mobiles et logiciels sur mesure à Caudry": "JoDev Digital, websites, mobile apps and custom software",
}
DESC = "Websites, mobile apps and custom software for small businesses, made in France. Rated 5.0 on Google, free quote by email within 24 hours."
TITLE = T["Création de site internet à Caudry et Cambrai | JoDev Digital"]

ERICA = "I avail the service of Jodev Digital to help my growing business and I'm surprise to there efficient service, they're easy to talk and they manage to reach my expectation. So I highly recommend Jodev Digital especifically if you guys want an assistant in making websites, QR code for online payment and other services that they offer. You guys can try Jodev Digital if you want a high quality and convenient services from them."
NOTE = '<p class="r-note">Translated from French</p>'

R = [
 ("«&nbsp;Excellente expérience avec JoDev Digital&nbsp;! Équipe professionnelle, réactive et à l’écoute. Mon site a été réalisé rapidement avec un design moderne et optimisé. Très bon suivi et excellente communication tout au long du projet.&nbsp;»",
  "“An excellent experience with JoDev Digital! A professional, responsive team that really listens. My website was delivered quickly with a modern, optimised design. Great follow-up and excellent communication throughout the project.”"),
 ("<span>Avis Google, mai 2026</span>", "<span>Google review, May 2026, translated from French</span>"),
 ("<p>Un immense merci à JoDev Digital pour leur travail exceptionnel ! De la conception à la mise en ligne, tout a été réalisé avec sérieux, réactivité et passion. Mon site internet dépasse largement mes attentes : design moderne, navigation fluide, rapidité, référencement optimisé et rendu parfaitement professionnel.</p><p>Ce qui fait vraiment la différence, c’est l’accompagnement humain. On se sent écouté, conseillé et accompagné à chaque étape. Rarement rencontré une entreprise aussi impliquée dans la réussite de ses clients.</p><p>Je recommande JoDev Digital les yeux fermés à toute personne souhaitant développer sa présence en ligne avec un partenaire de confiance. Une prestation 5 étoiles du début à la fin !</p></div>",
  "<p>A huge thank you to JoDev Digital for their exceptional work! From design to launch, everything was done with care, responsiveness and passion. My website goes far beyond my expectations: modern design, smooth navigation, speed, optimised SEO and a truly professional finish.</p><p>What really makes the difference is the human support. You feel listened to, advised and supported at every step. I have rarely met a company so invested in its clients' success.</p><p>I recommend JoDev Digital with my eyes closed to anyone who wants to grow their online presence with a partner they can trust. A 5-star service from start to finish!</p></div>" + NOTE),
 ("<p>Excellente expérience avec Joedev Digital ! Un developpeur professionnel, réactif et à l’écoute de mes besoins. Le travail réalisé était de grande qualité, avec un vrai souci du détail et du respect des délais. Grâce à ses conseils et son expertise, mon projet a pris une nouvelle dimension. Je recommande vivement Joedev Digital à toute personne cherchant un service digital sérieux et efficace.</p></div>",
  "<p>An excellent experience with Joedev Digital! A professional, responsive developer who listened to my needs. The work was of high quality, with real attention to detail and deadlines. Thanks to his advice and expertise, my project reached a new level. I highly recommend Joedev Digital to anyone looking for a reliable, effective digital service.</p></div>" + NOTE),
 ('</div><p class="r-note">Traduit de l’anglais par Google</p>', "</div>"),
 ("<p>Un grand merci pour le professionnalisme, le sérieux et la qualité du travail de JoDev Digital.</p><p>Je recommande vivement.</p></div>",
  "<p>Many thanks for JoDev Digital's professionalism, reliability and quality of work.</p><p>Highly recommended.</p></div>" + NOTE),
 ("<p>Personne serieuse a l'ecoute je recommande</p></div>", "<p>A reliable person who listens, I recommend.</p></div>" + NOTE),
 ("<p>Expérience au top</p></div>", "<p>A top experience.</p></div>" + NOTE),
]

# sub-page links (FR preview path -> EN preview path, relative to /en/)
LINKS = {
 "realisations/": "realisations/", "tarifs/": "pricing/", "contact/": "contact/",
 "creation-site-web/": "website-creation/", "site-vitrine/": "business-website/",
 "application-mobile/": "mobile-application/", "application-web/": "web-application/",
 "seo-local/": "local-seo/", "audit-site-gratuit/": "free-website-audit/",
 "reels-reseaux-sociaux/": "social-media-reels/",
 "crm-sur-mesure/": "../crm-sur-mesure/", "maintenance-site-web/": "../maintenance-site-web/",
 "creation-site-web-caudry/": "../creation-site-web-caudry/", "creation-site-web-cambrai/": "../creation-site-web-cambrai/",
 "creation-site-web-valenciennes/": "../creation-site-web-valenciennes/", "creation-site-web-hauts-de-france/": "../creation-site-web-hauts-de-france/",
}

def build():
    s = open(os.path.join(ROOT, "index.html"), encoding="utf-8").read()
    # head
    s = s.replace('<html lang="fr"', '<html lang="en"', 1)
    s = re.sub(r'<meta name="description" content="[^"]*">', '<meta name="description" content="%s">' % DESC, s)
    s = re.sub(r'(<meta (?:property|name)="(?:og|twitter):description" content=")[^"]*', r'\g<1>' + DESC, s)
    s = re.sub(r'(<meta (?:property|name)="(?:og|twitter):title" content=")[^"]*', r'\g<1>' + TITLE, s)
    s = s.replace('content="fr_FR"', 'content="en_GB"')
    s = s.replace('<link rel="canonical" href="https://jodevdigital.com/">', '<link rel="canonical" href="https://jodevdigital.com/en/">')
    s = s.replace('<meta property="og:url" content="https://jodevdigital.com/">', '<meta property="og:url" content="https://jodevdigital.com/en/">')
    s = s.replace('<link rel="alternate" hreflang="x-default" href="https://jodevdigital.com/">', '<link rel="alternate" hreflang="x-default" href="https://jodevdigital.com/">')
    # JSON-LD : English page graph
    s = re.sub(r'<script type="application/ld\+json">.*?</script>', lambda m: '<script type="application/ld+json">' + ld(m.group(0)) + '</script>', s, flags=re.S)
    # assets
    for a in ("style.css", "app.js", "intro.js", "manifest.webmanifest"):
        s = s.replace('"%s' % a, '"../%s' % a)
    s = s.replace('"img/', '"../img/').replace('"fonts/', '"../fonts/')
    s = s.replace(' img/', ' ../img/')  # srcset lists
    for fr, en in LINKS.items():
        s = s.replace('href="%s"' % fr, 'href="%s"' % en)
    # language switch
    s = s.replace('<a href="#" aria-current="true">FR</a><a href="en/" lang="en" hreflang="en">EN</a>',
                  '<a href="../" lang="fr" hreflang="fr">FR</a><a href="#" aria-current="true">EN</a>')
    s = s.replace('<a href="en/" lang="en" hreflang="en">English</a>', '<a href="../" lang="fr" hreflang="fr">English</a>')
    s = s.replace('href="https://jodevdigital.com/excarra-admin"', 'href="https://jodevdigital.com/en/excarra-admin"')
    s = s.replace('href="https://jodevdigital.com/mentions-legales"', 'href="https://jodevdigital.com/en/legal-notice"')
    s = s.replace('href="https://jodevdigital.com/confidentialite"', 'href="https://jodevdigital.com/en/privacy"')
    s = s.replace('href="https://jodevdigital.com/cgv"', 'href="https://jodevdigital.com/en/terms"')
    s = s.replace('href="https://jodevdigital.com/fidelite/demo/"', 'href="https://jodevdigital.com/fidelite/demo/en/"')
    s = s.replace('href="https://jodevdigital.com/rendez-vous/demo/"', 'href="https://jodevdigital.com/rendez-vous/demo/en/"')
    s = s.replace('href="https://excarra.com/fr/"', 'href="https://excarra.com/en/"')
    s = s.replace('name="lang" value="fr"', 'name="lang" value="en"')
    s = s.replace('value="https://jodevdigital.com/merci"', 'value="https://jodevdigital.com/en/thank-you"')
    s = s.replace('value="https://jodevdigital.com/contact"', 'value="https://jodevdigital.com/en/#contact"')
    for a, b in R:
        assert a in s, a[:40]
        s = s.replace(a, b)
    # Erica : original English text
    s = re.sub(r"J'ai fait appel à Jodev Digital.*?pratiques\.", ERICA, s, flags=re.S)
    # attributes
    def attr(m):
        k, v = m.group(1), m.group(2)
        return '%s="%s"' % (k, A.get(v, v))
    s = re.sub(r'\b(alt|aria-label|title|placeholder|content)="([^"]*)"', attr, s)
    # text nodes (outside script/style)
    parts = re.split(r'(<script\b.*?</script>|<style\b.*?</style>|<[^>]+>)', s, flags=re.S)
    miss = set()
    for i, p in enumerate(parts):
        if not p or p.startswith("<"): continue
        st = p.strip()
        if st.endswith('&nbsp;?') and st[:-7] in T:
            parts[i] = p.replace(st, T[st[:-7]] + '?'); continue
        if not st: continue
        if st in T:
            parts[i] = p.replace(st, T[st])
        elif re.search(r"[a-zà-ü]{3}", st, re.I):
            miss.add(st)
    s = "".join(parts)
    # the French FAQ about Caudry gets an English-only question mark spacing fix
    s = s.replace(" ?</", "?</").replace("&nbsp;?</", "?</")
    s = re.sub(r'<dd>(<span>from</span> )?(\d[\d ]*) €', lambda m: '<dd>' + (m.group(1) or '') + '€' + m.group(2).replace(' ', ','), s)
    s = s.replace('>5,0</strong>', '>5.0</strong>').replace('<p class="score-n">5,0</p>', '<p class="score-n">5.0</p>')
    os.makedirs(os.path.join(ROOT, "en"), exist_ok=True)
    open(os.path.join(ROOT, "en", "index.html"), "w", encoding="utf-8").write(s)
    return miss

def ld(block):
    j = json.loads(re.search(r'>(.*)</script>', block, re.S).group(1))
    g = j["@graph"]
    for n in g:
        t = n.get("@type")
        if t == "WebSite": n["inLanguage"] = ["fr-FR", "en"]
        if t == "WebPage":
            n.update({"@id": "https://jodevdigital.com/en/#webpage", "url": "https://jodevdigital.com/en/", "name": TITLE, "description": DESC, "inLanguage": "en"})
        if isinstance(t, list):
            n["description"] = "Web studio in Caudry, France: websites, mobile apps and custom software for small businesses."
        if t == "FAQPage":
            n["@id"] = "https://jodevdigital.com/en/#faq"
            for q in n["mainEntity"]:
                q["name"] = T[q["name"].rstrip(" ?\xa0")] + "?"
                q["acceptedAnswer"]["text"] = T[q["acceptedAnswer"]["text"]]
    return json.dumps(j, ensure_ascii=False)

if __name__ == "__main__":
    m = build()
    print("untranslated:", len(m))
    for x in sorted(m): print("  ", x[:110])
