<?php
/**
 * PIXEL STUDIOS · SQLite preview layer
 * ------------------------------------
 * The production API talks to MySQL. This file lets the exact same endpoint
 * code run locally against SQLite so the dashboard, registration and admin
 * panel can be clicked through without a cPanel database.
 *
 * It is only loaded when PIXEL_SQLITE is set in the environment, so it can
 * never run on the live host by accident.
 */

declare(strict_types=1);

/** A PDO that rewrites MySQL date arithmetic on the way in. */
final class PreviewPdo extends PDO
{
    public function exec(string $statement): int|false
    {
        return parent::exec(preview_query($statement));
    }
    public function prepare(string $query, array $options = []): PDOStatement|false
    {
        return parent::prepare(preview_query($query), $options);
    }
    public function query(string $query, ?int $fetchMode = null, mixed ...$args): PDOStatement|false
    {
        $q = preview_query($query);
        return $fetchMode === null ? parent::query($q) : parent::query($q, $fetchMode, ...$args);
    }
}

/**
 * Rewrite MySQL date arithmetic into the SQLite function shims registered
 * below. Only used by the local preview server.
 */
function preview_query(string $sql): string
{
    $sql = preg_replace('/\bnow\(\)\s*-\s*INTERVAL\s+(\d+)\s+DAY/i', 'now(-$1)', $sql);
    $sql = preg_replace('/\bcurdate\(\)\s*-\s*INTERVAL\s+(\d+)\s+DAY/i', 'curdate(-$1)', $sql);
    return $sql;
}

function preview_db(): PDO
{

    $path = getenv('PIXEL_SQLITE') ?: sys_get_temp_dir() . '/pixel-preview.sqlite';
    $fresh = !is_file($path);

    $pdo = new PreviewPdo('sqlite:' . $path);
    $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
    $pdo->setAttribute(PDO::ATTR_DEFAULT_FETCH_MODE, PDO::FETCH_ASSOC);
    $pdo->exec('PRAGMA foreign_keys = ON');
    $pdo->exec('PRAGMA journal_mode = WAL');

    /* MySQL's NOW() / date_sub() are not SQLite functions; register shims. */
    /*
     * MySQL date arithmetic does not exist in SQLite. Register both shapes:
     *   now()            → current UTC timestamp
     *   now(-7)          → seven days ago   (NOW() - INTERVAL 7 DAY is
     *                                        rewritten to this in preview_query)
     *   curdate()        → today, midnight
     *   curdate(-13)     → thirteen days ago
     */
    $pdo->sqliteCreateFunction('now', static fn() => gmdate('Y-m-d H:i:s'), 0);
    $pdo->sqliteCreateFunction('now', static fn($d) => gmdate('Y-m-d H:i:s', strtotime((int)$d . ' days')), 1);
    $pdo->sqliteCreateFunction('curdate', static fn() => gmdate('Y-m-d') . ' 00:00:00', 0);
    $pdo->sqliteCreateFunction('curdate', static fn($d) => gmdate('Y-m-d', strtotime((int)$d . ' days')) . ' 00:00:00', 1);
    /* YEARWEEK(date, 3) → ISO year+week, as an integer, the way MySQL returns it. */
    $pdo->sqliteCreateFunction('yearweek', static function ($date, $mode = 3) {
        $ts = strtotime((string)$date);
        if ($ts === false) {
            return 0;
        }
        return (int)(date('o', $ts) . str_pad(date('W', $ts), 2, '0', STR_PAD_LEFT));
    }, 2);
    $pdo->sqliteCreateFunction('date', static fn($d) => substr((string)$d, 0, 10), 1);

    if ($fresh) {
        preview_schema($pdo);
    }

    return $pdo;
}

/** The MySQL schema translated for SQLite. */
function preview_schema(PDO $pdo): void
{
    $tables = [
        "CREATE TABLE users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name VARCHAR(120) NOT NULL,
            email VARCHAR(190) NOT NULL UNIQUE,
            phone VARCHAR(40) NOT NULL DEFAULT '',
            password_hash VARCHAR(255) NOT NULL,
            about VARCHAR(500) NOT NULL DEFAULT '',
            instagram VARCHAR(190) NOT NULL DEFAULT '',
            x_handle VARCHAR(190) NOT NULL DEFAULT '',
            facebook VARCHAR(190) NOT NULL DEFAULT '',
            linkedin VARCHAR(190) NOT NULL DEFAULT '',
            website VARCHAR(190) NOT NULL DEFAULT '',
            state VARCHAR(60) NOT NULL DEFAULT '',
            lga VARCHAR(60) NOT NULL DEFAULT '',
            role VARCHAR(20) NOT NULL DEFAULT 'customer',
            status VARCHAR(20) NOT NULL DEFAULT 'active',
            email_verified_at DATETIME NULL DEFAULT NULL,
            last_login_at DATETIME NULL DEFAULT NULL,
            created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
            updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
        )",
        "CREATE TABLE auth_tokens (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
            token_hash CHAR(64) NOT NULL UNIQUE,
            expires_at DATETIME NOT NULL,
            revoked_at DATETIME NULL DEFAULT NULL,
            created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
        )",
        "CREATE TABLE password_resets (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
            token_hash CHAR(64) NOT NULL UNIQUE,
            expires_at DATETIME NOT NULL,
            used_at DATETIME NULL DEFAULT NULL,
            created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
        )",
        "CREATE TABLE email_verifications (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
            token_hash CHAR(64) NOT NULL UNIQUE,
            expires_at DATETIME NOT NULL,
            used_at DATETIME NULL DEFAULT NULL,
            created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
        )",
        "CREATE TABLE auth_throttle (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            bucket VARCHAR(80) NOT NULL,
            ip VARCHAR(45) NOT NULL,
            created_at INTEGER NOT NULL
        )",
        "CREATE TABLE pages (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
            slug VARCHAR(80) NOT NULL UNIQUE,
            first_name VARCHAR(80) NOT NULL DEFAULT '',
            last_name VARCHAR(80) NOT NULL DEFAULT '',
            rank_title VARCHAR(80) NOT NULL DEFAULT '',
            business_name VARCHAR(140) NOT NULL DEFAULT '',
            business_type VARCHAR(80) NOT NULL DEFAULT '',
            city VARCHAR(80) NOT NULL DEFAULT '',
            bio VARCHAR(500) NOT NULL DEFAULT '',
            phone VARCHAR(40) NOT NULL DEFAULT '',
            whatsapp VARCHAR(40) NOT NULL DEFAULT '',
            email VARCHAR(190) NOT NULL DEFAULT '',
            website VARCHAR(190) NOT NULL DEFAULT '',
            address VARCHAR(255) NOT NULL DEFAULT '',
            instagram VARCHAR(190) NOT NULL DEFAULT '',
            x_handle VARCHAR(190) NOT NULL DEFAULT '',
            facebook VARCHAR(190) NOT NULL DEFAULT '',
            linkedin VARCHAR(190) NOT NULL DEFAULT '',
            accent_color CHAR(7) NOT NULL DEFAULT '#00bfb8',
            buttons TEXT NULL,
            plan VARCHAR(40) NOT NULL DEFAULT 'Premium Portfolio',
            is_live INTEGER NOT NULL DEFAULT 1,
            menu_enabled INTEGER NOT NULL DEFAULT 0,
            menu_show_prices INTEGER NOT NULL DEFAULT 1,
            menu_order_via_whatsapp INTEGER NOT NULL DEFAULT 1,
            created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
            updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
        )",
        "CREATE TABLE devices (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            public_id VARCHAR(40) NOT NULL UNIQUE,
            page_id INTEGER NOT NULL REFERENCES pages(id) ON DELETE CASCADE,
            type VARCHAR(20) NOT NULL DEFAULT 'card',
            name VARCHAR(120) NOT NULL DEFAULT '',
            link_url VARCHAR(255) NOT NULL DEFAULT '',
            status VARCHAR(20) NOT NULL DEFAULT 'live',
            material VARCHAR(120) NOT NULL DEFAULT '',
            issued_on VARCHAR(40) NOT NULL DEFAULT '',
            note VARCHAR(255) NOT NULL DEFAULT '',
            created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
        )",
        "CREATE TABLE page_views (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            page_id INTEGER NOT NULL REFERENCES pages(id) ON DELETE CASCADE,
            device_id INTEGER NULL REFERENCES devices(id) ON DELETE SET NULL,
            referrer VARCHAR(255) NOT NULL DEFAULT '',
            user_agent VARCHAR(255) NOT NULL DEFAULT '',
            ip VARCHAR(45) NOT NULL DEFAULT '',
            created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
        )",
        "CREATE TABLE click_events (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            page_id INTEGER NOT NULL REFERENCES pages(id) ON DELETE CASCADE,
            event VARCHAR(60) NOT NULL,
            user_agent VARCHAR(255) NOT NULL DEFAULT '',
            ip VARCHAR(45) NOT NULL DEFAULT '',
            created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
        )",
        "CREATE TABLE services (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            page_id INTEGER NOT NULL REFERENCES pages(id) ON DELETE CASCADE,
            name VARCHAR(140) NOT NULL DEFAULT '',
            price VARCHAR(60) NOT NULL DEFAULT '',
            position INTEGER NOT NULL DEFAULT 0
        )",
        "CREATE TABLE menu_categories (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            page_id INTEGER NOT NULL REFERENCES pages(id) ON DELETE CASCADE,
            name VARCHAR(120) NOT NULL DEFAULT '',
            position INTEGER NOT NULL DEFAULT 0
        )",
        "CREATE TABLE menu_items (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            category_id INTEGER NOT NULL REFERENCES menu_categories(id) ON DELETE CASCADE,
            name VARCHAR(140) NOT NULL DEFAULT '',
            price INTEGER NOT NULL DEFAULT 0,
            available INTEGER NOT NULL DEFAULT 1,
            position INTEGER NOT NULL DEFAULT 0
        )",
        "CREATE TABLE team_members (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
            full_name VARCHAR(120) NOT NULL DEFAULT '',
            rank_title VARCHAR(80) NOT NULL DEFAULT '',
            device_type VARCHAR(20) NOT NULL DEFAULT 'card',
            created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
        )",
        "CREATE TABLE orders (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER NULL REFERENCES users(id) ON DELETE CASCADE,
            order_no VARCHAR(20) NOT NULL DEFAULT '',
            item VARCHAR(140) NOT NULL DEFAULT '',
            placed_on VARCHAR(40) NOT NULL DEFAULT '',
            total INTEGER NOT NULL DEFAULT 0,
            step INTEGER NOT NULL DEFAULT 0,
            status VARCHAR(40) NOT NULL DEFAULT '',
            internal_notes TEXT
        )",
        "CREATE TABLE order_requests (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            order_id INTEGER NOT NULL,
            name VARCHAR(120) NOT NULL DEFAULT '',
            email VARCHAR(190) NOT NULL DEFAULT '',
            phone VARCHAR(40) NOT NULL DEFAULT '',
            business VARCHAR(140) NOT NULL DEFAULT '',
            city VARCHAR(80) NOT NULL DEFAULT '',
            note TEXT,
            source VARCHAR(255) NOT NULL DEFAULT '',
            ip VARCHAR(45) NOT NULL DEFAULT '',
            user_agent VARCHAR(255) NOT NULL DEFAULT '',
            created_at DATETIME NOT NULL DEFAULT ''
        )",
        "CREATE TABLE order_items (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            order_id INTEGER NOT NULL,
            service VARCHAR(60) NOT NULL DEFAULT '',
            label VARCHAR(120) NOT NULL DEFAULT '',
            sample VARCHAR(120) NOT NULL DEFAULT '',
            custom INTEGER NOT NULL DEFAULT 0,
            quantity VARCHAR(40) NOT NULL DEFAULT '',
            notes TEXT,
            answers TEXT
        )",
        "CREATE INDEX idx_order_requests ON order_requests (order_id)",
        "CREATE INDEX idx_order_items ON order_items (order_id)",
        "CREATE INDEX idx_throttle ON auth_throttle (bucket, ip, created_at)",
    ];

    foreach ($tables as $sql) {
        $pdo->exec($sql);
    }
}

/**
 * Seed a small, clearly-labelled demo dataset so every screen has something
 * to show: one admin, one customer with a live page and cards, and a second
 * customer who has just signed up.
 */
function preview_seed(): array
{
    $pdo = preview_db();
    $existing = (int)$pdo->query('SELECT COUNT(*) FROM users')->fetchColumn();
    if ($existing > 0) {
        return ['ok' => true, 'already' => true];
    }

    $hash = static fn(string $p) => password_hash($p, PASSWORD_DEFAULT);

    $insertUser = $pdo->prepare(
        'INSERT INTO users (name, email, phone, password_hash, role, status, email_verified_at)
         VALUES (?, ?, ?, ?, ?, ?, ?)'
    );
    $now = gmdate('Y-m-d H:i:s');

    $insertUser->execute(['Studio Admin', 'admin@pixelstudios.test', '+234 903 152 8732', $hash('Admin-pass1'), 'admin', 'active', $now]);
    $adminId = (int)$pdo->lastInsertId();

    $insertUser->execute(['Amina Bello', 'amina@aureliahomes.ng', '+234 803 411 9021', $hash('Amina-pass1'), 'customer', 'active', $now]);
    $aminaId = (int)$pdo->lastInsertId();

    $insertUser->execute(['Tunde Okafor', 'tunde@brewhaus.ng', '+234 806 220 7710', $hash('Tunde-pass1'), 'customer', 'active', $now]);
    $tundeId = (int)$pdo->lastInsertId();

    $insertPage = $pdo->prepare(
        'INSERT INTO pages (user_id, slug, first_name, last_name, rank_title, business_name, business_type, city,
                            bio, phone, whatsapp, email, website, address, instagram, accent_color, plan, is_live,
                            menu_enabled, created_at, updated_at)
         VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)'
    );
    $insertPage->execute([
        $aminaId, 'amina', 'Amina', 'Bello', 'Managing Director', 'Aurelia Homes', 'Real Estate', 'Abuja',
        'Helping families and investors find homes that actually fit — verified listings, honest advice and paperwork handled end to end.',
        '+234 803 411 9021', '+234 803 411 9021', 'amina@aureliahomes.ng', 'https://aureliahomes.ng',
        '14B Adeola Hopewell Crescent, Wuse 2, Abuja', 'https://instagram.com/aureliahomes',
        '#00bfb8', 'Premium Portfolio', 1, 0, $now, $now,
    ]);
    $aminaPage = (int)$pdo->lastInsertId();

    $insertPage->execute([
        $tundeId, 'brewhaus', 'Tunde', 'Okafor', 'Founder', 'Brewhaus Coffee', 'Café', 'Lagos',
        'Slow-roasted coffee, fresh pastries and a quiet corner to work from on the Island.',
        '+234 806 220 7710', '+234 806 220 7710', 'tunde@brewhaus.ng', 'https://brewhaus.ng',
        '7 Adeola Odeku Street, Victoria Island, Lagos', 'https://instagram.com/brewhaus',
        '#c98a3c', 'Premium Portfolio', 1, 1, $now, $now,
    ]);
    $brewhausPage = (int)$pdo->lastInsertId();

    $insertDevice = $pdo->prepare(
        'INSERT INTO devices (public_id, page_id, type, name, link_url, status, material, issued_on)
         VALUES (?,?,?,?,?,?,?,?)'
    );
    $insertDevice->execute(['card-a1b2c3', $aminaPage, 'card', 'Premium PVC card', 'https://pixelstudios.com/card/amina', 'live', 'Matte black PVC', '12 Mar 2026']);
    $insertDevice->execute(['fob-77d1e0', $aminaPage, 'keychain', 'Keychain tag', 'https://pixelstudios.com/card/amina', 'live', 'Black acrylic', '12 Mar 2026']);
    $insertDevice->execute(['qr-5521aa', $aminaPage, 'qr', 'Menu QR — table cards', 'https://pixelstudios.com/menu/amina', 'paused', '12 × A6 stands', '02 Feb 2026']);
    $insertDevice->execute(['card-b9e4f0', $brewhausPage, 'card', 'Premium PVC card', 'https://pixelstudios.com/card/brewhaus', 'live', 'Matte black PVC', '20 Apr 2026']);

    $insertOrder = $pdo->prepare(
        'INSERT INTO orders (user_id, order_no, item, placed_on, total, step, status) VALUES (?,?,?,?,?,?,?)'
    );
    $insertOrder->execute([$aminaId, 'PS-2863', 'Premium PVC card', '12 Mar 2026', 45000, 2, 'In production']);

    /* Three briefs in different states, so Admin → Orders has a real queue. */
    $insertOrder->execute([null, 'PS-2609-7K2M', '2 items', '18 Sep 2026', 0, 1, 'new']);
    $briefId = (int)$pdo->lastInsertId();
    $pdo->prepare(
        'INSERT INTO order_requests (order_id, name, email, phone, business, city, note, source, ip, user_agent, created_at)
         VALUES (?,?,?,?,?,?,?,?,?,?,?)'
    )->execute([$briefId, 'Chidi Okafor', 'chidi@okalegal.ng', '+234 803 111 2244', 'Okafor & Co.', 'Abuja',
        'Launching a new practice in October — we need everything before then.', 'https://pixelstudios.com.ng/', '127.0.0.1', 'Preview seed', gmdate('Y-m-d H:i:s')]);
    $insertItem = $pdo->prepare(
        'INSERT INTO order_items (order_id, service, label, sample, custom, quantity, notes, answers) VALUES (?,?,?,?,?,?,?,?)'
    );
    $insertItem->execute([$briefId, 'logo-design', 'Logo Design', 'Wordmark', 0, '1 primary + 1 stacked',
        'Must work on a brass nameplate.', json_encode(['brand' => 'Okafor & Co.', 'colours' => 'Deep green, ivory, brass'])]);
    $insertItem->execute([$briefId, 'direct-smart-card', 'Direct Smart Card', 'Matte black, gold edge printing', 0, '3 cards',
        'One per partner.', json_encode(['brand' => 'Okafor & Co.', 'profile' => 'Bilingual — English and Igbo'])]);
    $insertOrder->execute([null, 'PS-2609-3QW8', '1 item', '17 Sep 2026', 0, 1, 'contacted']);
    $briefId = (int)$pdo->lastInsertId();
    $pdo->prepare(
        'INSERT INTO order_requests (order_id, name, email, phone, business, city, note, source, ip, user_agent, created_at)
         VALUES (?,?,?,?,?,?,?,?,?,?,?)'
    )->execute([$briefId, 'Halima Yusuf', 'halima@zariafibres.com', '+234 906 552 0187', 'Zaria Fibres', 'Kaduna',
        '', 'https://pixelstudios.com.ng/', '127.0.0.1', 'Preview seed', gmdate('Y-m-d H:i:s')]);
    $insertItem->execute([$briefId, 'brand-identity', 'Brand Identity', 'Custom direction', 1, 'Full identity',
        'Adire-inspired pattern system across packaging and signage.',
        json_encode(['brand' => 'Zaria Fibres', 'colours' => 'Indigo, terracotta, sand'])]);
    $insertOrder->execute([null, 'PS-2609-9JX4', '1 item', '16 Sep 2026', 0, 1, 'quoted']);
    $briefId = (int)$pdo->lastInsertId();
    $pdo->prepare(
        'INSERT INTO order_requests (order_id, name, email, phone, business, city, note, source, ip, user_agent, created_at)
         VALUES (?,?,?,?,?,?,?,?,?,?,?)'
    )->execute([$briefId, 'Emeka Nwankwo', 'emeka@brewhaus.ng', '+234 812 330 9910', 'Brewhaus', 'Enugu',
        'Please quote 500 cups and 200 stickers together.', 'https://pixelstudios.com.ng/', '127.0.0.1', 'Preview seed', gmdate('Y-m-d H:i:s')]);
    $insertItem->execute([$briefId, 'custom-mugs', 'Custom Mugs', 'Custom direction', 1, '500 units',
        'Two-colour wrap print.', json_encode(['brand' => 'Brewhaus', 'colours' => 'Cream and espresso'])]);

    $insertTeam = $pdo->prepare('INSERT INTO team_members (user_id, full_name, rank_title, device_type) VALUES (?,?,?,?)');
    $insertTeam->execute([$aminaId, 'Ifeoma Nwosu', 'Sales Lead', 'card']);
    $insertTeam->execute([$aminaId, 'Danladi Musa', 'Property Manager', 'card']);

    return ['ok' => true, 'seeded' => true, 'admin' => 'admin@pixelstudios.test'];
}
