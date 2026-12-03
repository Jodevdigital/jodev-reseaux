<?php
// Administration (JoDev Digital) : création et gestion des commerces
require dirname(__DIR__) . '/inc/bootstrap.php';
require dirname(__DIR__) . '/inc/pro-layout.php';
start_session('fidsess');

// Empreinte de la clé de première installation (la clé elle-même n'est pas dans le code)
const SETUP_KEY_HASH = '3de61464d9b4b295e0a70c68493b2243b5230a77df96d4efe0b72623c2ebae02';

$adminHash = setting('admin_hash');

/* ---------- première installation ---------- */
if (!$adminHash) {
    $k = (string)($_GET['k'] ?? $_POST['k'] ?? '');
    if (!hash_equals(SETUP_KEY_HASH, hash('sha256', $k))) { http_response_code(404); exit('Page introuvable.'); }
    $err = '';
    if ($_SERVER['REQUEST_METHOD'] === 'POST') {
        check_csrf();
        $p1 = (string)($_POST['p1'] ?? ''); $p2 = (string)($_POST['p2'] ?? '');
        if (mb_strlen($p1) < 12) $err = 'Le mot de passe doit faire au moins 12 caractères.';
        elseif ($p1 !== $p2) $err = 'Les deux mots de passe ne sont pas identiques.';
        else {
            setting('admin_hash', password_hash($p1, PASSWORD_DEFAULT));
            session_regenerate_id(true); $_SESSION['admin'] = 1;
            go('./');
        }
    }
    page_head('Installation · ' . APP_NAME); ?>
<div class="login">
  <div class="logo"><span class="logo-mark">F</span>Fidélité · Administration</div>
  <h1>Créer votre mot de passe</h1>
  <p>Cette page ne s'affiche qu'une seule fois. Choisissez le mot de passe de l'administration (12 caractères minimum) et gardez-le précieusement.</p>
  <?php if ($err): ?><div class="msg no"><?= h($err) ?></div><?php endif; ?>
  <form method="post" action="./"><?= csrf_field() ?><input type="hidden" name="k" value="<?= h($k) ?>">
    <label for="p1">Mot de passe</label><input class="inp" id="p1" name="p1" type="password" autocomplete="new-password" minlength="12" required>
    <label for="p2">Confirmer</label><input class="inp" id="p2" name="p2" type="password" autocomplete="new-password" minlength="12" required>
    <button class="btn btn-dark" type="submit">Enregistrer</button>
  </form>
</div>
<?php page_foot(); exit; }

/* ---------- connexion ---------- */
if (empty($_SESSION['admin'])) {
    $err = '';
    if ($_SERVER['REQUEST_METHOD'] === 'POST') {
        check_csrf();
        if (too_many('adm:' . ip(), 6, 900)) $err = 'Trop d\'essais. Patientez 15 minutes.';
        elseif (password_verify((string)($_POST['pass'] ?? ''), $adminHash)) { session_regenerate_id(true); $_SESSION['admin'] = 1; go('./'); }
        else { attempt('adm:' . ip()); $err = 'Mot de passe incorrect.'; }
    }
    page_head('Administration · ' . APP_NAME); ?>
<div class="login">
  <div class="logo"><span class="logo-mark">F</span>Fidélité · Administration</div>
  <h1>Connexion</h1>
  <p>Réservé à JoDev Digital.</p>
  <?php if ($err): ?><div class="msg no"><?= h($err) ?></div><?php endif; ?>
  <form method="post" action="./"><?= csrf_field() ?>
    <label for="pass">Mot de passe</label><input class="inp" id="pass" name="pass" type="password" autocomplete="current-password" required>
    <button class="btn btn-dark" type="submit">Se connecter</button>
  </form>
</div>
<?php page_foot(); exit; }

/* ---------- actions ---------- */
function unique_slug(string $s, int $except = 0): string {
    $base = slugify($s); $slug = $base; $i = 2;
    while (one('SELECT 1 FROM shops WHERE slug=? AND id<>?', [$slug, $except])) $slug = $base . '-' . $i++;
    return $slug;
}
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    check_csrf();
    $a = (string)($_POST['a'] ?? '');
    $id = (int)($_POST['id'] ?? 0);
    switch ($a) {
        case 'logout':
            $_SESSION = []; session_regenerate_id(true); go('./');
        case 'create':
            $name = trim(mb_substr(strip_tags((string)($_POST['name'] ?? '')), 0, 60));
            $pin = (string)($_POST['pin'] ?? ''); $pass = (string)($_POST['pass'] ?? '');
            $gurl = trim((string)($_POST['google_url'] ?? ''));
            $total = (int)($_POST['total'] ?? 10); if (!in_array($total, [6, 8, 10, 12], true)) $total = 10;
            if ($name === '') { flash(null, 'Le nom est obligatoire.'); go('./?new=1'); }
            if (!preg_match('/^\d{4}$/', $pin)) { flash(null, 'Le code de caisse doit faire 4 chiffres.'); go('./?new=1'); }
            if (mb_strlen($pass) < 8) { flash(null, 'Le mot de passe du commerçant doit faire au moins 8 caractères.'); go('./?new=1'); }
            if ($gurl !== '' && !valid_url($gurl)) { flash(null, 'Le lien Google doit commencer par https://'); go('./?new=1'); }
            $slug = unique_slug(trim((string)($_POST['slug'] ?? '')) ?: $name);
            $prizes = clean_prizes(preg_split('/\R/', (string)($_POST['prizes'] ?? '')));
            q('INSERT INTO shops(slug,name,color,total,prizes,pin_hash,pass_hash,google_url,created_at) VALUES(?,?,?,?,?,?,?,?,?)',
              [$slug, $name, valid_color((string)($_POST['color'] ?? '')), $total, json_encode($prizes, JSON_UNESCAPED_UNICODE), password_hash($pin, PASSWORD_DEFAULT), password_hash($pass, PASSWORD_DEFAULT), $gurl, now()]);
            flash('Commerce créé : identifiant « ' . $slug . ' ».');
            go('./?id=' . db()->lastInsertId());
        case 'toggle':
            q('UPDATE shops SET active=1-active WHERE id=?', [$id]);
            flash('Statut modifié.'); go('./?id=' . $id);
        case 'reset':
            $pin = (string)($_POST['pin'] ?? ''); $pass = (string)($_POST['pass'] ?? '');
            if ($pin !== '') { if (!preg_match('/^\d{4}$/', $pin)) { flash(null, 'Le code doit faire 4 chiffres.'); go('./?id=' . $id); } q('UPDATE shops SET pin_hash=? WHERE id=?', [password_hash($pin, PASSWORD_DEFAULT), $id]); }
            if ($pass !== '') { if (mb_strlen($pass) < 8) { flash(null, 'Le mot de passe doit faire au moins 8 caractères.'); go('./?id=' . $id); } q('UPDATE shops SET pass_hash=? WHERE id=?', [password_hash($pass, PASSWORD_DEFAULT), $id]); }
            flash($pin === '' && $pass === '' ? 'Rien à changer.' : 'Accès mis à jour.'); go('./?id=' . $id);
        case 'open':
            if (one('SELECT 1 FROM shops WHERE id=?', [$id])) { $_SESSION['shop_id'] = $id; go('../pro/'); }
            go('./');
        case 'adminpass':
            $p1 = (string)($_POST['p1'] ?? '');
            if (!password_verify((string)($_POST['old'] ?? ''), $adminHash)) { flash(null, 'Mot de passe actuel incorrect.'); go('./?compte=1'); }
            if (mb_strlen($p1) < 12) { flash(null, '12 caractères minimum.'); go('./?compte=1'); }
            setting('admin_hash', password_hash($p1, PASSWORD_DEFAULT)); flash('Mot de passe changé.'); go('./?compte=1');
    }
    go('./');
}

/* ---------- pages ---------- */
$shops = all('SELECT s.*, (SELECT COUNT(*) FROM cards c WHERE c.shop_id=s.id) n_cards, (SELECT MAX(created_at) FROM events e WHERE e.shop_id=s.id) last_ev FROM shops s ORDER BY s.name');
$cur = isset($_GET['id']) ? one('SELECT * FROM shops WHERE id=?', [(int)$_GET['id']]) : null;
$view = $cur ? 'shop' : (isset($_GET['new']) ? 'new' : (isset($_GET['compte']) ? 'compte' : 'list'));
page_head('Administration · ' . APP_NAME);
?>
<div class="app-dash">
  <aside class="side">
    <div class="side-shop"><span class="logo-mark">F</span><div><b>Fidélité</b><small>Administration</small></div></div>
    <nav>
      <a href="./"<?= $view === 'list' || $view === 'shop' ? ' aria-current="page"' : '' ?>><?= nav_icon('shops') ?>Commerces</a>
      <a href="./?new=1"<?= $view === 'new' ? ' aria-current="page"' : '' ?>><?= nav_icon('clients') ?>Nouveau commerce</a>
      <a href="./?compte=1"<?= $view === 'compte' ? ' aria-current="page"' : '' ?>><?= nav_icon('settings') ?>Mon compte</a>
    </nav>
    <div class="side-foot"><form method="post" action="./"><?= csrf_field() ?><input type="hidden" name="a" value="logout"><button type="submit" style="color:var(--mute);text-decoration:underline;font-size:12.5px">Se déconnecter</button></form></div>
  </aside>
  <div>
    <nav class="mob-nav"><a href="./"<?= $view === 'list' || $view === 'shop' ? ' aria-current="page"' : '' ?>>Commerces</a><a href="./?new=1"<?= $view === 'new' ? ' aria-current="page"' : '' ?>>Nouveau</a><a href="./?compte=1"<?= $view === 'compte' ? ' aria-current="page"' : '' ?>>Mon compte</a></nav>
    <main class="main">
<?php if ($view === 'list'): ?>
      <div class="main-top"><h1>Commerces</h1><a class="btn btn-dark btn-sm" href="./?new=1">Nouveau commerce</a></div>
      <?php show_flash(); ?>
      <div class="panel tbl">
        <?php if (!$shops): ?><p class="empty" style="padding:16px">Aucun commerce pour l'instant. Créez le premier.</p><?php else: ?>
        <table><thead><tr><th>Commerce</th><th>Identifiant</th><th>Clients</th><th>Dernière activité</th><th>Statut</th></tr></thead><tbody>
        <?php foreach ($shops as $s): ?><tr><td><a href="./?id=<?= (int)$s['id'] ?>"><?= h($s['name']) ?></a></td><td class="num"><?= h($s['slug']) ?></td><td><?= (int)$s['n_cards'] ?></td><td><?= h(ago($s['last_ev'] ? (int)$s['last_ev'] : null)) ?></td><td><span class="badge<?= $s['active'] ? ' ok' : '' ?>"><?= $s['active'] ? 'Actif' : 'Suspendu' ?></span></td></tr><?php endforeach; ?>
        </tbody></table><?php endif; ?>
      </div>

<?php elseif ($view === 'new'): ?>
      <div class="main-top"><h1>Nouveau commerce</h1></div>
      <?php show_flash(); ?>
      <div class="panel">
        <form method="post" action="./"><?= csrf_field() ?><input type="hidden" name="a" value="create">
          <div class="field"><label for="name">Nom du commerce</label><input class="inp" id="name" name="name" maxlength="60" required></div>
          <div class="field"><label for="slug">Identifiant</label><div class="help">Lettres, chiffres et tirets. Sert à la connexion du commerçant et au lien de la carte. Vide : créé à partir du nom.</div><input class="inp" id="slug" name="slug" maxlength="40" pattern="[a-z0-9-]*" placeholder="boulangerie-martin"></div>
          <div class="field"><label for="color">Couleur</label><input type="color" id="color" name="color" value="#8E2F22" style="width:44px;height:36px;border:1px solid var(--line-2);border-radius:8px;padding:2px;background:#fff"></div>
          <div class="field"><span class="lab">Passages pour tourner la roue</span><div class="seg"><?php foreach ([6, 8, 10, 12] as $n): ?><label><input type="radio" name="total" value="<?= $n ?>"<?= $n === 10 ? ' checked' : '' ?>><span><?= $n ?></span></label><?php endforeach; ?></div></div>
          <div class="field"><label for="prizes">Cadeaux de la roue</label><div class="help">Un par ligne, 8 au maximum, 22 caractères chacun.</div><textarea class="inp" id="prizes" name="prizes" rows="5" style="height:auto;padding:9px 11px">Un café offert
Une viennoiserie
-10 % sur l'achat
Une boisson offerte</textarea></div>
          <div class="field"><label for="g">Lien des avis Google</label><div class="help">Facultatif.</div><input class="inp" id="g" name="google_url" inputmode="url" placeholder="https://g.page/r/..."></div>
          <div class="field"><label for="pin">Code de caisse (4 chiffres)</label><div class="help">Le commerçant pourra le changer dans ses réglages.</div><input class="inp" id="pin" name="pin" inputmode="numeric" maxlength="4" pattern="\d{4}" style="max-width:140px" required autocomplete="off"></div>
          <div class="field"><label for="pass">Mot de passe du commerçant</label><div class="help">8 caractères minimum. Transmettez-le au commerçant, il pourra le changer.</div><input class="inp" id="pass" name="pass" type="text" minlength="8" style="max-width:300px" required autocomplete="off"></div>
          <button class="btn btn-dark" type="submit" style="margin-top:16px">Créer le commerce</button>
        </form>
      </div>

<?php elseif ($view === 'shop'):
    $st = shop_stats((int)$cur['id']); $link = base_url() . '/c/' . $cur['slug']; ?>
      <div class="main-top"><h1><?= h($cur['name']) ?></h1>
        <form method="post" action="./"><?= csrf_field() ?><input type="hidden" name="a" value="open"><input type="hidden" name="id" value="<?= (int)$cur['id'] ?>"><button class="btn btn-dark btn-sm" type="submit">Ouvrir son espace commerçant</button></form></div>
      <?php show_flash(); ?>
      <div class="kpis">
        <div class="kpi"><span>Clients</span><b><?= $st['cards'] ?></b><em>+<?= $st['cards_month'] ?> ce mois-ci</em></div>
        <div class="kpi"><span>Passages ce mois-ci</span><b><?= $st['stamps'] ?></b></div>
        <div class="kpi"><span>Cadeaux gagnés</span><b><?= $st['wins'] ?></b><em>ce mois-ci</em></div>
        <div class="kpi"><span>Avis ouverts</span><b><?= $st['reviews'] ?></b><em>ce mois-ci</em></div>
      </div>
      <div class="panel">
        <div class="field"><span class="lab">Identifiant de connexion</span><div class="num" style="font-family:var(--mono)"><?= h($cur['slug']) ?></div></div>
        <div class="field"><span class="lab">Lien de la carte client</span><a href="<?= h($link) ?>" target="_blank" rel="noopener"><?= h($link) ?></a></div>
        <div class="field"><span class="lab">Espace commerçant</span><a href="<?= h(base_url()) ?>/pro/" target="_blank" rel="noopener"><?= h(base_url()) ?>/pro/</a></div>
        <div class="field" style="border:0"><span class="lab">Statut</span><div class="help"><?= $cur['active'] ? 'Actif : la carte et l\'espace commerçant fonctionnent.' : 'Suspendu : la carte affiche « plus active » et le commerçant ne peut plus se connecter. Rien n\'est effacé.' ?></div>
          <form method="post" action="./" data-confirm="<?= $cur['active'] ? 'Suspendre ce commerce ?' : 'Réactiver ce commerce ?' ?>"><?= csrf_field() ?><input type="hidden" name="a" value="toggle"><input type="hidden" name="id" value="<?= (int)$cur['id'] ?>"><button class="btn btn-light btn-sm" type="submit"><?= $cur['active'] ? 'Suspendre' : 'Réactiver' ?></button></form></div>
      </div>
      <div class="panel">
        <div class="panel-h">Accès oubliés<span>Laissez vide ce que vous ne changez pas.</span></div>
        <form class="tools" method="post" action="./"><?= csrf_field() ?><input type="hidden" name="a" value="reset"><input type="hidden" name="id" value="<?= (int)$cur['id'] ?>">
          <input class="inp" name="pin" inputmode="numeric" maxlength="4" pattern="\d{4}" placeholder="Nouveau code (4 chiffres)" style="max-width:200px" autocomplete="off">
          <input class="inp" name="pass" type="text" minlength="8" placeholder="Nouveau mot de passe" style="max-width:240px" autocomplete="off">
          <button class="btn btn-light" type="submit">Mettre à jour</button></form>
      </div>

<?php else: ?>
      <div class="main-top"><h1>Mon compte</h1></div>
      <?php show_flash(); ?>
      <div class="panel">
        <form method="post" action="./"><?= csrf_field() ?><input type="hidden" name="a" value="adminpass">
          <div class="field" style="border:0"><span class="lab">Changer le mot de passe de l'administration</span><div class="help">12 caractères minimum.</div>
          <div class="tools"><input class="inp" name="old" type="password" placeholder="Mot de passe actuel" autocomplete="current-password" required><input class="inp" name="p1" type="password" minlength="12" placeholder="Nouveau mot de passe" autocomplete="new-password" required><button class="btn btn-light" type="submit">Changer</button></div></div>
        </form>
      </div>
<?php endif; ?>
    </main>
  </div>
</div>
<?php page_foot();
