<?php
require __DIR__ . '/inc/bootstrap.php';
$slug = (string)($_GET['c'] ?? '');
$shop = shop_by_slug($slug);
$base = rtrim(dirname($_SERVER['SCRIPT_NAME']), '/');
if (!$shop) { http_response_code(404); ?>
<!doctype html><html lang="<?= lang() ?>"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title><?= h(t('Carte introuvable')) ?></title><link rel="stylesheet" href="<?= h($base) ?>/assets/app.css"><body class="client"><p class="closed"><?= h(t("Cette carte de fidélité n'existe pas ou n'est plus active.")) ?></p></body></html>
<?php exit; }
$ini = initials($shop['name']);
?><!doctype html>
<html lang="<?= lang() ?>">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="robots" content="noindex, nofollow">
<meta name="theme-color" content="#F2F2F0">
<title><?= h(t('Carte de fidélité')) ?> · <?= h($shop['name']) ?></title>
<link rel="stylesheet" href="<?= h($base) ?>/assets/app.css">
<style>:root{--brand:<?= h(valid_color($shop['color'])) ?>}</style>
</head>
<body class="client" id="body" data-slug="<?= h($shop['slug']) ?>" data-api="<?= h($base) ?>/api.php" data-avis="<?= h($base) ?>/avis.php?c=<?= h($shop['slug']) ?>" data-ini="<?= h($ini) ?>" data-shop="<?= h($shop['name']) ?>">
<div class="cl">
  <div class="ah"><span class="avatar"><?= h($ini) ?></span><div><b><?= h($shop['name']) ?></b><small><?= h(t('Carte de fidélité')) ?></small></div><?= lang_switch() ?></div>

  <div class="card3d" id="card3d"><div class="flip" id="flip"><div class="pass face" id="pass"><div class="pass-top"><span><?= h(t('Carte de fidélité')) ?></span><span>…</span></div><div class="pass-val"><div><small>&nbsp;</small><b>–</b></div></div><div class="stamps"></div></div><div class="pass face back" id="passBack"></div></div></div>
  <button class="pbtn" id="mainBtn" type="button" disabled><?= h(t('Chargement…')) ?></button>

  <div class="blk" id="vBlk" hidden><div class="blk-h"><?= h(t('Vos bons cadeaux')) ?></div><ul class="vlist" id="vList"></ul><div class="note"><?= h(t('Montrez le code en caisse pour utiliser votre bon.')) ?></div></div>

  <?php if (valid_url($shop['google_url'])): ?>
  <div class="blk">
    <div class="blk-h"><?= h(t('Votre avis compte')) ?><span class="stars" aria-hidden="true"><?php for ($i = 0; $i < 5; $i++): ?><svg viewBox="0 0 20 20"><path fill="currentColor" d="M10 1.5l2.6 5.5 6 .8-4.4 4.1 1.1 6L10 15l-5.3 2.9 1.1-6L1.4 7.8l6-.8z"/></svg><?php endfor; ?></span></div>
    <p><?= h(t('Vous aimez %s ? Quelques mots sur Google nous aident beaucoup.', $shop['name'])) ?></p>
    <a class="pbtn line" href="<?= h($base) ?>/avis.php?c=<?= h($shop['slug']) ?>" target="_blank" rel="noopener"><?= h(t('Laisser un avis sur Google')) ?></a>
    <div class="note"><?= h(t('Sans contrepartie, selon les règles de Google.')) ?></div>
  </div>
  <?php endif; ?>

  <div class="blk" id="hBlk" hidden><div class="blk-h"><?= h(t('Vos derniers passages')) ?></div><ul class="hist" id="hist"></ul></div>

  <div class="foot-cl"><button type="button" id="restoreBtn"><?= h(t('Vous avez déjà une carte sur un autre téléphone ?')) ?></button><div style="margin-top:10px"><?= h(t("Ajoutez cette page à votre écran d'accueil pour la retrouver facilement.")) ?></div><div style="margin-top:14px"><?= h(t('Fidélité par JoDev Digital')) ?></div></div>
</div>

<div class="sheet-bg" id="sheetBg"></div>
<div class="sheet" id="sheet" role="dialog" aria-label="<?= h(t('Code du commerçant')) ?>">
  <div class="grab"></div>
  <h4 id="shTitle"><?= h(t('Validation en caisse')) ?></h4>
  <p class="s" id="shSub"><?= h(t('Tendez votre téléphone : le commerçant tape son code secret.')) ?></p>
  <input class="inp" id="restoreNo" inputmode="numeric" placeholder="<?= h(t('Numéro de votre ancienne carte')) ?>" hidden>
  <div class="dots" id="dots"><i></i><i></i><i></i><i></i></div>
  <div class="pad" id="pad">
    <button type="button">1</button><button type="button">2</button><button type="button">3</button>
    <button type="button">4</button><button type="button">5</button><button type="button">6</button>
    <button type="button">7</button><button type="button">8</button><button type="button">9</button>
    <button type="button" class="k" data-k="x"><?= h(t('Annuler')) ?></button><button type="button">0</button><button type="button" class="k" data-k="b"><?= h(t('Effacer')) ?></button>
  </div>
  <p class="err" id="shErr"></p>
</div>

<div class="layer" id="wheelLayer">
  <h4><?= h(t('Votre carte est complète')) ?></h4>
  <p class="s"><?= h(t('Tournez la roue : tous les cadeaux sont gagnants.')) ?></p>
  <div class="wbox">
    <svg class="ptr" id="ptr" viewBox="0 0 28 38"><path d="M14 37L3 12a11 11 0 0122 0z" fill="#FFFFFF"/><path d="M14 37L3 12a11 11 0 0111-11z" fill="#E4E4E2"/><circle cx="14" cy="10" r="4" fill="#0D0D0F"/></svg>
    <div class="wheel" id="wheel"></div>
    <div class="hub"><?= h($ini) ?></div>
  </div>
  <button class="pbtn" id="spinBtn" type="button"><?= h(t('Tourner la roue')) ?></button>
  <button class="pbtn line" id="laterBtn" type="button"><?= h(t('Plus tard')) ?></button>
</div>

<div class="layer" id="wonLayer">
  <h4 style="font-size:26px"><?= t('Félicitations&nbsp;!') ?></h4>
  <p class="s"><?= h(t('Montrez ce bon en caisse.')) ?></p>
  <div class="ticket">
    <div class="ticket-top"><small><?= h(t('%s vous offre', $shop['name'])) ?></small><b id="won">…</b></div>
    <div class="ticket-bot"><small><?= h(t('Code du bon')) ?></small><b id="wcode">…</b><span class="valid"><i></i><?= h(t('Bon valable')) ?></span></div>
  </div>
  <button class="pbtn line" id="okBtn" type="button" style="margin-top:18px"><?= h(t('Retour à ma carte')) ?></button>
</div>

<canvas class="confetti" id="confetti"></canvas>
<div class="toast" id="toast" role="status"></div>
<script src="<?= h($base) ?>/assets/carte.js"></script>
</body>
</html>
