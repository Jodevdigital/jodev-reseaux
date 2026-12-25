<?php
// Espace commerçant
require dirname(__DIR__) . '/inc/bootstrap.php';
require dirname(__DIR__) . '/inc/pro-layout.php';
start_session('fidsess');

$shop = !empty($_SESSION['shop_id']) ? one('SELECT * FROM shops WHERE id=?', [(int)$_SESSION['shop_id']]) : null;
if ($shop && !$shop['active'] && empty($_SESSION['admin'])) { unset($_SESSION['shop_id']); $shop = null; }

/* ---------- connexion ---------- */
if (!$shop) {
    $err = '';
    if ($_SERVER['REQUEST_METHOD'] === 'POST' && ($_POST['a'] ?? '') === 'login') {
        check_csrf();
        $slug = strtolower(trim((string)($_POST['slug'] ?? '')));
        $k1 = 'login:' . ip(); $k2 = 'loginshop:' . $slug;
        if (too_many($k1, 10, 900) || too_many($k2, 10, 900)) $err = t('Trop d\'essais. Patientez quelques minutes.');
        else {
            $s = one('SELECT * FROM shops WHERE slug=? AND active=1', [$slug]);
            if ($s && password_verify((string)($_POST['pass'] ?? ''), $s['pass_hash'])) {
                session_regenerate_id(true);
                $_SESSION['shop_id'] = (int)$s['id'];
                go('./');
            }
            attempt($k1); attempt($k2);
            $err = t('Identifiant ou mot de passe incorrect.');
        }
    }
    page_head(t('Espace commerçant') . ' · ' . APP_NAME); ?>
<div class="login">
  <div class="logo"><span class="logo-mark">F</span><?= h(t('Fidélité')) ?><span style="margin-left:auto;font-weight:400"><?= lang_switch() ?></span></div>
  <h1><?= h(t('Espace commerçant')) ?></h1>
  <p><?= h(t('Connectez-vous pour suivre vos clients et valider leurs cadeaux.')) ?></p>
  <?php if ($err): ?><div class="msg no"><?= h($err) ?></div><?php endif; ?>
  <form method="post" action="./">
    <?= csrf_field() ?><input type="hidden" name="a" value="login">
    <label for="slug"><?= h(t('Identifiant du commerce')) ?></label>
    <input class="inp" id="slug" name="slug" autocomplete="username" autocapitalize="none" required value="<?= h($_POST['slug'] ?? '') ?>">
    <label for="pass"><?= h(t('Mot de passe')) ?></label>
    <input class="inp" id="pass" name="pass" type="password" autocomplete="current-password" required>
    <button class="btn btn-dark" type="submit"><?= h(t('Se connecter')) ?></button>
  </form>
</div>
<?php page_foot(); exit; }

$sid = (int)$shop['id'];
$p = (string)($_GET['p'] ?? 'dash');
if (!in_array($p, ['dash', 'clients', 'rewards', 'qr', 'settings'], true)) $p = 'dash';

/* ---------- actions ---------- */
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    check_csrf();
    $a = (string)($_POST['a'] ?? '');
    switch ($a) {
        case 'logout':
            $_SESSION = []; session_regenerate_id(true); go('./');
        case 'manual':
            $c = one('SELECT * FROM cards WHERE id=? AND shop_id=?', [(int)($_POST['card'] ?? 0), $sid]);
            if (!$c) { flash(null, t('Carte introuvable.')); go('?p=clients'); }
            if ((int)$c['stamps'] >= (int)$shop['total']) { flash(null, t('Cette carte est déjà complète : le client peut tourner la roue.')); go('?p=clients&q=' . (int)$c['number']); }
            q('UPDATE cards SET stamps=stamps+1, visits=visits+1, last_visit=? WHERE id=?', [now(), $c['id']]);
            log_event($sid, (int)$c['id'], 'manual');
            flash(t('Passage ajouté à la carte %s.', card_no((int)$c['number'])));
            go('?p=clients&q=' . (int)$c['number']);
        case 'redeem':
            $v = one('SELECT * FROM vouchers WHERE id=? AND shop_id=?', [(int)($_POST['v'] ?? 0), $sid]);
            if (!$v || $v['used_at']) { flash(null, t('Ce bon a déjà été utilisé.')); go('?p=rewards'); }
            q('UPDATE vouchers SET used_at=? WHERE id=?', [now(), $v['id']]);
            log_event($sid, (int)$v['card_id'], 'redeem', $v['prize']);
            flash(t('Bon %s validé : %s.', $v['code'], $v['prize']));
            go('?p=rewards');
        case 'settings':
            $name = trim(mb_substr(strip_tags((string)($_POST['name'] ?? '')), 0, 60));
            $total = (int)($_POST['total'] ?? 10);
            $gurl = trim((string)($_POST['google_url'] ?? ''));
            if ($name === '') { flash(null, t('Le nom du commerce est obligatoire.')); go('?p=settings'); }
            if ($gurl !== '' && !valid_url($gurl)) { flash(null, t('Le lien Google doit commencer par https://')); go('?p=settings'); }
            if (!in_array($total, [6, 8, 10, 12], true)) $total = 10;
            $prizes = clean_prizes((array)($_POST['prizes'] ?? []));
            q('UPDATE shops SET name=?, color=?, total=?, prizes=?, google_url=? WHERE id=?', [$name, valid_color((string)($_POST['color'] ?? ($_POST['color_custom'] ?? ''))), $total, json_encode($prizes, JSON_UNESCAPED_UNICODE), $gurl, $sid]);
            flash(t('Réglages enregistrés.'));
            go('?p=settings');
        case 'pin':
            $pin = (string)($_POST['pin'] ?? '');
            if (!preg_match('/^\d{4}$/', $pin) || $pin !== (string)($_POST['pin2'] ?? '')) { flash(null, t('Le code doit faire 4 chiffres, tapé deux fois à l\'identique.')); go('?p=settings#code'); }
            q('UPDATE shops SET pin_hash=? WHERE id=?', [password_hash($pin, PASSWORD_DEFAULT), $sid]);
            flash(t('Code de caisse changé.'));
            go('?p=settings#code');
        case 'password':
            $new = (string)($_POST['new'] ?? '');
            if (empty($_SESSION['admin']) && !password_verify((string)($_POST['old'] ?? ''), $shop['pass_hash'])) { flash(null, t('Mot de passe actuel incorrect.')); go('?p=settings#mdp'); }
            if (mb_strlen($new) < 8) { flash(null, t('Le nouveau mot de passe doit faire au moins 8 caractères.')); go('?p=settings#mdp'); }
            q('UPDATE shops SET pass_hash=? WHERE id=?', [password_hash($new, PASSWORD_DEFAULT), $sid]);
            flash(t('Mot de passe changé.'));
            go('?p=settings#mdp');
    }
    go('./');
}

/* ---------- pages ---------- */
$titles = ['dash' => t('Tableau de bord'), 'clients' => t('Clients'), 'rewards' => t('Récompenses'), 'qr' => t('Présentoir QR'), 'settings' => t('Réglages')];
$link = base_url() . '/c/' . $shop['slug'];
page_head($titles[$p] . ' · ' . $shop['name'], $shop['color']);
$ini = initials($shop['name']);
?>
<div class="app-dash">
  <aside class="side">
    <div class="side-shop"><span class="avatar"><?= h($ini) ?></span><div><b><?= h($shop['name']) ?></b><small><?= h(t('Espace commerçant')) ?></small></div></div>
    <nav>
      <?php foreach ($titles as $k => $tt): ?><a href="?p=<?= $k ?>"<?= $k === $p ? ' aria-current="page"' : '' ?>><?= nav_icon($k) ?><?= h($tt) ?></a><?php endforeach; ?>
    </nav>
    <div class="side-foot">
      <a href="<?= h($link) ?>" target="_blank" rel="noopener"><?= h(t('Voir ma carte client')) ?></a>
      <?= lang_switch() ?>
      <?php if (!empty($_SESSION['admin'])): ?><a href="../admin/"><?= h(t('Retour à l\'administration')) ?></a><?php endif; ?>
      <form method="post" action="./"><?= csrf_field() ?><input type="hidden" name="a" value="logout"><button type="submit" style="color:var(--mute);text-decoration:underline;font-size:12.5px"><?= h(t('Se déconnecter')) ?></button></form>
    </div>
  </aside>
  <div>
    <nav class="mob-nav"><?php foreach ($titles as $k => $tt): ?><a href="?p=<?= $k ?>"<?= $k === $p ? ' aria-current="page"' : '' ?>><?= h($tt) ?></a><?php endforeach; ?></nav>
    <main class="main">
      <div class="main-top"><h1><?= h($titles[$p]) ?></h1>
        <?php if ($p === 'qr'): ?><button class="btn btn-dark btn-sm" type="button" data-print><?= h(t('Imprimer')) ?></button><?php endif; ?>
      </div>
      <?php show_flash(); ?>

<?php if ($p === 'dash'):
    $st = shop_stats($sid);
    $max = max(1, max($st['days']));
    $feed = all('SELECT e.*, c.number FROM events e LEFT JOIN cards c ON c.id=e.card_id WHERE e.shop_id=? ORDER BY e.id DESC LIMIT 12', [$sid]); ?>
      <div class="kpis">
        <div class="kpi"><span><?= h(t('Clients')) ?></span><b><?= $st['cards'] ?></b><em><?= h(t('+%d ce mois-ci', $st['cards_month'])) ?></em></div>
        <div class="kpi"><span><?= h(t('Passages ce mois-ci')) ?></span><b><?= $st['stamps'] ?></b><em><?= h(t('validés en caisse')) ?></em></div>
        <div class="kpi"><span><?= h(t('Cadeaux gagnés')) ?></span><b><?= $st['wins'] ?></b><em><?= h(t('ce mois-ci')) ?></em></div>
        <div class="kpi"><span><?= h(t('Page d\'avis ouverte')) ?></span><b><?= $st['reviews'] ?></b><em><?= h(t('ce mois-ci')) ?></em></div>
      </div>
      <div class="row2" style="margin-top:10px">
        <div class="panel chart"><div class="panel-h"><?= h(t('Passages')) ?><span><?= h(t('30 derniers jours')) ?></span></div>
          <svg viewBox="0 0 300 160" preserveAspectRatio="none" role="img" aria-label="<?= h(t('Passages par jour')) ?>">
            <?php foreach ($st['days'] as $i => $n): $hgt = $n ? max(3, 150 * $n / $max) : 1.5; ?><rect x="<?= $i * 10 + 1.5 ?>" y="<?= round(156 - $hgt, 1) ?>" width="7" height="<?= round($hgt, 1) ?>" rx="1.5" fill="<?= $n ? 'var(--brand)' : 'var(--bg-3)' ?>"><title><?= h(fdate(strtotime('today') - (29 - $i) * 86400) . ' : ' . $n) ?></title></rect><?php endforeach; ?>
          </svg>
          <div class="chart-x"><span><?= h(fdate(strtotime('today') - 29 * 86400)) ?></span><span><?= h(fdate(strtotime('today') - 14 * 86400)) ?></span><span><?= h(t('Aujourd\'hui')) ?></span></div>
        </div>
        <div class="panel"><div class="panel-h"><?= h(t('Activité récente')) ?></div>
          <?php if (!$feed): ?><p class="empty"><?= h(t('Rien pour l\'instant. Posez le présentoir QR en caisse : les premières cartes apparaîtront ici.')) ?></p><?php else: ?>
          <ul class="feed"><?php foreach ($feed as $e): ?><li><i class="dot <?= event_dot($e['type']) ?>"></i><p><?= h(event_label($e)) ?></p><time><?= h(ago((int)$e['created_at'])) ?></time></li><?php endforeach; ?></ul>
          <?php endif; ?>
        </div>
      </div>

<?php elseif ($p === 'clients'):
    $qs = preg_replace('/\D/', '', (string)($_GET['q'] ?? ''));
    $rows = $qs !== '' ? all('SELECT * FROM cards WHERE shop_id=? AND number=?', [$sid, (int)$qs]) : all('SELECT * FROM cards WHERE shop_id=? ORDER BY COALESCE(last_visit, created_at) DESC LIMIT 200', [$sid]); ?>
      <div class="panel tbl">
        <div class="panel-h">
          <form class="tools" method="get" action="./"><input type="hidden" name="p" value="clients"><input class="inp" name="q" inputmode="numeric" placeholder="<?= h(t('Numéro de carte')) ?>" value="<?= h($qs) ?>"><button class="btn btn-light btn-sm" type="submit"><?= h(t('Rechercher')) ?></button><?php if ($qs !== ''): ?><a class="btn btn-light btn-sm" href="?p=clients"><?= h(t('Tout voir')) ?></a><?php endif; ?></form>
          <span><?= h(t('Le numéro est affiché sur la carte du client.')) ?></span>
        </div>
        <?php if (!$rows): ?><p class="empty" style="padding:6px 16px 16px"><?= h($qs !== '' ? t('Aucune carte avec ce numéro.') : t('Aucun client pour l\'instant.')) ?></p><?php else: ?>
        <table>
          <thead><tr><th><?= h(t('Carte')) ?></th><th><?= h(t('Progression')) ?></th><th><?= h(t('Passages')) ?></th><th><?= h(t('Cadeaux')) ?></th><th><?= h(t('Dernier passage')) ?></th><th></th></tr></thead>
          <tbody><?php foreach ($rows as $c): $pc = min(100, round(100 * $c['stamps'] / max(1, $shop['total']))); ?>
            <tr><td class="num"><?= h(card_no((int)$c['number'])) ?></td>
              <td><span class="prog"><i><b style="width:<?= $pc ?>%"></b></i><?= (int)$c['stamps'] ?>/<?= (int)$shop['total'] ?></span></td>
              <td><?= (int)$c['visits'] ?></td><td><?= (int)$c['cycles'] ?></td><td><?= h(ago($c['last_visit'] ? (int)$c['last_visit'] : null)) ?></td>
              <td style="text-align:right"><?php if ($c['stamps'] < $shop['total']): ?><form class="inline" method="post" action="./"><?= csrf_field() ?><input type="hidden" name="a" value="manual"><input type="hidden" name="card" value="<?= (int)$c['id'] ?>"><button class="btn btn-light btn-sm" type="submit"><?= h(t('+1 passage')) ?></button></form><?php else: ?><span class="badge ok"><?= h(t('Roue à tourner')) ?></span><?php endif; ?></td></tr>
          <?php endforeach; ?></tbody>
        </table><?php endif; ?>
      </div>

<?php elseif ($p === 'rewards'):
    $code = strtoupper(trim((string)($_GET['code'] ?? '')));
    $found = $code !== '' ? one('SELECT v.*, c.number FROM vouchers v JOIN cards c ON c.id=v.card_id WHERE v.shop_id=? AND v.code=?', [$sid, $code]) : null;
    $open = all('SELECT v.*, c.number FROM vouchers v JOIN cards c ON c.id=v.card_id WHERE v.shop_id=? AND v.used_at IS NULL ORDER BY v.id DESC LIMIT 100', [$sid]);
    $used = all('SELECT v.*, c.number FROM vouchers v JOIN cards c ON c.id=v.card_id WHERE v.shop_id=? AND v.used_at IS NOT NULL ORDER BY v.used_at DESC LIMIT 20', [$sid]); ?>
      <div class="panel">
        <div class="panel-h"><?= h(t('Vérifier un bon')) ?><span><?= h(t('Tapez le code affiché sur le téléphone du client.')) ?></span></div>
        <form class="tools" method="get" action="./"><input type="hidden" name="p" value="rewards"><input class="inp" name="code" autocapitalize="characters" placeholder="<?= h(initials($shop['name'])) ?>-1234" value="<?= h($code) ?>" style="font-family:var(--mono)"><button class="btn btn-dark btn-sm" type="submit"><?= h(t('Vérifier')) ?></button></form>
        <?php if ($code !== ''): if (!$found): ?><div class="msg no"><?= h(t('Aucun bon avec ce code.')) ?></div>
        <?php elseif ($found['used_at']): ?><div class="msg no"><?= h(t('Bon déjà utilisé le %s.', fdatetime((int)$found['used_at']))) ?></div>
        <?php else: ?><div class="msg ok"><?= h(t('Bon valable : %s (carte %s).', $found['prize'], card_no((int)$found['number']))) ?></div>
          <form method="post" action="./"><?= csrf_field() ?><input type="hidden" name="a" value="redeem"><input type="hidden" name="v" value="<?= (int)$found['id'] ?>"><button class="btn btn-dark" type="submit"><?= h(t('Offrir le cadeau et clôturer le bon')) ?></button></form>
        <?php endif; endif; ?>
      </div>
      <div class="panel tbl">
        <div class="panel-h"><?= h(t('Bons à utiliser')) ?><span><?= count($open) ?></span></div>
        <?php if (!$open): ?><p class="empty" style="padding:6px 16px 16px"><?= h(t('Aucun bon en attente.')) ?></p><?php else: ?>
        <table><thead><tr><th><?= h(t('Code')) ?></th><th><?= h(t('Cadeau')) ?></th><th><?= h(t('Carte')) ?></th><th><?= h(t('Gagné')) ?></th><th></th></tr></thead><tbody>
        <?php foreach ($open as $v): ?><tr><td class="num"><?= h($v['code']) ?></td><td><?= h($v['prize']) ?></td><td class="num"><?= h(card_no((int)$v['number'])) ?></td><td><?= h(ago((int)$v['created_at'])) ?></td>
          <td style="text-align:right"><form class="inline" method="post" action="./"><?= csrf_field() ?><input type="hidden" name="a" value="redeem"><input type="hidden" name="v" value="<?= (int)$v['id'] ?>"><button class="btn btn-light btn-sm" type="submit"><?= h(t('Utilisé')) ?></button></form></td></tr><?php endforeach; ?>
        </tbody></table><?php endif; ?>
      </div>
      <?php if ($used): ?><div class="panel tbl">
        <div class="panel-h"><?= h(t('Derniers bons utilisés')) ?></div>
        <table><thead><tr><th><?= h(t('Code')) ?></th><th><?= h(t('Cadeau')) ?></th><th><?= h(t('Carte')) ?></th><th><?= h(t('Utilisé')) ?></th></tr></thead><tbody>
        <?php foreach ($used as $v): ?><tr><td class="num"><?= h($v['code']) ?></td><td><?= h($v['prize']) ?></td><td class="num"><?= h(card_no((int)$v['number'])) ?></td><td><?= h(fdatetime((int)$v['used_at'])) ?></td></tr><?php endforeach; ?>
        </tbody></table></div><?php endif; ?>

<?php elseif ($p === 'qr'): ?>
      <p class="no-print" style="font-size:14px;color:var(--mute);margin-bottom:18px;max-width:620px"><?= h(t('Imprimez ce présentoir (format A6) et posez-le près de la caisse. Vos clients scannent le code avec l\'appareil photo : leur carte s\'ouvre, sans appli à installer.')) ?></p>
      <div class="qr-grid">
        <?php foreach (['', 'dark'] as $tone): ?>
        <div>
          <div class="tent <?= $tone ?>">
            <div class="tl"><span class="avatar"><?= h($ini) ?></span><?= h($shop['name']) ?></div>
            <h5><?= h(t('Votre carte de fidélité est ici')) ?></h5>
            <div class="qr" data-qr="<?= h($link) ?>"></div>
            <div class="tf"><?= h(t('Scannez avec l\'appareil photo. Au %de passage, tournez la roue des cadeaux.', (int)$shop['total'])) ?></div>
          </div>
        </div>
        <?php endforeach; ?>
      </div>
      <p class="qr-cap no-print" style="text-align:left;margin-top:18px"><?= h(t('Lien de votre carte :')) ?> <a href="<?= h($link) ?>" target="_blank" rel="noopener"><?= h($link) ?></a> <button class="btn btn-light btn-sm" type="button" data-copy="<?= h($link) ?>" data-done="<?= h(t('Copié')) ?>"><?= h(t('Copier')) ?></button></p>

<?php elseif ($p === 'settings'):
    $pz = shop_prizes($shop);
    $cols = ['#8E2F22', '#1F4E3D', '#1E3A5F', '#6B3FA0', '#B4532A', '#0B0B0C', '#9C2F5E', '#2F6FDB']; ?>
      <div class="panel">
        <form method="post" action="./?p=settings"><?= csrf_field() ?><input type="hidden" name="a" value="settings">
          <div class="field"><label for="name"><?= h(t('Nom du commerce')) ?></label><div class="help"><?= h(t('Affiché en haut de la carte de vos clients.')) ?></div><input class="inp" id="name" name="name" maxlength="60" required value="<?= h($shop['name']) ?>"></div>
          <div class="field"><span class="lab"><?= h(t('Couleur')) ?></span><div class="help"><?= h(t('La couleur de votre carte et de la roue.')) ?></div>
            <div class="swatches"><?php $cur = valid_color($shop['color']); foreach ($cols as $c): ?><label style="background:<?= $c ?>" title="<?= $c ?>"><input type="radio" name="color" value="<?= $c ?>"<?= $cur === $c ? ' checked' : '' ?>><i></i></label><?php endforeach; ?>
              <input type="color" name="color_custom" value="<?= h($cur) ?>" data-color aria-label="<?= h(t('Autre couleur')) ?>"></div></div>
          <div class="field"><span class="lab"><?= h(t('Nombre de passages pour tourner la roue')) ?></span><div class="help"><?= h(t('Après ce nombre de passages, la carte est complète.')) ?></div>
            <div class="seg"><?php foreach ([6, 8, 10, 12] as $n): ?><label><input type="radio" name="total" value="<?= $n ?>"<?= (int)$shop['total'] === $n ? ' checked' : '' ?>><span><?= $n ?></span></label><?php endforeach; ?></div></div>
          <div class="field"><span class="lab"><?= h(t('Cadeaux de la roue')) ?></span><div class="help"><?= h(t('Jusqu\'à 8 cadeaux, 22 caractères chacun. Tous gagnants. Laissez vide pour en retirer.')) ?></div>
            <div class="prizes"><?php for ($i = 0; $i < 8; $i++): ?><input class="inp" name="prizes[]" maxlength="22" value="<?= h($pz[$i] ?? '') ?>" placeholder="<?= h(t('Cadeau %d', $i + 1)) ?>"><?php endfor; ?></div></div>
          <div class="field"><label for="g"><?= h(t('Lien vers vos avis Google')) ?></label><div class="help"><?= h(t('Facultatif. Le client peut laisser un avis, sans aucune récompense en échange (règle de Google).')) ?></div><input class="inp" id="g" name="google_url" inputmode="url" placeholder="https://g.page/r/..." value="<?= h($shop['google_url']) ?>"></div>
          <button class="btn btn-dark" type="submit" style="margin-top:16px"><?= h(t('Enregistrer')) ?></button>
        </form>
      </div>
      <div class="panel" id="code">
        <form method="post" action="./?p=settings"><?= csrf_field() ?><input type="hidden" name="a" value="pin">
          <div class="field" style="border:0"><span class="lab"><?= h(t('Code de caisse')) ?></span><div class="help"><?= h(t('Les 4 chiffres que vous tapez sur le téléphone du client pour valider un passage. Ne le donnez à personne.')) ?></div>
            <div class="tools"><input class="inp" name="pin" type="password" inputmode="numeric" maxlength="4" pattern="\d{4}" autocomplete="new-password" placeholder="<?= h(t('Nouveau code')) ?>" style="max-width:160px" required><input class="inp" name="pin2" type="password" inputmode="numeric" maxlength="4" pattern="\d{4}" autocomplete="new-password" placeholder="<?= h(t('Confirmer')) ?>" style="max-width:160px" required><button class="btn btn-light" type="submit"><?= h(t('Changer le code')) ?></button></div></div>
        </form>
      </div>
      <div class="panel" id="mdp">
        <form method="post" action="./?p=settings"><?= csrf_field() ?><input type="hidden" name="a" value="password">
          <div class="field" style="border:0"><span class="lab"><?= h(t('Mot de passe de l\'espace commerçant')) ?></span><div class="help"><?= h(t('Identifiant de connexion : %s', $shop['slug'])) ?></div>
            <div class="tools"><?php if (empty($_SESSION['admin'])): ?><input class="inp" name="old" type="password" autocomplete="current-password" placeholder="<?= h(t('Mot de passe actuel')) ?>" required><?php endif; ?><input class="inp" name="new" type="password" autocomplete="new-password" minlength="8" placeholder="<?= h(t('Nouveau mot de passe')) ?>" required><button class="btn btn-light" type="submit"><?= h(t('Changer')) ?></button></div></div>
        </form>
      </div>
<?php endif; ?>
    </main>
  </div>
</div>
<?php page_foot($p === 'qr');
