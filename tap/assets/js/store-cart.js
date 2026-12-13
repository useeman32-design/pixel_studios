/* ============================================================================
 * PIXEL STUDIOS · the cart that every screen shares
 * ----------------------------------------------------------------------------
 * One cart, one storage key, one badge — no matter which page the visitor is
 * standing on. Before this file existed the cart only lived on the landing
 * page, so a sample added on /profiles/ or a line added inside the sample room
 * could look like it had vanished, and two screens could show two counts.
 *
 * Everything here is deliberately DOM-thin:
 *
 *   PixelCart.items()            the lines
 *   PixelCart.count()            how many lines
 *   PixelCart.add(line)          add or replace one direction
 *   PixelCart.remove(id)         drop a line
 *   PixelCart.update(id, patch)  edit a line in place
 *   PixelCart.clear()            empty it
 *   PixelCart.badge(nodes?)      paint every [data-cart-count] on the page
 *
 * Listen to `pixelstudios:cartchange` for changes, and `storage` is handled so
 * a second tab stays in step. Nothing throws if localStorage is unavailable —
 * the cart simply lives for the length of the page.
 * ==========================================================================*/

(function (window) {
  'use strict';

  var KEY = 'ps_cart_v2';
  var lines = [];
  var loaded = false;

  function parse(raw) {
    var out = [];
    try {
      var data = JSON.parse(raw || '[]');
      if (!Array.isArray(data)) return out;
      data.forEach(function (l) {
        if (!l || typeof l !== 'object' || !l.service) return;
        /* Older lines had no id; give them one so remove/edit still work. */
        if (!l.id) l.id = 'c' + Math.random().toString(36).slice(2, 10);
        out.push(l);
      });
    } catch (e) { /* a corrupt cart should never break the page */ }
    return out;
  }

  function load() {
    if (loaded) return lines;
    loaded = true;
    try { lines = parse(window.localStorage.getItem(KEY)); } catch (e) { lines = []; }
    return lines;
  }

  function save(silent) {
    try { window.localStorage.setItem(KEY, JSON.stringify(lines)); } catch (e) { /* private mode */ }
    paintBadges();
    if (!silent) {
      try {
        window.dispatchEvent(new CustomEvent('pixelstudios:cartchange', {
          detail: { items: lines.slice(), count: lines.length }
        }));
      } catch (e) { /* optional */ }
    }
  }

  /* Every screen can drop a <b data-cart-count> next to its cart button; the
     number is written here and nowhere else. */
  function paintBadges(nodes) {
    var els = nodes || document.querySelectorAll('[data-cart-count]');
    if (!els || !els.length) return;
    Array.prototype.forEach.call(els, function (el) {
      el.textContent = String(lines.length);
      el.hidden = lines.length === 0;
      el.classList.toggle('is-empty', lines.length === 0);
    });
    document.querySelectorAll('[data-cart-button]').forEach(function (el) {
      el.classList.toggle('has-lines', lines.length > 0);
      el.setAttribute('aria-label', lines.length
        ? 'Open your cart — ' + lines.length + ' item' + (lines.length === 1 ? '' : 's')
        : 'Open your cart — empty');
    });
  }

  function uid() {
    return 'c' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  }

  function add(line) {
    load();
    if (!line || !line.service) return null;
    var clean = Object.assign({}, line);
    if (!clean.id) clean.id = uid();
    /* One line per service + direction: editing replaces, never duplicates. */
    lines = lines.filter(function (l) {
      return !(l.service === clean.service && (l.sample || '') === (clean.sample || ''));
    });
    lines.push(clean);
    save();
    return clean;
  }

  function update(id, patch) {
    load();
    var hit = null;
    lines = lines.map(function (l) {
      if (l.id !== id) return l;
      hit = Object.assign({}, l, patch || {});
      return hit;
    });
    if (hit) save();
    return hit;
  }

  function remove(id) {
    load();
    var before = lines.length;
    lines = lines.filter(function (l) { return l.id !== id; });
    if (lines.length !== before) save();
    return lines;
  }

  function clear() {
    load();
    lines = [];
    save();
  }

  function refresh() {
    loaded = false;
    load();
    paintBadges();
    try {
      window.dispatchEvent(new CustomEvent('pixelstudios:cartchange', {
        detail: { items: lines.slice(), count: lines.length }
      }));
    } catch (e) { /* optional */ }
  }

  window.PixelCart = {
    key: KEY,
    items: function () { return load().slice(); },
    count: function () { return load().length; },
    add: add,
    update: update,
    remove: remove,
    clear: clear,
    refresh: refresh,
    badge: paintBadges,
    money: function (n) { return '₦' + Number(n || 0).toLocaleString('en-NG'); }
  };

  /* Keep two tabs, or the landing page and a profile page, in step. */
  window.addEventListener('storage', function (e) {
    if (e.key !== KEY) return;
    refresh();
  });

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () { load(); paintBadges(); });
  } else {
    load();
    paintBadges();
  }
})(window);
