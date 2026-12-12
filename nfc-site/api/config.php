<?php
/**
 * PIXEL STUDIOS · NFC platform API — configuration & helpers
 * ---------------------------------------------------------
 * 1. Create a MySQL database in cPanel (Databases → MySQL Databases).
 * 2. Import api/schema.sql with phpMyAdmin.
 * 3. Fill in the four constants below.
 *
 * Auth reuses the token table from ../backend (register.php / login.php),
 * so a user signed into the mobile app is signed in here too.
 */

declare(strict_types=1);

/* ============================ EDIT THESE ============================ */
define('DB_HOST', 'localhost');
define('DB_NAME', 'pixelst_nfc');
define('DB_USER', 'pixelst_admin');
define('DB_PASS', 'CHANGE_ME');

/** Base URL of the public site and card pages, used to build every link. */
define('PUBLIC_BASE', 'https://pixelstudios.com.ng');

/** Bearer tokens live this long (seconds). 30 days. */
define('TOKEN_TTL', 2592000);

/** Password-reset links live this long (seconds). One hour. */
define('RESET_TTL', 3600);

/** Email-confirmation links live this long (seconds). Three days. */
define('VERIFY_TTL', 259200);

/** From address for reset emails. Use a mailbox on your own domain. */
define('MAIL_FROM', 'hello@pixelstudios.com.ng');
define('BRAND_NAME', 'Pixel Studios');

/**
 * Where new briefs land. Every order placed on the landing page is emailed
 * here as well as stored in the admin panel (Admin → Orders). A comma
 * separates several addresses.
 */
define('ORDER_EMAIL', 'hello@pixelstudios.com.ng');

/** The studio's WhatsApp number, in international form, digits only. */
define('WHATSAPP_NUMBER', '2349031528732');

/**
 * One-off schema key. Set a long random string, then call
 *   POST /api/auth/migrate {"key":"…"}
 * once and set it back to '' afterwards.
 */
define('MIGRATE_KEY', '');
/* ====================================================================== */

/*
 * Local/offline preview only. On the real host DB_HOST is a normal hostname
 * and none of this runs. Point the front-end at the bundled PHP server:
 *
 *   PIXEL_SQLITE=/absolute/path/to/preview.sqlite \
 *     php -S 0.0.0.0:8000 -t nfc-site nfc-site/api/router.php
 *
 * and bootstrap it once with  /api/preview/seed . Keep this off in production.
 */
if (getenv('PIXEL_SQLITE')) {
    define('PIXEL_PREVIEW', true);
    require_once __DIR__ . '/preview/db.php';
}
/* ====================================================================== */

header('Content-Type: application/json; charset=utf-8');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Headers: Content-Type, Authorization');
header('Access-Control-Allow-Methods: GET, POST, OPTIONS');
header('Cache-Control: no-store');

if (($_SERVER['REQUEST_METHOD'] ?? 'GET') === 'OPTIONS') {
    http_response_code(204);
    exit;
}

/* Some shared hosts strip the Authorization header — recover it. */
if (empty($_SERVER['HTTP_AUTHORIZATION']) && !empty($_SERVER['REDIRECT_HTTP_AUTHORIZATION'])) {
    $_SERVER['HTTP_AUTHORIZATION'] = $_SERVER['REDIRECT_HTTP_AUTHORIZATION'];
}

function db(): PDO
{
    static $pdo = null;
    /* Declared first: a static initializer in a branch would reset on every call. */
    static $preview = null;
    if (defined('PIXEL_PREVIEW')) {
        if ($preview === null) {
            $preview = preview_db();
        }
        return $preview;
    }
    if ($pdo === null) {
        try {
            $pdo = new PDO(
                'mysql:host=' . DB_HOST . ';dbname=' . DB_NAME . ';charset=utf8mb4',
                DB_USER,
                DB_PASS,
                [
                    PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,
                    PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
                    PDO::ATTR_EMULATE_PREPARES   => false,
                ]
            );
        } catch (PDOException $e) {
            fail('Database connection failed', 500);
        }
    }
    return $pdo;
}

function body(): array
{
    $raw = file_get_contents('php://input');
    if (!$raw) {
        return $_POST ?: [];
    }
    $json = json_decode($raw, true);
    return is_array($json) ? $json : [];
}

function ok(array $data = []): void
{
    echo json_encode(array_merge(['ok' => true], $data));
    exit;
}

function fail(string $message, int $code = 400): void
{
    http_response_code($code);
    echo json_encode(['ok' => false, 'error' => $message]);
    exit;
}

/** Current bearer token, or null. */
function token(): ?string
{
    $h = $_SERVER['HTTP_AUTHORIZATION'] ?? '';
    if (preg_match('/^Bearer\s+(\S+)$/i', $h, $m)) {
        return $m[1];
    }
    return null;
}

/**
 * Resolve the signed-in user from the bearer token.
 * Returns the user row (id, name, email, phone, role, status …) or null.
 */
function auth_user(): ?array
{
    $t = token();
    if (!$t) {
        return null;
    }
    $hash = hash('sha256', $t);
    $st = db()->prepare(
        'SELECT u.id, u.name AS name, u.email, u.phone, u.role, u.status, t.user_id
           FROM auth_tokens t
           JOIN users u ON u.id = t.user_id
          WHERE t.token_hash = ? AND t.expires_at > NOW() AND t.revoked_at IS NULL
          LIMIT 1'
    );
    $st->execute([$hash]);
    $row = $st->fetch();
    return $row ?: null;
}

/** Same as auth_user() but exits 401 when there is no valid session. */
function require_user(): array
{
    $u = auth_user();
    if (!$u) {
        fail('Not signed in', 401);
    }
    /* A suspension lands immediately, even on a token issued before it. */
    if (($u['status'] ?? 'active') === 'suspended') {
        fail('This account is suspended. Please contact the studio.', 403);
    }
    return $u;
}

/** Trim and clamp a free-text field before it reaches the database. */
function clean_str(string $value, int $max = 255): string
{
    $value = trim(preg_replace('/\s+/u', ' ', $value) ?? '');
    return mb_substr($value, 0, $max);
}

function slugify(string $s): string
{
    $s = strtolower(trim($s));
    $s = preg_replace('/[^a-z0-9]+/', '-', $s);
    return trim($s, '-') ?: 'page';
}
