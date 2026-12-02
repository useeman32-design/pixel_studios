/* ============================================================
   PIXEL STUDIOS · Admin panel
   ------------------------------------------------------------
   Reads:
     GET  api/admin/summary
     GET  api/admin/users?q=&status=&role=&page=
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
    loadUsers();
  });
})();
