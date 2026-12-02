<?php
/**
 * PIXEL STUDIOS · authentication for the private area
 * ---------------------------------------------------
 * Self-serve signup, sign-in, password reset, session handling and the admin
 * role that gates the staff panel.
 *
 * Add this to the TOP of api/index.php, right after the config require:
 *
 *     require __DIR__ . '/auth.php';
 *
 * It only defines functions; nothing runs until a route calls them.
 */

declare(strict_types=1);

/* --------------------------------------------------------------- schema --
 * The auth columns the rest of the site needs. Safe to run repeatedly.
 * Call once from your hosting panel, or hit /api/migrate-auth with the
 * MIGRATE_KEY below set. Never leaves MIGRATE_KEY blank in production.
 */
function auth_migrate(): void
{
    /* The SQLite preview builds these tables itself (api/preview/db.php). */
    if (defined('PIXEL_PREVIEW')) {
        return;
    }
    $pdo = db();
    $pdo->exec("
        CREATE TABLE IF NOT EXISTS users (
          id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
          name VARCHAR(120) NOT NULL,
          email VARCHAR(190) NOT NULL,
          phone VARCHAR(40) NOT NULL,
          password_hash VARCHAR(255) NOT NULL,
          about VARCHAR(500) NOT NULL DEFAULT '',
          instagram VARCHAR(190) NOT NULL DEFAULT '',
          x_handle VARCHAR(190) NOT NULL DEFAULT '',
          facebook VARCHAR(190) NOT NULL DEFAULT '',
          linkedin VARCHAR(190) NOT NULL DEFAULT '',
          website VARCHAR(190) NOT NULL DEFAULT '',
          role ENUM('customer','staff','admin') NOT NULL DEFAULT 'customer',
          status ENUM('active','suspended','pending') NOT NULL DEFAULT 'active',
          email_verified_at DATETIME NULL DEFAULT NULL,
          last_login_at DATETIME NULL DEFAULT NULL,
          created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
          updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
          UNIQUE KEY uq_users_email (email),
          KEY idx_users_phone (phone),
          KEY idx_users_role (role)
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    ");

    /* Columns added after the first release — guarded so old databases upgrade. */
    $columns = [
        'role'              => "ENUM('customer','staff','admin') NOT NULL DEFAULT 'customer' AFTER website",
        'status'            => "ENUM('active','suspended','pending') NOT NULL DEFAULT 'active' AFTER role",
        'email_verified_at' => 'DATETIME NULL DEFAULT NULL AFTER status',
        'last_login_at'     => 'DATETIME NULL DEFAULT NULL AFTER email_verified_at',
    ];
    $existing = $pdo->query('SHOW COLUMNS FROM users')->fetchAll(PDO::FETCH_COLUMN);
    foreach ($columns as $name => $definition) {
        if (!in_array($name, $existing, true)) {
            $pdo->exec("ALTER TABLE users ADD COLUMN $name $definition");
        }
    }

    $pdo->exec("
        CREATE TABLE IF NOT EXISTS auth_tokens (
          id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
          user_id INT UNSIGNED NOT NULL,
          token_hash CHAR(64) NOT NULL,
          expires_at DATETIME NOT NULL,
          revoked_at DATETIME NULL DEFAULT NULL,
          created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
          UNIQUE KEY uq_tokens_hash (token_hash),
          KEY idx_tokens_user (user_id),
          CONSTRAINT fk_tokens_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    ");

    /* Single-use email-confirmation tokens. */
    $pdo->exec("
        CREATE TABLE IF NOT EXISTS email_verifications (
          id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
          user_id INT UNSIGNED NOT NULL,
          token_hash CHAR(64) NOT NULL,
          expires_at DATETIME NOT NULL,
          used_at DATETIME NULL DEFAULT NULL,
          created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
          UNIQUE KEY uq_verify_hash (token_hash),
          KEY idx_verify_user (user_id),
          CONSTRAINT fk_verify_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    ");

    /* Single-use password reset tokens. Only the hash is stored. */
    $pdo->exec("
        CREATE TABLE IF NOT EXISTS password_resets (
          id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
          user_id INT UNSIGNED NOT NULL,
          token_hash CHAR(64) NOT NULL,
          expires_at DATETIME NOT NULL,
          used_at DATETIME NULL DEFAULT NULL,
          created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
          UNIQUE KEY uq_resets_hash (token_hash),
          KEY idx_resets_user (user_id),
          CONSTRAINT fk_resets_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    ");
}

/* ------------------------------------------------------------ utilities -- */
function auth_config(): array
{
    /* Override any of these before including this file if you prefer. */
    return [
        'reset_ttl'      => defined('RESET_TTL') ? RESET_TTL : 3600,
        'verify_ttl'     => defined('VERIFY_TTL') ? VERIFY_TTL : 259200,
        'min_password'   => 8,
        'migrate_key'    => defined('MIGRATE_KEY') ? MIGRATE_KEY : '',
        'from_email'     => defined('MAIL_FROM') ? MAIL_FROM : 'hello@pixelstudios.ng',
        'brand'          => defined('BRAND_NAME') ? BRAND_NAME : 'Pixel Studios',
    ];
}

function auth_now(): string
{
    return gmdate('Y-m-d H:i:s');
}

function auth_new_token(): string
{
    return bin2hex(random_bytes(32));
}

function auth_hash(string $token): string
{
    return hash('sha256', $token);
}

function auth_client_ip(): string
{
    return mb_substr((string)($_SERVER['REMOTE_ADDR'] ?? ''), 0, 45);
}

/** Very small per-IP throttle for the public auth routes. */
function auth_throttle(string $bucket, int $limit, int $windowSeconds): void
{
    $pdo = db();
    if (!defined('PIXEL_PREVIEW')) {
    $pdo->exec("
        CREATE TABLE IF NOT EXISTS auth_throttle (
          id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
          bucket VARCHAR(80) NOT NULL,
          ip VARCHAR(45) NOT NULL,
          created_at INT UNSIGNED NOT NULL,
          KEY idx_throttle_lookup (bucket, ip, created_at)
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
    ");
    }
    $ip = auth_client_ip();
    $since = time() - $windowSeconds;
    $st = $pdo->prepare('SELECT COUNT(*) FROM auth_throttle WHERE bucket = ? AND ip = ? AND created_at > ?');
    $st->execute([$bucket, $ip, $since]);
    if ((int)$st->fetchColumn() >= $limit) {
        fail('Too many attempts. Please wait a minute and try again.', 429);
    }
    $pdo->prepare('INSERT INTO auth_throttle (bucket, ip, created_at) VALUES (?, ?, ?)')
        ->execute([$bucket, $ip, time()]);
    $pdo->exec('DELETE FROM auth_throttle WHERE created_at < ' . (time() - 86400));
}

function auth_validate_password(string $password): void
{
    $cfg = auth_config();
    if (strlen($password) < $cfg['min_password']) {
        fail('Password must be at least ' . $cfg['min_password'] . ' characters.', 422);
    }
    if (preg_match('/^[a-z]+$/i', $password)) {
        fail('Use at least one number or symbol in the password.', 422);
    }
}

function auth_normalise_email(string $email): string
{
    return strtolower(trim($email));
}

function auth_public_user(array $row): array
{
    return [
        'id'     => (int)$row['id'],
        'name'   => (string)$row['name'],
        'email'  => (string)$row['email'],
        'phone'  => (string)($row['phone'] ?? ''),
        'role'   => (string)($row['role'] ?? 'customer'),
        'status' => (string)($row['status'] ?? 'active'),
        'emailVerified' => !empty($row['email_verified_at']),
    ];
}

/* ------------------------------------------------------------- sessions -- */
function auth_issue_token(int $userId): string
{
    $token = auth_new_token();
    $pdo = db();
    $pdo->prepare('INSERT INTO auth_tokens (user_id, token_hash, expires_at) VALUES (?, ?, ?)')
        ->execute([$userId, auth_hash($token), gmdate('Y-m-d H:i:s', time() + TOKEN_TTL)]);
    $pdo->prepare('UPDATE users SET last_login_at = ? WHERE id = ?')->execute([auth_now(), $userId]);
    return $token;
}

function auth_revoke_current(): void
{
    $token = token();
    if ($token) {
        db()->prepare('UPDATE auth_tokens SET revoked_at = NOW() WHERE token_hash = ?')
            ->execute([auth_hash($token)]);
    }
}

function auth_revoke_all(int $userId): void
{
    db()->prepare('UPDATE auth_tokens SET revoked_at = NOW() WHERE user_id = ? AND revoked_at IS NULL')
        ->execute([$userId]);
}

/* ------------------------------------------------------------- mailers --- */
/**
 * Sends the reset link. cPanel's mail() works out of the box; swap this for
 * SMTP (PHPMailer) if deliverability matters to you.
 */
function auth_send_mail(string $to, string $subject, string $body): bool
{
    $cfg = auth_config();
    $headers = 'From: ' . $cfg['from_email'] . "\r\n" . 'Reply-To: ' . $cfg['from_email'] . "\r\n"
        . 'Content-Type: text/plain; charset=UTF-8';
    return @mail($to, $subject, $body, $headers);
}

function auth_send_reset_email(string $to, string $name, string $link): bool
{
    $cfg = auth_config();
    $body = "Hi " . $name . ",\n\n"
        . "Someone asked to reset the password for your " . $cfg['brand'] . " account.\n"
        . "If that was you, open this link within the next hour:\n\n"
        . $link . "\n\n"
        . "If you did not ask for this, you can ignore this email — your password stays the same.\n\n"
        . $cfg['brand'];
    return auth_send_mail($to, 'Reset your ' . $cfg['brand'] . ' password', $body);
}

/**
 * Welcome note, sent once at sign-up and on demand from the admin panel.
 * Includes the confirmation link when the address is still unconfirmed, so
 * the two emails do not arrive as a pair.
 */
function auth_send_welcome(int $userId, bool $resend = false): bool
{
    $cfg = auth_config();
    $row = auth_row($userId);
    $first = explode(' ', trim((string)$row['name']))[0] ?: 'there';

    $link = rtrim(PUBLIC_BASE, '/') . '/dashboard/';
    $body = "Hi " . $first . ",\n\n"
        . ($resend ? "Here is your " . $cfg['brand'] . " account again.\n\n"
                   : "Welcome to " . $cfg['brand'] . ". Your account is ready.\n\n")
        . "Sign in any time: " . $link . "\n\n"
        . "Your page address: " . rtrim(PUBLIC_BASE, '/') . "/card/" . page_slug_of($userId) . "\n\n"
        . "Two things worth doing first:\n"
        . "  1. Fill in your business page — it is what people see when they tap your card.\n"
        . "  2. Publish your card from My devices once the details are right.\n\n"
        . "Your first card ships paused so nothing half-finished goes live.\n\n"
        . "If you did not create this account, reply to this email and we will remove it.\n\n"
        . $cfg['brand'];

    return auth_send_mail((string)$row['email'], ($resend ? 'Your ' : 'Welcome to ') . $cfg['brand'] . ' account', $body);
}

/** The slug of a user's page, or '' when they have none yet. */
function page_slug_of(int $userId): string
{
    $st = db()->prepare('SELECT slug FROM pages WHERE user_id = ? ORDER BY id ASC LIMIT 1');
    $st->execute([$userId]);
    return (string)($st->fetchColumn() ?: '');
}

function auth_send_verify_email(string $to, string $name, string $link): bool
{
    $cfg = auth_config();
    $body = "Hi " . $name . ",\n\n"
        . "Welcome to " . $cfg['brand'] . ". One quick thing — confirm this is your email address:\n\n"
        . $link . "\n\n"
        . "The link works for three days. Until you confirm, your page and cards keep working "
        . "normally; confirming just lets us reach you about orders and password resets.\n\n"
        . $cfg['brand'];
    return auth_send_mail($to, 'Confirm your ' . $cfg['brand'] . ' email', $body);
}

/* --------------------------------------------------------------- routes -- */
/**
 * POST /api/auth/register
 * { name, email, phone, password, business? }
 * Creates the customer, their Smart Card page and one draft card.
 */
function auth_route_register(array $in): void
{
    auth_throttle('register', 8, 600);

    $name     = clean_str((string)($in['name'] ?? ''), 120);
    $email    = auth_normalise_email((string)($in['email'] ?? ''));
    $phone    = clean_str((string)($in['phone'] ?? ''), 40);
    $password = (string)($in['password'] ?? '');
    $business = clean_str((string)($in['business'] ?? ''), 140);

    if (mb_strlen($name) < 2) {
        fail('Please enter your full name.', 422);
    }
    if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
        fail('Please enter a valid email address.', 422);
    }
    if (strlen(preg_replace('/\D/', '', $phone) ?? '') < 7) {
        fail('Please enter a valid phone number.', 422);
    }
    auth_validate_password($password);

    $pdo = db();
    $st = $pdo->prepare('SELECT id FROM users WHERE email = ? LIMIT 1');
    $st->execute([$email]);
    if ($st->fetch()) {
        fail('An account with that email already exists. Try signing in instead.', 409);
    }

    $pdo->beginTransaction();
    try {
        $pdo->prepare(
            'INSERT INTO users (name, email, phone, password_hash, email_verified_at)
             VALUES (?, ?, ?, ?, NULL)'
        )->execute([$name, $email, $phone, password_hash($password, PASSWORD_DEFAULT)]);
        $userId = (int)$pdo->lastInsertId();

        /* Every account owns one page, so the dashboard has something to edit. */
        $slug = auth_unique_slug($business !== '' ? $business : $name);
        $pdo->prepare(
            'INSERT INTO pages (user_id, slug, business_name, phone, whatsapp, email, plan)
             VALUES (?, ?, ?, ?, ?, ?, ?)'
        )->execute([$userId, $slug, $business !== '' ? $business : $name, $phone, $phone, $email, 'Premium Portfolio']);
        $pageId = (int)$pdo->lastInsertId();

        /* One draft card so the first tap works as soon as they publish. */
        $pdo->prepare(
            'INSERT INTO devices (public_id, page_id, type, name, status, link_url, issued_on)
             VALUES (?, ?, ?, ?, ?, ?, ?)'
        )->execute([
            'card-' . substr(bin2hex(random_bytes(4)), 0, 6),
            $pageId, 'card', 'My first card', 'paused',
            rtrim(PUBLIC_BASE, '/') . '/card/' . $slug,
            gmdate('M Y'),
        ]);

        $token = auth_issue_token($userId);
        $pdo->commit();
    } catch (Throwable $e) {
        if ($pdo->inTransaction()) {
            $pdo->rollBack();
        }
        error_log('auth_route_register: ' . $e->getMessage());
        fail('We could not create the account. Please try again.', 500);
    }

    /* The account exists now. A mail or token hiccup must not undo that. */
    try {
        auth_send_welcome($userId);
    } catch (Throwable $e) {
        error_log('auth_send_welcome: ' . $e->getMessage());
    }
    try {
        auth_send_verification($userId);
    } catch (Throwable $e) {
        error_log('auth_send_verification: ' . $e->getMessage());
    }

    $user = auth_row($userId);
    ok([
        'token' => $token,
        'user'  => auth_public_user($user),
        'page'  => ['slug' => $slug, 'url' => rtrim(PUBLIC_BASE, '/') . '/card/' . $slug],
    ]);
}

function auth_unique_slug(string $base): string
{
    $slug = slugify($base);
    $pdo = db();
    $candidate = $slug;
    $n = 2;
    while (true) {
        $st = $pdo->prepare('SELECT 1 FROM pages WHERE slug = ? LIMIT 1');
        $st->execute([$candidate]);
        if (!$st->fetch()) {
            return $candidate;
        }
        $candidate = $slug . '-' . $n++;
    }
}

function auth_row(int $userId): array
{
    $st = db()->prepare('SELECT * FROM users WHERE id = ? LIMIT 1');
    $st->execute([$userId]);
    $row = $st->fetch();
    if (!$row) {
        fail('Account not found.', 404);
    }
    return $row;
}

/** POST /api/auth/login { email, password } */
function auth_route_login(array $in): void
{
    auth_throttle('login', 12, 300);

    $email    = auth_normalise_email((string)($in['email'] ?? ''));
    $password = (string)($in['password'] ?? '');

    $st = db()->prepare('SELECT * FROM users WHERE email = ? LIMIT 1');
    $st->execute([$email]);
    $user = $st->fetch();

    /* Same message whether the email or the password was wrong. */
    if (!$user || !password_verify($password, (string)$user['password_hash'])) {
        fail('Email or password is incorrect.', 401);
    }
    if (($user['status'] ?? 'active') === 'suspended') {
        fail('This account is suspended. Please contact the studio.', 403);
    }

    /* Transparently upgrade old hashes. */
    if (password_needs_rehash((string)$user['password_hash'], PASSWORD_DEFAULT)) {
        db()->prepare('UPDATE users SET password_hash = ? WHERE id = ?')
            ->execute([password_hash($password, PASSWORD_DEFAULT), (int)$user['id']]);
    }

    $token = auth_issue_token((int)$user['id']);
    ok(['token' => $token, 'user' => auth_public_user(auth_row((int)$user['id']))]);
}

/** POST /api/auth/logout */
function auth_route_logout(): void
{
    auth_revoke_current();
    ok();
}

/** GET /api/auth/me */
function auth_route_me(): void
{
    $user = require_user();
    ok(['user' => auth_public_user(auth_row((int)$user['id']))]);
}

/** POST /api/auth/password { current, password } — change own password */
function auth_route_password(array $in): void
{
    $user = require_user();
    $row = auth_row((int)$user['id']);
    $current = (string)($in['current'] ?? '');
    $password = (string)($in['password'] ?? '');

    if (!password_verify($current, (string)$row['password_hash'])) {
        fail('Your current password is not correct.', 422);
    }
    auth_validate_password($password);
    db()->prepare('UPDATE users SET password_hash = ? WHERE id = ?')
        ->execute([password_hash($password, PASSWORD_DEFAULT), (int)$row['id']]);
    /* Sign out everywhere else, then hand back a fresh token. */
    auth_revoke_all((int)$row['id']);
    ok(['token' => auth_issue_token((int)$row['id'])]);
}

/**
 * POST /api/auth/forgot { email }
 * Always answers the same way so the route cannot be used to discover accounts.
 */
function auth_route_forgot(array $in): void
{
    auth_throttle('forgot', 6, 600);
    $email = auth_normalise_email((string)($in['email'] ?? ''));
    $cfg = auth_config();

    $st = db()->prepare('SELECT id, name, email FROM users WHERE email = ? LIMIT 1');
    $st->execute([$email]);
    $user = $st->fetch();

    if ($user) {
        $token = auth_new_token();
        db()->prepare('INSERT INTO password_resets (user_id, token_hash, expires_at) VALUES (?, ?, ?)')
            ->execute([(int)$user['id'], auth_hash($token), gmdate('Y-m-d H:i:s', time() + $cfg['reset_ttl'])]);
        $link = rtrim(PUBLIC_BASE, '/') . '/dashboard/reset.html?token=' . urlencode($token);
        auth_send_reset_email((string)$user['email'], (string)$user['name'], $link);
    }

    ok(['message' => 'If that email is registered, a reset link is on its way.']);
}

/** POST /api/auth/reset { token, password } */
function auth_route_reset(array $in): void
{
    auth_throttle('reset', 10, 600);
    $token = (string)($in['token'] ?? '');
    $password = (string)($in['password'] ?? '');
    auth_validate_password($password);

    $st = db()->prepare(
        'SELECT id, user_id FROM password_resets
          WHERE token_hash = ? AND used_at IS NULL AND expires_at > NOW() LIMIT 1'
    );
    $st->execute([auth_hash($token)]);
    $reset = $st->fetch();
    if (!$reset) {
        fail('That reset link has expired. Please request a new one.', 422);
    }

    db()->beginTransaction();
    try {
        db()->prepare('UPDATE users SET password_hash = ? WHERE id = ?')
            ->execute([password_hash($password, PASSWORD_DEFAULT), (int)$reset['user_id']]);
        db()->prepare('UPDATE password_resets SET used_at = NOW() WHERE id = ?')->execute([(int)$reset['id']]);
        auth_revoke_all((int)$reset['user_id']);
        db()->commit();
    } catch (Throwable $e) {
        if (db()->inTransaction()) {
            db()->rollBack();
        }
        error_log('auth_route_reset: ' . $e->getMessage());
        fail('We could not reset the password. Please try again.', 500);
    }

    ok(['token' => auth_issue_token((int)$reset['user_id'])]);
}

/** POST /api/auth/migrate — protected one-off schema upgrade */
function auth_route_migrate(array $in): void
{
    $cfg = auth_config();
    if ($cfg['migrate_key'] === '' || !hash_equals($cfg['migrate_key'], (string)($in['key'] ?? ''))) {
        fail('Not allowed.', 403);
    }
    auth_migrate();
    ok(['message' => 'Auth schema is up to date.']);
}

/* ------------------------------------------------- email verification --- */
/**
 * Creates a fresh verification token and mails it. Safe to call repeatedly:
 * older unused tokens for the account are cleared first.
 */
function auth_send_verification(int $userId): bool
{
    $cfg = auth_config();
    $row = auth_row($userId);
    if (!empty($row['email_verified_at'])) {
        return true;                       // nothing to do
    }

    $token = auth_new_token();
    $pdo = db();
    $pdo->prepare('DELETE FROM email_verifications WHERE user_id = ? AND used_at IS NULL')->execute([$userId]);
    $pdo->prepare('INSERT INTO email_verifications (user_id, token_hash, expires_at) VALUES (?, ?, ?)')
        ->execute([$userId, auth_hash($token), gmdate('Y-m-d H:i:s', time() + $cfg['verify_ttl'])]);

    $link = rtrim(PUBLIC_BASE, '/') . '/dashboard/verify.html?token=' . urlencode($token);
    return auth_send_verify_email((string)$row['email'], (string)$row['name'], $link);
}

/**
 * POST /api/auth/verify { token }
 * Single use, expires after VERIFY_TTL. Returns the refreshed user so the
 * dashboard can drop its "confirm your email" banner.
 */
function auth_route_verify(array $in): void
{
    auth_throttle('verify', 20, 600);
    $token = (string)($in['token'] ?? '');
    if ($token === '') {
        fail('That verification link is missing its code.', 422);
    }

    $st = db()->prepare(
        'SELECT id, user_id FROM email_verifications
          WHERE token_hash = ? AND used_at IS NULL AND expires_at > NOW() LIMIT 1'
    );
    $st->execute([auth_hash($token)]);
    $row = $st->fetch();
    if (!$row) {
        fail('That link has expired. Sign in and tap “Resend” to get a new one.', 422);
    }

    $pdo = db();
    $pdo->beginTransaction();
    try {
        $pdo->prepare('UPDATE users SET email_verified_at = NOW() WHERE id = ? AND email_verified_at IS NULL')
            ->execute([(int)$row['user_id']]);
        $pdo->prepare('UPDATE email_verifications SET used_at = NOW() WHERE id = ?')->execute([(int)$row['id']]);
        $pdo->commit();
    } catch (Throwable $e) {
        if ($pdo->inTransaction()) {
            $pdo->rollBack();
        }
        error_log('auth_route_verify: ' . $e->getMessage());
        fail('We could not confirm that address. Please try again.', 500);
    }

    ok(['user' => auth_public_user(auth_row((int)$row['user_id']))]);
}

/** POST /api/auth/resend — signed in, throttled; always answers the same way. */
function auth_route_resend(): void
{
    auth_throttle('resend', 4, 600);
    $user = require_user();
    $row = auth_row((int)$user['id']);

    if (empty($row['email_verified_at'])) {
        auth_send_verification((int)$row['id']);
    }
    ok(['message' => 'If that address still needs confirming, a new link is on its way.']);
}

/* ---------------------------------------------------------------- admin -- */
function require_staff(): array
{
    $user = require_user();
    $row = auth_row((int)$user['id']);
    if (!in_array($row['role'] ?? 'customer', ['admin', 'staff'], true)) {
        fail('Studio access required.', 403);
    }
    return $row;
}

/**
 * Admin panel access: staff can look, only admins can act. Every mutating
 * route calls this, so a staff account is read-only by construction.
 */
function require_admin(): array
{
    $row = require_staff();
    if ($row['role'] !== 'admin') {
        fail('Only an admin can change accounts.', 403);
    }
    return $row;
}

/** GET /api/admin/users?q=&status=&role=&page= */
function admin_route_users(array $query): void
{
    require_staff();
    $q = trim((string)($query['q'] ?? ''));
    $status = trim((string)($query['status'] ?? ''));
    $role = trim((string)($query['role'] ?? ''));
    $page = max(1, (int)($query['page'] ?? 1));
    $per = 25;

    $where = [];
    $args = [];
    if ($q !== '') {
        $where[] = '(u.name LIKE ? OR u.email LIKE ? OR u.phone LIKE ?)';
        $like = '%' . $q . '%';
        $args[] = $like; $args[] = $like; $args[] = $like;
    }
    if (in_array($status, ['active', 'suspended', 'pending'], true)) {
        $where[] = 'u.status = ?'; $args[] = $status;
    }
    if (in_array($role, ['customer', 'staff', 'admin'], true)) {
        $where[] = 'u.role = ?'; $args[] = $role;
    }
    $sqlWhere = $where ? 'WHERE ' . implode(' AND ', $where) : '';

    $count = db()->prepare("SELECT COUNT(*) FROM users u $sqlWhere");
    $count->execute($args);
    $total = (int)$count->fetchColumn();

    $st = db()->prepare(
        "SELECT u.id, u.name, u.email, u.phone, u.role, u.status, u.created_at, u.last_login_at,
                p.slug, p.business_name,
                (SELECT COUNT(*) FROM devices d WHERE d.page_id = p.id) AS cards
           FROM users u
           LEFT JOIN pages p ON p.user_id = u.id
           $sqlWhere
          ORDER BY u.created_at DESC
          LIMIT $per OFFSET " . (($page - 1) * $per)
    );
    $st->execute($args);

    ok(['data' => [
        'total' => $total,
        'page' => $page,
        'perPage' => $per,
        'users' => array_map(function ($r) {
            return [
                'id' => (int)$r['id'],
                'name' => $r['name'],
                'email' => $r['email'],
                'phone' => $r['phone'],
                'role' => $r['role'],
                'status' => $r['status'],
                'createdAt' => $r['created_at'],
                'lastLoginAt' => $r['last_login_at'],
                'slug' => $r['slug'],
                'business' => $r['business_name'],
                'cards' => (int)$r['cards'],
            ];
        }, $st->fetchAll()),
    ]]);
}

/** POST /api/admin/user { id, action } — action: suspend | activate | make_admin | make_staff | make_customer | delete */
function admin_route_user(array $in): void
{
    $admin = require_admin();
    $id = (int)($in['id'] ?? 0);
    $action = (string)($in['action'] ?? '');
    if ($id <= 0) {
        fail('Missing user id.', 422);
    }
    if ($id === (int)$admin['id'] && in_array($action, ['suspend', 'delete'], true)) {
        fail('You cannot suspend or delete your own admin account.', 422);
    }
    $target = auth_row($id);

    switch ($action) {
        case 'suspend':
            db()->prepare("UPDATE users SET status = 'suspended' WHERE id = ?")->execute([$id]);
            auth_revoke_all($id);
            break;
        case 'activate':
            db()->prepare("UPDATE users SET status = 'active' WHERE id = ?")->execute([$id]);
            break;
        case 'make_admin':
        case 'make_staff':
        case 'make_customer':
            $role = str_replace('make_', '', $action);
            db()->prepare('UPDATE users SET role = ? WHERE id = ?')->execute([$role, $id]);
            break;
        case 'delete':
            /* Cascades to the user's tokens, page and cards via the foreign keys. */
            db()->prepare('DELETE FROM users WHERE id = ?')->execute([$id]);
            ok(['deleted' => true, 'id' => $id]);
            return;
        case 'resend_welcome':
            auth_send_welcome($id, true);
            break;
        default:
            fail('Unknown action.', 422);
    }

    ok(['user' => auth_public_user(auth_row($id))]);
}

/** GET /api/admin/summary — the numbers the admin panel shows at the top */
function admin_route_summary(): void
{
    require_staff();
    $pdo = db();
    $one = function (string $sql) use ($pdo) {
        return (int)$pdo->query($sql)->fetchColumn();
    };
    ok(['data' => [
        'users' => $one('SELECT COUNT(*) FROM users'),
        'active' => $one("SELECT COUNT(*) FROM users WHERE status = 'active'"),
        'suspended' => $one("SELECT COUNT(*) FROM users WHERE status = 'suspended'"),
        'pages' => $one('SELECT COUNT(*) FROM pages'),
        'livePages' => $one('SELECT COUNT(*) FROM pages WHERE is_live = 1'),
        'cards' => $one('SELECT COUNT(*) FROM devices'),
        'views7d' => $one('SELECT COUNT(*) FROM page_views WHERE created_at > NOW() - INTERVAL 7 DAY'),
        'signups7d' => $one('SELECT COUNT(*) FROM users WHERE created_at > NOW() - INTERVAL 7 DAY'),
    ]]);
}
