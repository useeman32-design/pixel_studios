/* ============================================================================
 * PIXEL STUDIOS · one profile renderer
 * ----------------------------------------------------------------------------
 * The library preview, the public card page and the "discuss" page all draw a
 * profile with this file, so a sample never looks different depending on where
 * a visitor found it.
 *
 *   PixelProfileRender.page(profile, { tab })   full page markup
 *   PixelProfileRender.hero(profile)            just the top of the page
 *   PixelProfileRender.vcard(profile)           the save-contact file
 *   PixelProfileRender.vcardHref(profile)       the same, as a data: URL
 *
 * PERSONAL pages lead with the person: picture, name, rank, business, then what
 * they do, listings, gallery, hours and office, with a contact card that can be
 * saved to a phone.
 *
 * BUSINESS pages lead with the logo and hero, then tabs: home, about, gallery,
 * team, contact, listings.
 *
 * Every image slot carries a visible caption so the owner knows where their own
 * photograph goes when the profile is really theirs.
 * ==========================================================================*/

(function (window) {
  'use strict';

  var DATASET = window.PixelProfiles || null;

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function art(key) {
    return '../assets/profile-art/' + String(key || 'brand').replace(/[^a-z0-9-]/gi, '') + '.svg';
  }
  function digits(s) { return String(s || '').replace(/\D/g, ''); }
  function waLink(number, text) {
    var n = digits(number);
    if (n.indexOf('0') === 0) n = '234' + n.slice(1);
    return 'https://wa.me/' + n + (text ? '?text=' + encodeURIComponent(text) : '');
  }
  function telLink(number) { return 'tel:' + String(number || '').replace(/[^\d+]/g, ''); }

  function photo(src, caption, cls) {
    return '<figure class="pp-photo ' + (cls || '') + '">' +
      '<img src="' + esc(src) + '" alt="' + esc(caption) + '" loading="lazy" />' +
      '<figcaption><span aria-hidden="true">＋</span>' + esc(caption) + '</figcaption>' +
    '</figure>';
  }

  /* A gallery tile: the same picture, but with the "add yours" affordance in the
     middle rather than a pill that covers the artwork. */
  function tile(src, caption) {
    return '<figure class="pp-photo pp-photo--tile">' +
      '<img src="' + esc(src) + '" alt="' + esc(caption) + '" loading="lazy" />' +
      '<figcaption><span aria-hidden="true">＋</span>' + esc(caption) + '</figcaption>' +
    '</figure>';
  }

  function socialRow(handles) {
    var keys = Object.keys(handles || {});
    if (!keys.length) return '';
    return '<div class="pp-social">' + keys.map(function (k) {
      return '<span class="pp-social-item"><b>' + esc(k) + '</b>' + esc(handles[k]) + '</span>';
    }).join('') + '</div>';
  }

  function hoursTable(hours) {
    if (!hours || !hours.length) return '';
    return '<table class="pp-hours"><tbody>' + hours.map(function (h) {
      return '<tr><th scope="row">' + esc(h.d) + '</th><td>' + esc(h.t) + '</td></tr>';
    }).join('') + '</tbody></table>';
  }

  function listingCards(listings) {
    return '<div class="pp-listings">' + (listings || []).map(function (l) {
      return '<article class="pp-listing">' +
        '<div><h4>' + esc(l.title) + '</h4><p>' + esc(l.meta || '') + '</p></div>' +
        '<span class="pp-price">' + esc(l.price || 'On request') + '</span>' +
      '</article>';
    }).join('') + '</div>';
  }

  function galleryGrid(keys, label) {
    return '<div class="pp-gallery">' + (keys || []).map(function (k, i) {
      return tile(art(k), 'Add your photo');
    }).join('') + '</div>';
  }

  /* ------------------------------------------------------------------ person -- */
  function personalHero(p) {
    return '<header class="pp-hero pp-hero--personal">' +
      '<div class="pp-hero-photo">' +
        photo(art(p.art), 'Your photo goes here', 'pp-photo--portrait') +
      '</div>' +
      '<div class="pp-hero-copy">' +
        '<span class="pp-kicker">' + esc(p.category) + ' · ' + esc(p.city) + '</span>' +
        '<h1>' + esc(p.name) + '</h1>' +
        '<span class="pp-rank">' + esc(p.rank) + '</span>' +
        '<p class="pp-role">' + esc(p.role) + ' <span aria-hidden="true">·</span> ' + esc(p.business) + '</p>' +
        '<p class="pp-tagline">' + esc(p.tagline) + '</p>' +
        '<div class="pp-hero-actions">' +
          '<a class="pp-btn pp-btn--solid" href="' + telLink(p.contact.call) + '">Call</a>' +
          '<a class="pp-btn" href="' + waLink(p.contact.whatsapp, 'Hello ' + p.name + ', I found your profile on Pixel Studios.') + '" target="_blank" rel="noopener">WhatsApp</a>' +
          '<a class="pp-btn" href="mailto:' + esc(p.contact.email) + '">Email</a>' +
          '<a class="pp-btn pp-btn--quiet" href="' + esc(vcardHref(p)) + '" download="' + esc(slug(p.name)) + '.vcf">Save contact</a>' +
        '</div>' +
      '</div>' +
    '</header>';
  }

  function personalPage(p, tab) {
    var sections = [];
    if (!tab || tab === 'home') {
      sections.push(personalHero(p));
      sections.push('<section class="pp-section"><h2>What I do</h2><div class="pp-chips">' +
        (p.what || []).map(function (w) { return '<span>' + esc(w) + '</span>'; }).join('') + '</div></section>');
      sections.push('<section class="pp-section"><div class="pp-section-head"><h2>Listings</h2><span>Prices from</span></div>' + listingCards(p.listings) + '</section>');
      sections.push('<section class="pp-section"><div class="pp-section-head"><h2>Gallery</h2><span>Recent work</span></div>' + galleryGrid(p.gallery, 'Add your photo') + '</section>');
      sections.push(personalContactBlock(p));
    } else if (tab === 'about') {
      sections.push('<section class="pp-section pp-section--first"><span class="pp-kicker">ABOUT</span><h2>' + esc(p.name) + '</h2>' +
        '<p class="pp-lede">' + esc(p.bio) + '</p>' +
        '<dl class="pp-facts"><div><dt>Rank</dt><dd>' + esc(p.rank) + '</dd></div>' +
        '<div><dt>Business</dt><dd>' + esc(p.business) + '</dd></div>' +
        '<div><dt>Based in</dt><dd>' + esc(p.city) + '</dd></div></dl>' +
        socialRow(p.handles) + '</section>');
      sections.push('<section class="pp-section"><h2>What I do</h2><div class="pp-chips">' +
        (p.what || []).map(function (w) { return '<span>' + esc(w) + '</span>'; }).join('') + '</div></section>');
    } else if (tab === 'listings') {
      sections.push('<section class="pp-section pp-section--first"><span class="pp-kicker">LISTINGS</span><h2>What you can book</h2>' + listingCards(p.listings) + '</section>');
    } else if (tab === 'gallery') {
      sections.push('<section class="pp-section pp-section--first"><span class="pp-kicker">GALLERY</span><h2>Recent work</h2>' + galleryGrid(p.gallery, 'Add your photo') + '</section>');
    } else if (tab === 'contact') {
      sections.push(personalContactBlock(p));
    }
    return sections.join('');
  }

  function personalContactBlock(p) {
    return '<section class="pp-section pp-contact">' +
      '<div><h2>Contact</h2>' +
        '<ul class="pp-contact-list">' +
          '<li><span>Call</span><a href="' + telLink(p.contact.call) + '">' + esc(p.contact.call) + '</a></li>' +
          '<li><span>WhatsApp</span><a href="' + waLink(p.contact.whatsapp, 'Hello ' + p.name + '!') + '" target="_blank" rel="noopener">' + esc(p.contact.whatsapp) + '</a></li>' +
          '<li><span>Email</span><a href="mailto:' + esc(p.contact.email) + '">' + esc(p.contact.email) + '</a></li>' +
          '<li><span>Address</span><a href="https://maps.google.com/?q=' + encodeURIComponent(p.contact.address) + '" target="_blank" rel="noopener">' + esc(p.contact.address) + '</a></li>' +
        '</ul>' +
        '<a class="pp-btn pp-btn--solid pp-btn--block" href="' + esc(vcardHref(p)) + '" download="' + esc(slug(p.name)) + '.vcf">Save my contact to your phone</a>' +
      '</div>' +
      '<div><h3>Opening hours</h3>' + hoursTable(p.hours) +
        '<h3 class="pp-h3-gap">Office</h3><p class="pp-office">' + esc(p.contact.address) + '</p></div>' +
    '</section>';
  }

  /* ---------------------------------------------------------------- business -- */
  function businessHero(p) {
    return '<header class="pp-hero pp-hero--business">' +
      '<div class="pp-hero-banner">' + photo(art(p.heroArt || p.art), 'Hero image goes here', 'pp-photo--banner') + '</div>' +
      '<div class="pp-hero-brand">' +
        '<span class="pp-logo">' + esc(p.logo) + '</span>' +
        '<div>' +
          '<span class="pp-kicker">' + esc(p.hero.kicker) + '</span>' +
          '<h1>' + esc(p.name) + '</h1>' +
          '<p class="pp-tagline">' + esc(p.hero.line) + '</p>' +
        '</div>' +
      '</div>' +
      '<div class="pp-hero-actions">' +
        '<a class="pp-btn pp-btn--solid" href="' + telLink(p.contact.call || p.contact.whatsapp) + '">Call</a>' +
        '<a class="pp-btn" href="' + waLink(p.contact.whatsapp, 'Hello ' + p.name + ', I found you on Pixel Studios.') + '" target="_blank" rel="noopener">WhatsApp</a>' +
        '<a class="pp-btn" href="mailto:' + esc(p.contact.email) + '">Email</a>' +
      '</div>' +
    '</header>';
  }

  function businessTabs(active) {
    var tabs = ['home', 'about', 'gallery', 'team', 'contact', 'listings'];
    return '<nav class="pp-tabs" role="tablist" aria-label="Profile sections">' + tabs.map(function (t) {
      return '<button type="button" role="tab" data-pp-tab="' + t + '" aria-selected="' + (t === (active || 'home') ? 'true' : 'false') + '" class="pp-tab' + (t === (active || 'home') ? ' is-on' : '') + '">' + t.charAt(0).toUpperCase() + t.slice(1) + '</button>';
    }).join('') + '</nav>';
  }

  function businessPage(p, tab) {
    var t = tab || 'home';
    var head = businessHero(p) + businessTabs(t);
    var body = '';

    if (t === 'home') {
      body =
        '<section class="pp-section"><div class="pp-section-head"><h2>What we do</h2><span>' + esc(p.city) + '</span></div>' +
          '<div class="pp-chips">' + (p.services || []).map(function (s) { return '<span>' + esc(s) + '</span>'; }).join('') + '</div></section>' +
        '<section class="pp-section"><div class="pp-section-head"><h2>Featured listings</h2><span>From</span></div>' +
          listingCards((p.listings || []).slice(0, 3)) + '</section>' +
        '<section class="pp-section pp-mini-contact">' +
          '<div><h3>Visit</h3><p>' + esc(p.contact.address) + '</p></div>' +
          '<div><h3>Open</h3><p>' + esc((p.contact.hours && p.contact.hours[0]) ? p.contact.hours[0].d + ' · ' + p.contact.hours[0].t : 'By appointment') + '</p></div>' +
        '</section>';
    } else if (t === 'about') {
      body =
        '<section class="pp-section pp-section--first"><span class="pp-kicker">ABOUT</span><h2>' + esc(p.name) + '</h2>' +
          '<p class="pp-lede">' + esc(p.about) + '</p>' +
          (p.about2 ? '<p class="pp-lede">' + esc(p.about2) + '</p>' : '') +
          '<dl class="pp-facts"><div><dt>Founded</dt><dd>' + esc(p.founded || '—') + '</dd></div>' +
          '<div><dt>Sector</dt><dd>' + esc(p.category) + '</dd></div>' +
          '<div><dt>Based in</dt><dd>' + esc(p.city) + '</dd></div></dl></section>' +
        '<section class="pp-section"><h2>Services</h2><div class="pp-chips">' +
          (p.services || []).map(function (s) { return '<span>' + esc(s) + '</span>'; }).join('') + '</div></section>';
    } else if (t === 'gallery') {
      body = '<section class="pp-section pp-section--first"><span class="pp-kicker">GALLERY</span><h2>Work and places</h2>' +
        galleryGrid(p.gallery, 'Add your photo') + '</section>';
    } else if (t === 'team') {
      body = '<section class="pp-section pp-section--first"><span class="pp-kicker">TEAM</span><h2>The people you will deal with</h2>' +
        '<div class="pp-team">' + (p.team || []).map(function (m) {
          return '<article class="pp-member">' +
            '<span class="pp-avatar"><img src="' + esc(art(m.art || 'portrait')) + '" alt="" loading="lazy" /></span>' +
            '<span class="pp-member-copy"><strong>' + esc(m.name) + '</strong><small>' + esc(m.role) + '</small></span>' +
          '</article>';
        }).join('') + '</div></section>';
    } else if (t === 'contact') {
      body = '<section class="pp-section pp-section--first pp-contact">' +
        '<div><span class="pp-kicker">CONTACT</span><h2>Reach us</h2>' +
          '<ul class="pp-contact-list">' +
            '<li><span>WhatsApp</span><a href="' + waLink(p.contact.whatsapp, 'Hello ' + p.name + '!') + '" target="_blank" rel="noopener">' + esc(p.contact.whatsapp) + '</a></li>' +
            '<li><span>Email</span><a href="mailto:' + esc(p.contact.email) + '">' + esc(p.contact.email) + '</a></li>' +
            '<li><span>Address</span><a href="https://maps.google.com/?q=' + encodeURIComponent(p.contact.address) + '" target="_blank" rel="noopener">' + esc(p.contact.address) + '</a></li>' +
          '</ul>' +
        '</div>' +
        '<div><h3>Opening hours</h3>' + hoursTable(p.contact.hours) + '</div>' +
      '</section>';
    } else if (t === 'listings') {
      body = '<section class="pp-section pp-section--first"><span class="pp-kicker">LISTINGS</span><h2>What we offer</h2>' +
        listingCards(p.listings) + '</section>';
    }
    return head + body;
  }

  /* ------------------------------------------------------------------ public -- */
  function page(profile, opts) {
    if (!profile) return '';
    var tab = (opts && opts.tab) || 'home';
    var inner = profile.kind === 'personal' ? personalPage(profile, tab) : businessPage(profile, tab);
    var theme = DATASET ? DATASET.theme(profile.theme) : { name: 'Linen' };
    return '<div class="pp pp--' + esc(profile.layout) + ' pp--' + esc(profile.kind) + '" data-pp-id="' + esc(profile.id) + '" data-theme-key="' + esc(profile.theme) + '">' +
      inner +
      '<footer class="pp-footer"><span>' + esc(profile.name) + ' · ' + esc(theme.name) + '</span>' +
        '<span>Made with Pixel Studios</span></footer>' +
    '</div>';
  }

  /* ------------------------------------------------------------------ vcard -- */
  function vcard(profile) {
    var p = profile;
    var name = (p.kind === 'personal') ? p.name : (p.team && p.team[0] ? p.team[0].name : p.name);
    var lines = [
      'BEGIN:VCARD', 'VERSION:3.0',
      'FN:' + name,
      'ORG:' + (p.kind === 'personal' ? p.business : p.name),
      'TITLE:' + (p.kind === 'personal' ? p.role : (p.team && p.team[0] ? p.team[0].role : '')),
      'TEL;TYPE=CELL:' + (p.contact.whatsapp || ''),
      'EMAIL;TYPE=WORK:' + (p.contact.email || ''),
      'ADR;TYPE=WORK:;;' + (p.contact.address || '') + ';;;;',
      'URL:https://pixelstudios.com.ng/card/' + p.id,
      'NOTE:' + String(p.tagline || '').replace(/[,;]/g, ' '),
      'END:VCARD'
    ];
    return lines.join('\r\n') + '\r\n';
  }
  function vcardHref(profile) {
    try {
      return 'data:text/vcard;charset=utf-8,' + encodeURIComponent(vcard(profile));
    } catch (e) { return '#'; }
  }

  /* Tabs work wherever a profile is rendered, without the library's help. */
  if (typeof document !== 'undefined' && document.addEventListener) document.addEventListener('click', function (e) {
    var tab = e.target.closest && e.target.closest('[data-pp-tab]');
    if (!tab) return;
    var host = tab.closest('.pp');
    if (!host || !DATASET) return;
    var profile = DATASET.get(host.getAttribute('data-pp-id'));
    if (!profile) return;
    e.preventDefault();
    host.innerHTML = page(profile, { tab: tab.getAttribute('data-pp-tab') });
  });

  window.PixelProfileRender = {
    page: page,
    personal: personalPage,
    business: businessPage,
    vcard: vcard,
    vcardHref: vcardHref,
    art: art,
    esc: esc,
    waLink: waLink,
    telLink: telLink
  };
})(window);

function slug(s) { return String(s || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''); }
