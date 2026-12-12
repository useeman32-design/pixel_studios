/* ============================================================
   PIXEL STUDIOS · Choose a new password
   ------------------------------------------------------------
   The link in the reset email opens /dashboard/reset.html?token=…
   This screen posts it to api/auth/reset.php, which is single-use
   and expires after an hour. On success the visitor is signed in.
   ============================================================ */
(function () {
  "use strict";

  var $ = function (s) { return document.querySelector(s); };
  var token = new URLSearchParams(location.search).get("token") || "";

  var y = $("#year");
  if (y) y.textContent = new Date().getFullYear();

  function showErr(msg) {
    $("#errText").textContent = msg;
    $("#err").classList.add("show");
  }
  function hideErr() { $("#err").classList.remove("show"); }

  function lock(message) {
    $("#resetForm").classList.add("hidden");
    $("#rTitle").textContent = "Link expired";
    $("#rSub").textContent = message;
  }

  if (!token) {
    lock("This page needs the link from your reset email. Request a fresh one from the sign-in screen.");
    return;
  }

  /* ---------------- strength meter (feedback only) ---------------- */
  var pass = $("#r-pass"), meter = $("#strength");
  pass.addEventListener("input", function () {
    var v = pass.value, score = 0;
    if (v.length >= 8) score++;
    if (/[0-9]/.test(v)) score++;
    if (/[^A-Za-z0-9]/.test(v)) score++;
    if (v.length >= 12) score++;
    meter.className = "strength" + (v ? " s" + Math.max(1, score) : "");
    hideErr();
  });
  $("#r-pass2").addEventListener("input", hideErr);

  $("#eyeBtn").addEventListener("click", function () {
    var shown = pass.type === "text";
    pass.type = shown ? "password" : "text";
    $("#r-pass2").type = pass.type;
    this.setAttribute("aria-label", shown ? "Show password" : "Hide password");
  });

  function busy(on) {
    $("#submitBtn").disabled = on;
    $("#submitLabel").innerHTML = on ? '<span class="spin"></span>' : "Update password";
  }

  $("#resetForm").addEventListener("submit", function (e) {
    e.preventDefault();
    hideErr();

    var a = pass.value, b = $("#r-pass2").value;
    if (a.length < 8) { showErr("Use at least 8 characters."); return; }
    if (/^[a-z]+$/i.test(a)) { showErr("Add a number or symbol to your password."); return; }
    if (a !== b) { showErr("Those passwords don't match."); return; }

    busy(true);
    PixelAPI.post("auth/reset", { token: token, password: a }).then(function (res) {
      busy(false);
      if (!res || res.ok === false) {
        showErr((res && res.error) || "We couldn't reset that password.");
        if (res && res.status === 422) {
          setTimeout(function () {
            lock("That reset link has already been used or has expired. Request a new one from the sign-in screen.");
          }, 2600);
        }
        return;
      }
      PixelAPI.saveSession(res.token, res.user);
      $("#rSub").textContent = "Taking you to your dashboard…";
      setTimeout(function () { location.href = "index.html"; }, 700);
    });
  });
})();
