"""Textes de la refonte « studio » (FR + EN).

Règle : rien d'inventé. Projets, prix, avis et délais viennent du site en ligne (prix du 11/12/2026).
Les points à confirmer par JoDev sont marqués « À COMPLÉTER » (ils deviennent des commentaires HTML).
"""

ST = "/assets/studio/img/"
MESSENGER = "https://www.facebook.com/share/1RMiptRF8k/?mibextid=wwXIfr"


def im(name, w, h, small=800):
    """capture nette (assets/studio/img/<name>-1440.webp + -800.webp)"""
    sh = round(h * small / w)
    return {"src": f"{ST}{name}-1440.webp", "srcset": f"{ST}{name}-{small}.webp {small}w, {ST}{name}-1440.webp 1440w", "w": w, "h": h}


def old(path, w, h):
    return {"src": path, "w": w, "h": h}


UI = {
    "fr": {"skip": "Aller au contenu", "lang": "Langue", "brand_label": "JoDev Digital, accueil", "nav_label": "Navigation principale",
           "cta": "Parlons de votre projet", "cta_short": "Parlons de votre projet", "menu_open": "Ouvrir le menu", "home": "Accueil",
           "other_lang": "English version", "legal_label": "Informations légales", "wa_label": "Nous écrire sur WhatsApp",
           "crumb": "Fil d'Ariane", "contact_label": "Contact",
           "end_h": "Un projet en tête&nbsp;?", "end_p": "Décrivez votre besoin en quelques lignes. Réponse claire et devis gratuit par email, sous 24 h."},
    "en": {"skip": "Skip to content", "lang": "Language", "brand_label": "JoDev Digital, home", "nav_label": "Main navigation",
           "cta": "Let's talk about your project", "cta_short": "Let's talk", "menu_open": "Open menu", "home": "Home",
           "other_lang": "Version française", "legal_label": "Legal information", "wa_label": "Message us on WhatsApp",
           "crumb": "Breadcrumb", "contact_label": "Contact",
           "end_h": "Got a project in mind?", "end_p": "Describe what you need in a few lines. A clear answer and a free quote by email within 24 hours."},
}

# ------------------------------------------------------------------ projets (réels, publiés sur le site en ligne)
ROLE_FR = "Nous avons créé ce projet de A à Z."
ROLE_EN = "We built this project from start to finish."
TODO_ROLE = "confirmer le rôle exact de JoDev Digital sur ce projet (texte actuel : conception, design, développement, mise en ligne)."

WORK = {
    "fr": {
        "crumb": "Projets", "h1": "Des projets réels, en ligne et utilisés",
        "lede": "Sites, plateforme et logiciel conçus pour des commerces et des entreprises. Pour chacun : le besoin de départ, notre rôle et ce qui a été livré.",
        "need": "Le besoin", "role": "Notre rôle", "delivered": "Livré",
        "soft_h": "Nos logiciels à essayer",
        "soft_p": "Conçus par JoDev Digital pour les commerces. Ce sont des démonstrations : chaque démo se teste de bout en bout, avant de vous abonner.",
        "fine": "* Prix indicatifs, tarif final sur devis.",
        "end_h": "Une démo adaptée à votre métier&nbsp;?",
        "end_p": "Nous pouvons partir d’un exemple existant ou concevoir une maquette dédiée à votre activité. Devis gratuit par email, sous 24 h.",
        "projects": [
            {"key": "nadine", "name": "Nadine Brusselle", "kind": "Site immersif · Conseillère parfums ONIKHA",
             "short": "Récit animé au défilement, univers olfactifs et accès direct à la boutique.",
             "url": "https://nadinebrusselle.fr/", "img": im("nadine", 1440, 900),
             "alt": "Accueil du site de Nadine Brusselle : titre « Cueilli à la main » sur une composition de fruits et de fleurs",
             "caption": "nadinebrusselle.fr, page d’accueil",
             "context": "Une conseillère indépendante en parfums ONIKHA.",
             "need": "Faire découvrir l’univers de la marque et amener les visiteuses vers sa boutique en ligne, avec son code conseillère.",
             "role": ROLE_FR, "delivered": "Récit animé au défilement, notes olfactives, aperçu de la collection, liens directs vers la boutique.",
             "link": "Voir le site Nadine Brusselle", "todo": TODO_ROLE},
            {"key": "excarra", "name": "EXCARRA", "kind": "Plateforme web · Location de véhicules",
             "short": "Recherche, réservation, paiement, espace membre et assistant en 10 langues.",
             "url": "https://excarra.com/fr/", "img": im("excarra", 1440, 900),
             "alt": "Accueil d’EXCARRA : « Toute la mobilité. Regroupée et récompensée. » avec le moteur de recherche de location",
             "caption": "excarra.com, page d’accueil",
             "context": "Location de véhicules entre particuliers et professionnels, avec covoiturage et programme de fidélité.",
             "need": "Réunir loueurs et conducteurs sur un seul compte, du premier filtre jusqu’au retour du véhicule.",
             "role": ROLE_FR, "delivered": "Recherche et réservation, paiement en ligne, espace membre et tableau de bord, assistant IA en 10 langues.",
             "link": "Voir le site EXCARRA", "todo": TODO_ROLE},
            {"key": "adgraille", "name": "AdGraille", "kind": "Site vitrine · Restaurant à Caudry",
             "short": "Carte, commande par WhatsApp en un clic, référencement local.",
             "url": "https://jodevdigital.com/adgraille/", "img": im("adgraille", 1440, 900),
             "alt": "Accueil du site AdGraille : « Le vrai kapsalon livré chez toi » et boutons de commande WhatsApp",
             "caption": "Site AdGraille, page d’accueil",
             "context": "Un restaurant de kapsalons, burgers et sandwichs en livraison, à Caudry.",
             "need": "Transformer chaque visite en commande, avec la carte, les prix et les boutons Appeler, WhatsApp et Snapchat visibles dès l’arrivée sur mobile.",
             "role": ROLE_FR, "delivered": "Design sur mesure, carte avec photos, commande en un clic, référencement local à Caudry.",
             "link": "Voir le site AdGraille", "todo": TODO_ROLE},
            {"key": "admin", "name": "EXCARRA Admin", "kind": "Logiciel Windows sur mesure",
             "short": "Chiffre d’affaires, locations, paiements Stripe et support réunis.",
             "url": "/excarra-admin", "img": old("/assets/site/img/tableau-de-bord.webp", 1200, 690),
             "alt": "Tableau de bord du logiciel EXCARRA Admin, avec des données de démonstration",
             "caption": "Tableau de bord, données de démonstration",
             "context": "Un logiciel Windows sur mesure pour l’équipe EXCARRA.",
             "need": "Piloter toute la plateforme depuis un seul outil, sans jongler entre le back-office, Stripe et les tableurs.",
             "role": ROLE_FR, "delivered": "Tableau de bord en direct, chiffre d’affaires et exports CSV, suivi des locations et vérification d’identité, calendrier, rappels et journal d’audit.",
             "link": "Voir l’étude de cas", "todo": TODO_ROLE},
            {"key": "comptoir", "name": "Le Comptoir Alsacien", "kind": "Site vitrine · Spécialités d’Alsace",
             "short": "Galerie, catalogue, coffrets CSE et demande de devis.",
             "url": "https://www.lecomptoiralsacien.com/", "img": old("/assets/site/img/comptoir-alsacien-site-full.webp", 960, 600),
             "alt": "Accueil du site Le Comptoir Alsacien",
             "caption": "Le Comptoir Alsacien, page d’accueil",
             "context": "Un spécialiste des produits 100 % alsaciens présent sur les marchés de Noël, les salons et en traiteur.",
             "need": "Présenter les prestations et les produits, et recevoir des demandes de devis pour les événements et les coffrets CSE.",
             "role": "Logo, conception, design, développement et mise en ligne.", "delivered": "Design sur mesure et logo, galerie photos, catalogue produits, formulaire de devis et WhatsApp.",
             "link": "Voir le site Le Comptoir Alsacien",
             "todo": "lecomptoiralsacien.com affiche une page « Site en construction » (vu le 11/12/2026) : confirmer que ce projet et son lien restent affichés."},
            {"key": "dynastia", "name": "Dynastia", "kind": "Site multilingue · Projet maison",
             "short": "Site officiel d’un jeu vidéo, traduit en 11 langues, carte interactive, bande-son.",
             "url": "https://dynastiammorpg.com/", "img": old("/assets/site/img/dynastia-site-full.webp", 960, 600),
             "alt": "Accueil du site du jeu Dynastia",
             "caption": "dynastiammorpg.com, page d’accueil",
             "context": "Le site officiel d’un MMORPG fantasy en bêta fermée.",
             "need": "Faire découvrir l’univers du jeu, recruter des testeurs et accompagner les joueurs, en 11 langues.",
             "role": "Projet personnel de JoDev Digital : jeu, site et traductions.", "delivered": "Carte interactive des trois royaumes, galerie et bande-son, candidature à la bêta, comptes joueurs et support.",
             "note": "Projet maison, pas un client.", "link": "Voir le site Dynastia"},
        ],
        "softs": [
            {"name": "Pack Fidélité", "kind": "Logiciel en ligne · Démo", "img": "/assets/site/img/app-fidelite.webp", "w": 326, "h": 726, "alt": "Pack Fidélité sur téléphone",
             "txt": "La carte de fidélité du commerce dans le téléphone de ses clients : un QR code au comptoir, chaque passage validé par le commerçant, une roue des cadeaux quand la carte est pleine, et un lien direct vers les avis Google.",
             "price": "<b>19 €</b>/mois* · 10 €/mois avec un site JoDev Digital", "url": "https://jodevdigital.com/fidelite/demo/", "cta": "Essayer la démo"},
            {"name": "Prise de rendez-vous", "kind": "Logiciel en ligne · Démo", "img": "/assets/site/img/app-rdv.webp", "w": 318, "h": 728, "alt": "Prise de rendez-vous sur téléphone",
             "txt": "Les clients réservent seuls, jour et nuit, depuis le site, Facebook ou la fiche Google. Le commerçant voit tout dans son agenda, et chaque client reçoit un rappel la veille.",
             "price": "<b>19 €</b>/mois* · 10 €/mois avec un site JoDev Digital", "url": "https://jodevdigital.com/rendez-vous/demo/", "cta": "Essayer la démo"},
        ],
    },
    "en": {
        "crumb": "Work", "h1": "Real projects, live and in daily use",
        "lede": "Websites, a platform and software built for shops and companies. For each one: the starting need, our role and what was delivered.",
        "need": "The need", "role": "Our role", "delivered": "Delivered",
        "soft_h": "Our software to try",
        "soft_p": "Built by JoDev Digital for local businesses. These are demos: every demo can be tested end to end before you subscribe.",
        "fine": "* Indicative prices, final price on quote.",
        "end_h": "A demo tailored to your trade?",
        "end_p": "We can start from an existing example or design a mockup for your business. Free quote by email within 24 hours.",
        "projects": [
            {"key": "nadine", "name": "Nadine Brusselle", "kind": "Immersive website · ONIKHA fragrance advisor",
             "short": "Scroll-animated story, scent families and direct access to the shop.",
             "url": "https://nadinebrusselle.fr/", "img": im("nadine", 1440, 900),
             "alt": "Nadine Brusselle's homepage: the heading “Cueilli à la main” over fruit and flowers",
             "caption": "nadinebrusselle.fr, homepage",
             "context": "An independent ONIKHA fragrance advisor.",
             "need": "Introduce the brand's world and lead visitors to her online shop, with her advisor code.",
             "role": ROLE_EN, "delivered": "Scroll-animated story, scent notes, collection preview, direct links to the shop.",
             "link": "Visit Nadine Brusselle's site", "todo": TODO_ROLE},
            {"key": "excarra", "name": "EXCARRA", "kind": "Web platform · Vehicle rental",
             "short": "Search, booking, payment, member area and an assistant in 10 languages.",
             "url": "https://excarra.com/fr/", "img": im("excarra", 1440, 900),
             "alt": "EXCARRA homepage with its rental search engine",
             "caption": "excarra.com, homepage",
             "context": "Vehicle rental between individuals and professionals, with car sharing and a loyalty programme.",
             "need": "Bring owners and drivers together in one account, from the first search filter to the vehicle's return.",
             "role": ROLE_EN, "delivered": "Search and booking, online payment, member area and dashboard, AI assistant in 10 languages.",
             "link": "Visit the EXCARRA site", "todo": TODO_ROLE},
            {"key": "adgraille", "name": "AdGraille", "kind": "Business website · Restaurant in Caudry",
             "short": "Menu, one-tap WhatsApp ordering, local SEO.",
             "url": "https://jodevdigital.com/adgraille/", "img": im("adgraille", 1440, 900),
             "alt": "AdGraille homepage with WhatsApp ordering buttons",
             "caption": "AdGraille website, homepage",
             "context": "A delivery restaurant serving kapsalons, burgers and sandwiches in Caudry.",
             "need": "Turn every visit into an order, with the menu, prices and Call, WhatsApp and Snapchat buttons visible as soon as you land on mobile.",
             "role": ROLE_EN, "delivered": "Custom design, menu with photos, one-tap ordering, local SEO in Caudry.",
             "link": "Visit the AdGraille site", "todo": TODO_ROLE},
            {"key": "admin", "name": "EXCARRA Admin", "kind": "Custom Windows software",
             "short": "Revenue, rentals, Stripe payments and support in one place.",
             "url": "/en/excarra-admin", "img": old("/assets/site/img/tableau-de-bord.webp", 1200, 690),
             "alt": "EXCARRA Admin dashboard with demo data",
             "caption": "Dashboard, demo data",
             "context": "Custom Windows software for the EXCARRA team.",
             "need": "Run the whole platform from one tool, without juggling the back office, Stripe and spreadsheets.",
             "role": ROLE_EN, "delivered": "Live dashboard, revenue and CSV exports, rental tracking and ID checks, calendar, reminders and audit log.",
             "link": "See the case study", "todo": TODO_ROLE},
            {"key": "comptoir", "name": "Le Comptoir Alsacien", "kind": "Business website · Alsace specialities",
             "short": "Gallery, catalogue, corporate gift boxes and quote requests.",
             "url": "https://www.lecomptoiralsacien.com/", "img": old("/assets/site/img/comptoir-alsacien-site-full.webp", 960, 600),
             "alt": "Le Comptoir Alsacien homepage",
             "caption": "Le Comptoir Alsacien, homepage",
             "context": "A specialist in 100% Alsatian products, at Christmas markets, trade fairs and catering events.",
             "need": "Present the services and products, and receive quote requests for events and corporate gift boxes.",
             "role": "Logo, concept, design, development and launch.", "delivered": "Custom design and logo, photo gallery, product catalogue, quote form and WhatsApp.",
             "link": "Visit the Le Comptoir Alsacien site",
             "todo": "lecomptoiralsacien.com shows an « under construction » page (seen 11/12/2026): confirm the project and its link stay."},
            {"key": "dynastia", "name": "Dynastia", "kind": "Multilingual website · In-house project",
             "short": "Official site of a video game, in 11 languages, interactive map, soundtrack.",
             "url": "https://dynastiammorpg.com/", "img": im("dynastia", 1440, 900),
             "alt": "Dynastia homepage: “The Awakening of the Three Kingdoms”",
             "caption": "dynastiammorpg.com, homepage",
             "context": "The official site of a fantasy MMORPG in closed beta.",
             "need": "Introduce the game's world, recruit testers and support players, in 11 languages.",
             "role": "JoDev Digital's own project: game, website and translations.", "delivered": "Interactive map of the three kingdoms, gallery and soundtrack, beta sign-up, player accounts and support.",
             "note": "In-house project, not a client.", "link": "Visit the Dynastia site"},
        ],
        "softs": [
            {"name": "Pack Fidélité", "kind": "Online software · Demo", "img": "/assets/site/img/app-fidelite.webp", "w": 326, "h": 726, "alt": "Pack Fidélité on a phone",
             "txt": "The shop's loyalty card on its customers' phones: a QR code at the counter, each visit confirmed by the shop owner, a prize wheel when the card is full, and a direct link to Google reviews.",
             "price": "<b>€19</b>/month* · €10/month with a JoDev Digital website", "url": "https://jodevdigital.com/fidelite/demo/en/", "cta": "Try the demo"},
            {"name": "Appointments", "kind": "Online software · Demo", "img": "/assets/site/img/app-rdv.webp", "w": 318, "h": 728, "alt": "Appointment booking on a phone",
             "txt": "Customers book on their own, day and night, from the website, Facebook or Google. The business sees everything in its calendar, and each customer gets a reminder the day before.",
             "price": "<b>€19</b>/month* · €10/month with a JoDev Digital website", "url": "https://jodevdigital.com/rendez-vous/demo/en/", "cta": "Try the demo"},
        ],
    },
}

# ------------------------------------------------------------------ accueil
HOME = {
    "fr": {
        "label": "Studio web indépendant · Caudry, Hauts-de-France",
        "band": "<span>Sites web</span><i></i><span>Applications</span><i></i><span>Logiciels</span><i></i><span>Visibilité</span><i></i>",
        "h1": "Sites internet, applications et logiciels, conçus et codés à Caudry.",
        "lede": "JoDev Digital crée les outils numériques des commerces, artisans et PME : un site vitrine dès 49&nbsp;€/mois, une application, un logiciel de gestion sur mesure, et la visibilité sur Google et les réseaux qui va avec.",
        "see_work": "Voir les projets",
        "work_label": "Projets en ligne", "work_all": "Le détail de chaque projet", "work_all_href": "/realisations",
        "svc_label": "Services", "svc_h": "Ce que nous faisons, et ce que vous recevez.",
        "svc_p": "Quatre métiers, un seul interlocuteur. Chaque projet est conçu, codé, mis en ligne et suivi par nous.",
        "services": [
            {"name": "Sites web", "from": "dès <b>49&nbsp;€/mois</b> ou <b>420&nbsp;€</b>",
             "txt": "Un site rapide, pensé pour le téléphone et prêt pour Google dès le premier jour. Il présente votre activité, rassure, et transforme les visites en appels, réservations ou commandes.",
             "deliv": "Livré avec : design sur mesure, textes, hébergement, nom de domaine, fiche Google et mises à jour.",
             "items": [("Site vitrine tout compris", "/site-vitrine", "49&nbsp;€/mois*"),
                       ("Site avec réservation ou commande", "/creation-site-web", "69&nbsp;€/mois*"),
                       ("Site acheté une fois", "/site-vitrine", "dès 420&nbsp;€"),
                       ("Boutique en ligne", "/creation-site-web", "dès 650&nbsp;€"),
                       ("Site pour restaurant", "/creation-site-restaurant", "sur devis"),
                       ("Site pour artisan", "/creation-site-artisan", "sur devis"),
                       ("Hébergement et maintenance", "/maintenance-site-web", "inclus")]},
            {"name": "Applications", "from": "dès <b>590&nbsp;€</b>",
             "txt": "Une application que vos clients gardent dans leur poche : carte de fidélité, prise de rendez-vous, espace client, commandes. Sur iPhone, Android ou directement dans le navigateur.",
             "deliv": "Deux logiciels prêts à l’emploi, à tester en démo : Pack Fidélité et Prise de rendez-vous (10&nbsp;€/mois avec un site JoDev Digital).",
             "items": [("Application mobile iPhone et Android", "/application-mobile", "dès 790&nbsp;€"),
                       ("Application web sur mesure", "/application-web", "dès 590&nbsp;€"),
                       ("Pack Fidélité, démo", "https://jodevdigital.com/fidelite/demo/", "19&nbsp;€/mois*"),
                       ("Prise de rendez-vous, démo", "https://jodevdigital.com/rendez-vous/demo/", "19&nbsp;€/mois*")]},
            {"name": "Logiciels", "from": "dès <b>149&nbsp;€</b>",
             "txt": "Le logiciel qui fait le travail répétitif à votre place : logiciel Windows, CRM, tableaux de bord, paiements Stripe, exports et automatisations par l’IA, construits autour de votre façon de travailler.",
             "deliv": "Exemple livré : EXCARRA Admin, le logiciel qui pilote une plateforme de location.",
             "items": [("Logiciel Windows et CRM sur mesure", "/crm-sur-mesure", "dès 790&nbsp;€"),
                       ("Automatisation par l’IA", "/tarifs", "dès 149&nbsp;€"),
                       ("Bot Discord ou Telegram", "/tarifs", "sur devis"),
                       ("Étude de cas EXCARRA Admin", "/excarra-admin", "à lire")]},
            {"name": "Visibilité", "from": "audit <b>offert</b>",
             "txt": "Un beau site ne suffit pas : il faut qu’on vous trouve. Nous vérifions votre site, travaillons votre place sur Google et animons vos réseaux sociaux, sans que vous ayez à vous filmer.",
             "deliv": "Vous validez chaque publication avant qu’elle parte.",
             "items": [("Audit gratuit de votre site", "/audit-site-gratuit", "offert"),
                       ("Fiche Google gérée", "/seo-local", "39&nbsp;€/mois*"),
                       ("Référencement local Google", "/seo-local", "sur devis"),
                       ("Reels clés en main", "/reels-reseaux-sociaux", "39&nbsp;€/mois*"),
                       ("Gestion des réseaux sociaux, 4 posts/mois", "/reels-reseaux-sociaux#reseaux", "dès 49&nbsp;€/mois*"),
                       ("QR code pour restaurant", "/qr-code-restaurant", "dès 20&nbsp;€")]},
        ],
        "svc_also": "Et aussi : logo dès 30&nbsp;€, hébergement seul dès 9&nbsp;€/mois, audit sécurité dès 79&nbsp;€, maintenance de serveur et sauvegardes sur devis. * Prix indicatifs : le tarif final est fixé sur devis gratuit. <a class=\"link\" href=\"/tarifs\">Voir tous les tarifs</a>",
        "method_id": "methode", "method_label": "Méthode", "method_h": "Du premier email à la mise en ligne.",
        "method_p": "Un seul interlocuteur du début à la fin. Tout se passe par écrit, à votre rythme.",
        "steps": [("Sous 24 h", "Premier échange", "Vous décrivez votre activité et votre besoin, par email ou avec le formulaire. Nous répondons avec nos questions."),
                  ("Devis gratuit", "Un prix clair", "Un devis précis et sans engagement. Vous choisissez l’achat ou l’abonnement mensuel."),
                  ("Environ 3 semaines", "Création et validation", "Une première version avec vos vraies photos et vos textes, à tester sur votre téléphone. On ajuste jusqu’à ce qu’elle vous ressemble."),
                  ("Chaque mois", "En ligne, et suivi", "Nom de domaine, hébergement, sécurité, fiche Google et petites modifications. Vous gérez votre activité, nous gérons le reste.")],
        "rev_label": "Avis Google", "rev_h": "Ce que disent nos clients.",
        "rev_score": "12 avis, tous à 5 étoiles, sur notre fiche Google.", "rev_link": "Lire les avis sur Google",
        "reviews": [
            {"name": "Salim Marhez", "when": "avis Google, mai 2026", "text": "« Excellente expérience avec JoDev Digital&nbsp;! Équipe professionnelle, réactive et à l’écoute. Mon site a été réalisé rapidement avec un design moderne et optimisé. Très bon suivi et excellente communication tout au long du projet. »"},
            {"name": "Arnaud Xabou", "when": "avis Google, mai 2026 (extrait)", "text": "« Ce qui fait vraiment la différence, c’est l’accompagnement humain. On se sent écouté, conseillé et accompagné à chaque étape. »"},
            {"name": "Sun Life", "when": "avis Google, juin 2026", "text": "« Un grand merci pour le professionnalisme, le sérieux et la qualité du travail de JoDev Digital. Je recommande vivement. »"},
        ],
    },
    "en": {
        "label": "Independent web studio · Caudry, northern France",
        "band": "<span>Websites</span><i></i><span>Apps</span><i></i><span>Software</span><i></i><span>Visibility</span><i></i>",
        "h1": "Websites, apps and software, designed and built in Caudry, France.",
        "lede": "JoDev Digital builds the digital tools of shops, tradespeople and small businesses: a business website from €49/month, an app, custom management software, and the visibility on Google and social media that goes with it.",
        "see_work": "See the work",
        "work_label": "Live projects", "work_all": "Every project in detail", "work_all_href": "/en/realisations",
        "svc_label": "Services", "svc_h": "What we do, and what you get.",
        "svc_p": "Four trades, one point of contact. Every project is designed, coded, launched and maintained by us.",
        "services": [
            {"name": "Websites", "from": "from <b>€49/month</b> or <b>€420</b>",
             "txt": "A fast website, built for phones and ready for Google from day one. It presents your business, builds trust and turns visits into calls, bookings or orders.",
             "deliv": "Comes with: custom design, copy, hosting, domain name, Google profile and updates.",
             "items": [("All-inclusive business website", "/en/business-website", "€49/month*"),
                       ("Website with booking or ordering", "/en/website-creation", "€69/month*"),
                       ("Website bought outright", "/en/business-website", "from €420"),
                       ("Online shop", "/en/website-creation", "from €650"),
                       ("Hosting and maintenance", "/en/pricing", "included")]},
            {"name": "Apps", "from": "from <b>€590</b>",
             "txt": "An app your customers keep in their pocket: loyalty card, appointment booking, customer area, orders. On iPhone, Android or straight in the browser.",
             "deliv": "Two ready-made apps to try as demos: Pack Fidélité and Appointments (€10/month with a JoDev Digital website).",
             "items": [("iPhone and Android app", "/en/mobile-application", "from €790"),
                       ("Custom web app", "/en/web-application", "from €590"),
                       ("Pack Fidélité, demo", "https://jodevdigital.com/fidelite/demo/en/", "€19/month*"),
                       ("Appointments, demo", "https://jodevdigital.com/rendez-vous/demo/en/", "€19/month*")]},
            {"name": "Software", "from": "from <b>€149</b>",
             "txt": "Software that does the repetitive work for you: Windows software, CRM, dashboards, Stripe payments, exports and AI automations, built around the way you work.",
             "deliv": "Delivered example: EXCARRA Admin, the software that runs a rental platform.",
             "items": [("Custom Windows software and CRM", "/en/pricing", "from €790"),
                       ("AI automation", "/en/pricing", "from €149"),
                       ("Discord or Telegram bot", "/en/pricing", "on quote"),
                       ("EXCARRA Admin case study", "/en/excarra-admin", "read")]},
            {"name": "Visibility", "from": "audit <b>free</b>",
             "txt": "A beautiful website isn't enough: people need to find you. We check your site, work on your Google ranking and run your social media, without you having to film anything.",
             "deliv": "You approve every post before it goes out.",
             "items": [("Free audit of your website", "/en/free-website-audit", "free"),
                       ("Managed Google profile", "/en/local-seo", "€39/month*"),
                       ("Local Google SEO", "/en/local-seo", "on quote"),
                       ("Ready-to-post Reels", "/en/social-media-reels", "€39/month*"),
                       ("Social media management, 4 posts/month", "/en/social-media-reels", "from €49/month*")]},
        ],
        "svc_also": "Also: logo from €30, hosting only from €9/month, security audit from €79, server maintenance and backups on quote. * Indicative prices: the final price is set by a free quote. <a class=\"link\" href=\"/en/pricing\">See all prices</a>",
        "method_id": "process", "method_label": "Process", "method_h": "From the first email to launch.",
        "method_p": "One point of contact from start to finish. Everything happens in writing, at your pace.",
        "steps": [("Within 24 h", "First exchange", "You describe your business and what you need, by email or with the form. We reply with our questions."),
                  ("Free quote", "A clear price", "A precise quote with no commitment. You choose to buy outright or subscribe monthly."),
                  ("About 3 weeks", "Build and review", "A first version with your real photos and copy, to test on your phone. We adjust until it feels like you."),
                  ("Every month", "Live, and looked after", "Domain name, hosting, security, Google profile and small changes. You run your business, we handle the rest.")],
        "rev_label": "Google reviews", "rev_h": "What our clients say.",
        "rev_score": "12 reviews, all 5 stars, on our Google profile.", "rev_link": "Read the reviews on Google",
        "reviews": [
            {"name": "Salim Marhez", "when": "Google review, May 2026, translated from French", "text": "“An excellent experience with JoDev Digital! A professional, responsive team that really listens. My website was delivered quickly with a modern, optimised design. Great follow-up and excellent communication throughout the project.”"},
            {"name": "Arnaud Xabou", "when": "Google review, May 2026, excerpt translated from French", "text": "“What really makes the difference is the human support. You feel listened to, advised and supported at every step.”"},
            {"name": "Sun Life", "when": "Google review, June 2026, translated from French", "text": "“Many thanks for JoDev Digital's professionalism, reliability and quality of work. Highly recommended.”"},
        ],
    },
}

# ------------------------------------------------------------------ tarifs (prix en ligne au 11/12/2026)
PRICING = {
    "fr": {
        "crumb": "Tarifs", "h1": "Des prix clairs, affichés avant le devis",
        "lede": "Un site tout compris pour un petit prix chaque mois, ou un projet acheté une fois pour toutes. Le tarif final est toujours fixé sur devis gratuit, selon votre projet.",
        "terms": ["Frais de mise en service offerts", "Engagement 12 mois, puis sans engagement", "Site livré en 3 semaines environ après réception de vos contenus"],
        "plans_h": "Formules mensuelles", "plans_p": "Votre site tout compris, sans gros investissement de départ.",
        "plans": [
            {"tag": "Formule mensuelle", "name": "Formule Site", "price": "49 €<span>/mois*</span>",
             "txt": "Un site professionnel jusqu’à 5 pages, prêt pour Google.",
             "list": ["Hébergement et nom de domaine", "Fiche Google", "Mises à jour et sécurité", "1 h de modifications par mois"], "cta": "Demander un devis"},
            {"tag": "Formule mensuelle", "name": "Formule Réservation", "price": "69 €<span>/mois*</span>", "main": True,
             "txt": "Tout le contenu de la Formule Site, plus la réservation ou la commande en ligne.",
             "list": ["Toute la Formule Site", "Réservation ou commande en ligne", "Rappels automatiques par email", "Agenda en direct"], "cta": "Demander un devis"},
            {"tag": "Logiciels JoDev", "name": "Fidélité ou Rendez-vous", "price": "+10 €<span>/mois*</span>",
             "txt": "Pack Fidélité ou prise de rendez-vous, ajouté à votre site JoDev Digital. 19 €/mois sans site.",
             "list": ["Aux couleurs de votre commerce", "Espace commerçant et statistiques", "Version française et anglaise", "Démo gratuite à tester"], "cta": "Voir les démos", "href": "/realisations#logiciels"},
        ],
        "all_h": "Toutes les prestations", "all_p": "Les prix de départ de chaque prestation, pour cadrer votre budget avant le devis.",
        "tables": [
            {"name": "Sites à l’achat", "rows": [("Landing page", "Une page qui convertit", "dès 199 €"), ("Site vitrine", "Prêt pour Google", "dès 420 €"), ("Site multi-pages", "Pour les entreprises", "dès 590 €"), ("Boutique en ligne", "Paiement en ligne", "dès 650 €"), ("Refonte d’un site existant", "Design, vitesse, Google", "sur devis")]},
            {"name": "Applications et logiciels", "rows": [("Application web sur mesure", "Dans le navigateur", "dès 590 €"), ("Application mobile", "iPhone et Android", "dès 790 €"), ("CRM sur mesure", "Clients, ventes, suivi", "dès 790 €"), ("Automatisation IA", "Tâches répétitives", "dès 149 €"), ("Bot Discord ou Telegram", "Sur mesure", "sur devis")]},
            {"name": "Visibilité et services", "rows": [("Audit de votre site", "20 points vérifiés", "offert"), ("Reels clés en main", "Vidéos prêtes à publier", "39 €/mois*"), ("Gestion des réseaux sociaux", "4 posts par mois sur Facebook", "dès 49 €/mois"), ("Fiche Google gérée", "Posts, réponses aux avis, photos, horaires", "39 €/mois"), ("Logo", "", "dès 30 €"), ("QR code professionnel", "", "dès 20 €"), ("Hébergement seul", "", "dès 9 €/mois")]},
            {"name": "Sécurité et serveurs", "rows": [("Audit sécurité", "", "dès 79 €"), ("Protection et optimisation", "", "sur devis"), ("Maintenance serveur ou VPS", "", "sur devis"), ("Sauvegardes et surveillance", "", "sur devis")]},
        ],
        "fine": "* Prix indicatifs, tarif final sur devis gratuit, selon votre projet. Offre de Noël jusqu’au 31 décembre : −30 % sur la création, −20 % sur les abonnements d’un an.",
    },
    "en": {
        "crumb": "Pricing", "h1": "Clear prices, shown before the quote",
        "lede": "An all-inclusive website for a small monthly price, or a project bought once and for all. The final price is always set by a free quote, based on your project.",
        "terms": ["No setup fee", "12-month commitment, then no commitment", "Website delivered in about 3 weeks after we receive your content"],
        "plans_h": "Monthly plans", "plans_p": "Your all-inclusive website, without a big upfront investment.",
        "plans": [
            {"tag": "Monthly plan", "name": "Website plan", "price": "€49<span>/month*</span>",
             "txt": "A professional website of up to 5 pages, ready for Google.",
             "list": ["Hosting and domain name", "Google profile", "Updates and security", "1 hour of changes per month"], "cta": "Ask for a quote"},
            {"tag": "Monthly plan", "name": "Booking plan", "price": "€69<span>/month*</span>", "main": True,
             "txt": "Everything in the Website plan, plus online booking or ordering.",
             "list": ["The full Website plan", "Online booking or ordering", "Automatic email reminders", "Live calendar"], "cta": "Ask for a quote"},
            {"tag": "JoDev software", "name": "Loyalty or Appointments", "price": "+€10<span>/month*</span>",
             "txt": "Pack Fidélité or appointment booking, added to your JoDev Digital website. €19/month without a website.",
             "list": ["In your shop's colours", "Business dashboard and stats", "French and English versions", "Free demo to try"], "cta": "See the demos", "href": "/en/realisations#logiciels"},
        ],
        "all_h": "Every service", "all_p": "Starting prices for each service, to frame your budget before the quote.",
        "tables": [
            {"name": "Websites to buy", "rows": [("Landing page", "One page that converts", "from €199"), ("Business website", "Ready for Google", "from €420"), ("Multi-page website", "For companies", "from €590"), ("Online shop", "Online payment", "from €650"), ("Redesign of an existing site", "Design, speed, Google", "on quote")]},
            {"name": "Apps and software", "rows": [("Custom web app", "In the browser", "from €590"), ("Mobile app", "iPhone and Android", "from €790"), ("Custom CRM", "Customers, sales, follow-up", "from €790"), ("AI automation", "Repetitive tasks", "from €149"), ("Discord or Telegram bot", "Custom", "on quote")]},
            {"name": "Visibility and services", "rows": [("Website audit", "20 points checked", "free"), ("Ready-to-post Reels", "Videos ready to publish", "€39/month*"), ("Social media management", "4 posts per month on Facebook", "from €49/month"), ("Managed Google profile", "Posts, review replies, photos, hours", "€39/month"), ("Logo", "", "from €30"), ("Professional QR code", "", "from €20"), ("Hosting only", "", "from €9/month")]},
            {"name": "Security and servers", "rows": [("Security audit", "", "from €79"), ("Protection and optimisation", "", "on quote"), ("Server or VPS maintenance", "", "on quote"), ("Backups and monitoring", "", "on quote")]},
        ],
        "fine": "* Indicative prices, final price on free quote, based on your project. Christmas offer until 31 December: −30% on creation, −20% on one-year subscriptions.",
    },
}

# ------------------------------------------------------------------ contact (formulaire PHP réel, valeurs en français pour JoDev)
PROJECTS = [("Site vitrine", "Site vitrine", "Business website"), ("Site avec réservation", "Site avec réservation", "Website with booking"),
            ("Application mobile", "Application mobile", "Mobile app"), ("Logiciel sur mesure / CRM", "Logiciel sur mesure / CRM", "Custom software / CRM"),
            ("Application web", "Application web", "Web app"), ("Audit gratuit de mon site", "Audit gratuit de mon site", "Free audit of my website"),
            ("Reels pour mes réseaux", "Reels pour mes réseaux", "Reels for my social media"), ("SEO local", "SEO local", "Local SEO"),
            ("Autre demande", "Autre demande", "Other request")]


def form(lang):
    fr = lang == "fr"
    chips = "".join('<label><input type="radio" name="project" value="%s"%s><span>%s</span></label>' % (v, " checked" if i == 0 else "", f if fr else e)
                    for i, (v, f, e) in enumerate(PROJECTS))
    succ = "https://jodevdigital.com/merci" if fr else "https://jodevdigital.com/en/thank-you"
    err = "https://jodevdigital.com/contact" if fr else "https://jodevdigital.com/en/contact"
    L = (lambda a, b: a if fr else b)
    return f'''<form class="form" action="https://jodevdigital.com/send-contact.php" method="post">
      <input type="hidden" name="lang" value="{lang}">
      <input type="hidden" name="redirect_success" value="{succ}">
      <input type="hidden" name="redirect_error" value="{err}">
      <div class="hp" aria-hidden="true"><label>{L("Site web", "Website")} <input type="text" name="website" tabindex="-1" autocomplete="off"></label></div>
      <label class="field"><span>{L("Nom ou entreprise", "Name or company")}</span><input type="text" name="name" autocomplete="organization" required></label>
      <label class="field"><span>Email</span><input type="email" name="contact" autocomplete="email" required></label>
      <fieldset class="chips"><legend>{L("Votre projet", "Your project")}</legend>{chips}</fieldset>
      <label class="field"><span>{L("Votre besoin", "What you need")}</span><textarea name="message" rows="5" placeholder="{L("Votre activité, ce que vous attendez du site, de l’application ou du logiciel…", "Your business, what you expect from the website, app or software…")}" required></textarea></label>
      <button class="btn" type="submit">{L("Envoyer ma demande", "Send my request")} <span class="arr" aria-hidden="true">→</span></button>
      <p class="form-note">{L("Réponse par email sous 24 h. Vos informations servent uniquement à répondre à votre demande.", "Email reply within 24 hours. Your details are only used to answer your request.")}</p>
    </form>'''


CONTACT = {
    "fr": {"label": "Contact", "h": "Parlons de votre projet.", "page_h1": "Parlons de votre projet",
           "p": "Quelques lignes suffisent : votre activité, ce que vous voulez changer. Vous recevez une réponse claire et un devis gratuit par email, sous 24 h.",
           "alt": f"Vous préférez Messenger&nbsp;? Écrivez-nous sur <a class=\"link\" href=\"{MESSENGER}\" target=\"_blank\" rel=\"noreferrer\">Facebook</a>.",
           "write": "Écrivez-nous", "rating": "5,0 sur Google, 12 avis clients",
           "next": [("Sous 24 h", "Nous lisons votre demande et répondons par email, avec nos questions s’il en manque."),
                    ("Devis gratuit", "Un prix clair, sans engagement. Achat ou abonnement, au choix."),
                    ("Ensuite", "Une première version à tester sur votre téléphone.")],
           "form": form("fr")},
    "en": {"label": "Contact", "h": "Let's talk about your project.", "page_h1": "Let's talk about your project",
           "p": "A few lines are enough: your business and what you want to change. You'll get a clear answer and a free quote by email within 24 hours.",
           "alt": f"Prefer Messenger? Write to us on <a class=\"link\" href=\"{MESSENGER}\" target=\"_blank\" rel=\"noreferrer\">Facebook</a>.",
           "write": "Write to us", "rating": "5.0 on Google, 12 client reviews",
           "next": [("Within 24 h", "We read your request and reply by email, with any questions we still have."),
                    ("Free quote", "A clear price, no commitment. Buy outright or subscribe, your choice."),
                    ("Then", "A first version to test on your phone.")],
           "form": form("en")},
}


# ---------------------------------------------------------------- accueil « classique » (11/12, d'après la page Webador de JoDev)
SI = "/assets/site/img/"
HOME_C = {
    "fr": {
        "h1": "Développez votre présence digitale <em>sans vous ruiner</em>",
        "lede": "JoDev Digital conçoit à Caudry des sites internet, des applications et des logiciels sur mesure pour les commerces, artisans et PME, à des tarifs clairs : un site vitrine dès 49&nbsp;€/mois, devis gratuit.",
        "btn2": "Voir nos réalisations",
        "trust": ["5,0 sur Google, 12 avis", "Réponse sous 24 h", "Basé à Caudry"],
        "sol_h": "Des solutions adaptées à chaque étape",
        "sol_p": "Chaque petite entreprise mérite un outil numérique performant. Nous transformons vos projets en outils simples à utiliser, sans complexité technique pour vous.",
        "more": "En savoir plus",
        "cards": [
            {"img": "/assets/studio/img/p-vitrine-900.webp", "img_s": "/assets/studio/img/p-vitrine-600.webp", "alt": "Ordinateur portable affichant un site internet sur un bureau", "href": "/creation-site-web"},
            {"img": "/assets/studio/img/p-appli-900.webp", "img_s": "/assets/studio/img/p-appli-600.webp", "alt": "Application ouverte sur un téléphone", "href": "/application-mobile"},
            {"img": "/assets/studio/img/p-logiciel-900.webp", "img_s": "/assets/studio/img/p-logiciel-600.webp", "alt": "Deux écrans affichant des maquettes de logiciel", "href": "/crm-sur-mesure"},
            {"img": "/assets/studio/img/p-visibilite-900.webp", "img_s": "/assets/studio/img/p-visibilite-600.webp", "alt": "Téléphone ouvert sur les réseaux sociaux", "href": "/audit-site-gratuit"},
        ],
        "part_h": "Un partenaire à l’écoute des petites entreprises",
        "part_p": "Chez JoDev Digital, nous pensons qu’un bon site ne devrait pas être réservé aux grands groupes. Nous accompagnons les artisans, indépendants et TPE du Cambrésis et de toute la France avec un seul interlocuteur, des échanges par écrit, clairs, et des prix pensés pour votre budget.",
        "part_img_alt": "Commerçante souriante dans son café",
        "work_h": "Des créations modernes et orientées résultats",
        "work_p": "Des sites et des logiciels soignés, rapides et parfaits sur téléphone, déjà en ligne pour nos clients.",
        "work_all": "Voir le détail de chaque projet",
        "rev_h": "Ils nous ont fait confiance",
        "rev_note": "5,0 sur 5, 12 avis sur notre fiche Google.",
        "end_h": "Donnons vie à votre projet ensemble",
        "end_p": "Vous avez une idée en tête ou souhaitez moderniser votre présence en ligne ? Décrivez-nous votre activité : nous vous répondons sous 24 h avec un devis gratuit et sans engagement.",
        "end_btn": "Demander un devis gratuit",
        "end_or": "ou écrivez-nous à",
    },
    "en": {
        "h1": "Grow your online presence <em>without breaking the bank</em>",
        "lede": "From Caudry, France, JoDev Digital designs websites, apps and custom software for shops, tradespeople and small businesses, at clear prices: a business website from €49/month, free quote.",
        "btn2": "See our work",
        "trust": ["5.0 on Google, 12 reviews", "Reply within 24 hours", "Based in Caudry, France"],
        "sol_h": "Solutions for every stage of your business",
        "sol_p": "Every small business deserves a digital tool that works. We turn your projects into tools that are simple to use, with no technical hassle for you.",
        "more": "Learn more",
        "cards": [
            {"img": "/assets/studio/img/p-vitrine-900.webp", "img_s": "/assets/studio/img/p-vitrine-600.webp", "alt": "Laptop showing a website on a desk", "href": "/en/website-creation"},
            {"img": "/assets/studio/img/p-appli-900.webp", "img_s": "/assets/studio/img/p-appli-600.webp", "alt": "App open on a phone", "href": "/en/mobile-application"},
            {"img": "/assets/studio/img/p-logiciel-900.webp", "img_s": "/assets/studio/img/p-logiciel-600.webp", "alt": "Two screens showing software designs", "href": "/en/excarra-admin"},
            {"img": "/assets/studio/img/p-visibilite-900.webp", "img_s": "/assets/studio/img/p-visibilite-600.webp", "alt": "Phone open on social media apps", "href": "/en/free-website-audit"},
        ],
        "part_h": "A partner who listens to small businesses",
        "part_p": "At JoDev Digital, we believe a good website shouldn't be reserved for big companies. We support tradespeople, freelancers and small businesses with a single contact, clear written exchanges and prices built around your budget.",
        "part_img_alt": "Smiling shop owner in her café",
        "work_h": "Modern work, built for results",
        "work_p": "Polished, fast websites and software that look perfect on phones, already live for our clients.",
        "work_all": "See every project in detail",
        "rev_h": "What our clients say",
        "rev_note": "5.0 out of 5, 12 reviews on our Google profile.",
        "end_h": "Let's bring your project to life",
        "end_p": "Have an idea in mind or want to modernise your online presence? Tell us about your business: we reply within 24 hours with a free, no-obligation quote.",
        "end_btn": "Ask for a free quote",
        "end_or": "or write to us at",
    },
}

# JoDev 11/12 : Le Comptoir Alsacien retiré du nouveau site pour l'instant
for _l in WORK:
    WORK[_l]["projects"] = [p for p in WORK[_l]["projects"] if p["key"] != "comptoir"]
