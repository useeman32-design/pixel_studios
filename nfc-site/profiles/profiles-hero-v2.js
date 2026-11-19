/*
 * Pixel Studios · profile library hero v2 (batch 1).
 * A calmer editorial hero for the first 50 concepts: copy-led split layout,
 * a large image placeholder that replaces cleanly with the client's own photo,
 * and a small niche accent that carries the motion instead of a full-bleed hero.
 */
(function (root) {
  'use strict';

  /* ---------------------------------------------------------------- accent --
   * Every accent is a small, self-contained piece of art (56–92px). Nothing
   * covers the hero; motion lives here and nowhere else.
   */
  var ACCENTS = {
    steam:'<span class="hv2-accent-svg" aria-hidden="true"><svg viewBox="0 0 64 64"><g fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path class="hv2-steam hv2-steam--1" d="M18 40c-4-6 4-9 0-15s4-9 0-15"/><path class="hv2-steam hv2-steam--2" d="M32 42c-4-7 5-10 0-17s5-10 0-17"/><path class="hv2-steam hv2-steam--3" d="M46 40c-4-6 4-9 0-15s4-9 0-15"/></g><path d="M12 44h40v8a6 6 0 0 1-6 6H18a6 6 0 0 1-6-6z" fill="currentColor" opacity=".14"/><path d="M12 44h40" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg></span>',
    stripe:'<span class="hv2-accent-svg" aria-hidden="true"><span class="hv2-pole"><span class="hv2-pole-cap"></span><span class="hv2-pole-body"></span><span class="hv2-pole-cap"></span></span></span>',
    plate:'<span class="hv2-accent-svg" aria-hidden="true"><svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="20" fill="none" stroke="currentColor" stroke-width="2.2"/><circle cx="32" cy="32" r="12" fill="none" stroke="currentColor" stroke-width="1.6" opacity=".55"/><path class="hv2-arc" d="M32 12a20 20 0 0 1 20 20" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/><circle cx="32" cy="32" r="3" fill="currentColor"/></svg></span>',
    stitch:'<span class="hv2-accent-svg" aria-hidden="true"><svg viewBox="0 0 64 64"><path d="M10 46c8-18 22-30 44-32" fill="none" stroke="currentColor" stroke-width="2" stroke-dasharray="5 6" class="hv2-dash"/><path d="M50 8l6 2-2 6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/><circle cx="20" cy="44" r="3" fill="currentColor"/></svg></span>',
    seal:'<span class="hv2-accent-svg" aria-hidden="true"><svg viewBox="0 0 64 64"><circle cx="32" cy="30" r="17" fill="none" stroke="currentColor" stroke-width="2.2"/><path class="hv2-seal-tick" d="M24 30l6 6 11-12" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/><path d="M25 44l-3 12 10-5 10 5-3-12" fill="currentColor" opacity=".18"/></svg></span>',
    ledger:'<span class="hv2-accent-svg" aria-hidden="true"><svg viewBox="0 0 64 64"><g stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M14 20h36"/><path d="M14 32h24" class="hv2-line"/><path d="M14 44h30" class="hv2-line"/></g><circle cx="46" cy="32" r="3.2" fill="currentColor" class="hv2-dot"/><circle cx="50" cy="44" r="3.2" fill="currentColor" class="hv2-dot hv2-dot--2"/></svg></span>',
    bars:'<span class="hv2-accent-svg" aria-hidden="true"><svg viewBox="0 0 64 64"><g fill="currentColor"><rect x="12" y="36" width="8" height="16" rx="2" opacity=".4"/><rect x="24" y="26" width="8" height="26" rx="2" opacity=".65"/><rect x="36" y="18" width="8" height="34" rx="2"/><rect x="48" y="30" width="8" height="22" rx="2" opacity=".5"/></g><path d="M12 30l12-8 12 4 16-16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" class="hv2-line"/></svg></span>',
    paper:'<span class="hv2-accent-svg" aria-hidden="true"><svg viewBox="0 0 64 64"><rect x="16" y="10" width="30" height="40" rx="3" fill="none" stroke="currentColor" stroke-width="2.2"/><g stroke="currentColor" stroke-width="2" stroke-linecap="round" opacity=".6"><path d="M23 22h16"/><path d="M23 30h16"/><path d="M23 38h10"/></g><path d="M26 52h22a3 3 0 0 0 3-3V22" fill="none" stroke="currentColor" stroke-width="2.2" opacity=".4"/></svg></span>',
    people:'<span class="hv2-accent-svg" aria-hidden="true"><svg viewBox="0 0 64 64"><circle cx="24" cy="24" r="8" fill="none" stroke="currentColor" stroke-width="2.2"/><circle cx="43" cy="27" r="6.5" fill="none" stroke="currentColor" stroke-width="2" opacity=".6"/><path d="M10 52c2-9 7-14 14-14s12 5 14 14" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/><path d="M38 52c1-6 4-9 8-9 4 0 7 3 8 9" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" opacity=".6"/></svg></span>',
    route:'<span class="hv2-accent-svg" aria-hidden="true"><svg viewBox="0 0 64 64"><path d="M12 48c0-12 10-10 10-20S32 12 44 12" fill="none" stroke="currentColor" stroke-width="2.2" stroke-dasharray="6 6" class="hv2-dash"/><circle cx="12" cy="48" r="4.5" fill="currentColor"/><circle cx="44" cy="12" r="4.5" fill="none" stroke="currentColor" stroke-width="2.2"/><circle cx="44" cy="12" r="1.8" fill="currentColor" class="hv2-ping"/></svg></span>',
    leaf:'<span class="hv2-accent-svg" aria-hidden="true"><svg viewBox="0 0 64 64"><path d="M14 50C14 28 28 14 50 14c0 22-14 36-36 36z" fill="none" stroke="currentColor" stroke-width="2.2"/><path d="M16 48C26 40 36 30 46 20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" opacity=".6"/></svg></span>',
    gear:'<span class="hv2-accent-svg" aria-hidden="true"><svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="15" fill="none" stroke="currentColor" stroke-width="2.2"/><circle cx="32" cy="32" r="5.5" fill="none" stroke="currentColor" stroke-width="2"/><g class="hv2-gear-teeth" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M32 9v6"/><path d="M32 49v6"/><path d="M9 32h6"/><path d="M49 32h6"/><path d="M16 16l4 4"/><path d="M44 44l4 4"/><path d="M48 16l-4 4"/><path d="M20 44l-4 4"/></g></svg></span>',
    type:'<span class="hv2-accent-svg" aria-hidden="true"><svg viewBox="0 0 64 64"><path d="M14 18h36M32 18v34M23 52h18" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/><path d="M14 18l-3-5M50 18l3-5" stroke="currentColor" stroke-width="2" stroke-linecap="round" opacity=".5"/></svg></span>',
    frames:'<span class="hv2-accent-svg" aria-hidden="true"><svg viewBox="0 0 64 64"><g fill="none" stroke="currentColor" stroke-width="2.2"><rect x="10" y="14" width="26" height="26" rx="3"/><rect x="24" y="24" width="30" height="30" rx="3" opacity=".55"/></g><circle cx="19" cy="23" r="2.6" fill="currentColor"/></svg></span>',
    aperture:'<span class="hv2-accent-svg" aria-hidden="true"><svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="19" fill="none" stroke="currentColor" stroke-width="2.2"/><g class="hv2-aperture" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M32 13l10 17"/><path d="M51 32H31"/><path d="M42 48L32 32"/><path d="M22 48l10-16"/><path d="M13 32h20"/><path d="M22 15l10 17"/></g></svg></span>',
    plan:'<span class="hv2-accent-svg" aria-hidden="true"><svg viewBox="0 0 64 64"><g fill="none" stroke="currentColor" stroke-width="2.2"><rect x="11" y="14" width="42" height="36" rx="2"/><path d="M11 26h18v14h12" opacity=".6"/></g><path class="hv2-plan-line" d="M11 50h42" stroke="currentColor" stroke-width="3" stroke-linecap="round"/></svg></span>',
    pin:'<span class="hv2-accent-svg" aria-hidden="true"><svg viewBox="0 0 64 64"><path d="M32 54s17-16 17-28a17 17 0 0 0-34 0c0 12 17 28 17 28z" fill="none" stroke="currentColor" stroke-width="2.4"/><circle cx="32" cy="26" r="6" fill="currentColor" opacity=".85" class="hv2-ping"/></svg></span>',
    tick:'<span class="hv2-accent-svg" aria-hidden="true"><svg viewBox="0 0 64 64"><g fill="none" stroke="currentColor" stroke-width="2.2"><rect x="14" y="12" width="36" height="40" rx="4"/><path d="M22 24l3 3 5-6" stroke-linecap="round" stroke-linejoin="round"/><path d="M36 25h7" stroke-linecap="round" opacity=".6"/><path d="M22 36l3 3 5-6" stroke-linecap="round" stroke-linejoin="round" class="hv2-tick-2"/><path d="M36 37h7" stroke-linecap="round" opacity=".6"/></g></svg></span>',
    chart:'<span class="hv2-accent-svg" aria-hidden="true"><svg viewBox="0 0 64 64"><path d="M12 50V14" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/><path d="M12 50h40" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/><path class="hv2-line" d="M18 42l10-12 8 6 14-18" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/><circle cx="50" cy="18" r="3.4" fill="currentColor"/></svg></span>',
    chat:'<span class="hv2-accent-svg" aria-hidden="true"><svg viewBox="0 0 64 64"><path d="M12 18h40v24H30l-10 9v-9H12z" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"/><g fill="currentColor"><circle cx="24" cy="30" r="2.4" class="hv2-dot"/><circle cx="32" cy="30" r="2.4" class="hv2-dot hv2-dot--2"/><circle cx="40" cy="30" r="2.4" class="hv2-dot hv2-dot--3"/></g></svg></span>',
    heart:'<span class="hv2-accent-svg" aria-hidden="true"><svg viewBox="0 0 64 64"><path d="M32 50S13 39 13 26a10 10 0 0 1 19-4 10 10 0 0 1 19 4c0 13-19 24-19 24z" fill="none" stroke="currentColor" stroke-width="2.4"/><path class="hv2-line" d="M18 33h8l4-7 5 13 4-6h8" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg></span>',
    grid:'<span class="hv2-accent-svg" aria-hidden="true"><svg viewBox="0 0 64 64"><g fill="none" stroke="currentColor" stroke-width="2.2"><rect x="12" y="12" width="16" height="16" rx="2"/><rect x="36" y="12" width="16" height="16" rx="2" opacity=".55"/><rect x="12" y="36" width="16" height="16" rx="2" opacity=".55"/><rect x="36" y="36" width="16" height="16" rx="2"/></g><circle cx="20" cy="20" r="2.4" fill="currentColor" class="hv2-dot"/></svg></span>',
    tag:'<span class="hv2-accent-svg" aria-hidden="true"><svg viewBox="0 0 64 64"><path d="M32 12H50v18L32 48 16 32z" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"/><circle cx="42" cy="20" r="3.2" fill="currentColor"/><path d="M24 32l8 8" stroke="currentColor" stroke-width="2" stroke-linecap="round" opacity=".5"/></svg></span>',
    key:'<span class="hv2-accent-svg" aria-hidden="true"><svg viewBox="0 0 64 64"><circle cx="22" cy="30" r="10" fill="none" stroke="currentColor" stroke-width="2.2"/><path d="M31 32l20 14M45 41l4-5M40 37l4-5" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg></span>',
    compass:'<span class="hv2-accent-svg" aria-hidden="true"><svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="19" fill="none" stroke="currentColor" stroke-width="2.2"/><path class="hv2-needle" d="M32 32l3-15-8 12z" fill="currentColor"/><circle cx="32" cy="32" r="2.4" fill="currentColor"/></svg></span>',
    wrench:'<span class="hv2-accent-svg" aria-hidden="true"><svg viewBox="0 0 64 64"><path d="M40 14a12 12 0 0 0-14 18L14 44l6 6 12-12a12 12 0 0 0 18-14l-7 7-6-2-2-6z" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"/></svg></span>',
    shield:'<span class="hv2-accent-svg" aria-hidden="true"><svg viewBox="0 0 64 64"><path d="M32 12l16 6v14c0 10-8 16-16 20-8-4-16-10-16-20V18z" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"/><path d="M24 31l5 5 11-11" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" class="hv2-line"/></svg></span>',
    film:'<span class="hv2-accent-svg" aria-hidden="true"><svg viewBox="0 0 64 64"><rect x="10" y="16" width="44" height="32" rx="3" fill="none" stroke="currentColor" stroke-width="2.2"/><path d="M10 26h44M10 38h44" stroke="currentColor" stroke-width="1.6" opacity=".4"/><g fill="currentColor"><circle cx="18" cy="21" r="2"/><circle cx="26" cy="21" r="2" class="hv2-dot"/><circle cx="38" cy="21" r="2" class="hv2-dot--2"/><circle cx="46" cy="21" r="2"/></g></svg></span>',
    wave:'<span class="hv2-accent-svg" aria-hidden="true"><svg viewBox="0 0 64 64"><g stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><path d="M12 32v6" class="hv2-wave hv2-wave--1"/><path d="M22 26v18" class="hv2-wave hv2-wave--2"/><path d="M32 18v28" class="hv2-wave hv2-wave--3"/><path d="M42 26v18" class="hv2-wave hv2-wave--4"/><path d="M52 30v10" class="hv2-wave hv2-wave--5"/></g></svg></span>',
    swatch:'<span class="hv2-accent-svg" aria-hidden="true"><svg viewBox="0 0 64 64"><g fill="none" stroke="currentColor" stroke-width="2"><circle cx="24" cy="24" r="10"/><circle cx="40" cy="24" r="10" opacity=".65"/><circle cx="32" cy="39" r="10" opacity=".4"/></g></svg></span>',
    steps:'<span class="hv2-accent-svg" aria-hidden="true"><svg viewBox="0 0 64 64"><path d="M12 48h12V36h12V24h12V12" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"/><circle cx="12" cy="48" r="3" fill="currentColor"/><circle cx="48" cy="12" r="3.4" fill="currentColor" class="hv2-ping"/></svg></span>',
    school:'<span class="hv2-accent-svg" aria-hidden="true"><svg viewBox="0 0 64 64"><path d="M32 14L54 24 32 34 10 24z" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"/><path d="M18 29v10c0 4 6 7 14 7s14-3 14-7V29" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/><path d="M54 24v14" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg></span>',
    confetti:'<span class="hv2-accent-svg" aria-hidden="true"><svg viewBox="0 0 64 64"><g stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M20 18v8"/><path d="M44 16v8" class="hv2-dot"/><path d="M32 12v6" class="hv2-dot--2"/><path d="M50 34l6 4"/><path d="M14 34l-6 4"/></g><path d="M20 34h24l-4 18H24z" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"/></svg></span>',
    play:'<span class="hv2-accent-svg" aria-hidden="true"><svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="19" fill="none" stroke="currentColor" stroke-width="2.2"/><path d="M27 23l14 9-14 9z" fill="currentColor"/></svg></span>',
    layers:'<span class="hv2-accent-svg" aria-hidden="true"><svg viewBox="0 0 64 64"><g fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"><path d="M32 14l20 9-20 9-20-9z"/><path d="M12 32l20 9 20-9" opacity=".65"/><path d="M12 41l20 9 20-9" opacity=".4"/></g></svg></span>'
  };

  var FAMILY_ACCENT = {
    'bakery-shop':'steam','cafe-menu':'steam','restaurant-menu':'plate','catering-plan':'plate',
    'appointment':'stripe','atelier':'stitch','business-practice':'seal','ledger':'ledger',
    'finance-ledger':'chart','data-ledger':'bars','document-desk':'paper','people-hub':'people',
    'career-roadmap':'steps','training':'steps','education':'school','course-grid':'layers',
    'community':'people','academic':'type','editorial':'type','creative-portfolio':'frames',
    'photo-gallery':'aperture','moodboard':'swatch','materials':'layers','blueprint':'plan',
    'landscape':'leaf','project-log':'plan','checklist':'tick','home-owner':'tick','workplace':'grid',
    'property-finder':'pin','hotel-booking':'key','retail-shop':'tag','farm-market':'leaf',
    'garage':'gear','tracking':'route','tour-route':'compass','travel-planner':'route',
    'home-service':'wrench','security-console':'shield','support-desk':'chat','care-path':'heart',
    'wellness-plan':'heart','digital-dashboard':'grid','mobile-device':'grid','creative-case':'frames',
    'event-plan':'confetti','social-wall':'grid','media-wall':'wave','music-room':'wave',
    'cinematic':'film','studio':'play','energy-system':'chart','health':'heart'
  };

  /* Niche copy: the small label on the image placeholder and the accent caption. */
  var VARIANT = {
    bakery:'Proof, warmth and a counter worth visiting',
    cafe:'A room, a roast and a reason to stay',
    restaurant:'Menu, room and the next available table',
    catering:'Menus, numbers and the run of the day',
    barber:'Chair, craft and a booking that holds',
    salon:'Care, colour and a calm appointment',
    tailor:'Fit, fabric and a considered finish',
    legal:'Scope, standing and a clear first conversation',
    finance:'Figures, deadlines and a person who answers',
    people:'Two audiences, one clear process',
    coaching:'A pathway, not a promise',
    education:'Programmes, people and admissions',
    community:'Participation, place and programme',
    library:'Reading, reference and quiet access',
    creative:'Selected work and the thinking behind it',
    photo:'Frames, coverage and usage',
    property:'Places, viewings and practical detail',
    build:'Drawings, stages and site reality',
    retail:'Range, stock and collection',
    produce:'Season, quantity and collection',
    auto:'Model, service and workshop scope',
    delivery:'Route, coverage and handover',
    travel:'Itinerary, access and arrival',
    home:'Visit, scope and safety',
    care:'Access, preparation and contact',
    software:'Capabilities, workflow and support',
    office:'Services, people and process',
    events:'Dates, numbers and the run sheet',
    studio:'Sessions, space and equipment',
    security:'Scope, process and confidentiality',
    media:'Formats, channels and cadence'
  };

  function accentFor(profile) {
    var key = FAMILY_ACCENT[profile.family] || 'grid';
    return { key:key, svg:ACCENTS[key] || ACCENTS.grid };
  }

  function variantKey(profile) {
    var f = profile.family, g = profile.group || '';
    if (/bakery/.test(f)) return 'bakery';
    if (/cafe/.test(f)) return 'cafe';
    if (/restaurant/.test(f)) return 'restaurant';
    if (/catering/.test(f)) return 'catering';
    if (/appointment/.test(f)) {
      var text = (profile.category + ' ' + profile.id + ' ' + profile.services.join(' ')).toLowerCase();
      return /barber|groom|fade|shave|cut/.test(text) ? 'barber' : 'salon';
    }
    if (/atelier/.test(f)) return 'tailor';
    if (/business-practice/.test(f)) return 'legal';
    if (/ledger|finance/.test(f)) return 'finance';
    if (/people-hub/.test(f)) return 'people';
    if (/career/.test(f)) return 'coaching';
    if (/education|course-grid|training/.test(f)) return 'education';
    if (/community/.test(f)) return 'community';
    if (/academic/.test(f)) return 'library';
    if (/creative|moodboard|editorial|media-wall|music-room|cinematic|photo-gallery/.test(f)) return 'creative';
    if (/property|hotel|workplace/.test(f)) return 'property';
    if (/blueprint|project-log|landscape|materials/.test(f)) return 'build';
    if (/retail|atelier/.test(f)) return 'retail';
    if (/farm-market/.test(f)) return 'produce';
    if (/garage|tracking|tour-route|travel/.test(f)) return 'travel';
    if (/home-service|checklist|home-owner/.test(f)) return 'home';
    if (/care-path|wellness/.test(f)) return 'care';
    if (/dashboard|mobile|case|support|security/.test(f)) return 'software';
    if (/event-plan/.test(f)) return 'events';
    if (/energy/.test(f)) return 'produce';
    return /Business|Technology/.test(g) ? 'office' : 'creative';
  }

  function esc(value) {
    return String(value == null ? '' : value).replace(/[&<>"']/g, function (c) {
      return { '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[c];
    });
  }

  function artPath(profile) { return '../assets/profile-art/' + encodeURIComponent(profile.art || 'property') + '.svg'; }

  function heroMarkup(profile) {
    var accent = accentFor(profile), variant = variantKey(profile);
    var kicker = profile.category.toUpperCase() + ' / ' + profile.city.toUpperCase();
    var caption = VARIANT[variant] || 'A considered, working website';
    var services = (profile.services || []).slice(0, 3);
    var facts = [
      ['01', services[0] || profile.category],
      ['02', services[1] || profile.city],
      ['03', profile.city]
    ];
    return '' +
      '<section class="hv2 hv2--' + variant + '" data-hero-variant="' + variant + '" data-hero-family="' + esc(profile.family) + '" aria-labelledby="profile-preview-heading">' +
        '<div class="hv2-grid">' +
          '<div class="hv2-copy">' +
            '<span class="hv2-kicker"><i aria-hidden="true"></i>' + esc(kicker) + '</span>' +
            '<h1 id="profile-preview-heading">' + esc(profile.tagline) + '</h1>' +
            '<p class="hv2-lede">' + esc(profile.bio) + '</p>' +
            '<div class="hv2-actions">' +
              '<button type="button" class="hv2-cta" data-preview-action>' + esc(profile.cta || 'Start a conversation') + '<span aria-hidden="true">→</span></button>' +
              '<a class="hv2-quiet" href="#hv2-services"><span aria-hidden="true">↓</span>See what we do</a>' +
            '</div>' +
            '<dl class="hv2-facts">' + facts.map(function (row) {
              return '<div><dt>' + esc(row[0]) + '</dt><dd>' + esc(row[1]) + '</dd></div>';
            }).join('') + '</dl>' +
          '</div>' +
          '<div class="hv2-visual">' +
            '<figure class="hv2-slot">' +
              '<div class="hv2-slot-media" role="img" aria-label="Image placeholder for ' + esc(profile.category) + ' — replace with your own photo">' +
                '<span class="hv2-ph-motif" aria-hidden="true">' + accent.svg + '</span>' +
                '<span class="hv2-slot-corner hv2-slot-corner--tl" aria-hidden="true"></span>' +
                '<span class="hv2-slot-corner hv2-slot-corner--tr" aria-hidden="true"></span>' +
                '<span class="hv2-slot-corner hv2-slot-corner--bl" aria-hidden="true"></span>' +
                '<span class="hv2-slot-corner hv2-slot-corner--br" aria-hidden="true"></span>' +
                '<span class="hv2-slot-label" aria-hidden="true">IMAGE PLACEHOLDER · REPLACE WITH YOUR PHOTO</span>' +
                '<span class="hv2-slot-ratio" aria-hidden="true">4:3 · 1600 × 1200</span>' +
              '</div>' +
              '<div class="hv2-slot-foot">' +
                '<figcaption>' + esc(caption) + '</figcaption>' +
                '<div class="hv2-mini">' +
                  '<div class="hv2-mini-slot"><span>PHOTO</span></div>' +
                  '<div><span class="hv2-mini-kicker">' + esc(profile.brand) + '</span><strong>' + esc(profile.owner) + '</strong><small>' + esc(profile.role) + '</small></div>' +
                '</div>' +
              '</div>' +
            '</figure>' +
            '<div class="hv2-accent hv2-accent--' + accent.key + '" aria-hidden="true">' + accent.svg + '</div>' +
          '</div>' +
        '</div>' +
      '</section>' +
      '<section class="hv2-body" id="hv2-services" aria-labelledby="hv2-services-title">' +
        '<div class="hv2-body-grid">' +
          '<div class="hv2-list">' +
            '<span class="hv2-kicker"><i aria-hidden="true"></i>WHAT VISITORS NEED FIRST</span>' +
            '<h2 id="hv2-services-title">The practical detail, easy to find.</h2>' +
            '<ul>' + (profile.highlights || []).slice(0, 4).map(function (item, i) {
              return '<li><span>' + String(i + 1).padStart(2, '0') + '</span><div><strong>' + esc(item) + '</strong><small>Illustrative content slot · replace with approved, current detail.</small></div><em aria-hidden="true">↗</em></li>';
            }).join('') + '</ul>' +
          '</div>' +
          '<div class="hv2-gallery" aria-label="Image placeholder examples">' +
            '<figure class="hv2-thumb hv2-thumb--wide"><span>IMAGE PLACEHOLDER</span></figure>' +
            '<figure class="hv2-thumb"><span>IMAGE PLACEHOLDER</span></figure>' +
            '<figure class="hv2-thumb"><span>IMAGE PLACEHOLDER</span></figure>' +
          '</div>' +
        '</div>' +
      '</section>';
  }

  /* Batch 1 — the first 50 concepts (all five per-industry groups run in turn). */
  var BATCH_IDS = [
    'cedarstone-realty','northline-property','formline-architects','aro-interiors','bridgepoint-buildworks',
    'kora-legal','meridia-accounting','havenbridge-finance','peoplenorth-talent','steadfast-risk',
    'motif-house','olu-frame-photo','lightwell-film','studio-tide-social','gatherwell-events',
    'kinetik-software','halo-product-labs','ifeoma-product-design','sentinel-grid','northstar-it',
    'cedarcare-family','clearview-dental','greenline-pharmacy','motionwell-physio','pulsefit-coaching',
    'saffron-bowl','common-ground-cafe','rise-crumb-bakery','table-thyme-catering','nuru-stay',
    'everyday-edit','sable-thread','aster-beauty','crown-coil','dewdrop-botanics',
    'brightsteps-academy','northstar-learning','lingua-house','mariam-academic','rooted-futures',
    'route-roam','swiftline-dispatch','autohaus-service','savanna-trails','cityline-transfers',
    'greenfields-produce','sunpath-energy','reliable-home-services','amara-career-coaching','manifold-engineering'
  ];
  var BATCH = Object.create(null);
  BATCH_IDS.forEach(function (id) { BATCH[id] = true; });

  root.PSHeroV2 = {
    batch:'batch-1',
    ids:BATCH_IDS,
    has:function (profile) { return !!(profile && BATCH[profile.id]); },
    markup:heroMarkup,
    accentFor:accentFor,
    variantKey:variantKey
  };
})(window);
