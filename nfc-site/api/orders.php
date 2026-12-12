<?php
/**
 * PIXEL STUDIOS · Orders & quote requests
 * ---------------------------------------
 * The landing page cart posts here. An order is a shortlist of services plus
 * the brief the customer filled in for each one. Nothing is charged here —
 * the studio confirms scope and price, which is why every order is created
 * with status = 'new'.
 *
 * PUBLIC   POST /api/order           {items[], customer{}, note?, ref?}  → {orderNo, id}
 * PUBLIC   GET  /api/order?no=&email=                                    → status lookup
 * ADMIN    GET  /api/orders?q=&status=&service=&page=
 * ADMIN    GET  /api/order-detail?id=
 * ADMIN    POST /api/order-update   {id,status?,note?}
 * ADMIN    GET  /api/orders/export                        → CSV
 */

declare(strict_types=1);

/** Statuses an order can hold, in the order the studio works through them. */
function order_statuses(): array
{
    return ['new', 'contacted', 'quoted', 'won', 'lost'];
}

/** The brief questions each service asks for, keyed like the front-end cart. */
function order_service_labels(): array
{
    return [
        'logo-design' => 'Logo Design',
        'brand-identity' => 'Brand Identity',
        'social-media-design' => 'Social Media Design',
        'digital-menu' => 'Digital Menu',
        'flyer-poster-design' => 'Flyer & Poster Design',
        'business-cards' => 'Premium Business Cards',
        'flyers-posters' => 'Flyers & Posters',
        'stickers-labels' => 'Stickers & Labels',
        'invitation-cards' => 'Invitation Cards',
        'tshirts-merch' => 'T-Shirts & Merch',
        'custom-mugs' => 'Custom Mugs',
        'packaging-boxes' => 'Packaging & Boxes',
        'exercise-books' => 'Exercise Books',
        'memo-pads' => 'Memo Pads',
        'key-holders' => 'Key Holders',
        'cloth-labels-tags' => 'Cloth Labels & Tags',
        'face-cap-printing' => 'Face Cap Printing',
        'badges' => 'Badges',
        'political-posters' => 'Political Posters',
        'banners-large-format' => 'Banners & Large Format',
        'direct-smart-card' => 'Direct Smart Card',
        'premium-portfolio-card' => 'Premium Portfolio Card',
        'digital-business-profile' => 'Digital Business Profile',
        'business-websites' => 'Business Websites',
        'ecommerce-stores' => 'E-commerce Stores',
        'mobile-apps' => 'Mobile Apps',
        'business-systems' => 'Business Systems',
    ];
}

/** Human label for a service id, falling back to something readable. */
function order_service_label(string $id): string
{
    $labels = order_service_labels();
    if (isset($labels[$id])) {
        return $labels[$id];
    }
    return ucwords(str_replace('-', ' ', $id));
}

/** A short, human order number: PS-2609-4F2A */
function order_number(): string
{
    return 'PS-' . gmdate('ym') . '-' . strtoupper(substr(bin2hex(random_bytes(2)), 0, 4));
}

/**
 * POST /api/order
 * {
 *   customer: {name, email, phone, business?, city?, preferred?},
 *   items: [{service, sample, custom, quantity, notes, answers:{}}],
 *   note?: "anything else",
 *   ref?:  "instagram"
 * }
 */
function order_route_create(array $in): void
{
    auth_throttle('order', 10, 600);

    $c = is_array($in['customer'] ?? null) ? $in['customer'] : [];
    $name  = clean_str((string)($c['name'] ?? ''), 120);
    $email = strtolower(clean_str((string)($c['email'] ?? ''), 190));
    $phone = clean_str((string)($c['phone'] ?? ''), 40);
    $business = clean_str((string)($c['business'] ?? ''), 140);
    $city = clean_str((string)($c['city'] ?? ''), 80);

    if (mb_strlen($name) < 2) {
        fail('Please enter your name.', 422);
    }
    if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
        fail('Please enter a valid email address.', 422);
    }
    if (strlen(preg_replace('/\D/', '', $phone) ?? '') < 7) {
        fail('Please enter a phone number we can reach you on.', 422);
    }

    $items = is_array($in['items'] ?? null) ? $in['items'] : [];
    $clean = [];
    foreach ($items as $item) {
        if (!is_array($item)) {
            continue;
        }
        $service = clean_str((string)($item['service'] ?? ''), 60);
        if ($service === '') {
            continue;
        }
        $answers = [];
        if (is_array($item['answers'] ?? null)) {
            foreach (array_slice($item['answers'], 0, 20, true) as $k => $v) {
                $key = clean_str((string)$k, 60);
                if ($key === '' || !is_scalar($v)) {
                    continue;
                }
                $answers[$key] = clean_str((string)$v, 1000);
            }
        }
        $clean[] = [
            'service'  => $service,
            'label'    => order_service_label($service),
            'sample'   => clean_str((string)($item['sample'] ?? ''), 120),
            'custom'   => !empty($item['custom']),
            'quantity' => clean_str((string)($item['quantity'] ?? ''), 40),
            'notes'    => clean_str((string)($item['notes'] ?? ''), 2000),
            'answers'  => $answers,
        ];
        if (count($clean) >= 20) {
            break;
        }
    }

    if (!$clean) {
        fail('Your brief is empty — add a service to it first.', 422);
    }

    $note = clean_str((string)($in['note'] ?? ''), 2000);
    $ref  = clean_str((string)($in['ref'] ?? ($_SERVER['HTTP_REFERER'] ?? '')), 255);
    $no   = order_number();
    $ip   = auth_client_ip();

    $pdo = db();
    $pdo->beginTransaction();
    try {
        $pdo->prepare(
            'INSERT INTO orders (user_id, order_no, item, placed_on, total, step, status)
             VALUES (NULL, ?, ?, ?, 0, 0, ?)'
        )->execute([
            $no,
            count($clean) . ' item' . (count($clean) === 1 ? '' : 's'),
            gmdate('Y-m-d'),
            'new',
        ]);
        $orderId = (int)$pdo->lastInsertId();

        $pdo->prepare(
            'INSERT INTO order_requests (order_id, name, email, phone, business, city, note, source, ip, user_agent)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)'
        )->execute([
            $orderId, $name, $email, $phone, $business, $city, $note, $ref, $ip,
            clean_str((string)($_SERVER['HTTP_USER_AGENT'] ?? ''), 255),
        ]);

        $insItem = $pdo->prepare(
            'INSERT INTO order_items (order_id, service, label, sample, custom, quantity, notes, answers)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?)'
        );
        foreach ($clean as $item) {
            $insItem->execute([
                $orderId, $item['service'], $item['label'], $item['sample'],
                $item['custom'] ? 1 : 0, $item['quantity'], $item['notes'],
                $item['answers'] ? json_encode($item['answers'], JSON_UNESCAPED_UNICODE) : null,
            ]);
        }

        /* Sign in a customer who already has an account, so the order shows in
           their dashboard too. Their token is not required to place an order. */
        $st = $pdo->prepare('SELECT id FROM users WHERE email = ? LIMIT 1');
        $st->execute([$email]);
        if ($st->fetchColumn()) {
            $pdo->prepare('UPDATE orders SET user_id = (SELECT id FROM users WHERE email = ?) WHERE id = ?')
                ->execute([$email, $orderId]);
        }

        $pdo->commit();
    } catch (Throwable $e) {
        if ($pdo->inTransaction()) {
            $pdo->rollBack();
        }
        error_log('order_route_create: ' . $e->getMessage());
        fail('We could not save that brief. Please try again, or message us on WhatsApp.', 500);
    }

    /* Notify the studio. A failed email never loses the order — it is already
       in the database and visible in the admin panel. */
    try {
        order_notify_studio($orderId);
    } catch (Throwable $e) {
        error_log('order_notify_studio: ' . $e->getMessage());
    }
    try {
        order_send_receipt($orderId);
    } catch (Throwable $e) {
        error_log('order_send_receipt: ' . $e->getMessage());
    }

    ok([
        'id' => $orderId,
        'orderNo' => $no,
        'whatsapp' => order_whatsapp_link($no, $name, $clean),
    ]);
}

/** The plain-text summary both the studio email and the WhatsApp message use. */
function order_summary_lines(array $order, array $request, array $items): array
{
    $lines = [
        'Order ' . $order['order_no'],
        'Placed ' . $order['placed_on'],
        '',
        'Name:     ' . $request['name'],
        'Email:    ' . $request['email'],
        'Phone:    ' . $request['phone'],
    ];
    if ($request['business'] !== '') $lines[] = 'Business: ' . $request['business'];
    if ($request['city'] !== '')     $lines[] = 'City:     ' . $request['city'];
    $lines[] = '';

    foreach ($items as $i => $item) {
        $lines[] = (string)(count($lines)) . '. ' . $item['label'] . ($item['custom'] ? ' (custom direction)' : '');
        if ($item['sample'] !== '')  $lines[] = '   Direction: ' . $item['sample'];
        if ($item['quantity'] !== '') $lines[] = '   Quantity:  ' . $item['quantity'];
        foreach (json_decode((string)($item['answers'] ?? '{}'), true) ?: [] as $k => $v) {
            if ($v !== '') {
                $lines[] = '   ' . ucfirst((string)$k) . ': ' . $v;
            }
        }
        if ($item['notes'] !== '') $lines[] = '   Notes:     ' . $item['notes'];
        $lines[] = '';
    }

    if (!empty($request['note'])) {
        $lines[] = 'Anything else:';
        $lines[] = $request['note'];
        $lines[] = '';
    }
    return $lines;
}

function order_load(int $id): array
{
    $pdo = db();
    $st = $pdo->prepare('SELECT * FROM orders WHERE id = ? LIMIT 1');
    $st->execute([$id]);
    $order = $st->fetch();
    if (!$order) {
        fail('Order not found.', 404);
    }
    $rq = $pdo->prepare('SELECT * FROM order_requests WHERE order_id = ? LIMIT 1');
    $rq->execute([$id]);
    $request = $rq->fetch() ?: [];

    $it = $pdo->prepare('SELECT * FROM order_items WHERE order_id = ? ORDER BY id ASC');
    $it->execute([$id]);

    return [$order, $request, $it->fetchAll()];
}

function order_notify_studio(int $id): bool
{
    [$order, $request, $items] = order_load($id);
    $cfg = auth_config();
    $to = defined('ORDER_EMAIL') ? ORDER_EMAIL : $cfg['from_email'];
    $to = str_replace(',', ', ', $to);
    $body = implode("\n", order_summary_lines($order, $request, $items))
        . "\nOpen it in the admin panel to reply or mark it handled.\n"
        . rtrim(PUBLIC_BASE ?: 'https://pixelstudios.com.ng', '/') . "/dashboard/admin.html\n";
    return auth_send_mail($to, 'New brief · ' . $order['order_no'] . ' · ' . $request['name'], $body);
}

function order_send_receipt(int $id): bool
{
    [$order, $request, $items] = order_load($id);
    $cfg = auth_config();
    $lines = order_summary_lines($order, $request, $items);
    $body = "Hi " . explode(' ', (string)$request['name'])[0] . ",\n\n"
        . "We have your brief — thank you. Here is exactly what came through:\n\n"
        . implode("\n", $lines) . "\n"
        . "A person from the studio will reply within one working day with questions,\n"
        . "a price and a delivery date. Reply to this email if anything above is wrong.\n\n"
        . $cfg['brand'];
    return auth_send_mail((string)$request['email'], 'We have your brief · ' . $order['order_no'], $body);
}

/** wa.me link with the whole brief pre-filled, so nothing is lost if email fails. */
function order_whatsapp_link(string $no, string $name, array $items): string
{
    $lines = ['Hello Pixel Studios!', '', 'Order ' . $no . ' — ' . $name, ''];
    foreach ($items as $i => $item) {
        $lines[] = ($i + 1) . '. ' . $item['label'] . ($item['custom'] ? ' (custom)' : '');
        if ($item['sample'] !== '') $lines[] = '   Direction: ' . $item['sample'];
        if ($item['quantity'] !== '') $lines[] = '   Quantity: ' . $item['quantity'];
    }
    $lines[] = '';
    $lines[] = 'I have just sent the full brief on your site. Please confirm the next step.';
    $number = defined('WHATSAPP_NUMBER') ? WHATSAPP_NUMBER : '2349031528732';
    return 'https://wa.me/' . $number . '?text=' . rawurlencode(implode("\n", $lines));
}

/**
 * GET /api/order?no=PS-2609-4F2A&email=…
 * A customer can check their own order without an account. Both values must
 * match, so an order number alone reveals nothing.
 */
function order_route_lookup(array $query): void
{
    auth_throttle('order_lookup', 20, 600);
    $no = strtoupper(clean_str((string)($query['no'] ?? ''), 30));
    $email = strtolower(clean_str((string)($query['email'] ?? ''), 190));
    if ($no === '' || $email === '') {
        fail('Enter both your order number and the email you used.', 422);
    }

    $st = db()->prepare(
        'SELECT o.id, o.order_no, o.status, o.placed_on, r.created_at, r.name
           FROM orders o
           JOIN order_requests r ON r.order_id = o.id
          WHERE UPPER(o.order_no) = ? AND LOWER(r.email) = ? LIMIT 1'
    );
    $st->execute([$no, $email]);
    $row = $st->fetch();
    if (!$row) {
        fail('We could not find that order. Check the number and email, or message the studio.', 404);
    }

    $it = db()->prepare('SELECT label, sample, custom, quantity FROM order_items WHERE order_id = ? ORDER BY id ASC');
    $it->execute([(int)$row['id']]);

    ok(['data' => [
        'orderNo' => $row['order_no'],
        'status' => $row['status'],
        'placedOn' => $row['placed_on'],
        'name' => $row['name'],
        'items' => $it->fetchAll(),
    ]]);
}

/** GET /api/orders?q=&status=&service=&page= — the studio's order desk. */
function admin_route_orders(array $query): void
{
    require_staff();
    $q = trim((string)($query['q'] ?? ''));
    $status = trim((string)($query['status'] ?? ''));
    $service = trim((string)($query['service'] ?? ''));
    $page = max(1, (int)($query['page'] ?? 1));
    $per = 25;

    $where = [];
    $args = [];
    if ($q !== '') {
        /* One box, many shapes: order number, name, email, business, city,
           service type, status, or a phone number typed with or without
           spaces and dashes. */
        $parts = [
            'o.order_no LIKE ?', 'r.name LIKE ?', 'r.email LIKE ?', 'r.business LIKE ?',
            'r.city LIKE ?', 'o.status LIKE ?',
            'EXISTS (SELECT 1 FROM order_items oi WHERE oi.order_id = o.id AND (oi.label LIKE ? OR oi.service LIKE ?))',
        ];
        $like = '%' . $q . '%';
        array_push($args, $like, $like, $like, $like, $like, $like, $like, $like);

        /* Phone numbers are typed with spaces, dashes or a leading +. Compare
           on digits only, so 0803… and +234 803… both find the same order. */
        $digits = preg_replace('/\D/', '', $q);
        if ($digits !== '' && $digits !== null) {
            $parts[] = "REPLACE(REPLACE(REPLACE(r.phone, ' ', ''), '-', ''), '+', '') LIKE ?";
            $args[] = '%' . $digits . '%';
        }
        $where[] = '(' . implode(' OR ', $parts) . ')';
    }
    if (in_array($status, order_statuses(), true)) {
        $where[] = 'o.status = ?';
        $args[] = $status;
    }
    if ($service !== '') {
        $where[] = 'EXISTS (SELECT 1 FROM order_items oi WHERE oi.order_id = o.id AND oi.service = ?)';
        $args[] = $service;
    }
    $sqlWhere = $where ? 'WHERE ' . implode(' AND ', $where) : '';

    $count = db()->prepare("SELECT COUNT(*) FROM orders o JOIN order_requests r ON r.order_id = o.id $sqlWhere");
    $count->execute($args);
    $total = (int)$count->fetchColumn();

    $st = db()->prepare(
        "SELECT o.id, o.order_no, o.status, o.placed_on, r.created_at, o.item,
                r.name, r.email, r.phone, r.business,
                (SELECT COUNT(*) FROM order_items oi WHERE oi.order_id = o.id) AS items,
                (SELECT GROUP_CONCAT(lbl) FROM (SELECT DISTINCT oi.label AS lbl FROM order_items oi WHERE oi.order_id = o.id)) AS services
           FROM orders o
           JOIN order_requests r ON r.order_id = o.id
           $sqlWhere
          ORDER BY o.id DESC
          LIMIT $per OFFSET " . (($page - 1) * $per)
    );
    $st->execute($args);

    ok(['data' => [
        'total' => $total,
        'page' => $page,
        'perPage' => $per,
        'orders' => array_map(static function ($r) {
            return [
                'id' => (int)$r['id'],
                'orderNo' => $r['order_no'],
                'status' => $r['status'],
                'placedOn' => $r['placed_on'],
                'createdAt' => $r['created_at'] ?? '',
                'name' => $r['name'],
                'email' => $r['email'],
                'phone' => $r['phone'],
                'business' => $r['business'],
                'items' => (int)$r['items'],
                'services' => $r['services'],
            ];
        }, $st->fetchAll()),
    ]]);
}

/** GET /api/order-detail?id= — one brief, with every answer. */
function admin_route_order_detail(array $query): void
{
    require_staff();
    $id = (int)($query['id'] ?? 0);
    if ($id <= 0) {
        fail('Missing order id.', 422);
    }
    [$order, $request, $items] = order_load($id);

    ok(['data' => [
        'id' => (int)$order['id'],
        'orderNo' => $order['order_no'],
        'status' => $order['status'],
        'placedOn' => $order['placed_on'],
        'createdAt' => $order['created_at'] ?? '',
        'note' => $request['note'] ?? '',
        'source' => $request['source'] ?? '',
        'customer' => [
            'name' => $request['name'] ?? '',
            'email' => $request['email'] ?? '',
            'phone' => $request['phone'] ?? '',
            'business' => $request['business'] ?? '',
            'city' => $request['city'] ?? '',
        ],
        'summary' => implode("\n", order_summary_lines($order, $request, $items)),
        'items' => array_map(static function ($i) {
            return [
                'service' => $i['service'],
                'label' => $i['label'],
                'sample' => $i['sample'],
                'custom' => (bool)$i['custom'],
                'quantity' => $i['quantity'],
                'notes' => $i['notes'],
                'answers' => json_decode((string)($i['answers'] ?? '{}'), true) ?: [],
            ];
        }, $items),
    ]]);
}

/** POST /api/order-update {id, status?, note?} — admins only. */
function admin_route_order_update(array $in): void
{
    require_admin();
    $id = (int)($in['id'] ?? 0);
    if ($id <= 0) {
        fail('Missing order id.', 422);
    }
    [$order] = order_load($id);

    $sets = [];
    $args = [];
    if (isset($in['status'])) {
        $status = (string)$in['status'];
        if (!in_array($status, order_statuses(), true)) {
            fail('Unknown status.', 422);
        }
        $sets[] = 'status = ?';
        $args[] = $status;
    }
    if (isset($in['note'])) {
        // append to the internal note trail, newest last
        $line = trim(gmdate('j M Y H:i') . ' · ' . clean_str((string)$in['note'], 1000));
        $sets[] = 'internal_notes = ?';
        $args[] = trim((string)($order['internal_notes'] ?? '') . "\n" . $line);
    }
    if (!$sets) {
        fail('Nothing to update.', 422);
    }
    $args[] = $id;
    db()->prepare('UPDATE orders SET ' . implode(', ', $sets) . ' WHERE id = ?')->execute($args);

    ok(['data' => ['id' => $id, 'status' => $in['status'] ?? $order['status']]]);
}

/** GET /api/orders/export — the same rows, as CSV for a spreadsheet. */
function admin_route_orders_export(): void
{
    require_admin();

    $st = db()->query(
        "SELECT o.order_no, o.placed_on, o.status, r.name, r.email, r.phone, r.business, r.city,
                o.item, o.order_no, r.created_at, r.note
           FROM orders o JOIN order_requests r ON r.order_id = o.id
          WHERE r.id IS NOT NULL
          ORDER BY o.id DESC"
    );

    header('Content-Type: text/csv; charset=utf-8');
    header('Content-Disposition: attachment; filename="pixel-studios-orders-' . gmdate('Y-m-d') . '.csv"');
    $out = fopen('php://output', 'w');
    fputcsv($out, ['Order', 'Date', 'Status', 'Name', 'Email', 'Phone', 'Business', 'City', 'Items', 'Created', 'Note']);
    foreach ($st->fetchAll() as $r) {
        fputcsv($out, [
            $r['order_no'], $r['placed_on'], $r['status'], $r['name'], $r['email'],
            $r['phone'], $r['business'], $r['city'], $r['item'], $r['created_at'], $r['note'],
        ]);
    }
    fclose($out);
    exit;
}
