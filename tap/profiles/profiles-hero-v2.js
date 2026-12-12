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


  /* ------------------------------------------------------------- look ------
   * Each niche gets its own palette and surface treatment, so a bakery, a
   * barbershop and a law practice no longer share one neutral skin.
   */
  var LOOKS = {
    bakery:      { accent:'#B4632C', deep:'#7C3D14', paper:'#FDF7EE', card:'#FFFFFF', ink:'#241A12', muted:'#6B5949', line:'#EFE0CE' },
    cafe:        { accent:'#8A5A34', deep:'#5C3820', paper:'#FAF5EC', card:'#FFFFFF', ink:'#241B14', muted:'#6A594A', line:'#EADFD0' },
    restaurant:  { accent:'#A33A24', deep:'#6E2415', paper:'#FCF6F1', card:'#FFFFFF', ink:'#251714', muted:'#6E5A54', line:'#EEDCD4' },
    catering:    { accent:'#6E7A34', deep:'#48511C', paper:'#FAFAF2', card:'#FFFFFF', ink:'#1F2413', muted:'#5F654C', line:'#E4E6D2' },
    barber:      { accent:'#C7402F', deep:'#F0A79B', paper:'#12161A', card:'#1B2126', ink:'#F1EEEA', muted:'#A9B2B8', line:'#2B333A', mode:'dark' },
    salon:       { accent:'#A4517B', deep:'#74324F', paper:'#FDF6F9', card:'#FFFFFF', ink:'#28161F', muted:'#6E5661', line:'#F0DCE6' },
    legal:       { accent:'#1F4D3F', deep:'#123228', paper:'#F7FAF8', card:'#FFFFFF', ink:'#141E1A', muted:'#55655F', line:'#DEE7E2' },
    finance:     { accent:'#22436B', deep:'#132A47', paper:'#F6F9FC', card:'#FFFFFF', ink:'#131C27', muted:'#55646F', line:'#DCE4EC' },
    people:      { accent:'#3B4E9B', deep:'#24316B', paper:'#F7F8FD', card:'#FFFFFF', ink:'#171C2C', muted:'#5B6272', line:'#E0E3F0' },
    coaching:    { accent:'#A5601F', deep:'#74400F', paper:'#FCF8F2', card:'#FFFFFF', ink:'#231C14', muted:'#6A5D4E', line:'#EEE2D2' },
    education:   { accent:'#1D5C8C', deep:'#0F3C60', paper:'#F5F9FC', card:'#FFFFFF', ink:'#13222E', muted:'#546575', line:'#DBE6EF' },
    community:   { accent:'#B85C2E', deep:'#833B17', paper:'#FDF8F3', card:'#FFFFFF', ink:'#231913', muted:'#6B594C', line:'#F0E0D4' },
    library:     { accent:'#7A2E3A', deep:'#501A24', paper:'#FBF7F5', card:'#FFFFFF', ink:'#241417', muted:'#6B565A', line:'#EDDCDB' },
    creative:    { accent:'#6A4B9A', deep:'#4A3073', paper:'#F9F7FD', card:'#FFFFFF', ink:'#1E172B', muted:'#655C74', line:'#E6DFF1' },
    photo:       { accent:'#A9791F', deep:'#77520C', paper:'#FBF9F4', card:'#FFFFFF', ink:'#211D15', muted:'#67604F', line:'#E9E3D3' },
    property:    { accent:'#2E5B4C', deep:'#1B3C31', paper:'#F7FAF8', card:'#FFFFFF', ink:'#151D1A', muted:'#56635E', line:'#DFE7E2' },
    build:       { accent:'#3A5A70', deep:'#24404F', paper:'#F6F9FA', card:'#FFFFFF', ink:'#141F26', muted:'#556570', line:'#DCE6EB' },
    retail:      { accent:'#B4562F', deep:'#7F3617', paper:'#FCF8F4', card:'#FFFFFF', ink:'#231A14', muted:'#6A5A4F', line:'#EEE0D5' },
    produce:     { accent:'#4A7A3A', deep:'#2F5423', paper:'#F8FBF5', card:'#FFFFFF', ink:'#18220F', muted:'#5B6752', line:'#E1E9D9' },
    auto:        { accent:'#1F6A78', deep:'#114B56', paper:'#F6FAFB', card:'#FFFFFF', ink:'#13242A', muted:'#556A70', line:'#DBE7EA' },
    travel:      { accent:'#1F6A78', deep:'#114B56', paper:'#F6FAFB', card:'#FFFFFF', ink:'#13242A', muted:'#556A70', line:'#DBE7EA' },
    home:        { accent:'#A85B1E', deep:'#773B0D', paper:'#FCF8F3', card:'#FFFFFF', ink:'#231B13', muted:'#6B5C4D', line:'#EFE1D2' },
    care:        { accent:'#0F7C74', deep:'#07605A', paper:'#F4FAF9', card:'#FFFFFF', ink:'#12211F', muted:'#516661', line:'#DAE8E5' },
    software:    { accent:'#3D5BC7', deep:'#243A8F', paper:'#F6F8FE', card:'#FFFFFF', ink:'#14192B', muted:'#566078', line:'#DFE3F2' },
    events:      { accent:'#9E3F72', deep:'#712650', paper:'#FCF6FA', card:'#FFFFFF', ink:'#241521', muted:'#6C5462', line:'#EFDCE7' },
    security:    { accent:'#3C8C9C', deep:'#8FD3DF', paper:'#0F1418', card:'#181F24', ink:'#EDF2F3', muted:'#A2AFB5', line:'#28323A', mode:'dark' },
    media:       { accent:'#7A3E86', deep:'#55255F', paper:'#FBF7FC', card:'#FFFFFF', ink:'#221626', muted:'#675A6C', line:'#EADFEE' },
    film:        { accent:'#C8942F', deep:'#EFCF8A', paper:'#141416', card:'#1D1D20', ink:'#F2EFE8', muted:'#ADA79C', line:'#2B2B30', mode:'dark' },
    office:      { accent:'#37474F', deep:'#22303A', paper:'#F7F9FA', card:'#FFFFFF', ink:'#151C21', muted:'#566268', line:'#DDE5E8' }
  };

  function lookStyle(variant) {
    var look = LOOKS[variant] || LOOKS.office;
    return '--profile-accent:' + look.accent + ';--profile-accent-deep:' + look.deep +
      ';--hv2-ink:' + look.ink + ';--hv2-muted:' + look.muted + ';--hv2-paper:' + look.paper +
      ';--hv2-card:' + look.card + ';--hv2-line:' + look.line + ';';
  }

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
    var mode = (LOOKS[variant] || {}).mode || 'light';
    return '' +
      '<div class="hv2-page" data-hero-variant="' + variant + '" data-hero-mode="' + mode + '" style="' + lookStyle(variant) + '">' +
      '<section class="hv2 hv2--' + variant + '" data-hero-family="' + esc(profile.family) + '" aria-labelledby="profile-preview-heading">' +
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
                '<img src="' + esc(artPath(profile)) + '" alt="" width="800" height="520" loading="eager" decoding="async" fetchpriority="high">' +
                '<span class="hv2-ph-scrim" aria-hidden="true"></span>' +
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
      '</section>' +
      '</div>';
  }

  /* Batches — each batch mixes all ten industries so every niche ships together. */
  var BATCH_1 = [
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
  var BATCH_2 = [
    'latchkey-property-care','meridian-survey-works','fieldnote-landscapes','junction-commercial-spaces','commons-hall-workspace',
    'northbound-advisory','learnwell-business-lab','goodwork-people-ops','supplyline-advisory','clearpath-governance',
    'fieldnote-illustration','clear-sentence-studio','pocket-signal-audio','ayo-sound-house','frame-shift-motion',
    'pixel-current-web-studio','signal-field-research','cloudline-systems','pattern-foundry-data','loopwise-automation',
    'nourish-notes-nutrition','stillwater-wellbeing','clearframe-optometry','goodpaws-animal-clinic','stepwell-foot-care',
    'good-cart-kitchen','batch-and-bowl','first-light-roastery','market-basket-grocers','crumb-cloud-desserts',
    'kindred-metal-studio','sole-story-footwear','sightline-optics','morrow-scent-house','loop-latch-accessories',
    'loop-lab-academy','keynote-music-centre','little-steps-early-learning','lantern-pages-reading-room','tradecraft-skills-hub',
    'wayfarer-car-hire','brightline-detail-garage','roundtrip-tyre-wheel','move-kind-relocations','sameday-street-dispatch',
    'flowline-plumbing','bright-path-electrical','tideline-home-cleaning','joinery-grain-studio','quiet-shield-pest-care'
  ];
  var BATCH_3 = ['openhouse-styling', 'terracotta-build-supply', 'northstar-facilities', 'good-measure-inspections', 'groundwork-urban-studio', 'startwell-enterprise-desk', 'wordbridge-localisation', 'liftline-leadership-coach', 'deskwise-operations', 'field-figure-analytics', 'paper-trail-print-shop', 'open-book-press', 'lumen-room-gallery', 'gathered-day-collective', 'stillroom-product-studio', 'good-pattern-ai-lab', 'appside-care-desk', 'orbit-desk-software', 'laneways-network-co', 'fixwell-device-studio', 'saywell-speech-practice', 'mellow-hour-massage', 'slow-arc-yoga', 'nest-nurture-maternal-care', 'hearwell-audiology', 'hearthside-private-dining', 'saturday-market-lane', 'cedar-leaf-tea-room', 'tasting-table-kitchen', 'palm-house-events', 'second-story-vintage', 'trackside-activewear', 'carrywell-goods', 'little-good-things', 'form-hearth-living', 'next-page-scholarship-fund', 'good-measure-makerspace', 'imran-diallo-languages', 'first-voice-debate-club', 'riverbank-arts-centre', 'blue-current-river-trips', 'coast-city-cycle-routes', 'farther-way-trip-planning', 'city-route-charter', 'ready-roadside-auto', 'fieldmate-farm-supply', 'good-soil-seed-co', 'harvestwise-farm-advisory', 'second-loop-recovery', 'sureline-roofing'];
  var BATCH_4 = ['tideway-civil-projects', 'measurewell-cost-studio', 'city-nest-apartments', 'aperture-property-stories', 'keypath-home-finance', 'offscript-communications', 'truenorth-document-services', 'grounded-impact-advisory', 'steadydesk-business-support', 'crosscurrent-trade-advisory', 'lookbook-styling-studio', 'little-lantern-animation', 'studio-voiceworks', 'wallflower-mural-co', 'open-studio-sessions', 'common-sensor-labs', 'build-ship-academy', 'readyframe-no-code', 'privacy-by-pattern', 'lantern-arcade-studio', 'pathlight-diagnostics', 'good-measure-dietetics', 'quiet-current-spa', 'pace-restore-recovery', 'everyday-motion-ot', 'little-apron-kitchen-school', 'pressed-day-juice-bar', 'harborlight-city-hotel', 'quick-plate-dispatch', 'field-table-kitchen', 'fitting-room-bridal', 'soft-set-nail-studio', 'cedar-room-spa', 'dewdrop-botanical-co', 'crownline-braids', 'northside-youth-sports', 'cornerstone-community-library', 'new-roots-family-network', 'forward-together-mentors', 'open-door-adult-learning', 'waypoint-guest-services', 'roamlight-travel-photo', 'north-loop-motors', 'chargeway-stations', 'maproom-city-walks', 'leaf-ledger-garden-care', 'lockstep-home-security', 'readycurrent-power-systems', 'clearwell-water-solutions', 'anchorpoint-research-practice'];
  var BATCHES = { 'batch-1':BATCH_1, 'batch-2':BATCH_2, 'batch-3':BATCH_3, 'batch-4':BATCH_4 };
  var BATCH = Object.create(null);
  [BATCH_1,BATCH_2,BATCH_3,BATCH_4].forEach(function (list) { list.forEach(function (id) { BATCH[id] = true; }); });


  /* ------------------------------------------------------- secondary pages --
   * Services, sections and team reuse the niche look, the same rhythm and the
   * same placeholder language as the hero, so a profile reads as one site.
   */
  var PAGE_COPY = {
    bakery:{ services:['BAKERY MENU / SAMPLE','What is on the counter','Bakes, celebration orders and the lead times that matter.'],
             sections:['THE SHOP / SAMPLE','A counter worth the trip','Photography of the bakes, the room and the people who make them.'],
             team:['THE BAKERS / SAMPLE','Who is behind the counter','Real names and roles only, with each person’s consent.'] },
    default:{ services:['WHAT WE DO / SAMPLE','The work, in plain language','Scope, options and the next step, without the sales fog.'],
              sections:['SECTIONS / SAMPLE','The detail visitors look for','Practical content slots that replace with approved copy and photos.'],
              team:['PEOPLE / SAMPLE','The people behind the work','Fictional profiles only; add real staff details with permission.'] }
  };

  function pageCopy(profile, page) {
    var set = PAGE_COPY[variantKey(profile)] || PAGE_COPY.default;
    return (set && set[page]) || PAGE_COPY.default[page];
  }

  function placeholderFigure(className, label) {
    return '<figure class="hv2-sec-slot ' + (className || '') + '"><span class="hv2-sec-slot-frame" aria-hidden="true"></span>' +
      '<figcaption>' + esc(label || 'IMAGE PLACEHOLDER') + '</figcaption></figure>';
  }

  function secondaryMarkup(profile, page) {
    var variant = variantKey(profile), look = LOOKS[variant] || LOOKS.office;
    var copy = pageCopy(profile, page);
    var mode = look.mode || 'light';
    var cta = page === 'team' ? 'Ask about this profile' : (profile.cta || 'Start a conversation');
    var head = '<header class="hv2-sec-head">' +
        '<span class="hv2-kicker"><i aria-hidden="true"></i>' + esc(copy[0]) + '</span>' +
        '<h1 id="profile-preview-heading">' + esc(copy[1]) + '</h1>' +
        '<p>' + esc(copy[2]) + '</p>' +
        '<div class="hv2-sec-actions">' +
          '<button type="button" class="hv2-cta" data-preview-action>' + esc(cta) + '<span aria-hidden="true">→</span></button>' +
          '<span class="hv2-sec-brand">' + esc(profile.brand) + ' · ' + esc(profile.city) + '</span>' +
        '</div>' +
      '</header>';

    var body = '';
    if (page === 'services') {
      var services = profile.services || [];
      body = '<div class="hv2-sec-split">' +
          '<div class="hv2-sec-list">' + services.map(function (item, i) {
            return '<article class="hv2-sec-row"><span class="hv2-sec-num">' + String(i + 1).padStart(2, '0') + '</span>' +
              '<div><strong>' + esc(item) + '</strong><small>Sample detail · add scope, price or duration and what to confirm before booking.</small></div>' +
              '<span class="hv2-sec-badge">' + (i === 0 ? 'DETAIL' : 'SAMPLE') + '</span></article>';
          }).join('') + '</div>' +
        '<div class="hv2-sec-media">' +
          placeholderFigure('', 'IMAGE PLACEHOLDER · 1600 × 1200') +
          '<div class="hv2-sec-note"><strong>' + esc(profile.brand) + '</strong><p>' + esc(profile.note || 'Replace these prompts with approved details, current pricing and clear contact instructions.') + '</p></div>' +
        '</div>' +
      '</div>';
    } else if (page === 'sections') {
      var highlights = profile.highlights || [];
      body = '<div class="hv2-sec-grid">' + highlights.map(function (item, i) {
          return '<article class="hv2-sec-card"><span class="hv2-sec-card-num">' + String(i + 1).padStart(2, '0') + '</span>' +
            '<h2>' + esc(item) + '</h2><p>Illustrative content slot · replace with approved, current detail and a photograph.</p>' +
            '<span class="hv2-sec-card-bar" aria-hidden="true"></span></article>';
        }).join('') +
        '<figure class="hv2-sec-gallery">' + placeholderFigure('', 'IMAGE PLACEHOLDER') + '</figure>' +
      '</div>';
    } else {
      var people = [[profile.owner, profile.role]].concat(profile.team || []);
      body = '<div class="hv2-sec-people">' + people.map(function (person, i) {
          return '<article class="hv2-sec-person"><span class="hv2-sec-avatar" role="img" aria-label="Photo placeholder for ' + esc(person[0]) + '">' +
            '<b aria-hidden="true">' + esc(String(person[0]).split(/\s+/).map(function (w) { return w.charAt(0); }).slice(0, 2).join('').toUpperCase()) + '</b>' +
            '<i aria-hidden="true">PHOTO</i></span>' +
            '<div><strong>' + esc(person[0]) + '</strong><small>' + esc(person[1]) + (i === 0 ? ' · owner profile' : '') + '</small></div></article>';
        }).join('') + '</div>' +
        '<p class="hv2-sec-caveat">Fictional people and roles for this demonstration. Add real staff details only with their permission.</p>';
    }

    return '<div class="hv2-page" data-hero-variant="' + variant + '" data-hero-mode="' + mode + '" style="' + lookStyle(variant) + '">' +
        '<div class="hv2-sec hv2-sec--' + page + '">' + head + body +
          '<footer class="hv2-sec-foot"><span>' + esc(profile.category.toUpperCase()) + ' / ' + esc(profile.city.toUpperCase()) + '</span><span>FICTIONAL SAMPLE · PIXEL STUDIOS</span></footer>' +
        '</div>' +
      '</div>';
  }

  root.PSHeroV2 = {
    batches:BATCHES,
    ids:BATCH_1.concat(BATCH_2,BATCH_3,BATCH_4),
    has:function (profile) { return !!(profile && BATCH[profile.id]); },
    markup:heroMarkup,
    secondary:secondaryMarkup,
    accentFor:accentFor,
    variantKey:variantKey
  };
})(window);
