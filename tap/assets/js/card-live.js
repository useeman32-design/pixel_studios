/* ============================================================
   PIXEL STUDIOS · Live card hydration
   ------------------------------------------------------------
   card.js renders the demo profile from card/amina.html. This file
   asks /api/page?slug=… for the real record and, when one comes
   back, swaps the visible content in place. If the API is offline
   or the slug has no page, the demo layout simply stays as it is —
   so the page never renders empty.

   Loaded after card.js and before </body>.
   ============================================================ */
(function () {
  "use strict";

  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function set(sel, text) {
    var n = $(sel);
    if (n && text !== undefined && text !== null && text !== "") n.textContent = text;
  }
  function esc(s) {
    return String(s === null || s === undefined ? "" : s)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }
  function digits(s) { return String(s || "").replace(/[^0-9]/g, ""); }

  var slug = (window.PIXEL_PROFILE && window.PIXEL_PROFILE.slug) || "amina";
  if (!window.PixelAPI || !PixelAPI.page) return;

  PixelAPI.page(slug).then(function (p) {
    if (!p) return;

    var fullName = [p.firstName, p.lastName].filter(Boolean).join(" ") ||
                   (p.business || "Your name");
    var initials = ([p.firstName || "", p.lastName || ""].join(" ").trim() || p.business || "?")
      .split(/\s+/).slice(0, 2).map(function (w) { return w[0].toUpperCase(); }).join("");

    /* ---------------- head ---------------- */
    document.title = fullName + (p.business ? " · " + p.business : "") + " — Pixel Studios Card";
    var desc = $('meta[name="description"]');
    if (desc) {
      desc.setAttribute("content",
        "Tap to view " + fullName + (p.rank ? ", " + p.rank : "") +
        (p.business ? " at " + p.business : "") + ". Save contact, WhatsApp, call or view services.");
    }

    /* ---------------- identity ---------------- */
    set(".identity .name", fullName);
    set(".identity .rank", p.rank);
    set(".identity .bio", p.bio);

    /* Hide what this owner has not filled in yet, rather than showing the
       template's placeholder text. */
    [[".identity .rank", p.rank], [".identity .bio", p.bio]].forEach(function (pair) {
      var n = $(pair[0]);
      if (n && !pair[1]) n.style.display = "none";
    });

    var avatar = $(".identity .avatar");
    if (avatar) avatar.innerHTML = esc(initials) + (avatar.querySelector(".verified") ? '<span class="verified">✓</span>' : "");

    var biz = $(".identity .business");
    if (biz) {
      biz.innerHTML = [p.business ? "<b>" + esc(p.business) + "</b>" : "", p.type, p.city]
        .filter(Boolean).join(" · ");
    }

    if (p.accent) {
      document.documentElement.style.setProperty("--brand", p.accent);
    }

    /* ---------------- actions ---------------- */
    var wa = digits(p.whatsapp || p.phone);
    if (wa) {
      $$('a[data-track="whatsapp"]').forEach(function (a) {
        a.href = "https://wa.me/" + (wa.charAt(0) === "0" ? "234" + wa.slice(1) : wa) +
          "?text=" + encodeURIComponent("Hello " + (p.firstName || fullName) + "! I got your card.");
      });
      var bar = $(".savebar a.btn-primary");
      if (bar) bar.href = "https://wa.me/" + (wa.charAt(0) === "0" ? "234" + wa.slice(1) : wa);
    }
    if (p.phone) {
      $$('a[data-track="call"]').forEach(function (a) { a.href = "tel:" + p.phone.replace(/[^0-9+]/g, ""); });
    }
    if (p.email) {
      $$('a[data-track="email"]').forEach(function (a) {
        a.href = "mailto:" + p.email;
        var t2 = a.querySelector(".t2");
        if (t2) t2.textContent = p.email;
      });
    }
    if (p.address) {
      $$('a[data-track="directions"]').forEach(function (a) {
        a.href = "https://maps.google.com/?q=" + encodeURIComponent(p.address);
        var t2 = a.querySelector(".t2");
        if (t2) t2.textContent = p.address;
      });
      var loc = $(".loc");
      if (loc) {
        loc.innerHTML = '<span class="ico"><svg viewBox="0 0 24 24"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z"/><circle cx="12" cy="10" r="3"/></svg></span>' +
          '<div><div class="t1">' + esc(p.address) + '</div><div class="t2">' + esc([p.city, "Nigeria"].filter(Boolean).join(" · ")) + '</div></div>';
      }
    }

    /* ---------------- socials ---------------- */
    var SOCIAL = {
      instagram: p.instagram,
      x: p.x,
      facebook: p.facebook,
      linkedin: p.linkedin,
      website: p.website
    };
    Object.keys(SOCIAL).forEach(function (key) {
      var link = $('a[data-track="' + key + '"]');
      if (!link) return;
      if (SOCIAL[key]) link.href = SOCIAL[key];
      else link.style.display = "none";
    });
    var soc = $(".identity .socials");
    if (soc && !$$("a", soc).some(function (a) { return a.style.display !== "none"; })) {
      soc.style.display = "none";
    }

    /* ---------------- services ---------------- */
    var list = $(".sec .svc");
    var host = list && list.parentNode;
    if (host && p.services && p.services.length) {
      $$(".svc", host).forEach(function (n) { n.remove(); });
      var ICONS = [
        '<path d="M3 11l9-8 9 8"/><path d="M5 10v10h14V10"/>',
        '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8 7V5a2 2 0 012-2h4a2 2 0 012 2v2"/>',
        '<path d="M12 2l8 4v6c0 5-3.5 8.5-8 10-4.5-1.5-8-5-8-10V6l8-4z"/>',
        '<path d="M3 3v18h18"/><path d="M7 15l4-6 4 3 5-8"/>'
      ];
      p.services.forEach(function (sv, i) {
        var row = document.createElement("div");
        row.className = "svc";
        row.innerHTML = '<div class="thumb"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">' +
          ICONS[i % ICONS.length] + '</svg></div>' +
          '<div class="body"><div class="n">' + esc(sv.n) + '</div></div>' +
          '<div class="price">' + esc(sv.p || "") + '</div>';
        host.appendChild(row);
      });
      var title = $(".sec .sec-title span");
      if (title) title.textContent = p.services.length + (p.services.length === 1 ? " service" : " services");
    } else if (host && $('#svcEmpty')) {
      /* Nothing saved yet: drop the section instead of shipping a placeholder. */
      var sec = $('#svcEmpty').closest('.sec');
      if (sec) sec.style.display = 'none';
    }

    /* ---------------- "this page opened from …" note ---------------- */
    var note = $(".tapnote b");
    if (note && p.firstName) note.textContent = p.firstName + "'s NFC card";

    /* ---------------- dashboard preview of the same record ---------------- */
    if (window.PIXEL_PROFILE) {
      window.PIXEL_PROFILE.fullName = fullName;
      window.PIXEL_PROFILE.business = p.business || "";
      window.PIXEL_PROFILE.pageUrl = p.pageUrl || location.href;
    }
  });
})();
