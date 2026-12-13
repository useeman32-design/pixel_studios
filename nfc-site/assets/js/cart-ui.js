/* ============================================================================
 * PIXEL STUDIOS · cart on every screen
 * ----------------------------------------------------------------------------
 * The landing page owns its own big cart (store.js + the markup in index.html).
 * Every other page — the profile library, a public card, the profile brief —
 * gets this compact version instead: a cart button in the header that always
 * carries the real number, and the same cart / details / success screens, so a
 * visitor is never dropped into a different, emptier cart.
 *
 *  - the button is injected into whatever header the page has
 *  - the dialogs are built once, on first open
 *  - checkout posts the same payload to the same /api/order route
 *  - the success card shows the order number and the WhatsApp hand-off
 *
 * It steps aside completely when the page already carries the landing page's
 * cart markup, so nothing is ever wired twice.
 * ==========================================================================*/

(function (window) {
  'use strict';

  var API = window.PixelAPI;
  var CART = window.PixelCart;
  if (!CART) return;

  var WHATSAPP = '2349031528732';
  var built = false;

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function $(s, r) { return (r || document).querySelector(s); }

  /* ------------------------------------------------------------------ button -- */
  function injectButton() {
    if ($('[data-open-cart]')) return;
    var host = $('.nav-cta') || $('.nav-inner') || $('.profile-nav .nav-cta') ||
      $('.topbar') || $('.dash-top-actions') || $('.dash-head-actions');
    if (!host) return;

    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'nav-cart ps-cart-btn';
    btn.setAttribute('data-open-cart', '');
    btn.setAttribute('data-cart-button', '');
    btn.setAttribute('aria-label', 'Open your cart — empty');
    btn.innerHTML =
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
        '<path d="M6 7h12l-1 12H7z"/><path d="M9 7V5a3 3 0 0 1 6 0v2"/></svg>' +
      '<span>Cart</span><b data-cart-count hidden>0</b>';

    /* Sit next to the theme toggle, before the primary action. */
    var anchor = host.querySelector('.btn-primary') || host.querySelector('.btn') || null;
    if (anchor) host.insertBefore(btn, anchor);
    else host.appendChild(btn);
    CART.badge();
  }

  /* ----------------------------------------------------------------- dialogs -- */
  function build() {
    if (built || $('#psCartDialog')) return;
    built = true;

    var cart = document.createElement('dialog');
    cart.id = 'psCartDialog';
    cart.className = 'ps-cart-dialog';
    cart.setAttribute('aria-labelledby', 'psCartTitle');
    cart.innerHTML =
      '<div class="ps-cart-shell">' +
        '<header class="ps-cart-bar">' +
          '<div><span class="ps-cart-kicker">YOUR CART</span><h2 id="psCartTitle">The brief you are building</h2></div>' +
          '<button class="ps-cart-close" type="button" data-ps-cart-close aria-label="Close the cart">&times;</button>' +
        '</header>' +
        '<div class="ps-cart-body" id="psCartBody"></div>' +
      '</div>';

    var details = document.createElement('dialog');
    details.id = 'psCheckoutDialog';
    details.className = 'ps-cart-dialog ps-checkout-dialog';
    details.setAttribute('aria-labelledby', 'psCheckoutTitle');
    details.innerHTML =
      '<form class="ps-cart-shell ps-checkout-shell" id="psCheckoutForm" novalidate>' +
        '<header class="ps-cart-bar">' +
          '<div><span class="ps-cart-kicker">ALMOST DONE &middot; <span id="psCheckoutCount">0 items</span></span>' +
          '<h2 id="psCheckoutTitle">Where should we send the quote?</h2></div>' +
          '<button class="ps-cart-close" type="button" data-ps-checkout-close aria-label="Close">&times;</button>' +
        '</header>' +
        '<div class="ps-checkout-grid">' +
          '<label class="ps-field"><span>Your name <em>required</em></span><input name="name" type="text" autocomplete="name" required placeholder="Full name"></label>' +
          '<label class="ps-field"><span>Email <em>required</em></span><input name="email" type="email" autocomplete="email" required placeholder="you@business.com"></label>' +
          '<label class="ps-field"><span>Phone / WhatsApp <em>required</em></span><input name="phone" type="tel" autocomplete="tel" required placeholder="+234 …"></label>' +
          '<label class="ps-field"><span>Business name</span><input name="business" type="text" autocomplete="organization" placeholder="Optional"></label>' +
          '<label class="ps-field"><span>City</span><input name="city" type="text" autocomplete="address-level2" placeholder="Abuja, Lagos, elsewhere"></label>' +
          '<label class="ps-field ps-field--wide"><span>Anything else about this brief?</span><textarea name="note" rows="3" placeholder="Deadlines, budget, how you found us."></textarea></label>' +
        '</div>' +
        '<p class="ps-cart-error" id="psCheckoutError" hidden role="alert"></p>' +
        '<div class="ps-checkout-actions">' +
          '<button class="btn btn-primary" type="submit">Send my brief <span aria-hidden="true">&rarr;</span></button>' +
          '<span class="ps-fine">No payment now. We confirm scope and price in writing first.</span>' +
        '</div>' +
      '</form>';

    var success = document.createElement('dialog');
    success.id = 'psSuccessDialog';
    success.className = 'ps-cart-dialog ps-success-dialog';
    success.setAttribute('aria-labelledby', 'psSuccessTitle');
    success.innerHTML =
      '<div class="ps-success-inner">' +
        '<div class="ps-success-anim" aria-hidden="true">' +
          '<span class="ps-ring ps-ring--1"></span><span class="ps-ring ps-ring--2"></span><span class="ps-ring ps-ring--3"></span>' +
          '<svg class="ps-tick" viewBox="0 0 52 52"><circle cx="26" cy="26" r="24" fill="none" stroke="currentColor" stroke-width="2.4"/>' +
          '<path d="M15 27l7.5 7.5L38 19" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/></svg>' +
        '</div>' +
        '<span class="ps-cart-kicker">ORDER RECEIVED</span>' +
        '<h2 id="psSuccessTitle">Details sent successfully.</h2>' +
        '<p class="ps-success-lede">Your brief is with the studio and a copy is on its way to your inbox. <strong>Our team will contact you soon</strong> — usually within one working day.</p>' +
        '<div class="ps-success-order"><span>Your order number</span><b id="psSuccessNo">PS-0000-0000</b><small>Keep this. Quote it if you call or message us.</small></div>' +
        '<ul class="ps-success-items" id="psSuccessItems"></ul>' +
        '<div class="ps-success-actions">' +
          '<a class="btn btn-primary" id="psSuccessWhatsapp" href="https://wa.me/' + WHATSAPP + '" target="_blank" rel="noopener">Complete your order on WhatsApp <span aria-hidden="true">&nearr;</span></a>' +
          '<button class="btn" type="button" data-ps-success-close>Stay on the site</button>' +
        '</div>' +
        '<p class="ps-fine">Optional — the order is already in. WhatsApp is just faster if you want to talk to a person now.</p>' +
      '</div>';

    document.body.appendChild(cart);
    document.body.appendChild(details);
    document.body.appendChild(success);

    cart.addEventListener('click', function (e) {
      if (e.target === cart || e.target.closest('[data-ps-cart-close]')) close(cart);
    });
    details.addEventListener('click', function (e) {
      if (e.target === details || e.target.closest('[data-ps-checkout-close]')) close(details);
    });
    success.addEventListener('click', function (e) {
      if (e.target === success || e.target.closest('[data-ps-success-close]')) close(success);
    });
  }

  function open(el) {
    if (!el) return;
    if (typeof el.showModal === 'function') { if (!el.open) el.showModal(); }
    else el.setAttribute('open', 'open');
  }
  function close(el) {
    if (!el) return;
    if (typeof el.close === 'function' && el.open) el.close();
    else el.removeAttribute('open');
  }

  /* -------------------------------------------------------------------- cart -- */
  function renderCart() {
    var host = $('#psCartBody');
    if (!host) return;
    var items = CART.items();

    if (!items.length) {
      host.innerHTML =
        '<div class="ps-cart-empty">' +
          '<span aria-hidden="true" class="ps-cart-empty-mark">✳</span>' +
          '<h2>Your cart is empty</h2>' +
          '<p>Open any service on the studio page, look through its sample room and add the directions you like. Custom directions sit at the top of every room.</p>' +
          '<a class="btn btn-primary" href="../index.html#services">Browse the studios</a>' +
        '</div>';
      return;
    }

    host.innerHTML =
      '<div class="ps-cart-lines">' +
        items.map(function (l) {
          var answers = Object.keys(l.answers || {}).filter(function (k) { return l.answers[k]; });
          return '<article class="ps-cart-line">' +
            '<div class="ps-cart-line-top"><strong>' + esc(l.title || l.service) + '</strong><span>' + esc(l.price || '') + '</span></div>' +
            '<p class="ps-cart-line-sub">' + (l.custom ? 'Custom direction' : esc(l.sample || 'Direction')) + '</p>' +
            (answers.length ? '<dl class="ps-cart-answers">' + answers.slice(0, 4).map(function (k) {
              return '<div><dt>' + esc(k.replace(/([A-Z])/g, ' $1')) + '</dt><dd>' + esc(String(l.answers[k]).slice(0, 90)) + '</dd></div>';
            }).join('') + '</dl>' : '') +
            '<label class="ps-field ps-field--tight"><span>Anything to add to this one?</span>' +
              '<textarea rows="2" data-line-note="' + esc(l.id) + '" placeholder="Details, sizes, references…">' + esc(l.notes || '') + '</textarea></label>' +
            '<div class="ps-cart-line-actions"><button type="button" data-line-remove="' + esc(l.id) + '">Remove</button></div>' +
          '</article>';
        }).join('') +
        '<a class="ps-cart-more" href="../index.html#services"><span aria-hidden="true">+</span> Add another service</a>' +
      '</div>' +
      '<aside class="ps-cart-aside">' +
        '<span class="ps-cart-kicker">ORDER SUMMARY</span>' +
        '<div class="ps-cart-sum"><span>Items</span><b>' + items.length + '</b></div>' +
        '<p class="ps-cart-note">Starting prices. Your final quote depends on quantity, materials and how much design is involved — we confirm it in writing before any work begins.</p>' +
        '<button class="btn btn-primary" type="button" data-ps-checkout>Continue to details <span aria-hidden="true">&rarr;</span></button>' +
        '<ul class="ps-cart-reassure"><li>No payment on this page</li><li>Reply within one working day</li><li>A real person reads every brief</li></ul>' +
      '</aside>';

    CART.badge();
  }

  function openCart() {
    build();
    renderCart();
    open($('#psCartDialog'));
  }

  function openCheckout() {
    build();
    if (!CART.count()) { openCart(); return; }
    var d = $('#psCheckoutDialog');
    var count = $('#psCheckoutCount');
    if (count) count.textContent = CART.count() + ' item' + (CART.count() === 1 ? '' : 's');
    var user = API && API.user ? API.user() : null;
    var form = $('#psCheckoutForm');
    if (form && user) {
      if (!form.elements.name.value) form.elements.name.value = user.name || '';
      if (!form.elements.email.value) form.elements.email.value = user.email || '';
      if (!form.elements.phone.value) form.elements.phone.value = user.phone || '';
    }
    close($('#psCartDialog'));
    open(d);
  }

  /* ------------------------------------------------------------------ submit -- */
  function submit(form) {
    var get = function (n) { var el = form.elements[n]; return el ? String(el.value || '').trim() : ''; };
    var errEl = $('#psCheckoutError');
    var payload = {
      customer: { name: get('name'), email: get('email'), phone: get('phone'), business: get('business'), city: get('city') },
      items: CART.items().map(function (l) {
        return { service: l.service, sample: l.sample, custom: !!l.custom, quantity: l.quantity, notes: l.notes, answers: l.answers };
      }),
      note: get('note')
    };

    function fail(msg) {
      if (!errEl) return;
      errEl.textContent = msg;
      errEl.hidden = false;
    }
    if (!payload.customer.name) return fail('We need a name for the quote.');
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(payload.customer.email)) return fail('That email address does not look complete.');
    if (payload.customer.phone.replace(/\D/g, '').length < 7) return fail('Add a phone number we can reach you on.');
    if (errEl) errEl.hidden = true;

    var btn = form.querySelector('[type="submit"]');
    var label = btn ? btn.innerHTML : '';
    if (btn) { btn.disabled = true; btn.textContent = 'Sending…'; }

    var post = API && API.post
      ? API.post('order', payload)
      : window.fetch('api/order', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        }).then(function (r) { return r.json(); });

    Promise.resolve(post).then(function (res) {
      if (btn) { btn.disabled = false; btn.innerHTML = label; }
      if (!res || res.ok === false) { fail((res && res.error) || 'That did not go through. Try again, or message us on WhatsApp.'); return; }
      showSuccess(res, payload);
    }).catch(function () {
      if (btn) { btn.disabled = false; btn.innerHTML = label; }
      fail('Cannot reach the server. Check your connection, or send the brief on WhatsApp.');
    });
  }

  function showSuccess(res, payload) {
    close($('#psCheckoutDialog'));
    var no = (res && res.orderNo) || 'PS-0000-0000';
    var noEl = $('#psSuccessNo');
    if (noEl) noEl.textContent = no;

    var list = $('#psSuccessItems');
    if (list) {
      list.innerHTML = payload.items.map(function (i) {
        return '<li><span>' + esc(i.sample || 'Custom direction') + '</span><b>' + esc(shortService(i.service)) + '</b></li>';
      }).join('');
    }

    var wa = $('#psSuccessWhatsapp');
    if (wa) {
      var text = 'Hello Pixel Studios! I have just placed order ' + no + ' on your site and would like to complete it here.';
      wa.href = 'https://wa.me/' + WHATSAPP + '?text=' + encodeURIComponent(text);
    }

    CART.clear();
    open($('#psSuccessDialog'));
  }

  function shortService(key) {
    var cat = window.PixelStudiosCatalog || {};
    return cat[key] ? cat[key].title : key;
  }

  /* --------------------------------------------------------------------- wire -- */
  function ready() {
    /* The landing page has the full store; leave it alone. */
    if ($('#cartModal')) return;
    build();
    injectButton();

    document.addEventListener('click', function (e) {
      var t = e.target;
      if (!t || !t.closest) return;
      if (t.closest('[data-open-cart]')) { e.preventDefault(); openCart(); return; }
      if (t.closest('[data-ps-checkout]')) { e.preventDefault(); openCheckout(); return; }
      var rm = t.closest('[data-line-remove]');
      if (rm) {
        e.preventDefault();
        CART.remove(rm.getAttribute('data-line-remove'));
        renderCart();
        return;
      }
    });

    document.addEventListener('input', function (e) {
      var t = e.target;
      if (!t || !t.getAttribute || !t.getAttribute('data-line-note')) return;
      CART.update(t.getAttribute('data-line-note'), { notes: t.value });
    });

    document.addEventListener('submit', function (e) {
      if (e.target && e.target.id === 'psCheckoutForm') { e.preventDefault(); submit(e.target); }
    });

    window.addEventListener('pixelstudios:cartchange', function () {
      if ($('#psCartDialog') && $('#psCartDialog').open) renderCart();
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', ready);
  else ready();

  window.PixelCartUI = { open: openCart, checkout: openCheckout };
})(window);
