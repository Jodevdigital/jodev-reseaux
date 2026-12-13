<?php
// Langues : français (par défaut) et anglais.
// La clé est la phrase française : t('Phrase') renvoie la traduction anglaise si la langue est 'en'.

const LANGS = ['fr', 'en'];

// Choix : ?lang=xx (mémorisé 1 an) > cookie > langue préférée du navigateur
function lang(): string {
    static $l = null;
    if ($l) return $l;
    $q = (string)($_GET['lang'] ?? '');
    if (in_array($q, LANGS, true)) {
        if (!headers_sent()) setcookie('fid_lang', $q, ['expires' => time() + 365 * 86400, 'path' => COOKIE_PATH, 'secure' => !empty($_SERVER['HTTPS']), 'httponly' => false, 'samesite' => 'Lax']);
        return $l = $q;
    }
    $c = (string)($_COOKIE['fid_lang'] ?? '');
    if (in_array($c, LANGS, true)) return $l = $c;
    $al = strtolower(trim((string)($_SERVER['HTTP_ACCEPT_LANGUAGE'] ?? '')));
    if ($al === '' || str_starts_with($al, 'fr')) return $l = 'fr';
    return $l = 'en';
}

function t(string $fr, ...$args): string {
    $s = lang() === 'en' ? (I18N_EN[$fr] ?? $fr) : $fr;
    return $args ? vsprintf($s, $args) : $s;
}

// Lien vers la même page dans l'autre langue
function lang_url(string $to): string {
    $q = $_GET; $q['lang'] = $to;
    return '?' . http_build_query($q);
}
function lang_switch(): string {
    $o = lang() === 'fr' ? 'en' : 'fr';
    return '<a class="lang" href="' . h(lang_url($o)) . '" hreflang="' . $o . '" lang="' . $o . '">' . ($o === 'en' ? 'English' : 'Français') . '</a>';
}

const I18N_EN = [
    // Carte client
    'Carte de fidélité' => 'Loyalty card',
    'Carte introuvable' => 'Card not found',
    "Cette carte de fidélité n'existe pas ou n'est plus active." => 'This loyalty card does not exist or is no longer active.',
    'Chargement…' => 'Loading…',
    'Vos bons cadeaux' => 'Your gift vouchers',
    'Montrez le code en caisse pour utiliser votre bon.' => 'Show the code at the till to use your voucher.',
    'Votre avis compte' => 'Your opinion matters',
    'Vous aimez %s ? Quelques mots sur Google nous aident beaucoup.' => 'Enjoying %s? A few words on Google help us a lot.',
    'Laisser un avis sur Google' => 'Leave a Google review',
    'Sans contrepartie, selon les règles de Google.' => 'Nothing in return, as Google’s rules require.',
    'Vos derniers passages' => 'Your latest visits',
    'Vous avez déjà une carte sur un autre téléphone ?' => 'Already have a card on another phone?',
    "Ajoutez cette page à votre écran d'accueil pour la retrouver facilement." => 'Add this page to your home screen to find it easily.',
    'Fidélité par JoDev Digital' => 'Loyalty by JoDev Digital',
    'Code du commerçant' => 'Merchant code',
    'Validation en caisse' => 'Validation at the till',
    'Tendez votre téléphone : le commerçant tape son code secret.' => 'Hand over your phone: the merchant types their secret code.',
    'Numéro de votre ancienne carte' => 'Your previous card number',
    'Annuler' => 'Cancel',
    'Effacer' => 'Delete',
    'Votre carte est complète' => 'Your card is complete',
    'Tournez la roue : tous les cadeaux sont gagnants.' => 'Spin the wheel: every prize is a winner.',
    'Tourner la roue' => 'Spin the wheel',
    'Plus tard' => 'Later',
    'Félicitations&nbsp;!' => 'Congratulations!',
    'Montrez ce bon en caisse.' => 'Show this voucher at the till.',
    '%s vous offre' => '%s gives you',
    'Code du bon' => 'Voucher code',
    'Bon valable' => 'Valid voucher',
    'Retour à ma carte' => 'Back to my card',
    '+1 passage' => '+1 visit',
    '%s à %s' => '%s, %s',
    'N° %s' => 'No. %s',
    // Erreurs de l'API
    'Méthode non autorisée.' => 'Method not allowed.',
    'Commerce introuvable.' => 'Business not found.',
    'Trop de nouvelles cartes depuis ce réseau. Réessayez plus tard.' => 'Too many new cards from this network. Please try again later.',
    "Trop d'essais. Patientez 10 minutes." => 'Too many attempts. Please wait 10 minutes.',
    'Code incorrect.' => 'Wrong code.',
    'Carte introuvable, rechargez la page.' => 'Card not found, please reload the page.',
    "Trop d'essais. Patientez quelques minutes." => 'Too many attempts. Please wait a few minutes.',
    "Passage déjà validé il y a moins d'une minute." => 'Visit already validated less than a minute ago.',
    'Carte complète : tournez la roue !' => 'Card complete: spin the wheel!',
    'Carte introuvable.' => 'Card not found.',
    "Votre carte n'est pas encore complète." => 'Your card is not complete yet.',
    'Aucune carte avec ce numéro.' => 'No card with this number.',
    'Action inconnue.' => 'Unknown action.',
    'Lien indisponible.' => 'Link unavailable.',
    'Session expirée, rechargez la page.' => 'Session expired, please reload the page.',
    // Journal des événements
    'Nouvelle carte : %s' => 'New card: %s',
    '%s : passage validé' => '%s: visit validated',
    '%s : passage ajouté à la main' => '%s: visit added manually',
    '%s a gagné : %s' => '%s won: %s',
    '%s a utilisé son bon : %s' => '%s used their voucher: %s',
    "Un client a ouvert votre page d'avis Google" => 'A customer opened your Google review page',
    '%s : carte récupérée sur un autre téléphone' => '%s: card recovered on another phone',
    // Durées
    "à l'instant" => 'just now',
    'il y a %d min' => '%d min ago',
    'il y a %d h' => '%d h ago',
    'hier' => 'yesterday',
    'il y a %d jours' => '%d days ago',
    // Espace commerçant
    'Identifiant ou mot de passe incorrect.' => 'Wrong username or password.',
    'Espace commerçant' => 'Merchant area',
    'Fidélité' => 'Loyalty',
    'Connectez-vous pour suivre vos clients et valider leurs cadeaux.' => 'Sign in to follow your customers and validate their prizes.',
    'Identifiant du commerce' => 'Business username',
    'Mot de passe' => 'Password',
    'Se connecter' => 'Sign in',
    'Cette carte est déjà complète : le client peut tourner la roue.' => 'This card is already complete: the customer can spin the wheel.',
    'Passage ajouté à la carte %s.' => 'Visit added to card %s.',
    'Ce bon a déjà été utilisé.' => 'This voucher has already been used.',
    'Bon %s validé : %s.' => 'Voucher %s validated: %s.',
    'Le nom du commerce est obligatoire.' => 'The business name is required.',
    'Le lien Google doit commencer par https://' => 'The Google link must start with https://',
    'Réglages enregistrés.' => 'Settings saved.',
    "Le code doit faire 4 chiffres, tapé deux fois à l'identique." => 'The code must be 4 digits, typed the same way twice.',
    'Code de caisse changé.' => 'Till code changed.',
    'Mot de passe actuel incorrect.' => 'Current password is wrong.',
    'Le nouveau mot de passe doit faire au moins 8 caractères.' => 'The new password must be at least 8 characters long.',
    'Mot de passe changé.' => 'Password changed.',
    'Tableau de bord' => 'Dashboard',
    'Clients' => 'Customers',
    'Récompenses' => 'Rewards',
    'Présentoir QR' => 'QR display',
    'Réglages' => 'Settings',
    'Voir ma carte client' => 'View my customer card',
    "Retour à l'administration" => 'Back to administration',
    'Se déconnecter' => 'Sign out',
    'Imprimer' => 'Print',
    '+%d ce mois-ci' => '+%d this month',
    'Passages ce mois-ci' => 'Visits this month',
    'validés en caisse' => 'validated at the till',
    'Cadeaux gagnés' => 'Prizes won',
    'ce mois-ci' => 'this month',
    "Page d'avis ouverte" => 'Review page opened',
    'Passages' => 'Visits',
    '30 derniers jours' => 'Last 30 days',
    'Passages par jour' => 'Visits per day',
    "Aujourd'hui" => 'Today',
    'Activité récente' => 'Recent activity',
    "Rien pour l'instant. Posez le présentoir QR en caisse : les premières cartes apparaîtront ici." => 'Nothing yet. Place the QR display at the till: the first cards will show up here.',
    'Numéro de carte' => 'Card number',
    'Rechercher' => 'Search',
    'Tout voir' => 'See all',
    'Le numéro est affiché sur la carte du client.' => 'The number is shown on the customer’s card.',
    "Aucun client pour l'instant." => 'No customers yet.',
    'Carte' => 'Card',
    'Progression' => 'Progress',
    'Cadeaux' => 'Prizes',
    'Dernier passage' => 'Last visit',
    'Roue à tourner' => 'Wheel to spin',
    'Vérifier un bon' => 'Check a voucher',
    'Tapez le code affiché sur le téléphone du client.' => 'Type the code shown on the customer’s phone.',
    'Vérifier' => 'Check',
    'Aucun bon avec ce code.' => 'No voucher with this code.',
    'Bon déjà utilisé le %s.' => 'Voucher already used on %s.',
    'Bon valable : %s (carte %s).' => 'Valid voucher: %s (card %s).',
    'Offrir le cadeau et clôturer le bon' => 'Give the prize and close the voucher',
    'Bons à utiliser' => 'Vouchers to use',
    'Aucun bon en attente.' => 'No pending vouchers.',
    'Code' => 'Code',
    'Cadeau' => 'Prize',
    'Gagné' => 'Won',
    'Utilisé' => 'Used',
    'Derniers bons utilisés' => 'Latest used vouchers',
    "Imprimez ce présentoir (format A6) et posez-le près de la caisse. Vos clients scannent le code avec l'appareil photo : leur carte s'ouvre, sans appli à installer." => 'Print this display (A6 size) and place it near the till. Customers scan the code with their camera: their card opens, with no app to install.',
    'Votre carte de fidélité est ici' => 'Your loyalty card is here',
    "Scannez avec l'appareil photo. Au %de passage, tournez la roue des cadeaux." => 'Scan with your camera. On visit %d, spin the prize wheel.',
    'Lien de votre carte :' => 'Your card link:',
    'Copié' => 'Copied',
    'Copier' => 'Copy',
    'Nom du commerce' => 'Business name',
    'Affiché en haut de la carte de vos clients.' => 'Shown at the top of your customers’ card.',
    'Couleur' => 'Colour',
    'La couleur de votre carte et de la roue.' => 'The colour of your card and wheel.',
    'Autre couleur' => 'Other colour',
    'Nombre de passages pour tourner la roue' => 'Visits needed to spin the wheel',
    'Après ce nombre de passages, la carte est complète.' => 'After this many visits, the card is complete.',
    'Cadeaux de la roue' => 'Wheel prizes',
    "Jusqu'à 8 cadeaux, 22 caractères chacun. Tous gagnants. Laissez vide pour en retirer." => 'Up to 8 prizes, 22 characters each. All winners. Leave empty to remove one.',
    'Cadeau %d' => 'Prize %d',
    'Lien vers vos avis Google' => 'Link to your Google reviews',
    'Facultatif. Le client peut laisser un avis, sans aucune récompense en échange (règle de Google).' => 'Optional. Customers can leave a review, with no reward in exchange (Google’s rule).',
    'Enregistrer' => 'Save',
    'Code de caisse' => 'Till code',
    'Les 4 chiffres que vous tapez sur le téléphone du client pour valider un passage. Ne le donnez à personne.' => 'The 4 digits you type on the customer’s phone to validate a visit. Never share it.',
    'Nouveau code' => 'New code',
    'Confirmer' => 'Confirm',
    'Changer le code' => 'Change code',
    "Mot de passe de l'espace commerçant" => 'Merchant area password',
    'Identifiant de connexion : %s' => 'Username: %s',
    'Mot de passe actuel' => 'Current password',
    'Nouveau mot de passe' => 'New password',
    'Changer' => 'Change',
];
