<?php
/** Global shims so api/auth.php can run against SQLite in the test suite. */
declare(strict_types=1);

function db(): \TestApiAuth\SqlitePdo { return \TestApiAuth\Api::$pdo; }
function ok(array $data = []): void { throw new \TestApiAuth\Response(200, array_merge(['ok' => true], $data)); }
function fail(string $message, int $code = 400): void { throw new \TestApiAuth\Response($code, ['ok' => false, 'error' => $message]); }
function body(): array { return []; }
function token(): ?string { return $GLOBALS['__token'] ?? null; }

/** Mirrors api/config.php require_user(), minus the MySQL NOW() call. */
function require_user(): array
{
    $t = token();
    if (!$t) {
        fail('Not signed in', 401);
    }
    $st = db()->prepare(
        'SELECT u.id, u.name, u.email, u.phone, u.role, u.status
           FROM auth_tokens t JOIN users u ON u.id = t.user_id
          WHERE t.token_hash = ? AND t.expires_at > NOW() AND t.revoked_at IS NULL
          LIMIT 1'
    );
    $st->execute([hash('sha256', $t)]);
    $row = $st->fetch();
    if (!$row) {
        fail('Not signed in', 401);
    }
    if (($row['status'] ?? 'active') === 'suspended') {
        fail('This account is suspended. Please contact the studio.', 403);
    }
    return $row;
}
function clean_str(string $value, int $max = 255): string { return mb_substr(trim($value), 0, $max); }
function slugify(string $s): string
{
    $s = strtolower(trim($s));
    $s = preg_replace('/[^a-z0-9]+/', '-', $s);
    return trim($s, '-') ?: 'page';
}

/* Config constants api/config.php normally defines. */
define('TOKEN_TTL', 2592000);
define('RESET_TTL', 3600);
define('PUBLIC_BASE', 'https://pixelstudios.test');
define('MAIL_FROM', 'hello@pixelstudios.test');
define('BRAND_NAME', 'Pixel Studios');
define('MIGRATE_KEY', 'test-migrate-key');
