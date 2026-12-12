# `api/` — PHP + MySQL backend for the NFC platform

Optional. The site works without it; this is what you switch on when you want
real accounts, real analytics and pages stored in a database.

```
api/
├── index.php     router — page, device, menu, team, analytics endpoints
├── auth.php      register / login / reset / admin endpoints
├── config.php    DB credentials, CORS, auth + JSON helpers   ← EDIT THIS
├── schema.sql    tables + demo data                          ← IMPORT THIS
├── router.php    routes pretty URLs for PHP's built-in server (local only)
├── preview/      SQLite stand-in so the site runs without MySQL (local only)
├── .htaccess     sends /api/<route> to index.php?route=<route>
└── README.md     this file
```

Requirements: PHP 7.4+ with `pdo_mysql`, MySQL 5.7+ or MariaDB 10.2+.
Any standard cPanel host has both.

---

## 1 · Install

1. **Create the database** — cPanel → *MySQL Databases* → create `pixelst_nfc`,
   create a DB user, add the user to the database with **All Privileges**.
2. **Import the schema** — phpMyAdmin → select the database → *Import* →
   choose `schema.sql`. This creates the NFC tables and (if they don't exist
   yet) `users` + `auth_tokens`, which are shared with the mobile app's
   `backend/` folder so one sign-in works for both.
3. **Edit `api/config.php`** — the four constants at the top:
   ```php
   define('DB_HOST', 'localhost');
   define('DB_NAME', 'pixelst_nfc');
   define('DB_USER', 'pixelst_admin');
   define('DB_PASS', 'your-real-password');
   define('PUBLIC_BASE', 'https://pixelstudios.com');
   ```
4. **Upload `api/` to `public_html/api/`.**
5. **Test it** — open `https://yourdomain.com/api/page?slug=amina`.
   You should get JSON back. If you see the PHP source instead, PHP isn't
   enabled for that folder; if you get a 500, check *Errors* in cPanel —
   it's almost always the DB credentials.
6. **Create your admin account** — register normally through
   `https://yourdomain.com/dashboard/login.html`, then in phpMyAdmin run:
   ```sql
   UPDATE users SET role = 'admin' WHERE email = 'you@yourdomain.com';
   ```
   The **Admin panel** link appears in the dashboard sidebar for admins and
   staff. (Alternatively set `MIGRATE_KEY` in `config.php`, POST it once to
   `/api/auth/migrate`, and set it back to `''`.)
7. **Reset emails** — `mail()` works on cPanel out of the box. Set `MAIL_FROM`
   to a mailbox on your own domain so the links don't land in spam.
8. **Delete the demo rows** at the bottom of `schema.sql` (or truncate
   `users`, `pages`, `devices`, `orders`, `team_members` in phpMyAdmin).

The front-end is already wired: `PixelAPI.base = "../api"`, `DASH.api =
"../api"`, `REQUIRE_LOGIN = true`, `DEMO_MODE = false`.

---

### Configuration for orders

Three constants in `config.php` matter to the ordering flow:

```php
define('PUBLIC_BASE', 'https://pixelstudios.com.ng'); // links in every email
define('ORDER_EMAIL', 'hello@pixelstudios.com.ng');   // where briefs land (comma-separate several)
define('WHATSAPP_NUMBER', '2349031528732');           // the "complete on WhatsApp" link
```

`MAIL_FROM` must be a mailbox on your own domain or cPanel will refuse to send.

---

## 2 · Endpoints

| Method | Route                    | Auth | Body / query                                    | Returns |
| ------ | ------------------------ | ---- | ----------------------------------------------- | ------- |
| POST   | `/api/view`              | –    | `{slug, ref?}`                                  | `{ok, views}` |
| POST   | `/api/track`             | –    | `{slug, event}`                                 | `{ok}` |
| GET    | `/api/page?slug=amina`   | –    | –                                               | `{ok, data:{…page}}` |
| POST   | `/api/page`              | ✅   | any page field + `services:[{n,p}]` (max 12)     | `{ok, data:{…page}}` |
| GET    | `/api/dashboard`         | ✅   | –                                               | `{ok, data:{…everything}}` |
| POST   | `/api/device`            | ✅   | `{id, status?\|link?\|name?\|remove?}`          | `{ok, data:{…device}}` |
| POST   | `/api/devices/pause-all` | ✅   | `{status?:"live"}`                              | `{ok}` |
| POST   | `/api/menu`              | ✅   | `{menu:[{cat,items:[{n,p,on}]}], showPrices, orderViaWa, live}` | `{ok}` |
| POST   | `/api/team`              | ✅   | `{name, rank, device}` or `{remove:"Full Name"}`| `{ok, id}` |
| POST   | `/api/account`           | ✅   | `{name,email,phone,state,lga}`                  | `{ok}` |
| POST   | `/api/password`          | ✅   | `{password}` (min 8 chars)                      | `{ok}` |
| POST   | `/api/sessions/revoke`   | ✅   | –                                               | `{ok}` |
| POST   | `/api/logout`            | ✅   | –                                               | `{ok}` |
| POST   | `/api/auth/register`     | –    | `{name,email,phone,password,business?}`          | `{ok, token, user, page:{slug,url}}` |
| POST   | `/api/auth/login`        | –    | `{email,password}`                              | `{ok, token, user}` |
| POST   | `/api/auth/logout`       | ✅   | –                                               | `{ok}` |
| GET    | `/api/auth/me`           | ✅   | –                                               | `{ok, user}` |
| POST   | `/api/auth/password`     | ✅   | `{current,password}`                            | `{ok, token}` (old tokens revoked) |
| POST   | `/api/auth/forgot`       | –    | `{email}`                                       | `{ok, message}` (same answer either way) |
| POST   | `/api/auth/reset`        | –    | `{token,password}`                              | `{ok, token}` (single use, 1 hour) |
| POST   | `/api/auth/verify`       | –    | `{token}`                                       | `{ok, user}` (single use, 3 days) |
| POST   | `/api/auth/resend`       | ✅   | –                                               | `{ok, message}` |
| POST   | `/api/auth/migrate`      | key  | `{key}`                                         | `{ok}` |
| GET    | `/api/admin/summary`     | admin | –                                              | `{ok, data:{users,active,suspended,pages,livePages,cards,views7d,signups7d}}` |
| GET    | `/api/admin/users`       | admin | `?q=&status=&role=&page=`                       | `{ok, data:{total,page,perPage,users[]}}` |
| POST   | `/api/admin/user`        | admin | `{id,action}`                                   | `{ok, user}` |
| POST   | `/api/order`             | –    | `{customer:{…},items:[{service,sample,custom,quantity,notes,answers}],note?}` | `{ok, id, orderNo, whatsapp}` |
| GET    | `/api/order?no=&email=`  | –    | both must match                                 | `{ok, data:{orderNo,status,items}}` |
| GET    | `/api/orders`            | staff | `?q=&status=&service=&page=`                   | `{ok, data:{total,page,orders[]}}` |
| GET    | `/api/order-detail?id=`  | staff | –                                              | `{ok, data:{customer,items,note,summary}}` |
| POST   | `/api/order-update`      | admin | `{id, status?, note?}`                         | `{ok, data}` |
| GET    | `/api/orders/export`     | admin | –                                              | CSV download |

**Orders.** A brief placed on the landing page is written to three tables —
`orders` (the number and status), `order_requests` (who, and how to reach
them) and `order_items` (one row per service, with that service's answers as
JSON). No account is needed: `orders.user_id` stays `NULL` unless the email
matches a registered customer, in which case the order is attached to that
account automatically and appears in their dashboard.

The order number looks like `PS-2609-7K2M` and is what the customer sees, what
the confirmation email quotes and what the optional WhatsApp message carries.
Every order is emailed to `ORDER_EMAIL` **and** stored, so a mail failure never
loses a brief — the admin panel is the record of truth.

`GET /api/orders` searches one box across: order number, customer name, email,
business, city, status, service type and phone (digits only, so `0803…` and
`+234 803…` both match). Statuses are `new → contacted → quoted → won | lost`.

`action` is one of `suspend`, `activate`, `make_admin`, `make_staff`,
`make_customer`, `delete`, `resend_welcome`. An admin cannot suspend or delete
themselves. Suspending revokes every token that account holds **and**
`require_user()` refuses the account while its status is `suspended`, so an
existing token cannot outlive the suspension.

**Roles.** `customer` sees only their own data. `staff` can open the admin panel
and read the summary and account list, but every mutating route calls
`require_admin()` and answers `403`. `admin` can do everything. Grant the first
admin by hand in phpMyAdmin (`UPDATE users SET role='admin' WHERE …`) — an admin
cannot be created through the public API.

**Auth** is a bearer token: `Authorization: Bearer <token>`, where the token is
the 64-character hex string issued by `backend/login.php` / `backend/register.php`.
Tokens are stored SHA-256-hashed in `auth_tokens`, expire after 30 days and can
be revoked. If your host strips the `Authorization` header, the `.htaccess` in
`backend/` already forwards it as `REDIRECT_HTTP_AUTHORIZATION`.

**Envelope** — every response is JSON: `{"ok":true, …}` or
`{"ok":false,"error":"message"}` with a proper HTTP status
(400 / 401 / 403 / 404 / 409 / 422 / 429 / 500).

**Registration rules**

- password ≥ 8 characters and must contain something that is not a letter;
- email is lower-cased and must be unique (`409` if taken);
- every new account gets **one page** (slug derived from their business or
  name, de-duplicated with `-2`, `-3`) and **one paused card**, so the
  dashboard has something real to show on first sign-in;
- per-IP throttles: register 8 / 10 min, login 12 / 5 min, forgot 6 / 10 min,
  reset 10 / 10 min (`429` when exceeded).

---

## 3 · Data shapes

`GET /api/page?slug=amina` returns exactly what `assets/js/card.js` expects:

```json
{ "ok": true, "data": {
    "slug": "amina", "firstName": "Amina", "lastName": "Bello",
    "rank": "Managing Director", "business": "Aurelia Homes",
    "type": "Real Estate", "city": "Abuja", "bio": "…",
    "phone": "+234 903 152 8732", "whatsapp": "+234 903 152 8732",
    "email": "amina@aureliahomes.ng", "website": "https://aureliahomes.ng",
    "address": "14B Adeola Hopewell Crescent, Wuse 2, Abuja",
    "instagram": "…", "x": "…", "facebook": "…", "linkedin": "…",
    "accent": "#a5e22c",
    "buttons": {"save":true,"whatsapp":true,"call":true,"email":true,"directions":true,"website":false},
    "services": [{"n":"Property sales","p":"From ₦45M"}],
    "pageUrl": "https://pixelstudios.com/card/amina"
} }
```

`GET /api/dashboard` returns the keys `assets/js/dashboard.js` merges into its
`DASH` object: `owner, pageUrl, stats, deltas, devices, actions, series,
weeks, activity, menu, page, team, orders` — same names, same nesting, so the
dashboard re-renders itself with no code changes.

---

## 4 · Tables

| Table             | Purpose                                                     |
| ----------------- | ----------------------------------------------------------- |
| `users`           | accounts (shared with the mobile app)                        |
| `auth_tokens`     | hashed bearer tokens, expiry, revocation                     |
| `pages`           | one row per live business page — every field the editor saves |
| `devices`         | cards, keychains, wristbands, stickers, QR prints + status   |
| `page_views`      | one row per view; `device_id` NULL means QR/direct, not a tap |
| `click_events`    | every button click (`whatsapp`, `save_contact`, `call`, …)   |
| `services`        | the "What I do" list on a page                               |
| `menu_categories`, `menu_items` | the digital menu                              |
| `team_members`    | staff cards                                                  |
| `orders`          | every order: device history and landing-page briefs. `status` is the studio pipeline (`new`…`lost`), `step` drives the customer tracker |
| `order_requests`  | one row per order: name, email, phone, business, city, note, source, IP |
| `order_items`     | one row per service in a brief: direction, quantity, notes, `answers` (JSON) |
| `password_resets` | single-use SHA-256 reset tokens, 1-hour expiry               |
| `email_verifications` | single-use confirm tokens, 3-day expiry                  |
| `auth_throttle`   | per-IP counters for register / login / forgot / reset        |

"Views" = `page_views` rows. "Taps" = `click_events` rows — every button press
on the page. ""Save contact" and "WhatsApp" are counted separately from
`click_events.event`.

To attribute a view to a specific device, programme the NFC tag with
`https://pixelstudios.com/card/amina?dev=d2` — `device_id_from_referrer()`
picks the `dev` parameter up and records it.

---

## 5 · Testing without a browser

```bash
# public page
curl https://yourdomain.com/api/page?slug=amina

# log a view
curl -X POST https://yourdomain.com/api/view \
     -H 'Content-Type: application/json' -d '{"slug":"amina"}'

# sign in (uses the app's auth endpoints), keep the token
TOKEN=$(curl -s -X POST https://yourdomain.com/backend/login.php \
  -H 'Content-Type: application/json' \
  -d '{"identifier":"amina@aureliahomes.ng","password":"Demo1234!"}' | grep -o '"token":"[^"]*' | cut -d'"' -f4)

# dashboard
curl https://yourdomain.com/api/dashboard -H "Authorization: Bearer $TOKEN"
```

The demo user seeded by `schema.sql` is `amina@aureliahomes.ng` / `Demo1234!`.
**Change or delete it before going live.**

---

## 6 · Run it locally without MySQL

`api/preview/` is a SQLite stand-in for the exact same endpoint code. It only
loads when `PIXEL_SQLITE` is set, so it can never run on the live host.

```bash
# from the repo root
PIXEL_SQLITE=/tmp/pixel-preview.sqlite \
  php -S 0.0.0.0:8123 -t nfc-site nfc-site/api/router.php

curl http://127.0.0.1:8123/api/preview/seed      # creates + seeds the demo data
```

Then open `http://127.0.0.1:8123/dashboard/login.html`:

| Account | Password | Role |
| ------- | -------- | ---- |
| `admin@pixelstudios.test` | `Admin-pass1` | admin |
| `amina@aureliahomes.ng` | `Amina-pass1` | customer, page + 3 cards |
| `tunde@brewhaus.ng` | `Tunde-pass1` | customer, café page |

Test suites (PHP 8.0+; downloaded static binary works too):

```bash
php scripts/test-api-auth.php                 # 64 assertions against SQLite
python3 scripts/test-api-http.py http://127.0.0.1:8123
node scripts/test-frontend-wiring.js          # markup ↔ script audit
```

---

## 7 · Security notes

- All queries are prepared statements; no string interpolation of user input.
- Passwords are bcrypt-hashed via `password_hash()`.
- Errors are logged server-side (`error_log`) and returned as a generic
  `"Server error"` — no stack traces leak to the client.
- `api/.htaccess` denies direct web access to `.sql`, `.md`, `.log`, `.ini`.
- Auth routes are rate-limited per IP (`auth_throttle`); `/api/view` and
  `/api/track` are not — add a guard on `(ip, page_id, minute)` if you expect
  abuse.
- Password reset tokens are stored as SHA-256 hashes, are single-use and
  expire after `RESET_TTL` (1 hour). `/api/auth/forgot` answers identically
  for known and unknown addresses so accounts cannot be enumerated.
- Changing a password revokes every other token for that account.
- `config.php` is web-accessible PHP but contains credentials; upload it
  outside `public_html` and `require` it, or at minimum keep the file's
  permissions at 600. **Never commit real credentials.**
