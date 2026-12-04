<?php
// JoDev Digital - formulaire de contact
// À placer à la racine du site. Fonctionne si l'hébergement autorise PHP mail().

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    header('Location: /');
    exit;
}

function clean_text($value, $max = 1200) {
    $value = trim((string) $value);
    $value = str_replace(["\r", "\0"], '', $value);
    $value = strip_tags($value);
    if (function_exists('mb_substr')) {
        return mb_substr($value, 0, $max, 'UTF-8');
    }
    return substr($value, 0, $max);
}

function safe_redirect($url, $fallback = '/') {
    $url = trim((string) $url);
    if ($url === '' || preg_match('/^https?:\/\//i', $url)) {
        return $fallback;
    }
    if ($url[0] !== '/') {
        return $fallback;
    }
    return $url;
}

$lang = clean_text($_POST['lang'] ?? 'fr', 10);
$successRedirect = safe_redirect($_POST['redirect_success'] ?? '/merci');
$errorRedirect = safe_redirect($_POST['redirect_error'] ?? '/?contact=error#contact');

// Les robots reçoivent une fausse confirmation pour ne pas réessayer.
function fake_success($url) {
    header('Location: ' . $url);
    exit;
}

// 1. Champ anti-spam invisible : un humain ne le remplit jamais.
$honeypot = clean_text($_POST['website'] ?? '', 200);
if ($honeypot !== '') {
    fake_success($successRedirect);
}

// 2. Le formulaire doit venir de ce site.
$origin = $_SERVER['HTTP_ORIGIN'] ?? ($_SERVER['HTTP_REFERER'] ?? '');
$host = $_SERVER['HTTP_HOST'] ?? '';
if ($origin !== '' && $host !== '' && strcasecmp((string) parse_url($origin, PHP_URL_HOST), preg_replace('/:\d+$/', '', $host)) !== 0) {
    fake_success($successRedirect);
}

// 3. Preuve d'humain ajoutée par script.js : interaction réelle et au moins 4 secondes sur la page.
$formTs = (int) ($_POST['form_ts'] ?? 0);
$elapsed = time() - $formTs;
if (($_POST['human'] ?? '') !== '1' || $formTs === 0 || $elapsed < 4 || $elapsed > 172800) {
    fake_success($successRedirect);
}

// 4. Limite d'envois par adresse IP : 3 par 10 minutes, 10 par jour.
$ip = $_SERVER['REMOTE_ADDR'] ?? 'unknown';
$rlFile = rtrim(sys_get_temp_dir(), '/\\') . DIRECTORY_SEPARATOR . 'jodev_contact_' . hash('sha256', $ip) . '.json';
$now = time();
$hits = [];
if (is_file($rlFile)) {
    $hits = json_decode((string) @file_get_contents($rlFile), true) ?: [];
}
$hits = array_values(array_filter($hits, function ($t) use ($now) { return is_int($t) && $t > $now - 86400; }));
$recent = count(array_filter($hits, function ($t) use ($now) { return $t > $now - 600; }));
if ($recent >= 3 || count($hits) >= 10) {
    header('Location: ' . $errorRedirect);
    exit;
}

$name = clean_text($_POST['name'] ?? '', 120);
$contact = clean_text($_POST['contact'] ?? '', 180);
$project = clean_text($_POST['project'] ?? 'Autre demande', 180);
$message = clean_text($_POST['message'] ?? '', 2500);

if ($name === '' || $contact === '' || $message === '') {
    header('Location: ' . $errorRedirect);
    exit;
}

// 5. Contenu typique du spam : liens dans le nom, trop de liens, balises BBCode.
$linkPattern = '/(https?:\/\/|www\.|\[url|<a\s)/i';
if (preg_match($linkPattern, $name) || preg_match_all($linkPattern, $message) > 2) {
    fake_success($successRedirect);
}

// Empêche l'injection d'en-têtes email via le nom ou le contact.
$name = str_replace(["\n", "\r", '<', '>'], ' ', $name);
$contact = str_replace(["\n", "\r"], ' ', $contact);

$to = 'contact@jodevdigital.com';
$subject = 'Nouvelle demande de devis - JoDev Digital';

$body = "Nouvelle demande de devis depuis le site JoDev Digital\n\n";
$body .= "Nom / entreprise : " . $name . "\n";
$body .= "Contact : " . $contact . "\n";
$body .= "Type de projet : " . $project . "\n\n";
$body .= "Message :\n" . $message . "\n\n";
$body .= "---\n";
$body .= "Page : " . ($_SERVER['HTTP_REFERER'] ?? 'Non précisée') . "\n";
$body .= "IP : " . ($_SERVER['REMOTE_ADDR'] ?? 'Non précisée') . "\n";

$headers = [];
$headers[] = 'MIME-Version: 1.0';
$headers[] = 'Content-Type: text/plain; charset=UTF-8';
$headers[] = 'From: JoDev Digital <contact@jodevdigital.com>';

if (filter_var($contact, FILTER_VALIDATE_EMAIL)) {
    $headers[] = 'Reply-To: ' . $name . ' <' . $contact . '>';
} else {
    $headers[] = 'Reply-To: contact@jodevdigital.com';
}

$sent = mail($to, $subject, $body, implode("\r\n", $headers));

if ($sent) {
    $hits[] = $now;
    @file_put_contents($rlFile, json_encode($hits), LOCK_EX);
    header('Location: ' . $successRedirect);
    exit;
}

header('Location: ' . $errorRedirect);
exit;
