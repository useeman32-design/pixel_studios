<?php
/**
 * Router for PHP's built-in server (local preview only).
 *
 *   PIXEL_SQLITE=/tmp/pixel-preview.sqlite \
 *     php -S 0.0.0.0:8000 -t nfc-site nfc-site/api/router.php
 *
 * It mirrors the rewrite rules in nfc-site/.htaccess and api/.htaccess so the
 * same pretty URLs the cPanel host serves also work locally.
 */

declare(strict_types=1);

$root = dirname(__DIR__);   // nfc-site/
$path = parse_url($_SERVER['REQUEST_URI'] ?? '/', PHP_URL_PATH) ?: '/';
$path = trim($path, '/');

/* --- /api/* → api/index.php?route=* ------------------------------------- */
if (str_starts_with($path, 'api/')) {
    $route = substr($path, 4);
    /* A real file under /api (the preview seed endpoint, for example). */
    if ($route !== '' && is_file($root . '/api/' . $route)) {
        require $root . '/api/' . $route;
        return true;
    }
    $_GET['route'] = $route;
    require $root . '/api/index.php';
    return true;
}

/* --- /dashboard → /dashboard/ ------------------------------------------- */
if ($path === 'dashboard') {
    header('Location: /dashboard/', true, 301);
    return true;
}

/* --- /card/amina → /card/amina.html ------------------------------------- */
if (preg_match('#^card/([A-Za-z0-9_\-]+)/?$#', $path, $m)) {
    /* A hand-built page (the demo) wins; otherwise the live template. */
    if (is_file($root . '/card/' . $m[1] . '.html')) {
        readfile($root . '/card/' . $m[1] . '.html');
        return true;
    }
    $_GET['slug'] = $m[1];
    readfile($root . '/card/page.html');
    return true;
}

/* --- /login, /reset → the dashboard screens ----------------------------- */
if (in_array($path, ['login', 'reset'], true)) {
    header('Location: /dashboard/' . $path . '.html', true, 301);
    return true;
}

/* --- anything else that exists on disk ---------------------------------- */
$file = $root . '/' . $path;
if ($path !== '' && is_file($file) && !str_ends_with($file, '.php')) {
    return false;   /* let the built-in server serve it */
}

return false;
