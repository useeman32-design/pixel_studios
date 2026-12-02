/* ============================================================
   PIXEL STUDIOS · Sign in / create account / forgot password
   ------------------------------------------------------------
   Talks to api/auth.php through the shared PixelAPI client:

     POST auth/login     {email,password}
     POST auth/register  {name,email,phone,password,business}
     POST auth/forgot    {email}

   DEMO_MODE lets the page be shown before the database is set up.
   It defaults to OFF: the form only opens the dashboard when the API
   issues a real token.
   ============================================================ */
(function () {
  "use strict";

  var DEMO_MODE = false;   // ← true only for a no-backend pitch demo

  var KEYS = { token: "ps_auth_token", user: "ps_auth_user" };

  var $ = function (s) { return document.querySelector(s); };
  var store = {
    get: function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set: function (k, v) { try { localStorage.setItem(k, v); } catch (e) {} },
    del: function (k) { try { localStorage.removeItem(k); } catch (e) {} }
  };

  var y = $("#year");
  if (y) y.textContent = new Date().getFullYear();

  var params = new URLSearchParams(location.search);
  var next = params.get("next") || "index.html";
  var prefill = params.get("email") || "";
  var resetDone = params.get("reset") === "1";

  /* ---------------- already signed in? ---------------- */
  if (store.get(KEYS.token)) location.replace(next);

  var note = $("#demoNote");
  if (note) note.style.display = DEMO_MODE ? "" : "none";

  /* ---------------- tabs ---------------- */
  var mode = params.get("mode") === "up" ? "up" : "in";
  var tabIn = $("#tabIn"), tabUp = $("#tabUp");

  function setMode(m) {
    mode = m;
    tabIn.classList.toggle("on", m === "in");
    tabUp.classList.toggle("on", m === "up");
    var up = m === "up";
    $("#nameField").style.display = up ? "" : "none";
    $("#phoneField").style.display = up ? "" : "none";
    $("#stateField").style.display = up ? "" : "none";
    $("#businessField").style.display = up ? "" : "none";
    $("#passHint").style.display = up ? "" : "none";
    $("#forgotWrap").style.display = up ? "none" : "";
    $("#a-id").setAttribute("autocomplete", up ? "email" : "username");
    $("#a-pass").setAttribute("autocomplete", up ? "new-password" : "current-password");
    $("#authTitle").textContent = up ? "Create your account" : "Welcome back";
    $("#authSub").textContent = up
      ? "Your page and first card are created the moment you join."
      : "Sign in to manage your cards, devices and live business page.";
    $("#submitLabel").textContent = up ? "Create account" : "Sign in";
    $("#a-id").placeholder = up ? "you@business.com" : "you@business.com";
    hideErr();
  }
  tabIn.addEventListener("click", function () { setMode("in"); });
  tabUp.addEventListener("click", function () { setMode("up"); });

  /* ---------------- show / hide password ---------------- */
  $("#eyeBtn").addEventListener("click", function () {
    var p = $("#a-pass");
    p.type = p.type === "password" ? "text" : "password";
    this.setAttribute("aria-label", p.type === "password" ? "Show password" : "Hide password");
  });

  /* ---------------- errors / notices ---------------- */
  function showErr(msg) {
    var box = $("#err");
    $("#errText").textContent = msg;
    box.classList.add("show");
    box.setAttribute("role", "alert");
  }
  function hideErr() { $("#err").classList.remove("show"); }

  function showNote(msg) {
    var box = $("#okNote");
    if (!box) return;
    $("#okText").textContent = msg;
    box.classList.add("show");
  }

  if (resetDone) showNote("Password updated. Sign in with your new password.");
  if (prefill) { $("#a-id").value = prefill; }

  /* ---------------- submit ---------------- */
  function busy(on) {
    var btn = $("#submitBtn");
    btn.disabled = on;
    btn.style.opacity = on ? ".75" : "";
    $("#submitLabel").innerHTML = on
      ? '<span class="spin" style="display:inline-block;vertical-align:-3px;"></span>'
      : (mode === "up" ? "Create account" : "Sign in");
  }

  function digits(s) { return String(s || "").replace(/[^\d]/g, ""); }

  function finish(token, user, page) {
    store.set(KEYS.token, token);
    store.set(KEYS.user, JSON.stringify(user || {}));
    if (page && page.slug) {
      store.set("ps_page_slug", page.slug);
      try { sessionStorage.setItem("ps_first_run", "1"); } catch (e) {}
    }
    location.href = next;
  }

  function api(path, data) {
    var base = (window.PixelAPI ? PixelAPI.base : "").replace(/\/$/, "");
    return fetch(base + "/" + path, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "same-origin",
      body: JSON.stringify(data)
    }).then(function (r) {
      return r.json().then(function (b) { b.status = r.status; return b; });
    });
  }

  $("#authForm").addEventListener("submit", function (e) {
    e.preventDefault();
    hideErr();

    var id = $("#a-id").value.trim();
    var pass = $("#a-pass").value;

    if (!id) { showErr(mode === "up" ? "Enter your email address." : "Enter your email or phone number."); return; }
    if (!pass) { showErr("Enter your password."); return; }

    /* -------- demo mode (no database) -------- */
    if (DEMO_MODE) {
      if (pass.length < 4) { showErr("Password must be at least 4 characters."); return; }
      busy(true);
      setTimeout(function () {
        finish("demo-" + Math.random().toString(36).slice(2), {
          name: mode === "up" ? ($("#a-name").value.trim() || "Amina Bello") : "Amina Bello",
          email: id.indexOf("@") > -1 ? id : "",
          demo: true
        });
      }, 450);
      return;
    }

    /* -------- real API -------- */
    if (mode === "up") {
      var fullName = $("#a-name").value.trim();
      var phone = $("#a-phone").value.trim();
      var business = $("#a-business") ? $("#a-business").value.trim() : "";

      if (fullName.length < 2) { showErr("Enter your full name."); return; }
      if (digits(phone).length < 7) { showErr("Enter a valid phone number."); return; }
      if (id.indexOf("@") === -1) { showErr("Enter a valid email address."); return; }
      if (pass.length < 8) { showErr("Use at least 8 characters for your password."); return; }
      if (/^[a-z]+$/i.test(pass)) { showErr("Add a number or symbol to your password."); return; }

      busy(true);
      api("auth/register", {
        name: fullName, email: id, phone: phone, password: pass, business: business
      }).then(done).catch(netErr);
    } else {
      busy(true);
      api("auth/login", { email: id, password: pass }).then(done).catch(netErr);
    }

    function done(res) {
      busy(false);
      if (!res || res.ok === false) {
        showErr((res && res.error) || "We couldn't sign you in. Check your details and try again.");
        return;
      }
      finish(res.token, res.user, res.page);
    }
    function netErr() {
      busy(false);
      showErr("Can't reach the server. Check your connection and try again.");
    }
  });

  /* ---------------- forgot password ---------------- */
  var forgot = $("#forgotBtn");
  if (forgot) {
    forgot.addEventListener("click", function (e) {
      e.preventDefault();
      var id = $("#a-id").value.trim();
      if (id.indexOf("@") === -1) {
        showErr("Type your email address first, then tap “Forgot password”.");
        $("#a-id").focus();
        return;
      }
      hideErr();
      busy(true);
      api("auth/forgot", { email: id }).then(function (res) {
        busy(false);
        if (!res || res.ok === false) {
          showErr((res && res.error) || "We couldn't send that reset link.");
          return;
        }
        showNote("If that email is registered, a reset link is on its way. It expires in one hour.");
      }).catch(function () {
        busy(false);
        showErr("Can't reach the server. Check your connection and try again.");
      });
    });
  }

  /* clear the error banner as soon as the visitor starts typing again */
  Array.prototype.forEach.call(document.querySelectorAll("#authForm .input"), function (inp) {
    inp.addEventListener("input", hideErr);
  });

  /* open straight into the right tab (login.html?mode=up from the landing page) */
  setMode(mode);
})();
