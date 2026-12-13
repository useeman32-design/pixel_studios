/* ============================================================================
 * PIXEL STUDIOS · the studio store
 * ----------------------------------------------------------------------------
 * The landing page's whole ordering flow lives in this one file:
 *
 *   1. Every service row says "View" and opens that service's sample room.
 *   2. Every sample has its own Add button — including a Custom direction,
 *      which sits first in every list.
 *   3. Adding an item opens a brief sheet with the questions that service
 *      actually needs (a logo asks for a brand name and colours, a run of
 *      mugs asks for a quantity and a one-colour or full-colour print).
 *   4. The cart collects the briefs; checkout asks for the customer once and
 *      posts the whole thing to /api/order, which writes it into the
 *      dashboard and emails it to the studio.
 *   5. A success card shows the order number, says the team will be in touch,
 *      and offers WhatsApp as an optional second step.
 *
 * Everything is progressive: if the API is unreachable the brief still opens
 * a WhatsApp message so an enquiry is never lost.
 * ==========================================================================*/

(function () {
  'use strict';

  var STORE_KEY = 'ps_cart_v2';
  var CATALOG = window.PixelStudiosCatalog || {};
  var API = window.PixelAPI;
  var CART = window.PixelCart || null;
  var WHATSAPP = '2349031528732';

  /* ------------------------------------------------------------------ util -- */
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[c];
    });
  }
  function money(n) { return '₦' + Number(n).toLocaleString('en-NG'); }
  function $(sel, root) { return (root || document).querySelector(sel); }
  function $all(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  function uid() { return 'c' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }

  /* ------------------------------------------------------------- the cart -- */
  var cart = [];

  function read() {
    if (CART) { cart = CART.items(); return cart; }
    try {
      var raw = JSON.parse(localStorage.getItem(STORE_KEY) || '[]');
      cart = Array.isArray(raw) ? raw.filter(function (l) { return l && CATALOG[l.service]; }) : [];
    } catch (e) { cart = []; }
    return cart;
  }
  function write() {
    if (!CART) {
      try { localStorage.setItem(STORE_KEY, JSON.stringify(cart)); } catch (e) { /* this page still works */ }
    }
    paint();
    try {
      window.dispatchEvent(new CustomEvent('pixelstudios:cartchange', { detail: { items: cart } }));
    } catch (e) { /* optional integration */ }
  }
  function add(line) {
    if (CART) { CART.add(line); cart = CART.items(); write(); return; }
    cart.push(line);
    write();
  }
  function remove(id) {
    if (CART) { CART.remove(id); cart = CART.items(); write(); return; }
    cart = cart.filter(function (l) { return l.id !== id; });
    write();
  }

  /* --------------------------------------------------------- brief sheets -- */
  /* The questions each service asks. `key` becomes the label in the order
     email and the answers column in the dashboard. */
  var BRIEF = {
    'design': [
      { key:'business', label:'Business or brand name', type:'text', required:true, placeholder:'e.g. Okafor & Co.' },
      { key:'describe', label:'What are you building?', type:'textarea', required:true, rows:3, placeholder:'What the business does, who it serves, anything we should know.' },
      { key:'colours', label:'Preferred colours', type:'text', placeholder:'e.g. deep green and brass, or open to suggestion' },
      { key:'style', label:'Styles you are drawn to', type:'chips', options:['Restrained','Bold','Editorial','Warm','Geometric','Hand-made','Open to ideas'] },
      { key:'files', label:'Anything to attach later?', type:'text', placeholder:'Existing logo, photos, reference links — you can send these after we reply.' }
    ],
    'print': [
      { key:'business', label:'Business or brand name', type:'text', required:true },
      { key:'quantity', label:'Quantity', type:'text', required:true, placeholder:'e.g. 200 copies, 500 units' },
      { key:'size', label:'Size and finish', type:'text', placeholder:'e.g. A5 double-sided, 420gsm matte' },
      { key:'colours', label:'Colours', type:'text', placeholder:'Brand colours, or send them later' },
      { key:'artwork', label:'Do you have artwork?', type:'chips', options:['Yes, ready to print','Needs a small edit','Design it for me'] },
      { key:'deadline', label:'Needed by', type:'text', placeholder:'e.g. 12 October' }
    ],
    'smart': [
      { key:'business', label:'Business or brand name', type:'text', required:true },
      { key:'name', label:'Name printed on the card', type:'text', required:true, placeholder:'Exactly as it should appear' },
      { key:'role', label:'Role or title', type:'text', placeholder:'e.g. Principal Consultant' },
      { key:'destination', label:'Where should the tap go?', type:'chips', options:['My profile page','WhatsApp','Website','Instagram','A menu','Something else'] },
      { key:'material', label:'Card and finish', type:'chips', options:['Cardstock','Matte PVC','Gloss PVC','Wood','Metal','Help me choose'] },
      { key:'quantity', label:'How many cards?', type:'text', placeholder:'e.g. 2 cards, or 25 for a team' },
      { key:'colours', label:'Colours on the card', type:'text', placeholder:'e.g. black with gold edge' },
      { key:'photo', label:'Photo for the card?', type:'text', placeholder:'Send a portrait after we reply — we place it for you.' }
    ],
    'profile': [
      { key:'business', label:'Business or brand name', type:'text', required:true },
      { key:'name', label:'Name shown on the profile', type:'text', required:true },
      { key:'role', label:'What you do', type:'text', placeholder:'e.g. Interior designer, Abuja' },
      { key:'sections', label:'What should the page hold?', type:'checks', options:['About','Services','Gallery','Prices','WhatsApp button','Testimonials','Opening hours','Booking form'] },
      { key:'look', label:'How should it feel?', type:'chips', options:['Quiet and editorial','Warm and personal','Bold and modern','Luxury and dark','Match my brand'] },
      { key:'photos', label:'Photos you will add', type:'text', placeholder:'How many, and of what? Send them after we reply.' }
    ],
    'web': [
      { key:'business', label:'Business name', type:'text', required:true },
      { key:'goal', label:'What should the site do?', type:'textarea', required:true, rows:3, placeholder:'Get enquiries, sell products, show work, book appointments…' },
      { key:'pages', label:'Pages you expect', type:'text', placeholder:'e.g. Home, About, Services, Gallery, Contact' },
      { key:'domain', label:'Domain', type:'text', placeholder:'Already have one, or need us to buy it?' },
      { key:'extras', label:'Anything else', type:'checks', options:['Online payments','Booking','Blog','Live chat','Multi-language','Dashboard for staff'] },
      { key:'deadline', label:'When should it launch?', type:'text' }
    ],
    'custom': [
      { key:'business', label:'Business or brand name', type:'text', required:true },
      { key:'describe', label:'Describe your design', type:'textarea', required:true, rows:4, placeholder:'What it is, what it must do, what you already have, and anything you have seen that you like.' },
      { key:'quantity', label:'Quantity, if it applies', type:'text', placeholder:'Leave blank for a one-off design' },
      { key:'budget', label:'Budget range', type:'chips', options:['Under ₦25,000','₦25,000 – ₦100,000','₦100,000 – ₦300,000','Above ₦300,000','Not sure yet'] },
      { key:'deadline', label:'Needed by', type:'text', placeholder:'A date, or "no rush"' }
    ]
  };

  var STUDIO_BRIEF = { 'Design Studio':'design', 'Print Studio':'print', 'Smart Card Studio':'smart',
                       'Mobile & Web Studio':'web', 'Digital Studio':'profile' };

  /* Extra questions only one product needs. Keys match the shared brief so a
     shared question is never asked twice. */
  var PRODUCT_FIELDS = {
    'logo-design': [
      ['wordmarkType', 'Wordmark, monogram or emblem?', 'chips', ['Wordmark','Monogram','Emblem','Abstract mark','Open to ideas']]
    ],
    'brand-identity': [
      ['scope', 'How far should the identity go?', 'checks', ['Logo','Colours','Typography','Packaging','Signage','Social templates']]
    ],
    'digital-menu': [
      ['menuSize', 'How many menu items?', 'text', null, 'e.g. 24 dishes across 4 sections'],
      ['qr', 'Do you need the QR table cards printed?', 'chips', ['Yes, printed cards','Yes, but I will print them','No, page only']]
    ],
    'business-cards': [['nameTitle', 'Name and title as printed', 'text', null, 'e.g. Adaeze Obi — Principal Partner']],
    'flyers-posters': [['headline', 'Main headline or message', 'text', null, 'The one line people must read']],
    'stickers-labels': [['shape', 'Shape', 'chips', ['Round','Square','Rectangle','Die-cut to my logo','Not sure']]],
    'invitation-cards': [['event', 'What is the occasion?', 'text', null, 'e.g. wedding, launch, award night']],
    'tshirts-merch': [['sizes', 'Size breakdown', 'text', null, 'e.g. 20 × M, 30 × L, 10 × XL']],
    'custom-mugs': [['print', 'Print coverage', 'chips', ['One side','Full wrap','Inside handle + one side']]],
    'packaging-boxes': [['product', 'What goes inside?', 'text', null, 'Product, dimensions and weight']],
    'exercise-books': [['pages', 'Pages per book', 'chips', ['40','60','80','100','Other']]],
    'memo-pads': [['sheets', 'Sheets per pad', 'chips', ['50','100','Carbonless 50']]],
    'key-holders': [['type', 'Holder type', 'chips', ['Card style','Leather fob','Acrylic block','Metal']]],
    'cloth-labels-tags': [['type', 'What do you need?', 'checks', ['Woven labels','Printed hang tags','Care labels','Size tags']]],
    'face-cap-printing': [['method', 'Print method', 'chips', ['Embroidery','Printed','Heat transfer']]],
    'badges': [['type', 'Badge type', 'chips', ['Pin badge','Button badge','Lanyard card']]],
    'political-posters': [['office', 'Candidate and office', 'text', null, 'Name, position and constituency']],
    'banners-large-format': [['size', 'Size', 'text', null, 'e.g. 2m × 1m flex, or a roll-up stand']],
    'direct-smart-card': [
      ['cardType', 'Card stock', 'chips', ['Cardstock','Matte PVC','Gloss PVC','Wood','Metal']],
      ['link', 'Where should the tap go?', 'text', null, 'Paste the link, or describe it']
    ],
    'premium-portfolio-card': [
      ['cardType', 'Card stock', 'chips', ['Cardstock','Matte PVC','Gloss PVC','Metal']],
      ['colours', 'Card colours', 'text', null, 'e.g. black with gold edge printing']
    ],
    'digital-business-profile': [
      ['name', 'Name on the profile', 'text', null, 'Exactly as it should appear'],
      ['sections', 'What should the page hold?', 'checks', ['About','Services','Gallery','Prices','WhatsApp button','Testimonials','Booking form']],
      ['photos', 'Photos you will add', 'text', null, 'How many, and of what?']
    ],
    'business-websites': [['pages', 'Pages you expect', 'text', null, 'e.g. Home, About, Services, Contact']],
    'ecommerce-stores': [
      ['products', 'How many products?', 'text', null, 'e.g. 40 products across 6 categories'],
      ['payment', 'How will people pay?', 'chips', ['Paystack','Flutterwave','WhatsApp order','Bank transfer','Not sure yet']]
    ],
    'mobile-apps': [
      ['platforms', 'Platforms', 'chips', ['iOS and Android','Android only','iOS only','Web app first']],
      ['features', 'Must-have features', 'text', null, 'e.g. accounts, payments, push notifications']
    ],
    'business-systems': [
      ['system', 'What should it run?', 'text', null, 'School, clinic, inventory, POS, HR…'],
      ['users', 'How many staff accounts?', 'text', null, 'e.g. 6 users, 2 admins']
    ]
  };

  function briefFor(service) {
    var p = CATALOG[service] || {};
    var kind = p.kind;
    var group = STUDIO_BRIEF[p.studio] || 'design';
    if (kind === 'nfc' || kind === 'card' && p.studio === 'Smart Card Studio') group = 'smart';
    if (kind === 'profile') group = 'profile';
    if (kind === 'web' || kind === 'shop' || kind === 'device' || kind === 'dashboard') group = 'web';
    if (kind === 'menu') group = 'design';
    return BRIEF[group] || BRIEF.design;
  }

  /* ------------------------------------------------------- sample records -- */
  /* The Custom direction is first in every room, by rule. */
  function customSample(product) {
    return {
      custom: true,
      name: 'Custom direction',
      detail: 'Your own idea, drawn by the studio. Tell us what you have in mind and we will come back with a scope, a price and a timeline.',
      tag: 'CUSTOM BRIEF'
    };
  }

  function samplesFor(product) {
    var list = (product.samples || []).map(function (s) {
      return { custom: false, name: s[0], detail: s[1], mood: s[2] };
    });
    return [customSample(product)].concat(list);
  }

  function paletteFor(product) {
    return (product.palette || ['noir', 'ivory', 'clay']).slice(0, 3);
  }

  /* --------------------------------------------------------------- render -- */
  var dialog, inflight = false;

  function artFor(product, index, sample) {
    var art = window.PixelSampleArt;
    if (!art) return '';
    var copy = {
      title: sample.custom ? (product.title.split(' ')[0] === 'Logo' ? 'Yours here' : 'Your brief') : sample.name,
      sub: sample.custom ? 'Built from your own brief' : (customName(product) ? product.shortSub || 'A Pixel Studios direction' : ''),
      tag: sample.custom ? 'CUSTOM' : (product.title.split(' ')[0] + ' / 0' + index)
    };
    var palettes = paletteFor(product);
    var idx = sample.custom ? 0 : index;
    var svg = art.art(product.kind, idx, copy).svg;
    /* Re-tint to the product's palette where one is declared. */
    return svg;
  }

  function customName(product) { return product.title; }

  function initials(text) {
    return String(text || '').split(/\s+/).filter(Boolean).slice(0, 2).map(function (w) { return w.charAt(0).toUpperCase(); }).join('') || 'PS';
  }

  function starIcon() {
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3.5 14 9l5.8.3-4.5 3.7 1.6 5.6-4.9-3.2-4.9 3.2 1.6-5.6L4.2 9.3 10 9z"/></svg>';
  }

  /* Resolved on every call: the store is loaded before the markup is parsed on
     some pages, so a captured node would be null. */
  function room() {
    if (!dialog || !document.contains(dialog)) dialog = document.getElementById('productSampleDialog');
    return dialog;
  }

  function renderRoom(service) {
    var product = CATALOG[service];
    var dialog = room();
    if (!product || !dialog) return;

    var body = $('#sampleRoomBody', dialog);
    var samples = samplesFor(product);
    var studioKey = product.studio;

    var cards = samples.map(function (sample, i) {
      var inCart = cart.some(function (l) { return l.service === service && l.sample === sample.name; });
      return '' +
        '<article class="sr-card' + (sample.custom ? ' sr-card--custom' : '') + '" data-sample="' + esc(sample.name) + '">' +
          '<div class="sr-art">' + (sample.custom ? customArt(product) : artFor(product, i - 1, sample)) + '</div>' +
          '<div class="sr-meta">' +
            '<div class="sr-meta-top">' +
              '<span class="sr-tag">' + (sample.custom ? '<i aria-hidden="true">✎</i> Custom' : 'Direction 0' + i) + '</span>' +
              (sample.custom ? '<span class="sr-badge">Your idea</span>' : '') +
            '</div>' +
            '<h4>' + esc(sample.name) + '</h4>' +
            '<p>' + esc(sample.detail) + '</p>' +
            '<button class="sr-add" type="button" data-add-sample="' + esc(service) + '" data-sample-name="' + esc(sample.name) + '"' +
              (inCart ? ' data-in-cart="1"' : '') + '>' +
              '<span aria-hidden="true">' + (inCart ? '✓' : '+') + '</span>' + (inCart ? 'In your cart — edit' : 'Add this direction') +
            '</button>' +
          '</div>' +
        '</article>';
    }).join('');

    /* Options block */
    var opts = (product.options || []).map(function (o) { return '<span>' + esc(o) + '</span>'; }).join('');
    var q = briefFor(service).slice(0, 5).map(function (f) { return '<li>' + esc(f.label) + '</li>'; }).join('');

    body.innerHTML =
      '<div class="sr-head">' +
        '<div class="sr-head-copy">' +
          '<span class="sr-eyebrow">' + esc(studioKey) + ' · sample room</span>' +
          '<h2 id="sampleRoomTitle">' + esc(product.title) + '</h2>' +
          '<p>' + esc(product.description) + '</p>' +
        '</div>' +
        '<div class="sr-head-side">' +
          '<span class="sr-price">' + esc(product.price) + '</span>' +
          '<span class="sr-count" id="sampleRoomCount">' + samples.length + ' directions</span>' +
        '</div>' +
      '</div>' +
      '<div class="sr-note"><strong>Concept previews.</strong> These are design directions drawn by the studio, not claims of past client work. Final artwork, materials, quantity and turnaround are confirmed in your brief.</div>' +
      (isSmart(product) ? card3dMarkup(product) : '') +
      '<div class="sr-grid">' + cards + '</div>' +
      '<div class="sr-foot">' +
        '<section class="sr-panel">' +
          '<span class="sr-eyebrow">What the studio covers</span>' +
          '<ul class="sr-includes">' + (product.options || []).map(function (o) { return '<li><span aria-hidden="true">✓</span>' + esc(o) + '</li>'; }).join('') + '</ul>' +
        '</section>' +
        '<section class="sr-panel">' +
          '<span class="sr-eyebrow">What we will ask you</span>' +
          '<ol class="sr-asks">' + q + '</ol>' +
          '<p class="sr-hint">Adding a direction opens a short brief. Nothing is charged on this page.</p>' +
        '</section>' +
      '</div>';
  }

  /* The Custom card: a blank canvas with a brief prompt, deliberately quiet so
     it reads as "space for your idea" rather than "missing artwork". */
  function customArt(product) {
    return '' +
      '<div class="sr-custom-art">' +
        '<span class="sr-custom-grid" aria-hidden="true"></span>' +
        '<div class="sr-custom-inner">' +
          '<span class="sr-custom-mark" aria-hidden="true">' + starIcon() + '</span>' +
          '<strong>Nothing here yet —<br>because it is your idea.</strong>' +
          '<small>Describe it in the brief. We reply with a scope, a price and a date.</small>' +
        '</div>' +
        '<svg class="sr-custom-corner" viewBox="0 0 40 40" aria-hidden="true"><path d="M0 40V0h40" fill="none" stroke="currentColor" stroke-width="1.4" stroke-dasharray="4 5"/></svg>' +
      '</div>';
  }

  /* ------------------------------------------------------- 3D card block -- */
  function isSmart(product) {
    return product.kind === 'nfc' || product.kind === 'profile' && product.studio === 'Smart Card Studio';
  }

  var CARD_STATE = { flip: 0, rx: -8, ry: -22, palette: 'ink', name: 'Amina Bello', role: 'Founder · Aurelia Homes', product: null };

  function card3dMarkup(product) {
    CARD_STATE.product = product;
    var colours = ['ink', 'ivory', 'ocean'];
    CARD_STATE.palette = colours[0];
    return '' +
      '<section class="card3d-block" data-card3d>' +
        '<div class="card3d-copy">' +
          '<span class="sr-eyebrow">Hold it in your hand · front and back</span>' +
          '<h3>Turn the card over.</h3>' +
          '<p>This is the card as it is printed — same stock, same edges, both faces. Drag it, flip it, and change the colourway before you add it to your brief.</p>' +
          '<div class="card3d-controls">' +
            '<label class="card3d-field"><span>Name on the card</span><input type="text" data-card3d-name value="' + esc(CARD_STATE.name) + '" maxlength="26" autocomplete="off"></label>' +
            '<label class="card3d-field"><span>Role or business</span><input type="text" data-card3d-role value="' + esc(CARD_STATE.role) + '" maxlength="34" autocomplete="off"></label>' +
            '<div class="card3d-row">' +
              '<button class="card3d-flip" type="button" data-card3d-flip><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 12a9 9 0 0 1 15.5-6.2L21 8"/><path d="M21 4v4h-4"/><path d="M21 12a9 9 0 0 1-15.5 6.2L3 16"/><path d="M3 20v-4h4"/></svg> Flip to the back</button>' +
              '<div class="card3d-swatches" role="group" aria-label="Card colourway">' +
                colours.map(function (c) {
                  return '<button type="button" class="card3d-swatch" data-card3d-colour="' + c + '" aria-label="' + c + ' colourway"' + (c === CARD_STATE.palette ? ' aria-pressed="true"' : ' aria-pressed="false"') + '><i class="sw sw--' + c + '"></i></button>';
                }).join('') +
              '</div>' +
            '</div>' +
            '<p class="card3d-hint">Drag the card to turn it. The print is confirmed in your brief.</p>' +
          '</div>' +
        '</div>' +
        '<div class="card3d-stage" data-card3d-stage>' +
          '<div class="card3d-shadow" aria-hidden="true"></div>' +
          '<div class="card3d" data-card3d-obj role="img" aria-label="3D preview of the smart card, front and back">' +
            '<div class="card3d-face card3d-face--front" data-card3d-front></div>' +
            '<div class="card3d-face card3d-face--back" data-card3d-back></div>' +
          '</div>' +
        '</div>' +
      '</section>';
  }

  function paintCard() {
    var front = document.querySelector('[data-card3d-front]');
    var back = document.querySelector('[data-card3d-back]');
    var obj = document.querySelector('[data-card3d-obj]');
    if (!front || !back || !window.PixelSampleArt || !CARD_STATE.product) return;
    var f = window.PixelSampleArt.faces(CARD_STATE.palette, {
      title: CARD_STATE.product.title.replace(' Premium Portfolio Card', '').replace('Direct Smart Card', 'Smart Card') || 'Pixel Studios',
      name: CARD_STATE.name || 'Your Name',
      role: CARD_STATE.role || 'Tap or scan to open my profile'
    });
    front.innerHTML = f.front;
    back.innerHTML = f.back;
    if (obj) {
      obj.style.transform = 'rotateX(' + CARD_STATE.rx + 'deg) rotateY(' + (CARD_STATE.ry + CARD_STATE.flip * 180) + 'deg)';
    }
    var flipBtn = document.querySelector('[data-card3d-flip]');
    if (flipBtn) {
      flipBtn.innerHTML = CARD_STATE.flip
        ? '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 12a9 9 0 0 1 15.5-6.2L21 8"/><path d="M21 4v4h-4"/><path d="M21 12a9 9 0 0 1-15.5 6.2L3 16"/><path d="M3 20v-4h4"/></svg> Back to the front'
        : '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 12a9 9 0 0 1 15.5-6.2L21 8"/><path d="M21 4v4h-4"/><path d="M21 12a9 9 0 0 1-15.5 6.2L3 16"/><path d="M3 20v-4h4"/></svg> Flip to the back';
    }
  }

  function wireCard3d() {
    if (!document.querySelector('[data-card3d]')) return;
    var stage = document.querySelector('[data-card3d-stage]');
    var obj = document.querySelector('[data-card3d-obj]');

    paintCard();

    document.querySelectorAll('[data-card3d-colour]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        CARD_STATE.palette = btn.getAttribute('data-card3d-colour');
        document.querySelectorAll('[data-card3d-colour]').forEach(function (b) {
          b.setAttribute('aria-pressed', b === btn ? 'true' : 'false');
        });
        paintCard();
      });
    });
    var flip = document.querySelector('[data-card3d-flip]');
    if (flip) flip.addEventListener('click', function () {
      CARD_STATE.flip = CARD_STATE.flip ? 0 : 1;
      if (obj) obj.classList.add('is-settling');
      paintCard();
      window.setTimeout(function () { if (obj) obj.classList.remove('is-settling'); }, 800);
    });

    [['name', '[data-card3d-name]'], ['role', '[data-card3d-role]']].forEach(function (pair) {
      var el = document.querySelector(pair[1]);
      if (!el) return;
      el.addEventListener('input', function () {
        CARD_STATE[pair[0]] = el.value;
        paintCard();
      });
    });

    /* Drag to turn. Pointer events cover mouse, pen and touch. */
    if (stage) {
      var dragging = false, sx = 0, sy = 0, baseX = 0, baseY = 0;
      stage.addEventListener('pointerdown', function (e) {
        dragging = true;
        sx = e.clientX; sy = e.clientY;
        baseX = CARD_STATE.rx; baseY = CARD_STATE.ry;
        stage.classList.add('is-dragging');
        if (obj) obj.classList.add('is-settling');
        if (stage.setPointerCapture) { try { stage.setPointerCapture(e.pointerId); } catch (err) {} }
        e.preventDefault();
      });
      stage.addEventListener('pointermove', function (e) {
        if (!dragging) return;
        CARD_STATE.ry = baseY + (e.clientX - sx) * 0.45;
        CARD_STATE.rx = Math.max(-32, Math.min(32, baseX - (e.clientY - sy) * 0.28));
        paintCard();
      });
      var stop = function () {
        dragging = false;
        stage.classList.remove('is-dragging');
        if (obj) obj.classList.remove('is-settling');
      };
      stage.addEventListener('pointerup', stop);
      stage.addEventListener('pointercancel', stop);
      stage.addEventListener('pointerleave', stop);
    }
  }

  /* ---------------------------------------------------------- open / close -- */
  var currentService = null;
  var lastOpener = null;

  function openRoom(service, opener) {
    var product = CATALOG[service];
    var dialog = room();
    if (!product || !dialog) return;
    ensureInit();
    currentService = service;
    lastOpener = opener || document.activeElement;
    renderRoom(service);
    if (typeof dialog.showModal === 'function') { if (!dialog.open) dialog.showModal(); }
    else dialog.setAttribute('open', 'open');
    document.body.classList.add('store-open');
    var body = $('#sampleRoomBody', dialog);
    if (body) body.scrollTop = 0;
    wireCard3d();
    window.setTimeout(function () {
      var back = dialog.querySelector('[data-close-product-sample]');
      if (back) back.focus();
    }, 30);
  }
  function closeRoom() {
    if (!dialog) return;
    if (typeof dialog.close === 'function' && dialog.open) dialog.close();
    else dialog.removeAttribute('open');
    document.body.classList.remove('store-open');
  }

  /* --------------------------------------------------------- brief sheet -- */
  var sheet = { service: null, sample: null, answers: {} };

  function openBrief(service, sampleName) {
    var product = CATALOG[service];
    if (!product) return;
    sheet.service = service;
    sheet.sample = sampleName;
    sheet.answers = {};

    /* Prefill from an existing line for this direction, so "edit" really edits. */
    var existing = cart.filter(function (l) { return l.service === service && l.sample === sampleName; })[0];
    if (existing) sheet.answers = Object.assign({}, existing.answers);

    var isCustom = !sampleName || sampleName === 'Custom direction';
    var fields = isCustom ? BRIEF.custom : briefFor(service);
    var productFields = ((PRODUCT_FIELDS[service] || [])).map(function (f) {
      return { key: f[0], label: f[1], type: f[2] || 'text', options: f[3] || null, placeholder: f[4] || '' };
    });
    /* Product-specific extras come first — they are the questions only this
       product needs — then the shared set, de-duplicated by key. */
    var seen = {};
    var all = productFields.concat(fields).filter(function (f) {
      if (seen[f.key]) return false;
      seen[f.key] = 1;
      return true;
    });

    sheet.fields = all;

    var backdrop = document.getElementById('briefBackdrop');
    var body = document.getElementById('briefBody');
    if (!backdrop || !body) return;

    var title = isCustom ? 'Tell us your idea' : sampleName;
    body.innerHTML =
      '<header class="brief-head">' +
        '<div>' +
          '<span class="sr-eyebrow">' + esc(product.title) + (isCustom ? ' · custom brief' : ' · ' + esc(sampleName)) + '</span>' +
          '<h2 id="briefTitle">' + (isCustom ? 'Describe the design you want' : 'A few details for this direction') + '</h2>' +
          '<p>' + (isCustom
            ? 'The more specific you are, the more accurate our first reply will be. This is what the studio actually reads.'
            : 'These answers go straight to the studio with your order. You can add more later — nothing here is binding.') + '</p>' +
        '</div>' +
        '<button class="brief-close" type="button" data-close-brief aria-label="Close">×</button>' +
      '</header>' +
      '<form class="brief-form" id="briefForm" novalidate>' +
        all.map(function (f, i) { return fieldMarkup(f, i, sheet.answers); }).join('') +
        '<label class="brief-field"><span>Anything else we should know?</span><textarea name="__notes" rows="2" placeholder="Timelines, constraints, references…"></textarea></label>' +
        '<div class="brief-actions">' +
          '<button class="btn btn-primary" type="submit"><span aria-hidden="true">+</span> Add to cart · ' + esc(product.price) + '</button>' +
          '<button class="btn brief-cancel" type="button" data-close-brief>Cancel</button>' +
        '</div>' +
        '<p class="brief-fine">No payment now. We confirm scope and price before any work starts.</p>' +
      '</form>';

    if (existing) {
      var note = body.querySelector('[name="__notes"]');
      if (note) note.value = existing.notes || '';
    }

    backdrop.hidden = false;
    /* A plain fixed overlay can end up behind an open <dialog>; promoting the
       sheet to the top layer guarantees it appears over the sample room. */
    try {
      if (backdrop.showPopover && !backdrop.matches(':popover-open')) backdrop.showPopover();
    } catch (e) { /* older browsers keep the z-index path */ }
    requestAnimationFrame(function () { backdrop.classList.add('is-open'); });
    document.body.classList.add('sheet-open');
    var first = body.querySelector('input, textarea, select');
    if (first) window.setTimeout(function () { first.focus(); }, 120);
  }

  function fieldMarkup(f, i, answers) {
    var val = answers && answers[f.key] != null ? answers[f.key] : '';
    var req = f.required ? ' <em>required</em>' : '';
    var head = '<span>' + esc(f.label) + req + '</span>';
    if (f.type === 'textarea') {
      return '<label class="brief-field">' + head + '<textarea name="' + esc(f.key) + '" rows="' + (f.rows || 3) + '"' +
        (f.required ? ' required' : '') + ' placeholder="' + esc(f.placeholder || '') + '">' + esc(val) + '</textarea></label>';
    }
    if (f.type === 'chips') {
      return '<fieldset class="brief-field brief-chips"><legend>' + esc(f.label) + req + '</legend><div class="chip-wrap">' +
        (f.options || []).map(function (o) {
          var on = String(val) === o ? ' checked' : '';
          return '<label class="chip"><input type="radio" name="' + esc(f.key) + '" value="' + esc(o) + '"' + on + '><span>' + esc(o) + '</span></label>';
        }).join('') + '</div></fieldset>';
    }
    if (f.type === 'checks') {
      var chosen = String(val || '').split(',').map(function (s) { return s.trim(); });
      return '<fieldset class="brief-field brief-chips"><legend>' + esc(f.label) + '</legend><div class="chip-wrap">' +
        (f.options || []).map(function (o) {
          var on = chosen.indexOf(o) !== -1 ? ' checked' : '';
          return '<label class="chip"><input type="checkbox" name="' + esc(f.key) + '" value="' + esc(o) + '"' + on + '><span>' + esc(o) + '</span></label>';
        }).join('') + '</div></fieldset>';
    }
    return '<label class="brief-field">' + head + '<input type="' + esc(f.type || 'text') + '" name="' + esc(f.key) + '" value="' + esc(val) + '"' +
      (f.required ? ' required' : '') + ' placeholder="' + esc(f.placeholder || '') + '"></label>';
  }

  function closeBrief() {
    var backdrop = document.getElementById('briefBackdrop');
    if (!backdrop) return;
    try {
      if (backdrop.hidePopover && backdrop.matches(':popover-open')) backdrop.hidePopover();
    } catch (e) { /* no-op */ }
    backdrop.classList.remove('is-open');
    document.body.classList.remove('sheet-open');
    window.setTimeout(function () { backdrop.hidden = true; }, 200);
  }

  function submitBrief(form) {
    if (!sheet.service) return;
    var data = {};
    Array.prototype.forEach.call(form.querySelectorAll('input, textarea, select'), function (el) {
      if (!el.name) return;
      if (el.type === 'radio') { if (el.checked) data[el.name] = el.value; return; }
      if (el.type === 'checkbox') {
        if (el.checked) data[el.name] = data[el.name] ? data[el.name] + ', ' + el.value : el.value;
        return;
      }
      if (el.name === '__notes') return;
      if (String(el.value).trim() !== '') data[el.name] = el.value.trim();
    });

    /* Required fields, inline and specific. */
    var missing = null;
    sheet.fields.forEach(function (f) {
      if (f.required && !data[f.key]) missing = missing || f.label;
    });
    if (missing) {
      var firstEmpty = form.querySelector('[required]');
      if (firstEmpty) {
        firstEmpty.focus();
        firstEmpty.classList.add('is-invalid');
        firstEmpty.addEventListener('input', function () { firstEmpty.classList.remove('is-invalid'); }, { once: true });
      }
      toast('Please fill in “' + missing + '” so we can reply properly.');
      return;
    }

    var notes = form.querySelector('[name="__notes"]');
    var product = CATALOG[sheet.service];
    var line = {
      id: uid(),
      service: sheet.service,
      title: product.title,
      studio: product.studio,
      price: product.price,
      sample: sheet.sample,
      custom: sheet.sample === 'Custom direction',
      quantity: data.quantity || '',
      answers: data,
      notes: notes ? notes.value.trim() : ''
    };

    /* One line per service+direction: editing replaces, not duplicates. */
    cart = cart.filter(function (l) {
      return !(l.service === line.service && l.sample === line.sample);
    });
    add(line);
    closeBrief();
    closeRoom();
    cart = read();
    toast(product.title + ' added to your cart.');
    var badge = document.getElementById('cartCount');
    if (badge) {
      badge.classList.remove('pulse');
      void badge.offsetWidth;
      badge.classList.add('pulse');
    }
  }

  /* ---------------------------------------------------------------- toasts -- */
  function toast(message, tone) {
    var host = document.getElementById('psToasts');
    if (!host) {
      host = document.createElement('div');
      host.id = 'psToasts';
      host.className = 'ps-toasts';
      document.body.appendChild(host);
    }
    var el = document.createElement('div');
    el.className = 'ps-toast' + (tone ? ' ps-toast--' + tone : '');
    el.setAttribute('role', 'status');
    el.innerHTML = '<span class="ps-toast-dot" aria-hidden="true"></span>' + esc(message);
    host.appendChild(el);
    window.setTimeout(function () { el.classList.add('is-out'); }, 3200);
    window.setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, 3700);
  }

  /* ------------------------------------------------------------------ cart -- */
  function cartTotal() {
    /* Prices are "From ₦25,000" strings; only use them as a guide. */
    var nums = cart.map(function (l) {
      var m = String(l.price).replace(/[₦,]/g, '').match(/\d+/);
      return m ? parseInt(m[0], 10) : 0;
    });
    var sum = nums.reduce(function (a, b) { return a + b; }, 0);
    var exact = cart.every(function (l, i) { return nums[i] > 0; });
    return { sum: sum, exact: exact };
  }

  function renderCart() {
    var host = document.getElementById('cartBody');
    var n = cart.length;
    /* Every cart badge on the page — header, mobile menu, sample room — is
       written by the shared module so they can never disagree. */
    if (CART) CART.badge();
    else {
      document.querySelectorAll('[data-cart-count], #cartCount, #cartCountMobile, #cartCountInRoom').forEach(function (el) {
        el.textContent = String(n);
        if (el.id === 'cartCount') el.hidden = n === 0;
      });
    }
    if (!host) return;

    if (!n) {
      host.innerHTML =
        '<div class="cart-empty">' +
          '<span class="cart-empty-mark" aria-hidden="true">' + starIcon() + '</span>' +
          '<h2>Your cart is empty</h2>' +
          '<p>Open any service, look through its sample room, and add the directions you like. Custom directions live at the top of every room.</p>' +
          '<button class="btn btn-primary" type="button" data-go-services>Browse the studios</button>' +
        '</div>';
      return;
    }

    var totals = cartTotal();
    host.innerHTML =
      '<div class="cart-layout">' +
        '<section class="cart-lines">' +
          '<div class="cart-lines-head"><span class="sr-eyebrow">Your brief · ' + n + ' item' + (n === 1 ? '' : 's') + '</span>' +
            '<button class="cart-clear" type="button" data-clear-cart>Clear all</button></div>' +
          cart.map(function (l) {
            var answers = Object.keys(l.answers || {}).filter(function (k) { return l.answers[k]; }).slice(0, 4);
            return '<article class="cart-line">' +
              '<div class="cart-line-thumb">' + (l.custom
                ? '<span class="cart-line-custom" aria-hidden="true">✎</span>'
                : smallArt(l)) + '</div>' +
              '<div class="cart-line-copy">' +
                '<div class="cart-line-top"><strong>' + esc(l.title) + '</strong><span>' + esc(l.price) + '</span></div>' +
                '<p class="cart-line-sub">' + (l.custom ? 'Custom direction' : esc(l.sample || 'Direction')) + (l.quantity ? ' · ' + esc(l.quantity) : '') + '</p>' +
                (answers.length ? '<dl class="cart-line-answers">' + answers.map(function (k) {
                  return '<div><dt>' + esc(prettyKey(k)) + '</dt><dd>' + esc(String(l.answers[k]).slice(0, 90)) + '</dd></div>';
                }).join('') + '</dl>' : '') +
                '<div class="cart-line-actions">' +
                  '<button type="button" data-edit-line="' + l.id + '">Edit brief</button>' +
                  '<button type="button" data-remove-line="' + l.id + '">Remove</button>' +
                '</div>' +
              '</div>' +
            '</article>';
          }).join('') +
          '<button class="cart-add-more" type="button" data-go-services><span aria-hidden="true">+</span> Add another service</button>' +
        '</section>' +
        '<aside class="cart-aside">' +
          '<span class="sr-eyebrow">Order summary</span>' +
          '<div class="cart-sum-row"><span>Items</span><b>' + n + '</b></div>' +
          '<div class="cart-sum-row"><span>From</span><b>' + (totals.exact ? money(totals.sum) : money(totals.sum) + '+') + '</b></div>' +
          '<p class="cart-sum-note">Starting prices. Your final quote depends on quantity, materials and how much design is involved — we confirm it in writing before any work begins.</p>' +
          '<button class="btn btn-primary cart-checkout" type="button" data-checkout>Continue to details <span aria-hidden="true">→</span></button>' +
          '<ul class="cart-reassure"><li>No payment on this page</li><li>Reply within one working day</li><li>A real person reads every brief</li></ul>' +
        '</aside>' +
      '</div>';
  }

  function smallArt(l) {
    var product = CATALOG[l.service];
    if (!product || !window.PixelSampleArt) return '';
    var idx = product.samples.findIndex(function (s) { return s[0] === l.sample; });
    return window.PixelSampleArt.art(product.kind, idx < 0 ? 0 : idx, { title: product.title.split(' ')[0], sub: '', tag: '' }).svg;
  }

  function prettyKey(k) {
    return k.replace(/([A-Z])/g, ' $1').replace(/^./, function (c) { return c.toUpperCase(); });
  }

  /* -------------------------------------------------------------- checkout -- */
  function openCheckout() {
    if (!cart.length) { toast('Add a direction first — the cart is empty.'); return; }
    var modal = document.getElementById('checkoutModal');
    if (!modal) return;
    var user = API && API.user ? API.user() : null;
    var f = modal.querySelector('form');
    if (f && user) {
      if (f.name && !f.name.value) f.name.value = user.name || '';
      if (f.email && !f.email.value) f.email.value = user.email || '';
      if (f.phone && !f.phone.value) f.phone.value = user.phone || '';
    }
    var count = $('#checkoutCount');
    if (count) count.textContent = cart.length + ' item' + (cart.length === 1 ? '' : 's');
    if (typeof modal.showModal === 'function') { if (!modal.open) modal.showModal(); }
    else modal.setAttribute('open', 'open');
    var first = modal.querySelector('input');
    if (first) window.setTimeout(function () { first.focus(); }, 60);
  }

  function closeCheckout() {
    var modal = document.getElementById('checkoutModal');
    if (!modal) return;
    if (typeof modal.close === 'function' && modal.open) modal.close();
    else modal.removeAttribute('open');
  }

  function checkoutPayload(form) {
    var get = function (n) { var el = form.elements[n]; return el ? String(el.value || '').trim() : ''; };
    return {
      customer: {
        name: get('name'), email: get('email'), phone: get('phone'),
        business: get('business'), city: get('city')
      },
      items: cart.map(function (l) {
        return {
          service: l.service, sample: l.sample, custom: !!l.custom,
          quantity: l.quantity, notes: l.notes, answers: l.answers
        };
      }),
      note: get('note')
    };
  }

  function submitOrder(form) {
    var payload = checkoutPayload(form);
    var errorEl = document.getElementById('checkoutError');
    var btn = form.querySelector('[type="submit"]');
    var showError = function (msg) {
      if (errorEl) { errorEl.textContent = msg; errorEl.hidden = false; }
    };
    if (errorEl) errorEl.hidden = true;

    if (payload.customer.name.length < 2) return showError('Please enter your name.');
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(payload.customer.email)) return showError('Please enter an email address we can reply to.');
    if (payload.customer.phone.replace(/\D/g, '').length < 7) return showError('Please enter a phone number we can reach you on.');

    if (btn) { btn.disabled = true; btn.dataset.label = btn.innerHTML; btn.innerHTML = '<span class="spinner" aria-hidden="true"></span> Sending your brief…'; }

    var finish = function (res) {
      if (btn) { btn.disabled = false; btn.innerHTML = btn.dataset.label; }
      showSuccess(res);
    };

    if (API && typeof API.post === 'function') {
      API.post('order', payload).then(function (res) {
        if (res && res.ok && res.orderNo) finish(res);
        else {
          showError((res && res.error) || 'We could not send that just now.');
          whatsappFallback(payload);
        }
      }).catch(function () {
        showError('The connection dropped. Your brief is still in this browser — you can send it on WhatsApp below.');
        whatsappFallback(payload);
      });
    } else {
      whatsappFallback(payload);
    }
  }

  function whatsappFallback(payload) {
    var box = document.getElementById('checkoutFallback');
    if (!box) return;
    var lines = ['Hello Pixel Studios!', '', 'Name: ' + payload.customer.name, 'Email: ' + payload.customer.email, 'Phone: ' + payload.customer.phone];
    if (payload.customer.business) lines.push('Business: ' + payload.customer.business);
    lines.push('');
    payload.items.forEach(function (l, i) {
      lines.push((i + 1) + '. ' + CATALOG[l.service].title + ' — ' + (l.custom ? 'Custom direction' : l.sample));
      Object.keys(l.answers || {}).forEach(function (k) {
        if (l.answers[k]) lines.push('   ' + prettyKey(k) + ': ' + l.answers[k]);
      });
    });
    if (payload.note) lines.push('', payload.note);
    box.hidden = false;
    var a = box.querySelector('a');
    if (a) a.href = 'https://wa.me/' + WHATSAPP + '?text=' + encodeURIComponent(lines.join('\n'));
  }

  function showSuccess(res) {
    closeCheckout();
    var modal = document.getElementById('successModal');
    var orderNo = res.orderNo || 'PS-NEW';
    if (!modal) { toast('Order ' + orderNo + ' sent. We will contact you soon.'); return; }

    $('#successOrderNo').textContent = orderNo;
    var wa = $('#successWhatsapp');
    if (wa) {
      var msg = 'Hello Pixel Studios! I have just sent order ' + orderNo + ' on your website and would like to complete it here.';
      wa.href = 'https://wa.me/' + WHATSAPP + '?text=' + encodeURIComponent(msg);
    }
    var items = $('#successItems');
    if (items) {
      items.innerHTML = cart.map(function (l) {
        return '<li><span>' + esc(l.title) + '</span><small>' + (l.custom ? 'Custom direction' : esc(l.sample)) + '</small></li>';
      }).join('');
    }
    if (typeof modal.showModal === 'function') { if (!modal.open) modal.showModal(); }
    else modal.setAttribute('open', 'open');

    /* The order is placed. Empty the cart behind the success card. */
    cart = [];
    write();
  }

  /* -------------------------------------------------------------- wiring -- */
  function paint() {
    renderCart();
    /* Every row button is a View button now, and shows a count when the
       service already has a line in the cart. */
    $all('[data-open-sample][data-item]').forEach(function (btn) {
      var id = btn.getAttribute('data-item');
      var n = cart.filter(function (l) { return l.service === id; }).length;
      var label = btn.querySelector('span:last-child');
      if (label) label.textContent = 'View';
      btn.setAttribute('aria-label', 'View ' + (CATALOG[id] ? CATALOG[id].title : id) + ' samples');
      btn.classList.toggle('has-line', n > 0);
      var dot = btn.querySelector('.offer-add-count');
      if (n > 0) {
        if (!dot) { dot = document.createElement('i'); dot.className = 'offer-add-count'; btn.appendChild(dot); }
        dot.textContent = String(n);
      } else if (dot) { dot.remove(); }
    });
  }

  function goServices() {
    closeCart();
    var s = document.getElementById('services');
    if (s) s.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function openCart() {
    var el = document.getElementById('cartModal');
    if (!el) return;
    renderCart();
    if (typeof el.showModal === 'function') { if (!el.open) el.showModal(); }
    else el.setAttribute('open', 'open');
  }
  function closeCart() {
    var el = document.getElementById('cartModal');
    if (!el) return;
    if (typeof el.close === 'function' && el.open) el.close();
    else el.removeAttribute('open');
  }

  function ensureInit() {
    if (inflight) return;
    init();
  }

  function init() {
    dialog = room();
    if (!dialog || inflight) return;
    inflight = true;
    read();

    /* One delegated listener for the whole store. */
    document.addEventListener('click', function (e) {
      var t = e.target;
      if (!t || !t.closest) return;

      var open = t.closest('[data-open-sample][data-item]');
      if (open) {
        e.preventDefault();
        openRoom(open.getAttribute('data-item'), open);
        return;
      }
      if (t.closest('[data-close-product-sample]')) { e.preventDefault(); closeRoom(); return; }

      var addBtn = t.closest('[data-add-sample]');
      if (addBtn) {
        e.preventDefault();
        openBrief(addBtn.getAttribute('data-add-sample'), addBtn.getAttribute('data-sample-name'));
        return;
      }
      if (t.closest('[data-close-brief]')) { e.preventDefault(); closeBrief(); return; }
      if (t.closest('[data-close-cart]')) { e.preventDefault(); closeCart(); return; }
      if (t.closest('[data-go-services]')) { e.preventDefault(); goServices(); return; }
      if (t.closest('[data-checkout]')) { e.preventDefault(); openCheckout(); return; }
      if (t.closest('[data-clear-cart]')) {
        e.preventDefault();
        if (CART) CART.clear(); else { cart = []; write(); }
        cart = read();
        write();
        toast('Cart cleared.');
        return;
      }
      var rm = t.closest('[data-remove-line]');
      if (rm) { e.preventDefault(); remove(rm.getAttribute('data-remove-line')); return; }
      var ed = t.closest('[data-edit-line]');
      if (ed) {
        e.preventDefault();
        var line = cart.filter(function (l) { return l.id === ed.getAttribute('data-edit-line'); })[0];
        if (line) { closeCart(); openBrief(line.service, line.sample); }
        return;
      }
      var cartBtn = t.closest('[data-open-cart]');
      if (cartBtn) { e.preventDefault(); openCart(); return; }
      if (t.closest('[data-close-checkout]')) { e.preventDefault(); closeCheckout(); return; }
      if (t.closest('[data-close-success]')) {
        e.preventDefault();
        var sm = document.getElementById('successModal');
        if (sm && typeof sm.close === 'function') sm.close();
        return;
      }

      /* Backdrops close their layer. */
      if (t.id === 'briefBackdrop') { closeBrief(); return; }
      if (t === dialog) { closeRoom(); return; }
    });

    document.addEventListener('submit', function (e) {
      if (e.target && e.target.id === 'briefForm') { e.preventDefault(); submitBrief(e.target); }
      if (e.target && e.target.id === 'checkoutForm') { e.preventDefault(); submitOrder(e.target); }
    });

    /* Esc on the brief sheet, which is a plain overlay rather than a dialog. */
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') {
        var bd = document.getElementById('briefBackdrop');
        if (bd && !bd.hidden) closeBrief();
      }
    });

    if (dialog.addEventListener) {
      dialog.addEventListener('close', function () {
        document.body.classList.remove('store-open');
        if (lastOpener && document.contains(lastOpener)) lastOpener.focus();
        lastOpener = null;
      });
    }

    /* Another screen changed the cart: repaint without touching storage. */
    window.addEventListener('pixelstudios:cartchange', function () {
      var before = cart.length;
      cart = read();
      paint();
      var m = document.getElementById('cartModal');
      if (cart.length !== before && m && m.open) renderCart();
    });

    paint();
  }

  /* Expose the pieces other pages need (the profile brief and the admin
     dashboard both reuse the same brief renderer in spirit). */
  window.PixelStore = {
    open: openRoom,
    openBrief: openBrief,
    openCart: openCart,
    toast: toast,
    cart: function () { return cart.slice(); },
    clear: function () { if (CART) CART.clear(); cart = []; write(); }
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', ensureInit);
  else ensureInit();
})();
