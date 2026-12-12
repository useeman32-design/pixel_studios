/* ============================================================
   PIXEL STUDIOS · Admin panel
   ------------------------------------------------------------
   Reads:
     GET  api/admin/summary
     GET  api/admin/users?q=&status=&role=&page=
     GET  api/orders?q=&status=&service=&page=      ← one search box covers
            order ID, name, email, phone, business, city, service and status
     GET  api/order-detail?id=
   Writes:
     POST api/order-update {id, status, note}
   Writes:
     POST api/admin/user {id, action}
       suspend · activate · make_admin · make_staff · make_customer
       · delete · resend_welcome

   Every route is guarded server-side by require_admin(); this page
   only decides what to draw.
   ============================================================ */
(function () {
  "use strict";

  var $ = function (s) { return document.querySelector(s); };
  var PER_PAGE = 25;

  var state = { q: "", status: "", role: "", page: 1, total: 0, busy: false };
  var orders = { q: "", status: "", service: "", page: 1, total: 0, busy: false, loaded: false };

  /* ---------------- guard ---------------- */
  var me = PixelAPI.user();
  var isAdmin = !!(me && me.role === "admin");
  if (!PixelAPI.token()) {
    location.replace("login.html?next=" + encodeURIComponent("admin.html"));
    return;
  }

  function deny(title, text, cta, href) {
    $("#adm").hidden = true;
    $("#denied").hidden = false;
    $("#deniedTitle").textContent = title;
    $("#deniedText").textContent = text;
    var btn = $("#deniedCta");
    btn.textContent = cta;
    btn.href = href;
  }

  /* ---------------- helpers ---------------- */
  function esc(s) {
    return String(s === null || s === undefined ? "" : s)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  }
  function initials(name) {
    return String(name || "?").split(/\s+/).filter(Boolean).slice(0, 2)
      .map(function (w) { return w[0].toUpperCase(); }).join("") || "?";
  }
  function num(n) { return Number(n || 0).toLocaleString("en-NG"); }
  function when(dt) {
    if (!dt) return "—";
    var t = new Date(String(dt).replace(" ", "T") + (String(dt).indexOf("Z") > -1 ? "" : "Z"));
    if (isNaN(t.getTime())) return String(dt);
    var days = Math.round((Date.now() - t.getTime()) / 86400000);
    if (days <= 0) return "Today";
    if (days === 1) return "Yesterday";
    if (days < 30) return days + " days ago";
    return t.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
  }

  var flashTimer = null;
  function flash(msg) {
    var f = $("#flash");
    f.textContent = msg;
    f.classList.add("show");
    clearTimeout(flashTimer);
    flashTimer = setTimeout(function () { f.classList.remove("show"); }, 2600);
  }

  var ICON = {
    suspend: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M5.6 5.6l12.8 12.8"/></svg>',
    activate: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M8 12.5l2.5 2.5L16 9.5"/></svg>',
    promote: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>',
    demote: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="M8 12h8"/></svg>',
    trash: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14"/></svg>',
    open: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M18 13v6a2 2 0 01-2 2H5a2 2 0 01-2-2V8a2 2 0 012-2h6"/><path d="M15 3h6v6M10 14L21 3"/></svg>'
  };

  /* ---------------- render ---------------- */
  function renderSummary(d) {
    var cards = [
      { k: "Accounts", v: d.users, s: num(d.active) + " active" + (d.suspended ? " · " + num(d.suspended) + " suspended" : "") },
      { k: "Live pages", v: d.livePages, s: num(d.pages) + " pages total" },
      { k: "Cards", v: d.cards, s: "in the field" },
      { k: "Views · 7 days", v: d.views7d, s: "profile opens" },
      { k: "New accounts · 7 days", v: d.signups7d, s: "self-serve signups" }
    ];
    $("#kpis").innerHTML = cards.map(function (c) {
      return '<div class="kpi"><div class="k">' + c.k + '</div><div class="v">' + num(c.v) + '</div><div class="s">' + esc(c.s) + '</div></div>';
    }).join("");
  }

  function tag(kind, text) {
    return '<span class="tag ' + kind + '">' + (kind === "active" || kind === "suspended" || kind === "pending" ? '<span class="dot"></span>' : "") + esc(text) + '</span>';
  }

  function actionsFor(u) {
    var meId = me && me.id;
    var out = "";
    /* Staff are read-only: give them the page link, nothing else. */
    if (!isAdmin) {
      return u.slug
        ? '<div class="row-actions"><a class="icon-btn" href="/card/' + encodeURIComponent(u.slug) + '.html" target="_blank" rel="noopener" title="Open their page" aria-label="Open page">' + ICON.open + '</a></div>'
        : '<div class="row-actions"></div>';
    }
    if (u.slug) {
      out += '<a class="icon-btn" href="/card/' + encodeURIComponent(u.slug) + '.html" target="_blank" rel="noopener" title="Open their page" aria-label="Open page">' + ICON.open + '</a>';
    }
    if (u.id !== meId) {
      out += u.status === "suspended"
        ? '<button class="icon-btn" data-act="activate" data-id="' + u.id + '" title="Reactivate" aria-label="Reactivate">' + ICON.activate + '</button>'
        : '<button class="icon-btn" data-act="suspend" data-id="' + u.id + '" title="Suspend" aria-label="Suspend">' + ICON.suspend + '</button>';
      out += u.role === "customer"
        ? '<button class="icon-btn" data-act="make_staff" data-id="' + u.id + '" title="Make staff" aria-label="Make staff">' + ICON.promote + '</button>'
        : '<button class="icon-btn" data-act="make_customer" data-id="' + u.id + '" title="Back to customer" aria-label="Back to customer">' + ICON.demote + '</button>';
      out += '<button class="icon-btn danger" data-act="delete" data-id="' + u.id + '" data-name="' + esc(u.name) + '" title="Delete account" aria-label="Delete account">' + ICON.trash + '</button>';
    }
    return '<div class="row-actions">' + out + '</div>';
  }

  function renderRows(users) {
    var body = $("#rows");
    if (!users.length) {
      body.innerHTML = '<tr><td colspan="7"><div class="empty"><b>No accounts match</b>Try a different search or clear the filters.</div></td></tr>';
      return;
    }
    body.innerHTML = users.map(function (u) {
      return '<tr>' +
        '<td><div class="u-cell"><span class="u-av">' + esc(initials(u.name)) + '</span>' +
          '<span><span class="u-nm">' + esc(u.name) + '</span><br /><span class="u-em">' + esc(u.email) + '</span></span></div></td>' +
        '<td>' + (u.slug
          ? '<span class="slug">/card/' + esc(u.slug) + '</span>'
          : '<span class="slug none">not created</span>') + '</td>' +
        '<td>' + num(u.cards) + '</td>' +
        '<td>' + tag(u.status || "active", u.status || "active") + '</td>' +
        '<td>' + tag(u.role || "customer", u.role || "customer") + '</td>' +
        '<td>' + esc(when(u.createdAt)) + '</td>' +
        '<td>' + actionsFor(u) + '</td>' +
        '</tr>';
    }).join("");
  }

  function renderPager() {
    var pages = Math.max(1, Math.ceil(state.total / PER_PAGE));
    var pager = $("#pager");
    pager.hidden = state.total <= PER_PAGE;
    $("#pagerText").textContent = "Showing " + Math.min(state.total, (state.page - 1) * PER_PAGE + 1) +
      "–" + Math.min(state.total, state.page * PER_PAGE) + " of " + num(state.total) + " accounts";
    $("#prevPage").disabled = state.page <= 1;
    $("#nextPage").disabled = state.page >= pages;
  }

  /* ---------------- data ---------------- */
  function loadSummary() {
    return PixelAPI.get("admin/summary").then(function (res) {
      if (res && res.ok !== false && res.data) renderSummary(res.data);
      else if (res && res.status === 403) denyForbidden();
    });
  }

  function loadUsers() {
    if (state.busy) return Promise.resolve();
    state.busy = true;
    return PixelAPI.get("admin/users", {
      q: state.q, status: state.status, role: state.role, page: state.page
    }).then(function (res) {
      state.busy = false;
      if (!res) return;
      if (res.status === 401) {
        location.replace("login.html?next=" + encodeURIComponent("admin.html"));
        return;
      }
      if (res.status === 403) { denyForbidden(); return; }
      if (res.ok === false) { flash(res.error || "Could not load accounts"); return; }
      var d = res.data || {};
      state.total = d.total || 0;
      $("#listMeta").textContent = num(state.total) + " account" + (state.total === 1 ? "" : "s") +
        (state.q || state.status || state.role ? " matching this filter" : " in total");
      renderRows(d.users || []);
      renderPager();
    });
  }

  function denyForbidden() {
    deny("Admin access only", "This account is signed in as a customer. Ask a studio admin to promote you, or sign in with an admin account.", "Back to dashboard", "index.html");
  }

  function act(id, action, name) {
    if (action === "delete") {
      var sure = window.confirm("Delete " + (name || "this account") + "?\n\nTheir page, cards and sign-in will be removed. This cannot be undone.");
      if (!sure) return;
    }
    PixelAPI.post("admin/user", { id: id, action: action }).then(function (res) {
      if (!res) return;
      if (res.status === 403) { denyForbidden(); return; }
      if (res.ok === false) { flash(res.error || "That action failed"); return; }
      var msg = {
        suspend: "Account suspended",
        activate: "Account reactivated",
        make_admin: "Promoted to admin",
        make_staff: "Promoted to staff",
        make_customer: "Set back to customer",
        delete: "Account deleted",
        resend_welcome: "Welcome email queued"
      }[action] || "Saved";
      flash(msg);
      loadSummary();
      loadUsers();
    });
  }

  /* ================= ORDER DESK ================= */
  var SERVICE_LABELS = [];

  function statusTag(status) {
    var s = String(status || "new").toLowerCase();
    return '<span class="st st--' + esc(s) + '"><i></i>' + esc(s) + '</span>';
  }

  function renderOrders(list) {
    var body = $("#orderRows");
    if (!body) return;
    if (!list.length) {
      body.innerHTML = '<tr><td colspan="7"><div class="empty"><b>No orders match</b>' +
        (orders.q || orders.status || orders.service ? "Try a different search, or clear the filters." : "Briefs placed on the landing page will appear here.") + '</div></td></tr>';
      return;
    }
    body.innerHTML = list.map(function (o) {
      var services = String(o.services || "").split(",").filter(Boolean);
      return "<tr>" +
        '<td><span class="o-id">' + esc(o.orderNo) + '</span><span class="o-no">' + num(o.items) + " item" + (o.items === 1 ? "" : "s") + "</span></td>" +
        '<td class="o-cust"><b>' + esc(o.name) + '</b><small>' + esc(o.email) + (o.business ? " · " + esc(o.business) : "") + "</small></td>" +
        "<td>" + esc(o.phone || "—") + "</td>" +
        '<td><div class="o-svc">' + (services.length ? services.map(function (x) { return "<span>" + esc(x) + "</span>"; }).join("") : "—") + "</div></td>" +
        "<td>" + statusTag(o.status) + "</td>" +
        "<td>" + esc(when(o.createdAt || o.placedOn)) + "</td>" +
        '<td style="text-align:right;"><button class="o-open" type="button" data-order="' + o.id + '">Open</button></td>' +
        "</tr>";
    }).join("");
  }

  function renderOrderPager() {
    var pages = Math.max(1, Math.ceil(orders.total / PER_PAGE));
    var pager = $("#orderPager");
    if (!pager) return;
    pager.hidden = orders.total <= PER_PAGE;
    $("#orderPagerText").textContent = "Showing " + Math.min(orders.total, (orders.page - 1) * PER_PAGE + 1) +
      "–" + Math.min(orders.total, orders.page * PER_PAGE) + " of " + num(orders.total) + " orders";
    $("#orderPrev").disabled = orders.page <= 1;
    $("#orderNext").disabled = orders.page >= pages;
  }

  function loadOrders() {
    if (!isAdmin && me && me.role !== "staff") return Promise.resolve();
    if (orders.busy) return Promise.resolve();
    orders.busy = true;
    return PixelAPI.get("orders", {
      q: orders.q, status: orders.status, service: orders.service, page: orders.page
    }).then(function (res) {
      orders.busy = false;
      if (!res) return;
      if (res.status === 401) { location.replace("login.html?next=" + encodeURIComponent("admin.html")); return; }
      if (res.status === 403) { denyForbidden(); return; }
      if (res.ok === false) { flash(res.error || "Could not load orders"); return; }
      var d = res.data || {};
      orders.total = d.total || 0;
      orders.loaded = true;
      $("#orderMeta").textContent = num(orders.total) + " order" + (orders.total === 1 ? "" : "s") +
        (orders.q || orders.status || orders.service ? " matching this filter" : " placed through the site");
      var tab = $("#orderTabCount");
      if (tab) tab.textContent = num(orders.total);
      renderOrders(d.orders || []);
      renderOrderPager();
    });
  }

  function fillServiceFilter() {
    var sel = $("#oservice");
    if (!sel || sel.options.length > 1) return;
    PixelAPI.get("orders", { page: 1 }).then(function (res) {
      if (!res || !res.data || !res.data.orders) return;
      var seen = {};
      res.data.orders.forEach(function (o) {
        String(o.services || "").split(",").filter(Boolean).forEach(function (s) {
          seen[s.trim()] = 1;
        });
      });
      Object.keys(seen).sort().forEach(function (label) {
        var opt = document.createElement("option");
        opt.value = label;
        opt.textContent = label;
        sel.appendChild(opt);
      });
    });
  }

  function openOrder(id) {
    PixelAPI.get("order-detail", { id: id }).then(function (res) {
      if (!res || res.ok === false) { flash((res && res.error) || "Could not open that order"); return; }
      var d = res.data || {};
      var dlg = $("#orderDetail");
      window.__odId = d.id;
      $("#orderDetailKicker").textContent = "ORDER " + d.orderNo;
      $("#orderDetailTitle").textContent = (d.customer && d.customer.name) || "Order";
      $("#orderDetailSub").textContent = [d.customer && d.customer.business, d.customer && d.customer.city,
        d.createdAt ? when(d.createdAt) : d.placedOn].filter(Boolean).join(" · ");

      var itemHtml = (d.items || []).map(function (it) {
        var rows = Object.keys(it.answers || {}).filter(function (k) { return it.answers[k]; })
          .map(function (k) {
            return "<dt>" + esc(k.replace(/([A-Z])/g, " $1").replace(/^./, function (c) { return c.toUpperCase(); })) + "</dt><dd>" + esc(it.answers[k]) + "</dd>";
          }).join("");
        return '<div class="od-item"><h3>' + esc(it.label) + (it.custom ? '<span class="od-tag">Custom</span>' : "") + "</h3>" +
          '<dl>' + (it.sample ? "<dt>Direction</dt><dd>" + esc(it.sample) + "</dd>" : "") +
          (it.quantity ? "<dt>Quantity</dt><dd>" + esc(it.quantity) + "</dd>" : "") +
          rows + (it.notes ? "<dt>Notes</dt><dd>" + esc(it.notes) + "</dd>" : "") + "</dl></div>";
      }).join("");

      $("#orderDetailBody").innerHTML =
        '<div class="od-grid">' +
          '<div class="od-cell"><span>Email</span><b><a href="mailto:' + esc(d.customer.email) + '">' + esc(d.customer.email) + "</a></b></div>" +
          '<div class="od-cell"><span>Phone / WhatsApp</span><b><a href="https://wa.me/' + esc(String(d.customer.phone || "").replace(/\D/g, "")) + '" target="_blank" rel="noopener">' + esc(d.customer.phone || "—") + "</a></b></div>" +
          '<div class="od-cell"><span>Business</span><b>' + esc(d.customer.business || "—") + "</b></div>" +
          '<div class="od-cell"><span>Status</span><b>' + statusTag(d.status) + "</b></div>" +
        "</div>" + itemHtml +
        (d.note ? '<div class="od-note"><b>Anything else:</b> ' + esc(d.note) + "</div>" : "");

      var foot = $("#orderDetailFoot");
      if (isAdmin) {
        foot.innerHTML =
          '<select id="odStatus" aria-label="Order status">' +
            ["new", "contacted", "quoted", "won", "lost"].map(function (s) {
              return '<option value="' + s + '"' + (s === d.status ? " selected" : "") + ">" + s + "</option>";
            }).join("") +
          "</select>" +
          '<input type="text" id="odNote" placeholder="Add an internal note…" aria-label="Internal note">' +
          '<button class="btn btn-primary btn-sm" type="button" id="odSave">Save</button>' +
          '<a class="btn btn-outline btn-sm" href="mailto:' + esc(d.customer.email) + "?subject=" + encodeURIComponent("Your Pixel Studios brief " + d.orderNo) + '">Reply by email</a>';
      } else {
        foot.innerHTML = '<span class="od-staff">Read-only — staff accounts can open orders but not change them.</span>';
      }
      if (typeof dlg.showModal === "function") { if (!dlg.open) dlg.showModal(); }
      else dlg.setAttribute("open", "open");
    });
  }

  function saveOrder(id) {
    var status = $("#odStatus") ? $("#odStatus").value : "";
    var note = $("#odNote") ? $("#odNote").value.trim() : "";
    PixelAPI.post("order-update", { id: id, status: status, note: note }).then(function (res) {
      if (!res) return;
      if (res.ok === false) { flash(res.error || "Could not update that order"); return; }
      flash("Order updated");
      $("#orderDetail").close && $("#orderDetail").close();
      loadOrders();
    });
  }

  function wireOrders() {
    var q = $("#oq");
    if (!q) return;
    var t = null;
    q.addEventListener("input", function () {
      var v = this.value.trim();
      clearTimeout(t);
      t = setTimeout(function () { orders.q = v; orders.page = 1; loadOrders(); }, 240);
    });
    $("#ostatus").addEventListener("change", function () { orders.status = this.value; orders.page = 1; loadOrders(); });
    $("#oservice").addEventListener("change", function () { orders.service = this.value; orders.page = 1; loadOrders(); });
    $("#orderPrev").addEventListener("click", function () { if (orders.page > 1) { orders.page--; loadOrders(); } });
    $("#orderNext").addEventListener("click", function () { orders.page++; loadOrders(); });
    $("#orderRows").addEventListener("click", function (e) {
      var b = e.target.closest("[data-order]");
      if (b) openOrder(b.getAttribute("data-order"));
    });
    $("#orderDetailClose").addEventListener("click", function () {
      var dlg = $("#orderDetail");
      if (dlg && dlg.close) dlg.close(); else if (dlg) dlg.removeAttribute("open");
    });
    $("#orderDetailFoot").addEventListener("click", function (e) {
      if (e.target.closest("#odSave")) saveOrder(window.__odId || $("#orderDetailKicker").textContent.replace(/\D/g, ""));
    });
    $("#orderDetail").addEventListener("click", function (e) {
      if (e.target === this) this.close();
    });
    $("#exportOrders").addEventListener("click", function (e) {
      var tok = PixelAPI.token();
      if (!tok) return;
      e.preventDefault();
      /* The CSV route is a normal download; fetch it with the token, then save. */
      fetch(PixelAPI.url("orders/export"), { headers: { Authorization: "Bearer " + tok } })
        .then(function (r) { return r.blob(); })
        .then(function (blob) {
          var url = URL.createObjectURL(blob);
          var a = document.createElement("a");
          a.href = url;
          a.download = "pixel-studios-orders.csv";
          document.body.appendChild(a);
          a.click();
          a.remove();
          URL.revokeObjectURL(url);
        })
        .catch(function () { flash("Could not export just now."); });
    });
  }

  /* Tabs */
  function wireTabs() {
    document.querySelectorAll(".adm-tabs [data-tab]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var tab = btn.getAttribute("data-tab");
        document.querySelectorAll(".adm-tabs [data-tab]").forEach(function (b) {
          b.setAttribute("aria-selected", b === btn ? "true" : "false");
        });
        $("#panel-orders").hidden = tab !== "orders";
        $("#panel-accounts").hidden = tab !== "accounts";
        if (tab === "orders" && !orders.loaded) loadOrders();
      });
    });
  }

  /* ---------------- events ---------------- */
  var debounce = null;
  $("#q").addEventListener("input", function () {
    var v = this.value.trim();
    clearTimeout(debounce);
    debounce = setTimeout(function () {
      state.q = v; state.page = 1; loadUsers();
    }, 260);
  });
  $("#status").addEventListener("change", function () {
    state.status = this.value; state.page = 1; loadUsers();
  });
  $("#role").addEventListener("change", function () {
    state.role = this.value; state.page = 1; loadUsers();
  });
  $("#prevPage").addEventListener("click", function () {
    if (state.page > 1) { state.page--; loadUsers(); }
  });
  $("#nextPage").addEventListener("click", function () {
    state.page++; loadUsers();
  });

  $("#rows").addEventListener("click", function (e) {
    var btn = e.target.closest("[data-act]");
    if (!btn) return;
    act(btn.getAttribute("data-id"), btn.getAttribute("data-act"), btn.getAttribute("data-name"));
  });

  $("#signOut").addEventListener("click", function () {
    PixelAPI.logout("login.html");
  });

  /* ---------------- boot ---------------- */
  if (me) {
    $("#whoName").textContent = me.name || "Admin";
    $("#whoRole").textContent = me.role || "admin";
  }

  /* Verify the role against the server before drawing the panel. */
  PixelAPI.get("auth/me").then(function (res) {
    if (res && res.status === 401) {
      location.replace("login.html?next=" + encodeURIComponent("admin.html"));
      return;
    }
    if (res && res.ok === false) { deny("We couldn't check your access", res.error || "Try signing in again.", "Sign in", "login.html"); return; }
    var user = (res && res.user) || {};
    isAdmin = user.role === "admin";
    if (user.role !== "admin" && user.role !== "staff") {
      deny("Admin access only", "This account is signed in as a " + (user.role || "customer") + ". Ask a studio admin to promote you, or sign in with an admin account.", "Back to dashboard", "index.html");
      return;
    }
    PixelAPI.saveSession(null, user);
    $("#whoName").textContent = user.name || "Admin";
    $("#whoRole").textContent = user.role;
    $("#adm").hidden = false;
    if (!isAdmin) {
      var hint = document.querySelector("#listMeta");
      if (hint) hint.textContent = "Read-only — staff accounts can view accounts but not change them.";
    }
    loadSummary();
    loadOrders();
    fillServiceFilter();
    wireOrders();
    wireTabs();
    loadUsers();
  });
})();
