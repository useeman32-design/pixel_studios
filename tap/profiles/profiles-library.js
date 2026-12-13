/* ============================================================================
 * PIXEL STUDIOS · profile library
 * ----------------------------------------------------------------------------
 * Two libraries in one page:
 *
 *   PERSONAL (20)  name, picture, rank and business name, bio, social handles,
 *                  a contact card with call / WhatsApp / email / address and a
 *                  save-contact button, "what I do", listings, gallery, hours
 *                  and office. Eight layouts across twenty themes.
 *   BUSINESS (50)  logo and hero fields, then home / about / gallery / team /
 *                  contact / listings as tabs. Ten layouts.
 *
 * No framework, no build step. Every profile renders into the same #profilePage
 * container, so the preview, the modal and the standalone card page share one
 * renderer (see profile-render.js).
 * ==========================================================================*/

(function (window) {
  'use strict';

  var DATA = window.PixelProfiles;
  var RENDER = window.PixelProfileRender;
  if (!DATA || !RENDER) return;

  var state = {
    kind: 'personal',
    theme: 'all',
    query: '',
    selected: null,
    size: 'mobile',
    tab: 'home'
  };

  function $(s, r) { return (r || document).querySelector(s); }
  function $all(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function pool() {
    return state.kind === 'personal' ? DATA.personal : DATA.business;
  }
  function matches(p) {
    if (state.theme !== 'all' && p.theme !== state.theme) return false;
    var q = state.query.trim().toLowerCase();
    if (!q) return true;
    var hay = [p.name, p.role, p.business, p.category, p.city, p.tagline,
      (p.services || p.what || []).join(' '), DATA.theme(p.theme).name].join(' ').toLowerCase();
    return hay.indexOf(q) !== -1;
  }

  /* ------------------------------------------------------------------- grid -- */
  function cardMarkup(p) {
    var t = DATA.theme(p.theme);
    var subtitle = p.kind === 'personal' ? p.role : p.category;
    return '<article class="pl-card" data-profile="' + esc(p.id) + '" data-theme-key="' + esc(p.theme) + '" style="--pc-surface:' + t.surface + ';--pc-ink:' + t.ink + ';--pc-accent:' + t.accent + ';--pc-soft:' + t.soft + ';" tabindex="0" role="button" aria-label="Open the ' + esc(p.name) + ' sample profile">' +
      '<div class="pl-card-art"><img src="../assets/profile-art/' + esc(p.art) + '.svg" alt="" loading="lazy" /></div>' +
      '<div class="pl-card-body">' +
        '<div class="pl-card-id">' +
          '<span class="pl-card-logo" aria-hidden="true">' + esc(p.kind === 'business' ? p.logo : DATA.initials(p.name)) + '</span>' +
          '<div><strong>' + esc(p.name) + '</strong><small>' + esc(subtitle) + '</small></div>' +
        '</div>' +
        '<p class="pl-card-tag">' + esc(p.tagline) + '</p>' +
        '<div class="pl-card-foot"><span>' + esc(p.city) + '</span><span class="pl-card-theme">' + esc(t.name) + '</span></div>' +
      '</div>' +
    '</article>';
  }

  function renderGrid() {
    var grid = $('#profileGrid');
    if (!grid) return;
    var list = pool().filter(matches);
    grid.innerHTML = list.map(cardMarkup).join('');
    grid.setAttribute('data-kind', state.kind);

    var count = $('#profileResultCount');
    if (count) count.textContent = String(list.length);
    var text = $('#profileResultsText');
    if (text) {
      text.textContent = list.length
        ? 'Showing ' + list.length + ' ' + (state.kind === 'personal' ? 'personal' : 'business') + ' profile' + (list.length === 1 ? '' : 's')
        : 'No profiles match those filters';
    }
    var empty = $('#profileEmpty');
    if (empty) empty.hidden = list.length > 0;
    var total = $('#profileTotal');
    if (total) total.textContent = String(pool().length);
  }

  /* ----------------------------------------------------------------- filters -- */
  function renderThemes() {
    var host = $('#profileFilters');
    if (!host) return;
    var used = {};
    pool().forEach(function (p) { used[p.theme] = (used[p.theme] || 0) + 1; });
    var keys = Object.keys(used).sort(function (a, b) {
      return DATA.theme(a).name.localeCompare(DATA.theme(b).name);
    });
    host.innerHTML = '<button type="button" class="pl-chip' + (state.theme === 'all' ? ' is-on' : '') + '" data-theme-filter="all">All themes <b>' + pool().length + '</b></button>' +
      keys.map(function (k) {
        var t = DATA.theme(k);
        return '<button type="button" class="pl-chip' + (state.theme === k ? ' is-on' : '') + '" data-theme-filter="' + esc(k) + '">' +
          '<i style="background:' + t.accent + '"></i>' + esc(t.name) + ' <b>' + used[k] + '</b></button>';
      }).join('');
  }

  function setKind(kind) {
    if (state.kind === kind) return;
    state.kind = kind;
    state.theme = 'all';
    $all('[data-kind-tab]').forEach(function (b) {
      var on = b.getAttribute('data-kind-tab') === kind;
      b.setAttribute('aria-selected', on ? 'true' : 'false');
      b.classList.toggle('is-on', on);
    });
    var label = $('#profileKindNote');
    if (label) {
      label.textContent = kind === 'personal'
        ? 'A personal profile: your face, your rank, what you do, your listings and your contact card.'
        : 'A business profile: logo and hero, then home, about, gallery, team, contact and listings as tabs.';
    }
    renderThemes();
    renderGrid();
  }

  /* ----------------------------------------------------------------- preview -- */
  function openPreview(id) {
    var p = DATA.get(id);
    if (!p) return;
    state.selected = p;
    state.tab = 'home';

    var dialog = $('#profilePreview');
    if (!dialog) return;

    var t = DATA.theme(p.theme);
    var page = $('#profilePageLive');
    if (page) {
      page.innerHTML = RENDER.page(p, { tab: 'home' });
      page.setAttribute('data-theme-key', p.theme);
      page.style.setProperty('--pp-surface', t.surface);
      page.style.setProperty('--pp-ink', t.ink);
      page.style.setProperty('--pp-accent', t.accent);
      page.style.setProperty('--pp-soft', t.soft);
    }

    setText('#previewNumber', (p.kind === 'personal' ? 'PERSONAL PROFILE ' : 'BUSINESS PROFILE ') + String(DATA.all.indexOf(p) + 1).padStart(2, '0') + ' / ' + DATA.all.length);
    setText('#previewCategory', (p.kind === 'personal' ? p.role : p.category).toUpperCase());
    setText('#previewBrandName', p.name);
    setText('#previewTagline', p.tagline);
    setText('#previewOwner', p.kind === 'personal' ? p.rank : (p.team && p.team[0] ? p.team[0].name : 'Team'));
    setText('#previewRole', p.kind === 'personal' ? p.business : (p.team && p.team[0] ? p.team[0].role : ''));
    setText('#previewCity', p.city);
    setText('#previewPageStructure', (DATA.theme(p.theme).name) + ' · ' + p.layout + ' layout');
    setText('#previewLayoutFocus', p.kind === 'personal'
      ? 'Contact details, listings and opening hours are always one tap away — the way a personal card is actually used.'
      : 'Logo and hero lead, then the six tabs a customer opens in order: home, about, gallery, team, contact, listings.');
    setText('#previewSlug', p.id);

    var logo = $('#previewBrandLogo');
    if (logo) {
      logo.innerHTML = '<span style="background:' + t.accent + ';color:' + t.surface + '">' +
        esc(p.kind === 'business' ? p.logo : DATA.initials(p.name)) + '</span>';
    }

    var tabs = $('#previewPageTabs');
    if (tabs) {
      var pages = p.kind === 'personal' ? ['home', 'about', 'listings', 'gallery', 'contact'] : ['home', 'about', 'gallery', 'team', 'contact', 'listings'];
      tabs.innerHTML = pages.map(function (k) {
        return '<button type="button" role="tab" data-page-tab="' + k + '" aria-selected="' + (k === 'home' ? 'true' : 'false') + '">' + k.charAt(0).toUpperCase() + k.slice(1) + '</button>';
      }).join('');
    }

    var note = $('#previewSidebarNote');
    if (note) {
      note.innerHTML = p.kind === 'personal'
        ? '<strong>Includes</strong> a save-contact vCard, click-to-call, WhatsApp, email and a map link.'
        : '<strong>Includes</strong> a logo field, a hero field, six tabs and a contact block.';
    }

    var discuss = $('#previewDiscussLink');
    if (discuss) {
      discuss.href = 'discuss.html?type=' + p.kind + '&concept=' + encodeURIComponent(p.name) +
        '&theme=' + encodeURIComponent(DATA.theme(p.theme).name) + '&layout=' + encodeURIComponent(p.layout);
      discuss.target = '_self';
    }

    var dl = $('#previewSaveContact');
    if (dl) {
      if (p.kind === 'personal') {
        dl.hidden = false;
        dl.href = RENDER.vcardHref(p);
        dl.setAttribute('download', DATA.slug(p.name) + '.vcf');
      } else {
        dl.hidden = true;
      }
    }

    if (typeof dialog.showModal === 'function') { if (!dialog.open) dialog.showModal(); }
    else dialog.setAttribute('open', 'open');
  }

  function setText(sel, value) {
    var el = $(sel);
    if (el) el.textContent = value;
  }

  function paintTab(tab) {
    var p = state.selected;
    var page = $('#profilePageLive');
    if (!p || !page) return;
    state.tab = tab;
    page.innerHTML = RENDER.page(p, { tab: tab });
    $all('[data-page-tab]').forEach(function (b) {
      b.setAttribute('aria-selected', b.getAttribute('data-page-tab') === tab ? 'true' : 'false');
    });
    var win = $('#previewWindow');
    if (win) win.scrollTop = 0;
  }

  /* ------------------------------------------------------------------- wire -- */
  function wire() {
    var kindTabs = $all('[data-kind-tab]');
    kindTabs.forEach(function (b) {
      b.addEventListener('click', function () { setKind(b.getAttribute('data-kind-tab')); });
    });

    var filters = $('#profileFilters');
    if (filters) {
      filters.addEventListener('click', function (e) {
        var chip = e.target.closest('[data-theme-filter]');
        if (!chip) return;
        state.theme = chip.getAttribute('data-theme-filter');
        renderThemes();
        renderGrid();
      });
    }

    var search = $('#profileSearch');
    if (search) {
      search.addEventListener('input', function () { state.query = search.value; renderGrid(); });
    }
    var clear = $('#clearProfileSearch');
    if (clear) {
      clear.addEventListener('click', function () {
        state.query = '';
        if (search) search.value = '';
        renderGrid();
      });
    }
    var reset = $('#resetProfileFilters');
    if (reset) {
      reset.addEventListener('click', function () {
        state.query = '';
        state.theme = 'all';
        if (search) search.value = '';
        renderThemes();
        renderGrid();
      });
    }

    var grid = $('#profileGrid');
    if (grid) {
      grid.addEventListener('click', function (e) {
        var card = e.target.closest('[data-profile]');
        if (card) openPreview(card.getAttribute('data-profile'));
      });
      grid.addEventListener('keydown', function (e) {
        if (e.key !== 'Enter' && e.key !== ' ') return;
        var card = e.target.closest('[data-profile]');
        if (!card) return;
        e.preventDefault();
        openPreview(card.getAttribute('data-profile'));
      });
    }

    var dialog = $('#profilePreview');
    if (dialog) {
      dialog.addEventListener('click', function (e) {
        if (e.target === dialog || e.target.closest('[data-close-preview]')) {
          if (typeof dialog.close === 'function') dialog.close();
          else dialog.removeAttribute('open');
          return;
        }
        var tab = e.target.closest('[data-page-tab]');
        if (tab) { paintTab(tab.getAttribute('data-page-tab')); return; }
        var size = e.target.closest('[data-preview-size]');
        if (size) {
          var which = size.getAttribute('data-preview-size');
          state.size = which;
          $all('[data-preview-size]').forEach(function (b) {
            b.setAttribute('aria-pressed', b.getAttribute('data-preview-size') === which ? 'true' : 'false');
          });
          var win = $('#previewWindow');
          if (win) win.classList.toggle('is-mobile', which === 'mobile');
        }
      });
    }

    /* Deep link: /profiles/?profile=adaeze-okafor or #adaeze-okafor */
    var wanted = new URLSearchParams(window.location.search).get('profile') ||
      (window.location.hash ? window.location.hash.slice(1) : '');
    if (wanted && DATA.get(wanted)) openPreview(wanted);

    var year = $('#profileYear');
    if (year) year.textContent = String(new Date().getFullYear());
  }

  function boot() {
    /* setKind() is a no-op when the state already matches, so the first paint
       is done explicitly rather than through it. */
    state.kind = 'personal';
    $all('[data-kind-tab]').forEach(function (b) {
      var on = b.getAttribute('data-kind-tab') === 'personal';
      b.setAttribute('aria-selected', on ? 'true' : 'false');
      b.classList.toggle('is-on', on);
    });
    renderThemes();
    renderGrid();
    wire();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();

  window.PixelProfileLibrary = { open: openPreview, setKind: setKind };
})(window);
