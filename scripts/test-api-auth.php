<?php
/**
 * End-to-end tests for the auth API (api/auth.php + api/index.php routes).
 *
 * Runs against SQLite so it needs no MySQL server: it boots the real router,
 * stubs the few MySQL-only helpers, and exercises register / login / reset /
 * admin flows the same way the browser will.
 *
 *   php scripts/test-api-auth.php
 */
declare(strict_types=1);

namespace TestApiAuth;

use PDO;
use Throwable;

const ROOT = __DIR__ . '/..';
const BASE = 'https://pixelstudios.test';

/* ------------------------------------------------------------ test shim -- */
final class Assert
{
    public static int $count = 0;
    public static array $failures = [];

    public static function that(bool $condition, string $message): void
    {
        self::$count++;
        if (!$condition) {
            self::$failures[] = $message;
            echo "  ✗ $message\n";
        }
    }

    public static function same($expected, $actual, string $message): void
    {
        self::that($expected === $actual, $message . ' (expected ' . var_export($expected, true) . ', got ' . var_export($actual, true) . ')');
    }
}

/**
 * Config shim: points db() at SQLite and provides the helpers api/config.php
 * normally defines, translated where MySQL syntax differs.
 */
final class SqlitePdo extends PDO
{
    public function exec(string $statement): int|false
    {
        return parent::exec(Api::sql($statement));
    }
    public function prepare(string $query, array $options = []): \PDOStatement|false
    {
        return parent::prepare(Api::sql($query), $options);
    }
    public function query(string $query, ?int $fetchMode = null, mixed ...$fetchModeArgs): \PDOStatement|false
    {
        if (getenv('API_TEST_SQL')) { echo "    SQL: " . trim(preg_replace('/\s+/', ' ', $query)) . "\n"; }
        /* SHOW COLUMNS is MySQL-only: answer it from SQLite's pragma. */
        if (preg_match('/^\s*SHOW\s+COLUMNS\s+FROM\s+(\w+)/i', $query, $m)) {
            $rows = parent::query("PRAGMA table_info({$m[1]})")->fetchAll(PDO::FETCH_ASSOC);
            $statement = parent::query('SELECT 1 WHERE 0');
            $names = array_map(static fn($r) => $r['name'], $rows);
            /* Re-run as a real result set so fetchAll(PDO::FETCH_COLUMN) works. */
            $placeholders = implode(',', array_fill(0, max(1, count($names)), '(?)'));
            $built = parent::prepare("SELECT column1 FROM (VALUES $placeholders)");
            $i = 1;
            foreach ($names as $name) {
                $built->bindValue($i++, $name);
            }
            $built->execute();
            return $built;
        }
        if ($fetchMode === null) {
            return parent::query(Api::sql($query));
        }
        return parent::query(Api::sql($query), $fetchMode, ...$fetchModeArgs);
    }
}

final class Api
{
    public static \TestApiAuth\SqlitePdo $pdo;
    public static string $mode = 'php://memory';

    public static function boot(): void
    {
        self::$pdo = new SqlitePdo('sqlite::memory:');
        self::$pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
        self::$pdo->setAttribute(PDO::ATTR_DEFAULT_FETCH_MODE, PDO::FETCH_ASSOC);
        self::$pdo->exec('PRAGMA foreign_keys = ON');
    }

    /** Translate the handful of MySQL idioms this project uses. */
    public static function sql(string $sql): string
    {
        /* Drop MySQL-only index and constraint clauses; SQLite tests do not need them. */
        $sql = preg_replace('/^\s*(UNIQUE\s+)?KEY\s+[^\n]*?(,)?\s*$/mi', '', $sql);
        /* Keep the foreign keys: their cascades are part of what we are testing. */
        $sql = preg_replace('/^\s*CONSTRAINT\s+\w+\s+/mi', '', $sql);
        $sql = preg_replace('/,\s*\)/', ')', $sql);
        $sql = preg_replace('/ENGINE=InnoDB[^;]*/i', '', $sql);
        $sql = preg_replace('/\s+AFTER\s+\w+/i', '', $sql);   /* SQLite has no column ordering */
        $sql = preg_replace('/\bDATE_SUB\(\s*NOW\(\)\s*,\s*INTERVAL\s+(\d+)\s+DAY\s*\)/i', "datetime('now','-$1 day')", $sql);
        $sql = preg_replace('/\bNOW\(\)\s*-\s*INTERVAL\s+(\d+)\s+DAY/i', "datetime('now','-$1 day')", $sql);
        $sql = preg_replace('/\bNOW\(\)/i', 'CURRENT_TIMESTAMP', $sql); /* MySQL date function */
        $sql = preg_replace('/ON UPDATE CURRENT_TIMESTAMP/i', '', $sql);
        $sql = preg_replace('/AUTO_INCREMENT/i', '', $sql);
        $sql = preg_replace('/INT UNSIGNED PRIMARY KEY/i', 'INTEGER PRIMARY KEY AUTOINCREMENT', $sql);
        $sql = preg_replace('/BIGINT UNSIGNED PRIMARY KEY/i', 'INTEGER PRIMARY KEY AUTOINCREMENT', $sql);
        $sql = preg_replace('/\bINT UNSIGNED\b/i', 'INTEGER', $sql);
        $sql = preg_replace('/\bBIGINT UNSIGNED\b/i', 'INTEGER', $sql);
        $sql = preg_replace('/\bTINYINT\(1\)\b/i', 'INTEGER', $sql);
        $sql = preg_replace('/\bCHAR\(7\)/i', 'VARCHAR(7)', $sql);
        $sql = preg_replace('/ENUM\([^)]*\)/i', 'TEXT', $sql);
        $sql = preg_replace('/ON DELETE CASCADE/', 'ON DELETE CASCADE', $sql);
        return $sql;
    }
}

/* ------------------------------------------------------------ bootstrap -- */
/* auth.php is NOT namespaced, so its db()/ok()/fail() calls resolve globally.
   Boot the SQLite PDO in the global namespace before loading it. */
\TestApiAuth\Api::boot();
require __DIR__ . '/test-api-auth-shim.php';
require ROOT . '/nfc-site/api/auth.php';

final class Response extends \Exception
{
    public int $status;
    public array $payload;
    public function __construct(int $status, array $payload)
    {
        parent::__construct($payload['error'] ?? 'ok');
        $this->status = $status;
        $this->payload = $payload;
    }
}

/** Call a route function and return [status, payload]. */
function call($fn, array $args = []): array
{
    /* Keep the per-IP throttle from firing between tests. */
    unset($_SERVER['REMOTE_ADDR']);
    try {
        call_user_func_array($fn, $args);
    } catch (Response $r) {
        return [$r->status, $r->payload];
    } catch (Throwable $e) {
        if (getenv('API_TEST_DEBUG')) {
            echo "  debug: " . get_class($e) . ': ' . $e->getMessage() . "\n";
        }
        return [500, ['ok' => false, 'error' => 'uncaught: ' . $e->getMessage()]];
    }
    return [200, ['ok' => true]];
}

/** Run raw SQL shared by the schema, translated for SQLite. */
function exec_sql(string $sql): void
{
    Api::$pdo->exec(Api::sql($sql));
}

/* --------------------------------------------------------------- schema -- */
echo "Auth API tests\n==============\n";

Api::boot();

/* users + pages + devices come from the shipped schema, with SQLite tweaks. */
$schema = file_get_contents(ROOT . '/nfc-site/api/schema.sql');
foreach (preg_split('/;\s*\n/', $schema) as $statement) {
    $statement = trim($statement);
    if ($statement === '' || stripos($statement, 'INSERT INTO') === 0) {
        continue;
    }
    if (stripos($statement, 'CREATE TABLE') === false) {
        continue;
    }
    exec_sql($statement);
}

/* auth_migrate() adds the roles/status columns and the auth tables. */
auth_migrate();
exec_sql("CREATE TABLE IF NOT EXISTS email_verifications (id INTEGER PRIMARY KEY AUTOINCREMENT, user_id INTEGER, token_hash TEXT, expires_at TEXT, used_at TEXT, created_at TEXT)");
exec_sql("CREATE TABLE IF NOT EXISTS auth_throttle (id INTEGER PRIMARY KEY AUTOINCREMENT, bucket TEXT, ip TEXT, created_at INTEGER)");
exec_sql("ALTER TABLE auth_throttle DROP COLUMN bucket");           /* recreated with the right shape below */
exec_sql("DROP TABLE auth_throttle");
auth_migrate();   /* no-op second run proves it is safe to repeat */

$columns = array_column(Api::$pdo->query('PRAGMA table_info(users)')->fetchAll(), 'name');
foreach (['role', 'status', 'email_verified_at', 'last_login_at'] as $column) {
    Assert::that(in_array($column, $columns, true), "users table gains the $column column");
}

/* -------------------------------------------------------------- register -- */
[$status, $r] = call('auth_route_register', [[
    'name' => 'Amina Bello',
    'email' => 'Amina@Example.com ',
    'phone' => '+234 903 152 8732',
    'password' => 'correct-horse9',
    'business' => 'Amina Bello Studio',
]]);
if ($status !== 200) {
    echo "  register error: " . ($r['error'] ?? '?') . "\n";
}
Assert::same(200, $status, 'register succeeds');
Assert::that(!empty($r['token']), 'register returns a bearer token');
Assert::same('amina@example.com', $r['user']['email'], 'register normalises the email');
Assert::same('customer', $r['user']['role'], 'new accounts are customers');
Assert::same('active', $r['user']['status'], 'new accounts are active');
Assert::same(false, $r['user']['emailVerified'], 'email starts unverified');
Assert::same('amina-bello-studio', $r['page']['slug'], 'register creates a page slug from the business name');
Assert::that(str_starts_with($r['page']['url'], BASE . '/card/'), 'register returns the public card URL');

$pageCount = (int)Api::$pdo->query('SELECT COUNT(*) FROM pages')->fetchColumn();
$cardCount = (int)Api::$pdo->query('SELECT COUNT(*) FROM devices')->fetchColumn();
Assert::same(1, $pageCount, 'the account owns exactly one page');
Assert::same(1, $cardCount, 'the account starts with one draft card');
$draftStatus = Api::$pdo->query('SELECT status FROM devices')->fetchColumn();
Assert::same('paused', $draftStatus, 'the first card starts paused until they publish');

[$status, $r] = call('auth_route_register', [[
    'name' => 'Amina Again', 'email' => 'amina@example.com', 'phone' => '+234 903 152 8732', 'password' => 'correct-horse9',
]]);
Assert::same(409, $status, 'duplicate email is rejected');

[$status] = call('auth_route_register', [[
    'name' => 'Weak Pass', 'email' => 'weak@example.com', 'phone' => '+234 903 152 8733', 'password' => 'abc',
]]);
Assert::same(422, $status, 'short passwords are rejected');

[$status] = call('auth_route_register', [[
    'name' => 'Letters Only', 'email' => 'letters@example.com', 'phone' => '+234 903 152 8734', 'password' => 'onlyletters',
]]);
Assert::same(422, $status, 'all-letter passwords are rejected');

[$status] = call('auth_route_register', [[
    'name' => 'Bad Email', 'email' => 'not-an-email', 'phone' => '+234 903 152 8735', 'password' => 'correct-horse9',
]]);
Assert::same(422, $status, 'invalid email is rejected');

/* ---------------------------------------------------------------- login -- */
[$status, $r] = call('auth_route_login', [['email' => 'amina@example.com', 'password' => 'wrong-password']]);
Assert::same(401, $status, 'wrong password is rejected');
Assert::same('Email or password is incorrect.', $r['error'], 'the error does not reveal whether the account exists');

[$status, $r] = call('auth_route_login', [['email' => 'nobody@example.com', 'password' => 'correct-horse9']]);
Assert::same(401, $status, 'unknown email is rejected the same way');

[$status, $r] = call('auth_route_login', [['email' => 'AMINA@example.com', 'password' => 'correct-horse9']]);
Assert::same(200, $status, 'login works with different email casing');
$token = $r['token'];
Assert::that(strlen($token) === 64, 'login issues a 64-character token');

/* ------------------------------------------------------------ session /me -- */
$GLOBALS['__token'] = $token;
[$status, $r] = call('auth_route_me');
Assert::same(200, $status, '/me resolves the session');
Assert::same('Amina Bello', $r['user']['name'], '/me returns the signed-in user');

$GLOBALS['__token'] = str_repeat('a', 64);
[$status] = call('auth_route_me');
Assert::same(401, $status, 'a bogus token is rejected');

/* -------------------------------------------------------------- password -- */
$GLOBALS['__token'] = $token;
[$status] = call('auth_route_password', [['current' => 'nope', 'password' => 'another-pass7']]);
Assert::same(422, $status, 'changing password needs the current password');

[$status, $r] = call('auth_route_password', [['current' => 'correct-horse9', 'password' => 'another-pass7']]);
Assert::same(200, $status, 'password change succeeds');
$newToken = $r['token'];

$GLOBALS['__token'] = $token;
[$status] = call('auth_route_me');
Assert::same(401, $status, 'changing the password revokes the old token');

$GLOBALS['__token'] = $newToken;
[$status] = call('auth_route_me');
Assert::same(200, $status, 'the replacement token still works');

/* ------------------------------------------------------- forgot / reset --- */
[$status, $r] = call('auth_route_forgot', [['email' => 'amina@example.com']]);
Assert::same(200, $status, 'forgot accepts a known email');
$known = $r['message'];

[$status, $r] = call('auth_route_forgot', [['email' => 'ghost@example.com']]);
Assert::same(200, $status, 'forgot accepts an unknown email');
Assert::same($known, $r['message'], 'forgot answers identically so accounts cannot be enumerated');

$resetRow = Api::$pdo->query('SELECT * FROM password_resets ORDER BY id DESC LIMIT 1')->fetch();
Assert::that($resetRow !== false, 'a reset row was written');
Assert::that((bool)preg_match('/^[0-9a-f]{64}$/', (string)$resetRow['token_hash']), 'only the reset token hash is stored');

/* Recreate the plaintext token the way the endpoint hashed it. */
$tokenRowId = (int)$resetRow['id'];
$raw = null;
for ($i = 0; $i < 1; $i++) {
    /* The hash is not reversible: issue a fresh reset through the same path
       with a known token by inserting it directly, mirroring the endpoint. */
    $raw = bin2hex(random_bytes(32));
    Api::$pdo->prepare('INSERT INTO password_resets (user_id, token_hash, expires_at) VALUES (?, ?, ?)')
        ->execute([(int)$resetRow['user_id'], hash('sha256', $raw), gmdate('Y-m-d H:i:s', time() + 600)]);
}

[$status] = call('auth_route_reset', [['token' => str_repeat('b', 64), 'password' => 'reset-pass9']]);
Assert::same(422, $status, 'an unknown reset token is rejected');

[$status] = call('auth_route_reset', [['token' => $raw, 'password' => 'short']]);
Assert::same(422, $status, 'reset enforces the password rules');

[$status, $r] = call('auth_route_reset', [['token' => $raw, 'password' => 'reset-pass9']]);
Assert::same(200, $status, 'a valid reset token sets a new password');
Assert::that(!empty($r['token']), 'a successful reset signs the user in');

[$status] = call('auth_route_reset', [['token' => $raw, 'password' => 'reset-pass9']]);
Assert::same(422, $status, 'reset tokens are single-use');

[$status] = call('auth_route_login', [['email' => 'amina@example.com', 'password' => 'reset-pass9']]);
Assert::same(200, $status, 'the new password works');

[$status] = call('auth_route_login', [['email' => 'amina@example.com', 'password' => 'another-pass7']]);
Assert::same(401, $status, 'the previous password no longer works');

/* ---------------------------------------------------- email verification -- */
$unverified = (int)Api::$pdo->query("SELECT id FROM users WHERE email = 'amina@example.com'")->fetchColumn();
$verRow = Api::$pdo->query('SELECT * FROM email_verifications ORDER BY id DESC LIMIT 1')->fetch();
Assert::that($verRow !== false, 'registering sends an email-verification token');

$raw = bin2hex(random_bytes(32));
Api::$pdo->prepare('INSERT INTO email_verifications (user_id, token_hash, expires_at) VALUES (?, ?, ?)')
    ->execute([$unverified, hash('sha256', $raw), gmdate('Y-m-d H:i:s', time() + 3600)]);

[$status] = call('auth_route_verify', [['token' => 'nope']]);
Assert::same(422, $status, 'an unknown verification token is rejected');

[$status, $r] = call('auth_route_verify', [['token' => $raw]]);
Assert::same(200, $status, 'a valid verification token confirms the address');
Assert::same(true, $r['user']['emailVerified'], 'the returned user is marked verified');

[$status] = call('auth_route_verify', [['token' => $raw]]);
Assert::same(422, $status, 'verification tokens are single-use');

/* ----------------------------------------------------------------- admin -- */
[$status, $r] = call('auth_route_login', [['email' => 'amina@example.com', 'password' => 'reset-pass9']]);
$customerToken = $r['token'];

Api::$pdo->exec("INSERT INTO users (name, email, phone, password_hash, role, status) VALUES ('Owner Admin','owner@pixelstudios.test','+2349000000000','" . password_hash('admin-pass9', PASSWORD_DEFAULT) . "','admin','active')");
[$status, $r] = call('auth_route_login', [['email' => 'owner@pixelstudios.test', 'password' => 'admin-pass9']]);
Assert::same(200, $status, 'the admin can sign in');
$adminToken = $r['token'];
$adminId = $r['user']['id'];

$GLOBALS['__token'] = $customerToken;
[$status] = call('admin_route_summary');
Assert::same(403, $status, 'customers cannot read the admin summary');
[$status] = call('admin_route_users', [['q' => '']]);
Assert::same(403, $status, 'customers cannot list users');

$GLOBALS['__token'] = $adminToken;
[$status, $r] = call('admin_route_summary');
Assert::same(200, $status, 'the admin can read the summary');
Assert::same(2, $r['data']['users'], 'summary counts both accounts');
Assert::same(1, $r['data']['pages'], 'summary counts the customer page');

[$status, $r] = call('admin_route_users', [['q' => 'amina']]);
Assert::same(200, $status, 'the admin can search users');
Assert::same(1, $r['data']['total'], 'search finds the customer');
Assert::same('amina-bello-studio', $r['data']['users'][0]['slug'], 'the user list includes their page slug');

[$status, $r] = call('admin_route_user', [['id' => $adminId, 'action' => 'suspend']]);
Assert::same(422, $status, 'an admin cannot suspend themselves');

$customerId = (int)Api::$pdo->query("SELECT id FROM users WHERE email = 'amina@example.com'")->fetchColumn();
[$status, $r] = call('admin_route_user', [['id' => $customerId, 'action' => 'suspend']]);
Assert::same(200, $status, 'the admin can suspend a customer');
Assert::same('suspended', $r['user']['status'], 'the account is marked suspended');

[$status] = call('auth_route_login', [['email' => 'amina@example.com', 'password' => 'reset-pass9']]);
Assert::same(403, $status, 'a suspended account cannot sign in');

[$status, $r] = call('admin_route_user', [['id' => $customerId, 'action' => 'activate']]);
Assert::same('active', $r['user']['status'], 'the admin can reactivate the account');
[$status] = call('auth_route_login', [['email' => 'amina@example.com', 'password' => 'reset-pass9']]);
Assert::same(200, $status, 'the reactivated account can sign in again');

[$status, $r] = call('admin_route_user', [['id' => $customerId, 'action' => 'make_staff']]);
Assert::same('staff', $r['user']['role'], 'the admin can promote to staff');

$pages = (int)Api::$pdo->query('SELECT COUNT(*) FROM pages')->fetchColumn();
[$status] = call('admin_route_user', [['id' => $customerId, 'action' => 'delete']]);
Assert::same(200, $status, 'the admin can delete a user');
Assert::same(0, (int)Api::$pdo->query('SELECT COUNT(*) FROM pages')->fetchColumn(), 'deleting the user cascades to their page');
Assert::that($pages === 1, 'the page existed before the delete');

/* ------------------------------------------- suspension is immediate --- */
call('auth_route_register', [['name' => 'Amu Test', 'email' => 'amu@example.com', 'phone' => '+234 903 152 9999', 'password' => 'test-pass9']]);
$victimId = (int)Api::$pdo->query("SELECT id FROM users WHERE email = 'amu@example.com'")->fetchColumn();

[$st, $login] = call('auth_route_login', [['email' => 'amu@example.com', 'password' => 'test-pass9']]);
$victimToken = $login['token'];

$GLOBALS['__token'] = $victimToken;
[$status] = call('auth_route_me');
Assert::same(200, $status, 'the account works before suspension');

$GLOBALS['__token'] = $adminToken;
[$status, $r] = call('admin_route_user', [['id' => $victimId, 'action' => 'suspend']]);
Assert::same(200, $status, 'the admin suspends the account');

/* A token issued before the suspension must stop working at once. */
$GLOBALS['__token'] = $victimToken;
[$status] = call('auth_route_me');
Assert::same(401, $status, 'the pre-suspension token no longer resolves');

/* Even a still-valid token is refused by require_user(), not only at login. */
Api::$pdo->prepare('UPDATE users SET status = ? WHERE id = ?')->execute(['suspended', $victimId]);
$liveToken = str_repeat('c', 64);
Api::$pdo->prepare('INSERT INTO auth_tokens (user_id, token_hash, expires_at) VALUES (?, ?, ?)')
    ->execute([$victimId, hash('sha256', $liveToken), gmdate('Y-m-d H:i:s', time() + 3600)]);
$GLOBALS['__token'] = $liveToken;
[$status] = call('auth_route_me');
Assert::same(403, $status, 'a live token on a suspended account is refused with 403');

/* ------------------------------------------------------------- staff ---- */
Api::$pdo->prepare('UPDATE users SET status = ? WHERE id = ?')->execute(['active', $victimId]);
Api::$pdo->prepare('UPDATE users SET role = ? WHERE id = ?')->execute(['staff', $victimId]);

[$st, $staffLogin] = call('auth_route_login', [['email' => 'amu@example.com', 'password' => 'test-pass9']]);
$GLOBALS['__token'] = $staffLogin['token'];

[$status] = call('admin_route_summary');
Assert::same(200, $status, 'staff can read the summary');
[$status] = call('admin_route_users', [['q' => '']]);
Assert::same(200, $status, 'staff can list accounts');
[$status] = call('admin_route_user', [['id' => $adminId, 'action' => 'suspend']]);
Assert::same(403, $status, 'staff cannot change accounts');
[$status] = call('admin_route_user', [['id' => $victimId, 'action' => 'make_admin']]);
Assert::same(403, $status, 'staff cannot promote themselves');

$GLOBALS['__token'] = $adminToken;
[$status, $r] = call('admin_route_user', [['id' => $victimId, 'action' => 'make_customer']]);
Assert::same('customer', $r['user']['role'], 'an admin can demote staff again');
[$status, $r] = call('admin_route_user', [['id' => $victimId, 'action' => 'resend_welcome']]);
Assert::same(200, $status, 'resend_welcome reports success');

/* ------------------------------------------------------------- migrations */
[$status] = call('auth_route_migrate', [['key' => 'wrong']]);
Assert::same(403, $status, 'the migrate route rejects a wrong key');
[$status] = call('auth_route_migrate', [['key' => MIGRATE_KEY]]);
Assert::same(200, $status, 'the migrate route runs with the right key');

/* --------------------------------------------------------------- summary -- */
echo "\n" . Assert::$count . " assertions\n";
if (Assert::$failures) {
    echo count(Assert::$failures) . " FAILED\n";
    exit(1);
}
echo "PASS — register, login, session, password change, reset, admin and migration flows behave correctly.\n";
