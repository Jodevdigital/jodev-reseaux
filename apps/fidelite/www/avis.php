<?php
require __DIR__ . '/inc/bootstrap.php';
$shop = shop_by_slug((string)($_GET['c'] ?? ''));
if (!$shop || !valid_url($shop['google_url'])) { http_response_code(404); exit(t('Lien indisponible.')); }
if (!too_many('rev:' . $shop['id'] . ':' . ip(), 3, 3600)) { attempt('rev:' . $shop['id'] . ':' . ip()); log_event((int)$shop['id'], null, 'review'); }
header('Location: ' . $shop['google_url'], true, 302);
