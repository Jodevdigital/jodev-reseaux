<?php
// API de la carte client
require __DIR__ . '/inc/bootstrap.php';
if ($_SERVER['REQUEST_METHOD'] !== 'POST') json_out(['error' => t('Méthode non autorisée.')], 405);
$in = json_decode(file_get_contents('php://input') ?: '{}', true) ?: [];
$shop = shop_by_slug((string)($in['c'] ?? ''));
if (!$shop) json_out(['error' => t('Commerce introuvable.')], 404);
$sid = (int)$shop['id'];
$cookie = 'fid_' . $sid;
$action = (string)($in['a'] ?? 'state');

function set_card_cookie(string $name, string $token): void {
    setcookie($name, $token, ['expires' => time() + 3 * 365 * 86400, 'path' => COOKIE_PATH, 'secure' => !empty($_SERVER['HTTPS']), 'httponly' => true, 'samesite' => 'Lax']);
}
function current_card(int $sid, string $cookie) {
    $t = $_COOKIE[$cookie] ?? '';
    if (!preg_match('/^[a-f0-9]{48}$/', $t)) return null;
    return one('SELECT * FROM cards WHERE shop_id=? AND token_hash=?', [$sid, hash('sha256', $t)]);
}
function new_card(array $shop, string $cookie): array {
    $sid = (int)$shop['id'];
    if (too_many('new:' . $sid . ':' . ip(), 15, 3600)) json_out(['error' => t('Trop de nouvelles cartes depuis ce réseau. Réessayez plus tard.')], 429);
    attempt('new:' . $sid . ':' . ip());
    $tok = bin2hex(random_bytes(24));
    db()->beginTransaction();
    $n = (int)one('SELECT next_number FROM shops WHERE id=?', [$sid])['next_number'];
    q('UPDATE shops SET next_number=next_number+1 WHERE id=?', [$sid]);
    q('INSERT INTO cards(shop_id,number,token_hash,created_at) VALUES(?,?,?,?)', [$sid, $n, hash('sha256', $tok), now()]);
    $id = (int)db()->lastInsertId();
    db()->commit();
    log_event($sid, $id, 'new');
    set_card_cookie($cookie, $tok);
    return one('SELECT * FROM cards WHERE id=?', [$id]);
}
function state(array $shop, array $card): array {
    $hist = all("SELECT created_at FROM events WHERE card_id=? AND type IN ('stamp','manual') ORDER BY id DESC LIMIT 4", [$card['id']]);
    $v = all('SELECT code, prize, created_at FROM vouchers WHERE card_id=? AND used_at IS NULL ORDER BY id DESC LIMIT 5', [$card['id']]);
    return [
        'number' => card_no((int)$card['number']), 'stamps' => (int)$card['stamps'], 'total' => (int)$shop['total'],
        'prizes' => shop_prizes($shop), 'color' => valid_color($shop['color']),
        'history' => array_map(fn($e) => [fdatetime((int)$e['created_at']), t('+1 passage')], $hist),
        'vouchers' => array_map(fn($x) => ['code' => $x['code'], 'prize' => $x['prize']], $v),
    ];
}
function pin_ok(array $shop, string $pin, string $key): void {
    if (too_many($key, 5, 600)) json_out(['error' => t('Trop d\'essais. Patientez 10 minutes.')], 429);
    if (!preg_match('/^\d{4}$/', $pin) || !password_verify($pin, $shop['pin_hash'])) { attempt($key); json_out(['error' => t('Code incorrect.'), 'bad' => 1], 403); }
}

$card = current_card($sid, $cookie);

switch ($action) {
    case 'state':
        if (!$card) $card = new_card($shop, $cookie);
        json_out(state($shop, $card));

    case 'stamp':
        if (!$card) json_out(['error' => t('Carte introuvable, rechargez la page.')], 400);
        pin_ok($shop, (string)($in['pin'] ?? ''), 'pin:' . $sid . ':' . $card['id']);
        if (too_many('pinip:' . $sid . ':' . ip(), 60, 600)) json_out(['error' => t('Trop d\'essais. Patientez quelques minutes.')], 429);
        attempt('pinip:' . $sid . ':' . ip());
        if ($card['last_visit'] && now() - (int)$card['last_visit'] < 60) json_out(['error' => t('Passage déjà validé il y a moins d\'une minute.')], 409);
        if ((int)$card['stamps'] >= (int)$shop['total']) json_out(['error' => t('Carte complète : tournez la roue !')], 409);
        q('UPDATE cards SET stamps=stamps+1, visits=visits+1, last_visit=? WHERE id=?', [now(), $card['id']]);
        log_event($sid, (int)$card['id'], 'stamp');
        json_out(state($shop, one('SELECT * FROM cards WHERE id=?', [$card['id']])));

    case 'spin':
        if (!$card) json_out(['error' => t('Carte introuvable.')], 400);
        db()->beginTransaction();
        $card = one('SELECT * FROM cards WHERE id=?', [$card['id']]);
        if ((int)$card['stamps'] < (int)$shop['total']) { db()->rollBack(); json_out(['error' => t('Votre carte n\'est pas encore complète.')], 409); }
        $prizes = shop_prizes($shop);
        $k = random_int(0, count($prizes) - 1);
        $code = new_voucher_code($shop);
        q('INSERT INTO vouchers(shop_id,card_id,code,prize,created_at) VALUES(?,?,?,?,?)', [$sid, $card['id'], $code, $prizes[$k], now()]);
        q('UPDATE cards SET stamps=0, cycles=cycles+1 WHERE id=?', [$card['id']]);
        db()->commit();
        log_event($sid, (int)$card['id'], 'spin', $prizes[$k]);
        json_out(['k' => $k, 'prize' => $prizes[$k], 'code' => $code] + state($shop, one('SELECT * FROM cards WHERE id=?', [$card['id']])));

    case 'restore':
        $no = (int)preg_replace('/\D/', '', (string)($in['number'] ?? ''));
        pin_ok($shop, (string)($in['pin'] ?? ''), 'rpin:' . $sid . ':' . ip());
        $old = one('SELECT * FROM cards WHERE shop_id=? AND number=?', [$sid, $no]);
        if (!$old) json_out(['error' => t('Aucune carte avec ce numéro.')], 404);
        $tok = bin2hex(random_bytes(24));
        q('UPDATE cards SET token_hash=? WHERE id=?', [hash('sha256', $tok), $old['id']]);
        if ($card && (int)$card['id'] !== (int)$old['id'] && (int)$card['stamps'] === 0 && (int)$card['visits'] === 0) q('DELETE FROM cards WHERE id=?', [$card['id']]);
        set_card_cookie($cookie, $tok);
        log_event($sid, (int)$old['id'], 'restore');
        json_out(state($shop, one('SELECT * FROM cards WHERE id=?', [$old['id']])));
}
json_out(['error' => t('Action inconnue.')], 400);
