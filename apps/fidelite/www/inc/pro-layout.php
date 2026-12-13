<?php
// Mise en page commune de l'espace commerçant et de l'administration

function nav_icon(string $k): string {
    $p = [
        'dash' => '<path d="M2.5 9.5h4v4h-4zM9.5 2.5h4v11h-4zM2.5 2.5h4v4h-4z"/>',
        'clients' => '<circle cx="8" cy="5.5" r="2.6"/><path d="M2.8 13.5c.6-2.6 2.6-4 5.2-4s4.6 1.4 5.2 4"/>',
        'rewards' => '<rect x="2" y="6" width="12" height="8" rx="1"/><path d="M8 6v8M2 9.5h12M8 6C7 3 4.2 3 4.6 4.9 5 6.4 8 6 8 6s3 .4 3.4-1.1C11.8 3 9 3 8 6z"/>',
        'qr' => '<path d="M2.5 2.5h4v4h-4zM9.5 2.5h4v4h-4zM2.5 9.5h4v4h-4zM9.5 9.5h1.5v1.5H9.5zM12 12h1.5v1.5H12zM12 9.5h1.5M9.5 13.5H11"/>',
        'settings' => '<circle cx="8" cy="8" r="2.2"/><path d="M8 1.8v1.6M8 12.6v1.6M1.8 8h1.6M12.6 8h1.6M3.6 3.6l1.1 1.1M11.3 11.3l1.1 1.1M3.6 12.4l1.1-1.1M11.3 4.7l1.1-1.1"/>',
        'shops' => '<path d="M2.5 6.5l1-4h9l1 4M2.5 6.5v7h11v-7M2.5 6.5h11M6.5 13.5v-4h3v4"/>',
    ][$k] ?? '';
    return '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" stroke-linecap="round">' . $p . '</svg>';
}

function page_head(string $title, string $brand = '#8E2F22'): void {
    $b = rtrim(dirname($_SERVER['SCRIPT_NAME'], 2), '/'); ?>
<!doctype html>
<html lang="<?= lang() ?>">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<title><?= h($title) ?></title>
<link rel="stylesheet" href="<?= h($b) ?>/assets/app.css">
<style>:root{--brand:<?= h(valid_color($brand)) ?>}</style>
</head>
<body class="pro">
<?php }

function page_foot(bool $qr = false): void {
    $b = rtrim(dirname($_SERVER['SCRIPT_NAME'], 2), '/');
    if ($qr) echo '<script src="' . h($b) . '/assets/qrcode.js"></script>';
    echo '<script src="' . h($b) . '/assets/pro.js"></script></body></html>';
}

function flash(?string $ok = null, ?string $no = null): void {
    if ($ok !== null) $_SESSION['flash'] = ['ok', $ok];
    if ($no !== null) $_SESSION['flash'] = ['no', $no];
}
function show_flash(): void {
    if (empty($_SESSION['flash'])) return;
    [$k, $m] = $_SESSION['flash']; unset($_SESSION['flash']);
    echo '<div class="msg ' . h($k) . '" role="status">' . h($m) . '</div>';
}
function go(string $url): void { header('Location: ' . $url, true, 303); exit; }
function csrf_field(): string { return '<input type="hidden" name="csrf" value="' . h(csrf()) . '">'; }
