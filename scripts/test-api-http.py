#!/usr/bin/env python3
"""
End-to-end HTTP walk through the auth + dashboard + admin API.

Needs the preview server running (see nfc-site/api/preview/README.md):

  PIXEL_SQLITE=/tmp/pixel-preview.sqlite \
    php -S 0.0.0.0:8123 -t nfc-site nfc-site/api/router.php
  python3 scripts/test-api-http.py http://127.0.0.1:8123

It registers a throwaway account, drives the dashboard routes as that
account, then switches to the seeded admin to suspend / reactivate it.
Safe to re-run: each run uses a unique email.
"""
import json
import sys
import time
import urllib.error
import urllib.request

BASE = (sys.argv[1] if len(sys.argv) > 1 else "http://127.0.0.1:8123").rstrip("/") + "/api"
STAMP = str(int(time.time()))

steps = []


def call(method, route, data=None, token=None):
    req = urllib.request.Request(BASE + "/" + route, method=method)
    req.add_header("Content-Type", "application/json")
    if token:
        req.add_header("Authorization", "Bearer " + token)
    body = json.dumps(data).encode() if data is not None else None
    try:
        with urllib.request.urlopen(req, body) as r:
            return r.status, json.load(r)
    except urllib.error.HTTPError as e:
        return e.code, json.load(e)


def step(name, cond, extra=""):
    steps.append(cond)
    print(("  ok  " if cond else " FAIL ") + name + ("" if cond else "  " + str(extra)))


def main():
    # Local preview only: start from the seeded demo state so the per-IP
    # throttle and the demo accounts are predictable. A no-op in production.
    try:
        urllib.request.urlopen(BASE + "/preview/seed?reset=1", timeout=10).read()
    except Exception:
        pass

    email = "zainab+" + STAMP + "@tailor.ng"
    password = "Thread-needle1"

    # ---------- self-serve registration ----------
    st, r = call("POST", "auth/register", {
        "name": "Zainab Yusuf", "email": email, "phone": "08099887766",
        "password": password, "business": "Zainab Tailors " + STAMP,
    })
    step("register creates the account", st == 200 and r.get("ok"), (st, r))
    token = r.get("token")
    slug = r["page"]["slug"]

    # ---------- the dashboard for that account ----------
    st, d = call("GET", "dashboard", token=token)
    data = d.get("data", {})
    step("new account loads their dashboard", st == 200 and d.get("ok"), (st, str(d)[:160]))
    step("exactly one card exists", len(data.get("devices") or []) == 1, len(data.get("devices") or []))
    step("the first card starts paused", data["devices"][0]["status"] == "paused", data["devices"][0])
    step("stats start at zero", data["stats"]["views"] == 0 and data["stats"]["taps"] == 0, data["stats"])
    step("page carries the business name", data["page"]["business"].startswith("Zainab Tailors"), data["page"]["business"])

    # ---------- editing ----------
    st, p = call("POST", "page", {
        "firstName": "Zainab", "lastName": "Yusuf", "rank": "Head Tailor", "city": "Kano",
        "bio": "Bespoke abayas and agbadas, measured in person.",
        "buttons": {"save": True, "whatsapp": True},
    }, token=token)
    step("dashboard saves page edits", st == 200 and p.get("ok"), (st, str(p)[:120]))

    st, pub = call("GET", "page?slug=" + slug)
    step("public card endpoint serves the page", st == 200 and pub["data"]["rank"] == "Head Tailor", (st, str(pub)[:140]))
    step("public page carries the new bio", pub["data"]["bio"].startswith("Bespoke"), pub["data"]["bio"])

    dev_id = data["devices"][0]["id"]
    st, dv = call("POST", "device", {"id": dev_id, "status": "live"}, token=token)
    step("owner publishes their first card", st == 200 and dv.get("ok"), (st, str(dv)[:120]))
    st, dv = call("POST", "device", {"id": dev_id, "status": "paused"}, token=token)
    step("owner can pause it again", st == 200 and dv["data"]["status"] == "paused", (st, dv.get("data", {}).get("status")))
    st, dv = call("POST", "device", {"id": dev_id, "status": "live"}, token=token)

    st, r = call("POST", "device", {"id": "card-does-not-exist", "status": "live"}, token=token)
    step("you cannot touch a card you do not own", st == 404, (st, r.get("error")))

    # ---------- email confirmation ----------
    st, me = call("GET", "auth/me", token=token)
    step("a new account starts unverified", st == 200 and me["user"]["emailVerified"] is False, (st, me))
    st, r = call("POST", "auth/resend", token=token)
    step("resend is accepted", st == 200 and r.get("ok"), (st, r))
    st, r = call("POST", "auth/verify", {"token": "0" * 64})
    step("a bad verification token is refused", st == 422, (st, r.get("error")))

    # ---------- services ----------
    st, p = call("POST", "page", {"services": [
        {"n": "Bridal alterations", "p": "From \u20a625,000"},
        {"n": "Agbada tailoring", "p": ""},
    ]}, token=token)
    step("services save with the page", st == 200 and p.get("ok"), (st, str(p)[:120]))
    st, pub = call("GET", "page?slug=" + slug)
    step("services reach the public page", [x["n"] for x in pub["data"]["services"]] == ["Bridal alterations", "Agbada tailoring"], pub["data"]["services"])

    # ---------- validation ----------
    st, _ = call("POST", "auth/register", {"name": "Copy Cat", "email": email, "phone": "08099887766", "password": password})
    step("duplicate email refused", st == 409, st)
    st, r = call("POST", "auth/register", {"name": "Weak", "email": "w+" + STAMP + "@x.ng", "phone": "08099887766", "password": "abcdefgh"})
    step("all-letter password refused", st == 422, (st, r.get("error")))
    st, r = call("POST", "auth/login", {"email": email, "password": "wrong-one-1"})
    step("wrong password refused", st == 401, (st, r.get("error")))

    # ---------- session hardening ----------
    st, r = call("GET", "dashboard")
    step("the dashboard needs a token", st == 401, (st, r.get("error")))
    st, r = call("GET", "admin/summary")
    step("the admin summary needs a token", st == 401, (st, r.get("error")))

    # ---------- admin ----------
    st, a = call("POST", "auth/login", {"email": "admin@pixelstudios.test", "password": "Admin-pass1"})
    if st != 200:
        step("seeded admin can sign in", False, (st, a))
        return finish()
    admin = a["token"]

    st, s = call("GET", "admin/summary", token=admin)
    step("admin summary loads", st == 200 and s.get("ok") and s["data"]["users"] >= 3, (st, str(s)[:120]))

    st, us = call("GET", "admin/users?q=" + STAMP, token=admin)
    step("admin search finds the new account", st == 200 and us["data"]["total"] == 1, us.get("data", {}).get("total"))
    uid = us["data"]["users"][0]["id"]
    step("list shows their page slug", us["data"]["users"][0]["slug"] == slug, us["data"]["users"][0]["slug"])
    step("list shows their card count", us["data"]["users"][0]["cards"] == 1, us["data"]["users"][0]["cards"])

    st, r = call("POST", "admin/user", {"id": uid, "action": "suspend"}, token=admin)
    step("admin can suspend", st == 200 and r["user"]["status"] == "suspended", (st, r))
    st, r = call("POST", "auth/login", {"email": email, "password": password})
    step("suspended account cannot sign in", st == 403, (st, r.get("error")))

    st, r = call("POST", "admin/user", {"id": uid, "action": "activate"}, token=admin)
    step("admin can reactivate", r["user"]["status"] == "active", r["user"]["status"])

    st, r = call("POST", "auth/login", {"email": email, "password": password})
    if st == 200:
        token = r["token"]
    else:
        step("the account signs in again after reactivation", False, (st, r))
    st, r = call("GET", "admin/users", token=token)
    step("customers are refused the admin list", st == 403, st)
    st, r = call("POST", "admin/user", {"id": uid, "action": "delete"}, token=token)
    step("customers cannot delete accounts", st == 403, st)

    st, r = call("POST", "admin/user", {"id": 1, "action": "delete"}, token=admin)
    step("admin cannot delete themselves", st == 422, (st, r.get("error")))

    st, r = call("POST", "admin/user", {"id": uid, "action": "make_staff"}, token=admin)
    step("admin can promote to staff", r["user"]["role"] == "staff", r["user"]["role"])

    # ---------- staff are read-only ----------
    st, r = call("POST", "auth/login", {"email": email, "password": password})
    staff = r["token"]
    st, r = call("GET", "admin/summary", token=staff)
    step("staff can read the summary", st == 200 and r.get("ok"), (st, r.get("error")))
    st, r = call("GET", "admin/users?q=" + STAMP, token=staff)
    step("staff can list accounts", st == 200 and r.get("ok"), (st, r.get("error")))
    st, r = call("POST", "admin/user", {"id": uid, "action": "suspend"}, token=staff)
    step("staff cannot suspend anyone", st == 403, (st, r.get("error")))
    st, r = call("POST", "admin/user", {"id": uid, "action": "make_admin"}, token=staff)
    step("staff cannot promote themselves", st == 403, (st, r.get("error")))

    # ---------- suspension hits live tokens ----------
    st, r = call("POST", "auth/login", {"email": email, "password": password})
    live = r.get("token")
    st, r = call("POST", "admin/user", {"id": uid, "action": "suspend"}, token=admin)
    st, r = call("GET", "auth/me", token=live)
    step("a suspended account's live token stops working", st in (401, 403), (st, r.get("error"), r.get("token")))
    st, r = call("POST", "admin/user", {"id": uid, "action": "make_customer"}, token=admin)
    st, r = call("POST", "admin/user", {"id": uid, "action": "activate"}, token=admin)
    step("admin restores the account", r["user"]["status"] == "active", r.get("user"))

    st, r = call("POST", "admin/user", {"id": uid, "action": "delete"}, token=admin)
    step("admin can delete the account", st == 200 and r.get("deleted"), (st, r))
    st, r = call("GET", "page?slug=" + slug)
    step("deleting the account removes the page", st == 404, st)

    # ---------- orders: the landing page brief → dashboard ----------
    st, r = call("POST", "order", {
        "customer": {"name": "Test Buyer", "email": "buyer-" + STAMP + "@example.ng",
                     "phone": "+234 809 555 1212", "business": "Test Buyer Ltd", "city": "Abuja"},
        "items": [
            {"service": "logo-design", "sample": "Wordmark", "custom": False, "quantity": "1 logo",
             "notes": "Signboard safe.", "answers": {"business": "Test Buyer Ltd", "colours": "Green and sand"}},
            {"service": "custom-mugs", "sample": "Custom direction", "custom": True, "quantity": "500",
             "notes": "", "answers": {"describe": "Stoneware wrap mug"}},
        ],
        "note": "Launching soon.",
    })
    order_no = (r.get("orderNo") or "")
    step("a public visitor can send a brief", st == 200 and r.get("ok") and order_no.startswith("PS-"), (st, r))
    step("the order number comes back", bool(order_no), order_no)
    step("the WhatsApp link carries the order number", order_no and order_no in (r.get("whatsapp") or ""), r.get("whatsapp"))

    st, r = call("POST", "order", {"customer": {"name": "x", "email": "bad", "phone": "1"}, "items": []})
    step("an empty brief is refused", st == 422, (st, r.get("error")))

    st, r = call("GET", "order?no=" + order_no + "&email=buyer-" + STAMP + "@example.ng")
    step("the customer can look up their own order", st == 200 and len((r.get("data") or {}).get("items", [])) == 2, (st, r.get("error")))
    st, r = call("GET", "order?no=" + order_no + "&email=someone-else@example.ng")
    step("an order number alone reveals nothing", st == 404, st)

    st, r = call("GET", "orders")
    step("the order desk needs a signed-in account", st == 401, st)

    admin_tok = admin
    st, r = call("GET", "orders?q=" + order_no, token=admin_tok)
    found = (r.get("data") or {}).get("orders", [])
    step("an admin can find an order by its ID", st == 200 and len(found) == 1, (st, r))
    order_id = found[0]["id"] if found else 0

    st, r = call("GET", "orders?q=5551212", token=admin_tok)
    step("search finds an order by phone digits", (r.get("data") or {}).get("total") == 1, r.get("data"))

    st, r = call("GET", "orders?q=" + STAMP, token=admin_tok)
    step("search finds an order by email", (r.get("data") or {}).get("total") >= 1, r.get("data"))

    st, r = call("GET", "orders?q=Custom%20Mugs", token=admin_tok)
    step("search finds an order by service type", (r.get("data") or {}).get("total") >= 1, r.get("data"))

    st, r = call("GET", "order-detail?id=" + str(order_id), token=admin_tok)
    d = r.get("data") or {}
    step("the full brief is readable, answers included", st == 200 and len(d.get("items", [])) == 2
         and "colours" in (d.get("items") or [{}])[0].get("answers", {}), (st, d.get("items")))

    st, r = call("POST", "order-update", {"id": order_id, "status": "quoted", "note": "Quote sent."}, token=admin_tok)
    step("an admin can move an order along", st == 200 and r.get("ok"), (st, r))
    st, r = call("GET", "orders?status=quoted", token=admin_tok)
    step("orders can be filtered by status", any(o["id"] == order_id for o in (r.get("data") or {}).get("orders", [])), r.get("data"))

    st, r = call("POST", "order-update", {"id": order_id, "status": "not-a-status"}, token=admin_tok)
    step("an unknown status is refused", st == 422, (st, r.get("error")))

    # A fresh staff account: the earlier one was deleted by the flow above.
    st, r = call("POST", "auth/register", {"name": "Order Reader", "email": "reader-" + STAMP + "@example.ng",
                                           "phone": "08090001111", "password": "Reader-pass1"})
    reader_uid = (r.get("user") or {}).get("id")
    if reader_uid:
        call("POST", "admin/user", {"id": reader_uid, "action": "make_staff"}, token=admin_tok)
    st, r = call("POST", "auth/login", {"email": "reader-" + STAMP + "@example.ng", "password": "Reader-pass1"})
    staff_tok = r.get("token")
    if staff_tok:
        st, r = call("POST", "order-update", {"id": order_id, "status": "won"}, token=staff_tok)
        step("staff can read the order desk but not change orders", st == 403, (st, r.get("error")))
        st, r = call("GET", "orders", token=staff_tok)
        step("staff can open the order desk", st == 200, st)

    # ---------- password reset ----------
    st, r = call("POST", "auth/forgot", {"email": "amina@aureliahomes.ng"})
    okp = "if that email" in (r.get("message") or "").lower()
    st2, r2 = call("POST", "auth/forgot", {"email": "nobody-" + STAMP + "@nowhere.ng"})
    step("forgot answers the same either way", r.get("message") == r2.get("message"), (r.get("message"), r2.get("message")))
    st, r = call("POST", "auth/reset", {"token": "0" * 64, "password": "Another-pass1"})
    step("bad reset token refused", st == 422, (st, r.get("error")))

    return finish()


def finish():
    passed = sum(1 for s in steps if s)
    print("\n%d/%d steps passed" % (passed, len(steps)))
    return 0 if passed == len(steps) else 1


if __name__ == "__main__":
    sys.exit(main())
