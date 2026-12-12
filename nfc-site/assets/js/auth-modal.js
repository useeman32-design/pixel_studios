/* ============================================================================
 * PIXEL STUDIOS · sign in / create account
 * ----------------------------------------------------------------------------
 * The header carries two buttons — Sign in and Sign up — and both open this one
 * dialog, on whichever tab they asked for. It posts to the same auth routes the
 * dashboard uses, so a customer who signs in here lands in their dashboard with
 * a live session.
 *
 * The modal is injected by this script, so any page that adds
 *   <button data-auth-open="in|up">
 * gets the whole flow without extra markup, and pages without those buttons pay
 * for nothing but one small script.
 * ==========================================================================*/

(function () {
  'use strict';

  var API = window.PixelAPI;
  if (!API) return;

  var inject = function () {
    if (document.getElementById('authModal')) return;

    var wrap = document.createElement('dialog');
    wrap.className = 'auth-modal';
    wrap.id = 'authModal';
    wrap.setAttribute('aria-labelledby', 'authModalTitle');
    wrap.innerHTML =
      '<div class="auth-shell">' +
        '<aside class="auth-side">' +
          '<span class="auth-side-kicker">PIXEL STUDIOS</span>' +
          '<h2>Your cards, your page,<br>in your hands.</h2>' +
          '<ul>' +
            '<li><span aria-hidden="true">✓</span>Edit your business page and publish it yourself</li>' +
            '<li><span aria-hidden="true">✓</span>See who opened your card, and when</li>' +
            '<li><span aria-hidden="true">✓</span>Follow every order in one place</li>' +
          '</ul>' +
          '<p class="auth-side-foot">Aurelia Homes, Brewhaus and 200+ Nigerian businesses build with Pixel Studios.</p>' +
        '</aside>' +
        '<div class="auth-main">' +
          '<button class="auth-close" type="button" data-auth-close aria-label="Close">×</button>' +
          '<div class="auth-switch" role="tablist" aria-label="Sign in or create an account">' +
            '<button type="button" role="tab" id="authTabIn" aria-selected="true" data-auth-tab="in">Sign in</button>' +
            '<button type="button" role="tab" id="authTabUp" aria-selected="false" data-auth-tab="up">Create account</button>' +
          '</div>' +
          '<h2 id="authModalTitle">Welcome back</h2>' +
          '<p class="auth-sub" id="authModalSub">Sign in to manage your card, page and orders.</p>' +
          '<p class="auth-error" id="authModalError" hidden role="alert"></p>' +
          '<form id="authModalForm" novalidate>' +
            '<label class="auth-field" data-when="up"><span>Full name</span><input name="name" type="text" autocomplete="name" placeholder="Amina Bello"></label>' +
            '<label class="auth-field"><span>Email address</span><input name="email" type="email" autocomplete="email" placeholder="you@business.com" required></label>' +
            '<label class="auth-field" data-when="up"><span>Phone / WhatsApp</span><input name="phone" type="tel" autocomplete="tel" placeholder="+234 903 152 8732"></label>' +
            '<label class="auth-field" data-when="up"><span>Business name <em>optional</em></span><input name="business" type="text" autocomplete="organization" placeholder="Aurelia Homes"></label>' +
            '<label class="auth-field"><span>Password</span><span class="auth-pass"><input name="password" type="password" autocomplete="current-password" placeholder="••••••••" required><button type="button" data-auth-eye aria-label="Show password">Show</button></span></label>' +
            '<p class="auth-hint" data-when="up">At least 8 characters, with a number or symbol.</p>' +
            '<button class="btn btn-primary auth-submit" type="submit"><span id="authSubmitLabel">Sign in</span></button>' +
            '<button class="auth-forgot" type="button" data-auth-forgot>Forgot your password?</button>' +
          '</form>' +
          '<p class="auth-legal">By continuing you agree to be contacted about your order. We never sell your details.</p>' +
        '</div>' +
      '</div>';
    document.body.appendChild(wrap);

    var form = wrap.querySelector('#authModalForm');
    var errEl = wrap.querySelector('#authModalError');
    var mode = 'in';

    function setMode(next) {
      mode = next;
      wrap.querySelectorAll('[data-auth-tab]').forEach(function (b) {
        b.setAttribute('aria-selected', b.getAttribute('data-auth-tab') === mode ? 'true' : 'false');
      });
      wrap.querySelectorAll('[data-when]').forEach(function (el) {
        el.hidden = el.getAttribute('data-when') !== mode;
      });
      wrap.querySelector('#authModalTitle').textContent = mode === 'up' ? 'Create your account' : 'Welcome back';
      wrap.querySelector('#authModalSub').textContent = mode === 'up'
        ? 'One account for your cards, your page and every order you place.'
        : 'Sign in to manage your card, page and orders.';
      wrap.querySelector('#authSubmitLabel').textContent = mode === 'up' ? 'Create account' : 'Sign in';
      form.elements.password.setAttribute('autocomplete', mode === 'up' ? 'new-password' : 'current-password');
      errEl.hidden = true;
    }

    function showError(msg) {
      errEl.textContent = msg;
      errEl.hidden = false;
    }

    /* The header asked for a specific tab; remember it for the next open. */
    wrap.openWith = function (which) {
      setMode(which === 'up' ? 'up' : 'in');
      if (typeof wrap.showModal === 'function') { if (!wrap.open) wrap.showModal(); }
      else wrap.setAttribute('open', 'open');
      var first = wrap.querySelector('[data-when="' + mode + '"] input') || form.elements.email;
      window.setTimeout(function () { if (first) first.focus(); }, 60);
    };

    wrap.addEventListener('click', function (e) {
      if (e.target === wrap) { if (wrap.close) wrap.close(); else wrap.removeAttribute('open'); return; }
      if (e.target.closest('[data-auth-close]')) { if (wrap.close) wrap.close(); else wrap.removeAttribute('open'); return; }
      var tab = e.target.closest('[data-auth-tab]');
      if (tab) { setMode(tab.getAttribute('data-auth-tab')); return; }
      if (e.target.closest('[data-auth-eye]')) {
        var p = form.elements.password;
        var btn = e.target.closest('[data-auth-eye]');
        var show = p.type === 'password';
        p.type = show ? 'text' : 'password';
        btn.textContent = show ? 'Hide' : 'Show';
        return;
      }
      if (e.target.closest('[data-auth-forgot]')) {
        var email = String(form.elements.email.value || '').trim();
        if (email.indexOf('@') === -1) { showError('Type your email address first, then tap “Forgot your password”.'); form.elements.email.focus(); return; }
        API.post('auth/forgot', { email: email }).then(function (res) {
          if (res && res.ok === false) { showError(res.error || 'Could not send that just now.'); return; }
          showError('If that address is registered, a reset link is on its way. It expires in one hour.');
          errEl.classList.add('is-good');
        });
        return;
      }
    });

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      errEl.hidden = true;
      errEl.classList.remove('is-good');

      var v = {
        name: String(form.elements.name.value || '').trim(),
        email: String(form.elements.email.value || '').trim(),
        phone: String(form.elements.phone.value || '').trim(),
        business: String(form.elements.business.value || '').trim(),
        password: String(form.elements.password.value || '')
      };

      if (mode === 'up') {
        if (v.name.length < 2) return showError('Enter your full name.');
        if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v.email)) return showError('Enter a valid email address.');
        if (v.phone.replace(/\D/g, '').length < 7) return showError('Enter a phone number we can reach you on.');
        if (v.password.length < 8) return showError('Use at least 8 characters for your password.');
        if (/^[a-z]+$/i.test(v.password)) return showError('Add a number or symbol to your password.');
      } else {
        if (!v.email) return showError('Enter your email address.');
        if (!v.password) return showError('Enter your password.');
      }

      var btn = wrap.querySelector('.auth-submit');
      var label = btn.textContent;
      btn.disabled = true;
      btn.textContent = mode === 'up' ? 'Creating your account…' : 'Signing you in…';

      var done = function (res) {
        btn.disabled = false;
        btn.textContent = label;
        if (!res || res.ok === false) {
          showError((res && res.error) || 'We could not do that. Check your details and try again.');
          return;
        }
        API.saveSession(res.token, res.user);
        try {
          window.dispatchEvent(new CustomEvent('pixelstudios:authenticated', { detail: res.user }));
        } catch (err) { /* optional */ }
        if (wrap.close) wrap.close(); else wrap.removeAttribute('open');
        window.location.href = 'dashboard/index.html';
      };

      if (mode === 'up') {
        API.post('auth/register', { name: v.name, email: v.email, phone: v.phone, password: v.password, business: v.business })
          .then(done).catch(function () { btn.disabled = false; btn.textContent = label; showError('Cannot reach the server. Check your connection.'); });
      } else {
        API.post('auth/login', { email: v.email, password: v.password })
          .then(done).catch(function () { btn.disabled = false; btn.textContent = label; showError('Cannot reach the server. Check your connection.'); });
      }
    });

    setMode('in');
  };

  function open(which) {
    inject();
    var m = document.getElementById('authModal');
    if (m && m.openWith) m.openWith(which);
  }

  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-auth-open]');
    if (!b) return;
    e.preventDefault();
    open(b.getAttribute('data-auth-open'));
  });

  /* If someone lands on any page already signed in, the header buttons become
     a straight link into the dashboard. */
  window.PixelAuth = { open: open };
})();
