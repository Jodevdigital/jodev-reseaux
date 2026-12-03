<?php
// Fidélité JoDev Digital : socle commun (base de données, sécurité, outils)
declare(strict_types=1);

const APP_NAME = 'Fidélité';
const COOKIE_PATH = '/fidelite/';

$DATA_DIR = getenv('FIDELITE_DATA') ?: dirname(__DIR__, 3) . '/fidelite-data';
if (!is_dir($DATA_DIR)) { @mkdir($DATA_DIR, 0700, true); }
if (!file_exists($DATA_DIR . '/.htaccess')) { @file_put_contents($DATA_DIR . '/.htaccess', "Require all denied\n"); }

require __DIR__ . '/i18n.php';

header('X-Content-Type-Options: nosniff');
header('Referrer-Policy: same-origin');
header('X-Frame-Options: DENY');

function db(): PDO {
    static $pdo = null;
    global $DATA_DIR;
    if ($pdo) return $pdo;
    $pdo = new PDO('sqlite:' . $DATA_DIR . '/fidelite.sqlite');
    $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
    $pdo->setAttribute(PDO::ATTR_DEFAULT_FETCH_MODE, PDO::FETCH_ASSOC);
    $pdo->exec('PRAGMA busy_timeout=4000; PRAGMA journal_mode=DELETE; PRAGMA foreign_keys=ON;');
    $pdo->exec("
    CREATE TABLE IF NOT EXISTS settings (k TEXT PRIMARY KEY, v TEXT);
    CREATE TABLE IF NOT EXISTS shops (
      id INTEGER PRIMARY KEY, slug TEXT UNIQUE NOT NULL, name TEXT NOT NULL, color TEXT NOT NULL DEFAULT '#8E2F22',
      total INTEGER NOT NULL DEFAULT 10, prizes TEXT NOT NULL, pin_hash TEXT NOT NULL, pass_hash TEXT NOT NULL,
      google_url TEXT NOT NULL DEFAULT '', active INTEGER NOT NULL DEFAULT 1, next_number INTEGER NOT NULL DEFAULT 1,
      created_at INTEGER NOT NULL);
    CREATE TABLE IF NOT EXISTS cards (
      id INTEGER PRIMARY KEY, shop_id INTEGER NOT NULL REFERENCES shops(id) ON DELETE CASCADE, number INTEGER NOT NULL,
      token_hash TEXT NOT NULL, stamps INTEGER NOT NULL DEFAULT 0, cycles INTEGER NOT NULL DEFAULT 0, visits INTEGER NOT NULL DEFAULT 0,
      created_at INTEGER NOT NULL, last_visit INTEGER, UNIQUE(shop_id, number));
    CREATE INDEX IF NOT EXISTS cards_token ON cards(token_hash);
    CREATE TABLE IF NOT EXISTS events (
      id INTEGER PRIMARY KEY, shop_id INTEGER NOT NULL, card_id INTEGER, type TEXT NOT NULL, info TEXT, created_at INTEGER NOT NULL);
    CREATE INDEX IF NOT EXISTS events_shop ON events(shop_id, created_at);
    CREATE TABLE IF NOT EXISTS vouchers (
      id INTEGER PRIMARY KEY, shop_id INTEGER NOT NULL, card_id INTEGER NOT NULL, code TEXT NOT NULL, prize TEXT NOT NULL,
      created_at INTEGER NOT NULL, used_at INTEGER, UNIQUE(shop_id, code));
    CREATE TABLE IF NOT EXISTS attempts (k TEXT NOT NULL, at INTEGER NOT NULL);
    CREATE INDEX IF NOT EXISTS attempts_k ON attempts(k, at);
    ");
    return $pdo;
}

function q(string $sql, array $p = []): PDOStatement { $s = db()->prepare($sql); $s->execute($p); return $s; }
function one(string $sql, array $p = []) { return q($sql, $p)->fetch(); }
function all(string $sql, array $p = []): array { return q($sql, $p)->fetchAll(); }
function setting(string $k, ?string $v = null): ?string {
    if ($v !== null) { q('INSERT INTO settings(k,v) VALUES(?,?) ON CONFLICT(k) DO UPDATE SET v=excluded.v', [$k, $v]); return $v; }
    $r = one('SELECT v FROM settings WHERE k=?', [$k]); return $r ? $r['v'] : null;
}

function h($s): string { return htmlspecialchars((string)$s, ENT_QUOTES, 'UTF-8'); }
function ip(): string { return $_SERVER['REMOTE_ADDR'] ?? '0'; }
function now(): int { return time(); }

// Limite d'essais (codes faux, connexions) : $max essais par $win secondes
function too_many(string $k, int $max, int $win): bool {
    q('DELETE FROM attempts WHERE at < ?', [now() - 86400]);
    $n = one('SELECT COUNT(*) n FROM attempts WHERE k=? AND at>=?', [$k, now() - $win])['n'];
    return $n >= $max;
}
function attempt(string $k): void { q('INSERT INTO attempts(k,at) VALUES(?,?)', [$k, now()]); }

function start_session(string $name): void {
    if (session_status() === PHP_SESSION_ACTIVE) return;
    session_name($name);
    session_set_cookie_params(['lifetime' => 0, 'path' => COOKIE_PATH, 'secure' => !empty($_SERVER['HTTPS']), 'httponly' => true, 'samesite' => 'Lax']);
    session_start();
    if (empty($_SESSION['csrf'])) $_SESSION['csrf'] = bin2hex(random_bytes(16));
}
function csrf(): string { return $_SESSION['csrf'] ?? ''; }
function check_csrf(): void {
    $t = $_POST['csrf'] ?? ($_SERVER['HTTP_X_CSRF'] ?? '');
    if (!hash_equals(csrf(), (string)$t)) { http_response_code(403); exit(t('Session expirée, rechargez la page.')); }
}

function json_out($data, int $code = 200): void {
    http_response_code($code);
    header('Content-Type: application/json; charset=utf-8');
    header('Cache-Control: no-store');
    echo json_encode($data, JSON_UNESCAPED_UNICODE);
    exit;
}

function slugify(string $s): string {
    $s = iconv('UTF-8', 'ASCII//TRANSLIT//IGNORE', $s) ?: $s;
    $s = strtolower(preg_replace('/[^A-Za-z0-9]+/', '-', $s));
    return trim(substr($s, 0, 40), '-') ?: 'commerce';
}
function initials(string $name): string {
    $w = preg_split('/\s+/', trim(preg_replace('/[^\p{L} ]/u', '', $name)));
    $a = mb_substr($w[0] ?? 'J', 0, 1); $b = mb_substr($w[1] ?? ($w[0] ?? 'D'), 0, 1);
    return mb_strtoupper($a . $b);
}
function valid_color(string $c): string { return preg_match('/^#[0-9a-fA-F]{6}$/', $c) ? strtoupper($c) : '#8E2F22'; }
function valid_url(string $u): string { return preg_match('~^https://[^\s<>"]+$~', $u) ? $u : ''; }
function shop_prizes(array $shop): array { $p = json_decode($shop['prizes'], true); return is_array($p) && $p ? $p : ['Un café']; }
function clean_prizes(array $in): array {
    $out = [];
    foreach ($in as $p) { $p = trim(mb_substr(strip_tags((string)$p), 0, 22)); if ($p !== '') $out[] = $p; }
    return array_slice($out ?: ['Un cadeau'], 0, 8);
}
function card_no(int $n): string { return t('N° %s', str_pad((string)$n, 4, '0', STR_PAD_LEFT)); }
function base_url(): string {
    $https = !empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off';
    return ($https ? 'https' : 'http') . '://' . ($_SERVER['HTTP_HOST'] ?? 'jodevdigital.com') . rtrim(COOKIE_PATH, '/');
}
function shop_by_slug(string $slug) { return one('SELECT * FROM shops WHERE slug=? AND active=1', [$slug]); }
function log_event(int $shop, ?int $card, string $type, string $info = ''): void {
    q('INSERT INTO events(shop_id,card_id,type,info,created_at) VALUES(?,?,?,?,?)', [$shop, $card, $type, $info, now()]);
}
function ago(?int $t): string {
    if (!$t) return '—';
    $d = now() - $t;
    if ($d < 60) return t("à l'instant");
    if ($d < 3600) return t('il y a %d min', intdiv($d, 60));
    if ($d < 86400) return t('il y a %d h', intdiv($d, 3600));
    if ($d < 172800) return t('hier');
    return t('il y a %d jours', intdiv($d, 86400));
}
function fdate(int $t): string {
    if (lang() === 'en') return date('M j', $t);
    $m = ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.'];
    return date('j', $t) . ' ' . $m[(int)date('n', $t) - 1];
}
function ftime(int $t): string { return lang() === 'en' ? date('g:i A', $t) : date('H:i', $t); }
function fdatetime(int $t): string { return t('%s à %s', fdate($t), ftime($t)); }
function new_voucher_code(array $shop): string {
    $pre = initials($shop['name']);
    for ($i = 0; $i < 20; $i++) {
        $c = $pre . '-' . random_int(1000, 9999);
        if (!one('SELECT 1 FROM vouchers WHERE shop_id=? AND code=?', [$shop['id'], $c])) return $c;
    }
    return $pre . '-' . random_int(10000, 99999);
}

// Données du tableau de bord d'un commerce
function shop_stats(int $sid): array {
    $m0 = strtotime(date('Y-m-01 00:00:00'));
    $d30 = strtotime('today') - 29 * 86400;
    $days = array_fill(0, 30, 0);
    foreach (all("SELECT created_at FROM events WHERE shop_id=? AND type IN ('stamp','manual') AND created_at>=?", [$sid, $d30]) as $e) {
        $i = intdiv($e['created_at'] - $d30, 86400); if ($i >= 0 && $i < 30) $days[$i]++;
    }
    return [
        'cards' => (int)one('SELECT COUNT(*) n FROM cards WHERE shop_id=?', [$sid])['n'],
        'cards_month' => (int)one('SELECT COUNT(*) n FROM cards WHERE shop_id=? AND created_at>=?', [$sid, $m0])['n'],
        'stamps' => (int)one("SELECT COUNT(*) n FROM events WHERE shop_id=? AND type IN ('stamp','manual') AND created_at>=?", [$sid, $m0])['n'],
        'wins' => (int)one('SELECT COUNT(*) n FROM vouchers WHERE shop_id=? AND created_at>=?', [$sid, $m0])['n'],
        'reviews' => (int)one("SELECT COUNT(*) n FROM events WHERE shop_id=? AND type='review' AND created_at>=?", [$sid, $m0])['n'],
        'days' => $days,
    ];
}
function event_label(array $e): string {
    $n = $e['number'] ? card_no((int)$e['number']) : '';
    switch ($e['type']) {
        case 'new': return t('Nouvelle carte : %s', $n);
        case 'stamp': return t('%s : passage validé', $n);
        case 'manual': return t('%s : passage ajouté à la main', $n);
        case 'spin': return t('%s a gagné : %s', $n, mb_strtolower($e['info']));
        case 'redeem': return t('%s a utilisé son bon : %s', $n, mb_strtolower($e['info']));
        case 'review': return t("Un client a ouvert votre page d'avis Google");
        case 'restore': return t('%s : carte récupérée sur un autre téléphone', $n);
    }
    return $e['type'];
}
function event_dot(string $t): string { return ['spin' => 'w', 'redeem' => 'w', 'review' => 'g'][$t] ?? 's'; }
