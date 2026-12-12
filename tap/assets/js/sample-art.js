/* ============================================================================
 * PIXEL STUDIOS · sample artwork
 * ----------------------------------------------------------------------------
 * Every sample in the sample room is drawn here as a composed SVG layout, not
 * a grey box. Each layout follows the same rules the studio works to:
 *
 *   1. One accent colour, everything else neutral. Colour is punctuation.
 *   2. Type does the work: a tight display line, a small caps label, and a
 *      measured line length underneath.
 *   3. A real image area. Each placeholder is labelled and cropped the way the
 *      finished piece would crop a photograph, so a client can picture their
 *      own picture in it.
 *   4. Generous margins and a clear optical hierarchy. Nothing is centred by
 *      default; the eye is given a route through the piece.
 *
 * Layouts are parametric: palette, label, headline and footnote vary per
 * sample, so 3 directions per product read as 3 different ideas rather than
 * one idea in three colours.
 * ==========================================================================*/

(function (root) {
  'use strict';

  /* ------------------------------------------------------------- palettes -- */
  /* Eight restrained palettes. Each is a paper colour, an ink, a muted ink and
     a single accent — the discipline that makes a sample sheet feel bought
     rather than drawn. */
  var P = {
    noir:   { bg:'#111817', ink:'#f4f7f6', soft:'#8fa09c', accent:'#39d3c9', line:'rgba(255,255,255,.14)', panel:'#1a2322', photo:'#243130' },
    ivory:  { bg:'#f4f0e8', ink:'#161b1a', soft:'#6d7772', accent:'#0f6f68', line:'rgba(18,26,24,.14)', panel:'#eae4d8', photo:'#dcd4c5' },
    ink:    { bg:'#0b0d10', ink:'#f0f2f4', soft:'#8b939c', accent:'#c9a227', line:'rgba(255,255,255,.12)', panel:'#161a1f', photo:'#20262d' },
    sage:   { bg:'#e9ece3', ink:'#1d2a24', soft:'#5f7168', accent:'#3f6f52', line:'rgba(29,42,36,.14)', panel:'#dfe4d7', photo:'#cfd7c4' },
    clay:   { bg:'#f1e6dc', ink:'#2a1d18', soft:'#7d675c', accent:'#a8502f', line:'rgba(42,29,24,.14)', panel:'#e8d9cb', photo:'#dcc7b5' },
    ocean:  { bg:'#eef3f4', ink:'#12262b', soft:'#5c747a', accent:'#0d6a80', line:'rgba(18,38,43,.14)', panel:'#e2ebec', photo:'#cfe0e3' },
    plum:   { bg:'#1a1219', ink:'#f6eef4', soft:'#a3929f', accent:'#e0789d', line:'rgba(255,255,255,.13)', panel:'#251b23', photo:'#31242e' },
    night:  { bg:'#0d1417', ink:'#eef3f4', soft:'#86969a', accent:'#5b8def', line:'rgba(255,255,255,.13)', panel:'#161f23', photo:'#1f2a2f' }
  };

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[c];
    });
  }

  /* ---------------------------------------------------------------- pieces -- */

  /* A photo slot: crop marks, a label, and a quiet camera glyph. Reads as
     "this is where your photo goes" without shouting. */
  function photo(x, y, w, h, pal, label, r) {
    r = r == null ? 4 : r;
    var id = 'ph' + Math.round(x) + Math.round(y) + Math.round(w);
    return '' +
      '<g>' +
        '<defs><linearGradient id="' + id + '" x1="0" y1="0" x2="1" y2="1">' +
          '<stop offset="0" stop-color="' + pal.photo + '"/>' +
          '<stop offset="1" stop-color="' + pal.panel + '"/>' +
        '</linearGradient></defs>' +
        '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="' + r + '" fill="url(#' + id + ')"/>' +
        '<rect x="' + x + '.5" y="' + y + '.5" width="' + (w - 1) + '" height="' + (h - 1) + '" rx="' + r + '" fill="none" stroke="' + pal.line + '" stroke-dasharray="3 4"/>' +
        '<g transform="translate(' + (x + w / 2) + ',' + (y + h / 2) + ')" opacity=".62">' +
          '<circle r="13" fill="none" stroke="' + pal.soft + '" stroke-width="1.1"/>' +
          '<path d="M-5.5-2.5h2.2l1.4-2h3.8l1.4 2h2.2a1.4 1.4 0 0 1 1.4 1.4v6.2a1.4 1.4 0 0 1-1.4 1.4h-11a1.4 1.4 0 0 1-1.4-1.4V-1.1a1.4 1.4 0 0 1 1.4-1.4z" fill="none" stroke="' + pal.soft + '" stroke-width="1.1"/>' +
          '<circle cy="1.6" r="2.6" fill="none" stroke="' + pal.soft + '" stroke-width="1.1"/>' +
        '</g>' +
        (label ? '<text x="' + (x + 8) + '" y="' + (y + h - 8) + '" fill="' + pal.soft + '" font-family="Outfit,system-ui,sans-serif" font-size="6.2" letter-spacing="1.1" opacity=".9">' + esc(label) + '</text>' : '') +
      '</g>';
  }

  function caps(x, y, text, pal, size, anchor, fill) {
    return '<text x="' + x + '" y="' + y + '" fill="' + (fill || pal.soft) + '" font-family="Outfit,system-ui,sans-serif" font-size="' + (size || 6.5) + '" letter-spacing="1.6" font-weight="700" text-anchor="' + (anchor || 'start') + '">' + esc(text) + '</text>';
  }

  function display(x, y, text, pal, size, anchor, weight) {
    return '<text x="' + x + '" y="' + y + '" fill="' + pal.ink + '" font-family="Outfit,system-ui,sans-serif" font-size="' + size + '" letter-spacing="-' + (size * 0.045).toFixed(2) + '" font-weight="' + (weight || 800) + '" text-anchor="' + (anchor || 'start') + '">' + esc(text) + '</text>';
  }

  function body(x, y, text, pal, size, anchor) {
    return '<text x="' + x + '" y="' + y + '" fill="' + pal.soft + '" font-family="Outfit,system-ui,sans-serif" font-size="' + (size || 7.4) + '" text-anchor="' + (anchor || 'start') + '">' + esc(text) + '</text>';
  }

  /* A real grid, faint. The studio lines every layout up to something. */
  function grid(pal, step) {
    step = step || 50;
    var out = '<g opacity=".5">';
    for (var x = step; x < 400; x += step) out += '<path d="M' + x + ' 0V300" stroke="' + pal.line + '" stroke-width=".4"/>';
    for (var y = step; y < 300; y += step) out += '<path d="M0 ' + y + 'H400" stroke="' + pal.line + '" stroke-width=".4"/>';
    return out + '</g>';
  }

  function frame(pal, r) {
    return '<rect x="0" y="0" width="400" height="300" rx="' + (r == null ? 0 : r) + '" fill="' + pal.bg + '"/>';
  }

  /* A mark: the abstract logo the sample hangs a wordmark beside. */
  function mark(x, y, size, pal, style) {
    var s = size;
    if (style === 'circle') {
      return '<g transform="translate(' + x + ',' + y + ')"><circle r="' + s / 2 + '" fill="none" stroke="' + pal.accent + '" stroke-width="' + Math.max(1.4, s / 16) + '"/><circle r="' + s / 5 + '" fill="' + pal.accent + '"/></g>';
    }
    if (style === 'bars') {
      return '<g transform="translate(' + x + ',' + y + ')" fill="' + pal.accent + '"><rect x="' + (-s / 2) + '" y="' + (-s / 2) + '" width="' + s / 2.6 + '" height="' + s + '" rx="1.5"/><rect x="' + (s / 14) + '" y="' + (-s / 2) + '" width="' + s / 2.6 + '" height="' + s * 0.68 + '" rx="1.5" opacity=".55"/></g>';
    }
    if (style === 'arc') {
      return '<g transform="translate(' + x + ',' + y + ')" fill="none" stroke="' + pal.accent + '" stroke-width="' + Math.max(1.6, s / 13) + '" stroke-linecap="round"><path d="M' + (-s / 2) + ' ' + (s / 3) + 'a' + (s / 2) + ' ' + (s / 2) + ' 0 0 1 ' + s + ' 0"/><path d="M' + (-s / 3) + ' ' + (s / 2.4) + 'a' + (s / 3) + ' ' + (s / 3) + ' 0 0 1 ' + (s / 1.5) + ' 0" opacity=".5"/></g>';
    }
    if (style === 'diamond') {
      return '<g transform="translate(' + x + ',' + y + ')"><rect x="' + (-s / 2.6) + '" y="' + (-s / 2.6) + '" width="' + s / 1.3 + '" height="' + s / 1.3 + '" rx="2" transform="rotate(45)" fill="none" stroke="' + pal.accent + '" stroke-width="' + Math.max(1.4, s / 15) + '"/><circle r="' + s / 7 + '" fill="' + pal.accent + '"/></g>';
    }
    /* default: stacked card mark */
    return '<g transform="translate(' + x + ',' + y + ')"><rect x="' + (-s / 2) + '" y="' + (-s / 2) + '" width="' + s + '" height="' + s * 0.72 + '" rx="3" fill="none" stroke="' + pal.accent + '" stroke-width="' + Math.max(1.4, s / 15) + '"/><rect x="' + (-s / 2 + s * 0.22) + '" y="' + (-s / 2 + s * 0.3) + '" width="' + s + '" height="' + s * 0.72 + '" rx="3" fill="' + pal.accent + '" opacity=".18"/></g>';
  }

  function chipRow(x, y, pal, colours) {
    return (colours || [pal.accent, pal.ink, pal.soft]).map(function (c, i) {
      return '<circle cx="' + (x + i * 13) + '" cy="' + y + '" r="5" fill="' + c + '"/>';
    }).join('');
  }

  /* SVG shell. `inner` is the composition; `wide` switches the aspect. */
  function svg(inner, pal, opts) {
    opts = opts || {};
    return '<svg viewBox="0 0 ' + (opts.w || 400) + ' ' + (opts.h || 300) + '" role="img" aria-label="' + esc(opts.label || 'Design sample') + '" preserveAspectRatio="xMidYMid slice">' +
      inner + '</svg>';
  }

  /* ------------------------------------------------------------- layouts -- */
  /* Each layout gets (pal, s) where s = {label, title, sub, tag}. */

  var LAYOUT = {};

  /* Logo: a lockup on a presentation sheet — mark, wordmark, descriptor,
     colour chips, and the construction grid underneath. */
  LAYOUT.lockup = function (pal, s) {
    return svg(
      grid(pal, 50) +
      caps(28, 34, s.tag || 'IDENTITY / 01', pal) +
      '<path d="M28 46h344" stroke="' + pal.line + '"/>' +
      '<g transform="translate(0,-6)">' + mark(88, 120, 58, pal, s.mark) + '</g>' +
      display(132, 116, s.title, pal, 30) +
      caps(134, 136, s.sub || 'STUDIO', pal, 7) +
      '<path d="M28 190h344" stroke="' + pal.line + '"/>' +
      caps(28, 214, 'PRIMARY', pal, 6) +
      chipRow(28, 232, pal) +
      caps(140, 214, 'TYPE', pal, 6) +
      body(140, 234, 'Outfit · 800 / 500', pal, 7.6) +
      caps(250, 214, 'CLEAR SPACE', pal, 6) +
      body(250, 234, '1× cap height', pal, 7.6) +
      '<rect x="330" y="204" width="42" height="42" rx="3" fill="none" stroke="' + pal.accent + '" stroke-dasharray="3 3" opacity=".7"/>' +
      mark(351, 225, 20, pal, s.mark),
      pal, { label: s.title + ' logo direction' }
    );
  };

  /* Monogram: oversized initial in a square, repeated small at the foot. */
  LAYOUT.monogram = function (pal, s) {
    var initial = (s.title || 'P').trim().charAt(0).toUpperCase();
    return svg(
      '<rect x="0" y="0" width="400" height="300" fill="' + pal.panel + '"/>' +
      '<rect x="96" y="42" width="208" height="208" rx="4" fill="' + pal.bg + '"/>' +
      '<g opacity=".5"><path d="M96 42h208v208" fill="none" stroke="' + pal.line + '"/><circle cx="200" cy="146" r="74" fill="none" stroke="' + pal.line + '" stroke-dasharray="2 5"/></g>' +
      '<text x="200" y="186" fill="' + pal.accent + '" font-family="Outfit,system-ui,sans-serif" font-size="128" font-weight="800" text-anchor="middle" letter-spacing="-8">' + esc(initial) + '</text>' +
      caps(200, 232, s.sub || 'MONOGRAM', pal, 6.4, 'middle') +
      caps(28, 272, s.tag || 'MARK', pal, 6) +
      caps(372, 272, '1 : 1', pal, 6, 'end') +
      mark(340, 150, 34, pal, 'circle') +
      mark(60, 150, 34, pal, 'arc'),
      pal, { label: s.title + ' monogram' }
    );
  };

  /* Emblem: a badge with a ring of type — the classic seal, drawn properly. */
  LAYOUT.emblem = function (pal, s) {
    var id = 'emb' + Math.abs(s.title.length * 7 + s.tag.length);
    return svg(
      '<rect width="400" height="300" fill="' + pal.bg + '"/>' +
      '<defs><path id="' + id + '" d="M200 150 m-78 0 a78 78 0 1 1 156 0 a78 78 0 1 1 -156 0"/></defs>' +
      '<circle cx="200" cy="146" r="92" fill="none" stroke="' + pal.line + '"/>' +
      '<circle cx="200" cy="146" r="62" fill="none" stroke="' + pal.accent + '" stroke-width="1.2"/>' +
      '<text font-family="Outfit,system-ui,sans-serif" font-size="8.4" letter-spacing="3.4" fill="' + pal.soft + '" font-weight="700"><textPath href="#' + id + '" startOffset="2%">' + esc((s.sub || 'EST. 2026').toUpperCase()) + ' · PIXEL STANDARD ·</textPath></text>' +
      mark(200, 132, 46, pal, s.mark || 'diamond') +
      display(200, 168, (s.title || 'PS'), pal, 26, 'middle') +
      caps(200, 262, s.tag || 'EMBLEM', pal, 6.2, 'middle') +
      '<circle cx="200" cy="146" r="108" fill="none" stroke="' + pal.line + '" stroke-dasharray="1 6" opacity=".8"/>',
      pal, { label: s.title + ' emblem' }
    );
  };

  /* Social: a feed grid. One large post with a photo slot, two secondary
     tiles, avatar and handle — the shape clients actually recognise. */
  LAYOUT.social = function (pal, s) {
    return svg(
      '<rect width="400" height="300" fill="' + pal.panel + '"/>' +
      '<rect x="26" y="22" width="348" height="256" rx="10" fill="' + pal.bg + '"/>' +
      '<circle cx="46" cy="44" r="9" fill="' + pal.accent + '"/>' +
      caps(62, 42, s.title, pal, 7) +
      caps(62, 51, s.sub || 'SPONSORED', pal, 5.4) +
      '<g opacity=".8">' + [0,1,2].map(function (i) { return '<circle cx="' + (330 + i * 8) + '" cy="44" r="1.6" fill="' + pal.soft + '"/>'; }).join('') + '</g>' +
      photo(26, 62, 348, 150, pal, 'FEED IMAGE · 1080 × 1350') +
      '<g transform="translate(30,228)">' +
        '<path d="M0 0a6 6 0 0 1 6-6h3a6 6 0 0 1 6 6c0 4-4 7-7.5 7S0 4 0 0z" fill="none" stroke="' + pal.soft + '" stroke-width="1.1"/>' +
        caps(22, 1, '2,148', pal, 5.6) +
      '</g>' +
      display(30, 252, s.tag || 'Big moment energy', pal, 15) +
      body(30, 266, s.sub ? s.sub : 'Carousel · 5 slides', pal, 7) +
      '<rect x="300" y="230" width="54" height="22" rx="11" fill="' + pal.accent + '"/>' +
      '<text x="327" y="245" fill="' + pal.bg + '" font-family="Outfit,system-ui,sans-serif" font-size="7.4" font-weight="800" text-anchor="middle">Shop</text>',
      pal, { label: s.title + ' social direction' }
    );
  };

  /* Menu: a printed menu page with a dish photograph and priced lines. */
  LAYOUT.menu = function (pal, s) {
    return svg(
      '<rect width="400" height="300" fill="' + pal.panel + '"/>' +
      '<rect x="34" y="18" width="332" height="264" rx="3" fill="' + pal.bg + '"/>' +
      '<rect x="34" y="18" width="332" height="4" fill="' + pal.accent + '"/>' +
      caps(200, 46, s.tag || 'THE MENU', pal, 7, 'middle') +
      display(200, 74, s.title, pal, 24, 'middle') +
      '<path d="M150 88h100" stroke="' + pal.accent + '" stroke-width="1"/>' +
      photo(58, 102, 128, 118, pal, 'DISH PHOTO') +
      caps(202, 112, s.sub || 'SIGNATURES', pal, 5.8) +
      [0,1,2,3].map(function (i) {
        var y = 132 + i * 27;
        return '<g><text x="202" y="' + y + '" fill="' + pal.ink + '" font-family="Outfit,system-ui,sans-serif" font-size="8.6" font-weight="600">' + esc(['House plate','Slow roast','Seasonal bowl','Cold press'][i]) + '</text>' +
          '<circle cx="300" cy="' + (y - 3) + '" r="1" fill="' + pal.soft + '"/><circle cx="312" cy="' + (y - 3) + '" r="1" fill="' + pal.soft + '"/><circle cx="324" cy="' + (y - 3) + '" r="1" fill="' + pal.soft + '"/>' +
          '<text x="342" y="' + y + '" fill="' + pal.soft + '" font-family="Outfit,system-ui,sans-serif" font-size="8" text-anchor="end">' + (3500 + i * 500).toLocaleString() + '</text>' +
          '<path d="M202 ' + (y + 6) + 'h140" stroke="' + pal.line + '"/></g>';
      }).join('') +
      caps(58, 244, 'ALL DAY', pal, 5.6) +
      caps(58, 256, 'OPEN 08 — 22', pal, 5.6) +
      '<g opacity=".9">' + [0,1,2,3,4,5,6].map(function (i) { return '<rect x="' + (236 + i * 12) + '" y="' + (232 + (i % 2) * 2) + '" width="' + (i % 3 ? 2 : 5) + '" height="' + (i % 3 ? 20 : 24) + '" fill="' + pal.accent + '" opacity="' + (0.25 + i * 0.1) + '"/>'; }).join('') + '</g>' +
      caps(342, 256, 'No. 04', pal, 5.6, 'end'),
      pal, { label: s.title + ' menu layout' }
    );
  };

  /* Poster: editorial type over a cropped image, with the date block. */
  LAYOUT.poster = function (pal, s) {
    return svg(
      photo(0, 0, 400, 300, pal, 'HERO PHOTO · FULL BLEED') +
      '<rect x="0" y="140" width="400" height="160" fill="' + pal.bg + '" opacity=".93"/>' +
      caps(24, 30, s.tag || 'SEASON 04', pal, 6.4, 'start', pal.bg) +
      caps(376, 30, 'ABUJA', pal, 6.4, 'end', pal.bg) +
      display(180, 196, s.title, pal, 34, 'middle') +
      body(180, 216, s.sub || 'A night of new work', pal, 8, 'middle') +
      '<path d="M24 236h352" stroke="' + pal.accent + '"/>' +
      caps(24, 258, 'FRI 12 · 7PM', pal, 6.6) +
      caps(200, 258, 'THE PAVILION', pal, 6.6, 'middle') +
      caps(376, 258, 'TICKETS ↗', pal, 6.6, 'end', pal.ink) +
      '<rect x="24" y="272" width="70" height="2" fill="' + pal.accent + '"/>',
      pal, { label: s.title + ' poster' }
    );
  };

  /* Business card: two stacked cards, front and back, with a real shadow. */
  LAYOUT.card2 = function (pal, s) {
    return svg(
      '<rect width="400" height="300" fill="' + pal.panel + '"/>' +
      '<g opacity=".16" transform="translate(0,10)"><rect x="58" y="86" width="250" height="150" rx="7" fill="#000"/></g>' +
      '<g transform="rotate(-6 200 160)">' +
        '<rect x="42" y="70" width="250" height="150" rx="7" fill="' + pal.bg + '"/>' +
        '<rect x="42" y="70" width="250" height="150" rx="7" fill="none" stroke="' + pal.line + '"/>' +
        mark(78, 108, 26, pal, s.mark) +
        caps(96, 112, s.title, pal, 6.4) +
        display(66, 176, s.sub || 'Adaeze Obi', pal, 17) +
        body(66, 192, 'Principal · ' + (s.tag || 'Legal'), pal, 7) +
        '<path d="M66 202h96" stroke="' + pal.accent + '"/>' +
        '<g opacity=".7"><rect x="222" y="160" width="1" height="30" fill="' + pal.line + '"/></g>' +
        caps(236, 172, '+234', pal, 5.2) +
        caps(236, 182, 'OKALEGAL.NG', pal, 5.2) +
      '</g>' +
      '<g transform="rotate(4 300 230)">' +
        '<rect x="228" y="148" width="140" height="104" rx="6" fill="' + pal.accent + '"/>' +
        '<text x="248" y="212" fill="' + pal.bg + '" font-family="Outfit,system-ui,sans-serif" font-size="34" font-weight="800" letter-spacing="-2" opacity=".92">' + esc((s.title || 'P').charAt(0)) + '</text>' +
        caps(248, 166, 'BACK', pal, 5, 'start', pal.bg) +
        '<g opacity=".55">' + [0,1,2,3,4,5,6,7].map(function (i) { return '<rect x="' + (330 + (i%2)*4) + '" y="' + (176 + Math.floor(i/2)*7) + '" width="' + (i%3 ? 1.4 : 3) + '" height="4" fill="' + pal.bg + '"/>'; }).join('') + '</g>' +
      '</g>' +
      caps(34, 276, '420GSM · SOFT TOUCH', pal, 5.6) +
      caps(366, 276, 'FRONT / BACK', pal, 5.6, 'end'),
      pal, { label: s.title + ' business card' }
    );
  };

  /* Smart card: one card, angled, drawn like a product photo — chip, contactless
     waves, a portrait slot, and a QR. The interactive 3D version of this lives
     on the sample card itself. */
  LAYOUT.smartcard = function (pal, s) {
    var g = 'gc' + Math.abs((s.title + s.tag).length * 13);
    return svg(
      '<rect width="400" height="300" fill="' + pal.bg + '"/>' +
      '<circle cx="338" cy="52" r="118" fill="' + pal.accent + '" opacity=".08"/>' +
      '<circle cx="338" cy="52" r="74" fill="none" stroke="' + pal.accent + '" opacity=".2"/>' +
      caps(28, 34, s.tag || 'SMART CARD', pal) +
      '<defs><linearGradient id="' + g + '" x1="0" y1="0" x2="1" y2="1">' +
        '<stop offset="0" stop-color="' + pal.panel + '"/><stop offset="1" stop-color="' + pal.bg + '"/></linearGradient></defs>' +
      '<g transform="translate(200,152) rotate(-7) scale(.94)">' +
        '<rect x="-150" y="-93" width="300" height="186" rx="14" fill="url(#' + g + ')" stroke="' + pal.line + '"/>' +
        /* top: mark + wordmark */
        mark(-120, -62, 24, pal, s.mark || 'circle') +
        caps(-102, -58, s.title, pal, 6) +
        caps(-102, -48, 'DIGITAL BUSINESS CARD', pal, 3.8) +
        /* contactless */
        '<g transform="translate(122,-58)" fill="none" stroke="' + pal.accent + '" stroke-width="1.8" stroke-linecap="round">' +
          '<path d="M-6-6a10 10 0 0 1 0 12"/><path d="M-14-13a20 20 0 0 1 0 26" opacity=".55"/><path d="M2-2a4 4 0 0 1 0 4"/>' +
        '</g>' +
        /* chip */
        '<rect x="-120" y="-22" width="40" height="29" rx="5" fill="' + pal.accent + '"/>' +
        '<g stroke="' + pal.bg + '" stroke-width=".9" opacity=".7"><path d="M-113-15h26M-113-8h26M-113-1h26"/><path d="M-104-22v29M-94-22v29"/></g>' +
        /* portrait slot */
        photo(60, -30, 46, 46, pal, '', 6) +
        /* identity block */
        display(-120, 44, s.sub || 'Amina Bello', pal, 13) +
        body(-120, 56, 'Tap or scan to open my profile', pal, 5.8) +
        /* QR */
        '<g transform="translate(96,26)" fill="' + pal.ink + '" opacity=".85">' +
          '<rect width="34" height="34" rx="3" fill="none" stroke="' + pal.ink + '" stroke-width="1.4"/>' +
          [0,1,2,3,4,5,6,7].map(function (i) {
            var c = [[6,6],[22,6],[6,22],[14,14],[22,22],[14,6],[6,14],[22,14]][i];
            return '<rect x="' + c[0] + '" y="' + c[1] + '" width="5" height="5" fill="' + pal.ink + '"/>';
          }).join('') + '</g>' +
        '<path d="M-120 68h140" stroke="' + pal.line + '"/>' +
        caps(-120, 80, 'PIXELSTUDIOS.COM.NG', pal, 4.2) +
      '</g>' +
      caps(28, 282, 'PVC · MATTE · NFC + QR', pal, 5.8) +
      caps(372, 282, '03', pal, 5.8, 'end'),
      pal, { label: s.title + ' smart card' }
    );
  };

  /* Profile: a phone with a cover photo slot, portrait, actions and rows. */
  LAYOUT.profile = function (pal, s) {
    return svg(
      '<rect width="400" height="300" fill="' + pal.panel + '"/>' +
      '<rect x="136" y="14" width="128" height="272" rx="20" fill="' + pal.bg + '" stroke="' + pal.line + '"/>' +
      '<rect x="178" y="20" width="44" height="5" rx="2.5" fill="' + pal.line + '"/>' +
      photo(146, 34, 108, 62, pal, 'COVER PHOTO', 12) +
      '<circle cx="200" cy="104" r="21" fill="' + pal.panel + '" stroke="' + pal.bg + '" stroke-width="3"/>' +
      '<circle cx="200" cy="104" r="17" fill="' + pal.accent + '" opacity=".22"/>' +
      '<text x="200" y="110" fill="' + pal.accent + '" font-family="Outfit,system-ui,sans-serif" font-size="14" font-weight="800" text-anchor="middle">' + esc((s.title || 'P').charAt(0)) + '</text>' +
      display(200, 142, s.title, pal, 11, 'middle') +
      caps(200, 153, s.sub || 'LAGOS · AVAILABLE', pal, 4.6, 'middle') +
      '<rect x="154" y="162" width="92" height="18" rx="9" fill="' + pal.accent + '"/>' +
      '<text x="200" y="174" fill="' + pal.bg + '" font-family="Outfit,system-ui,sans-serif" font-size="5.8" font-weight="800" text-anchor="middle">Message on WhatsApp</text>' +
      '<g opacity=".9">' + [0,1,2].map(function (i) {
        return '<rect x="154" y="' + (188 + i * 20) + '" width="92" height="15" rx="4" fill="' + pal.panel + '"/>' +
          '<circle cx="162" cy="' + (195.5 + i * 20) + '" r="3.4" fill="' + pal.accent + '" opacity="' + (0.9 - i * 0.22) + '"/>' +
          caps(169, 199 + i * 20, ['Services','Gallery','Contact'][i], pal, 4.6);
      }).join('') + '</g>' +
      '<rect x="154" y="250" width="44" height="26" rx="4" fill="' + pal.panel + '"/><rect x="202" y="250" width="44" height="26" rx="4" fill="' + pal.panel + '"/>' +
      '<g opacity=".5"><path d="M160 268l8-8 6 5 8-9" fill="none" stroke="' + pal.accent + '" stroke-width="1.2"/><path d="M210 268l7-7 7 4 7-8" fill="none" stroke="' + pal.soft + '" stroke-width="1"/></g>' +
      '<g opacity=".35"><rect x="40" y="70" width="70" height="46" rx="5" fill="' + pal.bg + '"/><rect x="292" y="150" width="76" height="52" rx="5" fill="' + pal.bg + '"/></g>' +
      caps(300, 168, 'TAP', pal, 5) + caps(300, 180, 'TO OPEN', pal, 5),
      pal, { label: s.title + ' profile page' }
    );
  };

  /* Website: a browser window with a split hero and an image slot. */
  LAYOUT.web = function (pal, s) {
    return svg(
      '<rect width="400" height="300" fill="' + pal.panel + '"/>' +
      '<rect x="20" y="24" width="360" height="252" rx="9" fill="' + pal.bg + '" stroke="' + pal.line + '"/>' +
      '<path d="M20 48h360" stroke="' + pal.line + '"/>' +
      '<g fill="' + pal.soft + '" opacity=".55"><circle cx="34" cy="36" r="3"/><circle cx="45" cy="36" r="3"/><circle cx="56" cy="36" r="3"/></g>' +
      '<rect x="150" y="31" width="110" height="10" rx="5" fill="' + pal.panel + '"/>' +
      caps(190, 58, s.title, pal, 5, 'middle') +
      caps(40, 76, s.tag || 'SINCE 2019', pal, 5.4) +
      display(40, 108, s.sub || 'Built for the way', pal, 17) +
      display(40, 126, 'you actually work.', pal, 17) +
      body(40, 144, 'Short promise line that names the outcome.', pal, 6.4) +
      '<rect x="40" y="154" width="58" height="18" rx="9" fill="' + pal.accent + '"/>' +
      '<text x="69" y="166" fill="' + pal.bg + '" font-family="Outfit,system-ui,sans-serif" font-size="6" font-weight="800" text-anchor="middle">Get started</text>' +
      '<rect x="104" y="154" width="52" height="18" rx="9" fill="none" stroke="' + pal.line + '"/>' +
      photo(212, 70, 148, 118, pal, 'HERO IMAGE') +
      '<g opacity=".85">' + [0,1,2].map(function (i) { return '<rect x="' + (40 + i * 110) + '" y="212" width="96" height="44" rx="5" fill="' + pal.panel + '"/><rect x="' + (50 + i * 110) + '" y="224" width="30" height="4" rx="2" fill="' + pal.accent + '" opacity="' + (0.9 - i*0.2) + '"/><rect x="' + (50 + i * 110) + '" y="234" width="66" height="3" rx="1.5" fill="' + pal.soft + '" opacity=".5"/><rect x="' + (50 + i * 110) + '" y="241" width="46" height="3" rx="1.5" fill="' + pal.soft + '" opacity=".35"/>'; }).join('') + '</g>',
      pal, { label: s.title + ' website' }
    );
  };

  /* Shop: product grid with a filter rail and a bag chip. */
  LAYOUT.shop = function (pal, s) {
    return svg(
      '<rect width="400" height="300" fill="' + pal.panel + '"/>' +
      '<rect x="20" y="22" width="360" height="256" rx="9" fill="' + pal.bg + '"/>' +
      caps(38, 46, s.title.toUpperCase(), pal, 6.4) +
      caps(38, 60, 'FREE DELIVERY OVER ₦50,000', pal, 4.6) +
      '<rect x="300" y="38" width="62" height="18" rx="9" fill="' + pal.accent + '"/>' +
      '<text x="331" y="50" fill="' + pal.bg + '" font-family="Outfit,system-ui,sans-serif" font-size="5.4" font-weight="800" text-anchor="middle">BAG · 2</text>' +
      '<path d="M20 74h360" stroke="' + pal.line + '"/>' +
      caps(38, 92, 'FILTER', pal, 5) +
      [0,1,2,3].map(function (i) { return '<rect x="38" y="' + (102 + i*14) + '" width="' + (58 - i*8) + '" height="3" rx="1.5" fill="' + pal.soft + '" opacity="' + (0.55 - i*0.1) + '"/>'; }).join('') +
      caps(38, 176, 'PRICE', pal, 5) +
      '<rect x="38" y="184" width="62" height="2" rx="1" fill="' + pal.line + '"/><circle cx="76" cy="185" r="3" fill="' + pal.accent + '"/>' +
      [0,1,2,3].map(function (i) {
        var x = 122 + (i % 2) * 122, y = 88 + Math.floor(i / 2) * 92;
        return '<g><rect x="' + x + '" y="' + y + '" width="110" height="84" rx="5" fill="' + pal.panel + '"/>' +
          '<rect x="' + (x + 8) + '" y="' + (y + 8) + '" width="94" height="46" rx="3" fill="' + pal.photo + '"/>' +
          '<circle cx="' + (x + 55) + '" cy="' + (y + 31) + '" r="9" fill="none" stroke="' + pal.soft + '" opacity=".5" stroke-width="1"/>' +
          '<text x="' + (x + 8) + '" y="' + (y + 66) + '" fill="' + pal.ink + '" font-family="Outfit,system-ui,sans-serif" font-size="6.2" font-weight="600">' + esc(['Linen shirt','Clay bowl','Woven tote','Cedar tray'][i]) + '</text>' +
          '<text x="' + (x + 8) + '" y="' + (y + 77) + '" fill="' + pal.accent + '" font-family="Outfit,system-ui,sans-serif" font-size="6" font-weight="800">₦' + (18000 + i * 4500).toLocaleString() + '</text></g>';
      }).join(''),
      pal, { label: s.title + ' store' }
    );
  };

  /* App: two phones, one with a list, one with the detail view. */
  LAYOUT.app = function (pal, s) {
    return svg(
      '<rect width="400" height="300" fill="' + pal.panel + '"/>' +
      '<circle cx="90" cy="240" r="110" fill="' + pal.accent + '" opacity=".07"/>' +
      '<g transform="translate(74,44) rotate(-5)">' +
        '<rect width="104" height="212" rx="16" fill="' + pal.bg + '" stroke="' + pal.line + '"/>' +
        display(14, 32, s.title, pal, 10) +
        body(14, 44, s.sub || 'Today', pal, 5.4) +
        photo(14, 54, 76, 52, pal, '', 5) +
        [0,1,2,3].map(function (i) { return '<rect x="14" y="' + (116 + i*20) + '" width="76" height="15" rx="4" fill="' + pal.panel + '"/><circle cx="23" cy="' + (123.5 + i*20) + '" r="3.4" fill="' + pal.accent + '" opacity="' + (0.9 - i*0.18) + '"/><rect x="31" y="' + (120 + i*20) + '" width="34" height="2.6" rx="1.3" fill="' + pal.soft + '" opacity=".6"/>'; }).join('') +
        '<rect x="14" y="196" width="76" height="4" rx="2" fill="' + pal.line + '"/>' +
      '</g>' +
      '<g transform="translate(206,64) rotate(4)">' +
        '<rect width="118" height="196" rx="16" fill="' + pal.bg + '" stroke="' + pal.line + '"/>' +
        photo(10, 12, 98, 68, pal, '', 7) +
        display(12, 100, s.tag || 'Booking confirmed', pal, 8.4) +
        body(12, 113, 'Tuesday · 10:30am', pal, 5.6) +
        '<rect x="12" y="124" width="94" height="22" rx="5" fill="' + pal.panel + '"/>' +
        '<rect x="18" y="130" width="42" height="2.6" rx="1.3" fill="' + pal.soft + '" opacity=".5"/><rect x="18" y="137" width="30" height="2.6" rx="1.3" fill="' + pal.soft + '" opacity=".35"/>' +
        '<rect x="12" y="154" width="94" height="18" rx="9" fill="' + pal.accent + '"/>' +
        '<text x="59" y="166" fill="' + pal.bg + '" font-family="Outfit,system-ui,sans-serif" font-size="5.6" font-weight="800" text-anchor="middle">Confirm</text>' +
        '<rect x="12" y="180" width="94" height="2" rx="1" fill="' + pal.line + '"/>' +
      '</g>' +
      caps(200, 32, s.tag || 'PRODUCT', pal, 5.4, 'middle'),
      pal, { label: s.title + ' mobile app' }
    );
  };

  /* Dashboard: sidebar, KPI strip, a drawn chart — no invented numbers. */
  LAYOUT.dashboard = function (pal, s) {
    return svg(
      '<rect width="400" height="300" fill="' + pal.panel + '"/>' +
      '<rect x="18" y="22" width="364" height="256" rx="8" fill="' + pal.bg + '"/>' +
      '<rect x="18" y="22" width="76" height="256" rx="8" fill="' + pal.panel + '"/>' +
      mark(38, 46, 16, pal, 'bars') +
      caps(52, 44, s.title, pal, 5.6) +
      [0,1,2,3,4].map(function (i) { return '<rect x="30" y="' + (70 + i*20) + '" width="52" height="10" rx="3" fill="' + (i === 0 ? pal.accent : pal.photo) + '" opacity="' + (i === 0 ? 0.9 : 0.6) + '"/>'; }).join('') +
      caps(108, 46, (s.sub || 'Overview').toUpperCase(), pal, 5.2) +
      [0,1,2].map(function (i) {
        return '<g><rect x="' + (108 + i*84) + '" y="58" width="76" height="42" rx="5" fill="' + pal.panel + '"/>' +
          '<rect x="' + (116 + i*84) + '" y="68" width="24" height="3" rx="1.5" fill="' + pal.soft + '" opacity=".5"/>' +
          '<text x="' + (116 + i*84) + '" y="90" fill="' + pal.ink + '" font-family="Outfit,system-ui,sans-serif" font-size="12" font-weight="800">' + ['₦4.2m','312','96%'][i] + '</text></g>';
      }).join('') +
      '<rect x="108" y="112" width="258" height="98" rx="5" fill="' + pal.panel + '"/>' +
      '<path d="M108 186h258" stroke="' + pal.line + '"/>' +
      '<path d="M124 186l24-18 22 8 26-30 24 12 26-34 26 16 24-22" fill="none" stroke="' + pal.accent + '" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>' +
      '<path d="M124 186l24-18 22 8 26-30 24 12 26-34 26 16 24-22v60H124z" fill="' + pal.accent + '" opacity=".12"/>' +
      [0,1,2,3].map(function (i) { return '<rect x="' + (108 + i*66) + '" y="224" width="56" height="36" rx="4" fill="' + pal.panel + '"/><rect x="' + (116 + i*66) + '" y="232" width="18" height="3" rx="1.5" fill="' + pal.accent + '" opacity=".8"/><rect x="' + (116 + i*66) + '" y="240" width="38" height="2.4" rx="1.2" fill="' + pal.soft + '" opacity=".4"/>'; }).join(''),
      pal, { label: s.title + ' dashboard' }
    );
  };

  /* Apparel: a flat-lay tee with a chest print and a size tag. */
  LAYOUT.apparel = function (pal, s) {
    return svg(
      '<rect width="400" height="300" fill="' + pal.panel + '"/>' +
      '<path d="M150 62l-58 26 14 44 22-8v112h144V124l22 8 14-44-58-26-20 14h-60z" fill="' + pal.bg + '" stroke="' + pal.line + '"/>' +
      '<path d="M170 62c0 14 14 22 30 22s30-8 30-22" fill="none" stroke="' + pal.line + '"/>' +
      mark(200, 150, 40, pal, s.mark || 'circle') +
      display(200, 196, s.title, pal, 13, 'middle') +
      caps(200, 210, s.sub || 'STUDIO UNIFORM', pal, 4.8, 'middle') +
      '<rect x="286" y="196" width="46" height="58" rx="3" fill="' + pal.bg + '" stroke="' + pal.line + '"/>' +
      caps(309, 214, 'SIZE', pal, 4.4, 'middle') +
      display(309, 240, 'M', pal, 16, 'middle') +
      caps(309, 250, s.tag || '100% COTTON', pal, 3.8, 'middle') +
      caps(30, 40, 'FRONT PRINT', pal, 5.4) +
      caps(370, 276, 'DTF · 3 COLOUR', pal, 5.4, 'end') +
      '<circle cx="330" cy="86" r="26" fill="none" stroke="' + pal.accent + '" stroke-dasharray="2 3" opacity=".7"/>' +
      caps(330, 88, 'SPOT', pal, 4.2, 'middle'),
      pal, { label: s.title + ' apparel print' }
    );
  };

  /* Mug: the wrap shown flat, plus the mug itself. */
  LAYOUT.mug = function (pal, s) {
    return svg(
      '<rect width="400" height="300" fill="' + pal.panel + '"/>' +
      '<rect x="40" y="52" width="190" height="128" rx="4" fill="' + pal.bg + '" stroke="' + pal.line + '" stroke-dasharray="3 3" opacity=".8"/>' +
      caps(48, 44, 'ARTWORK WRAP · 210 × 90MM', pal, 5) +
      '<g transform="translate(48,64)">' + mark(28, 34, 34, pal, s.mark) + display(58, 32, s.title, pal, 17) + caps(58, 46, s.sub || 'DAILY RITUAL', pal, 4.8) + chipRow(58, 68, pal, [pal.accent, pal.ink]) + '</g>' +
      '<path d="M256 96h58a34 34 0 0 1 0 68h-58" fill="none" stroke="' + pal.line + '" stroke-width="10"/>' +
      '<path d="M212 84h48v112h-48z" fill="none" stroke="' + pal.line + '"/>' +
      '<rect x="212" y="84" width="22" height="112" rx="10" fill="' + pal.bg + '" stroke="' + pal.line + '"/>' +
      '<g transform="translate(240,110)">' + mark(0, 0, 26, pal, s.mark) + '</g>' +
      '<ellipse cx="236" cy="84" rx="24" ry="6" fill="' + pal.bg + '" stroke="' + pal.line + '"/>' +
      '<g opacity=".55" stroke="' + pal.soft + '" stroke-width="1.4" stroke-linecap="round" fill="none"><path d="M228 60c-6-8 6-10 0-18"/><path d="M244 62c-6-9 6-11 0-20"/></g>' +
      caps(40, 214, 'CERAMIC · DISHWASHER SAFE', pal, 5.2) +
      caps(360, 214, '350ML', pal, 5.2, 'end'),
      pal, { label: s.title + ' mug wrap' }
    );
  };

  /* Packaging: a box in perspective with a label panel and a dieline. */
  LAYOUT.package = function (pal, s) {
    return svg(
      '<rect width="400" height="300" fill="' + pal.panel + '"/>' +
      '<g transform="translate(160,150)">' +
        '<path d="M-70-70L0-104 70-70 0-36z" fill="' + pal.bg + '" stroke="' + pal.line + '"/>' +
        '<path d="M-70-70v84L0 48 70 14v-84L0-36z" fill="' + pal.photo + '" stroke="' + pal.line + '"/>' +
        '<path d="M-70-70L0-36 70-70" fill="none" stroke="' + pal.line + '"/>' +
        '<path d="M0-36V48" stroke="' + pal.line + '"/>' +
        '<rect x="-58" y="-24" width="46" height="54" rx="2" fill="' + pal.bg + '" opacity=".94"/>' +
        '<g transform="translate(-35,-2)">' + mark(0, 0, 16, pal, s.mark) + '</g>' +
        '<text x="-35" y="16" fill="' + pal.ink + '" font-family="Outfit,system-ui,sans-serif" font-size="6.4" font-weight="800" text-anchor="middle">' + esc(s.title) + '</text>' +
        '<rect x="12" y="0" width="42" height="3" rx="1.5" fill="' + pal.accent + '"/>' +
        '<rect x="12" y="8" width="30" height="2.4" rx="1.2" fill="' + pal.bg + '" opacity=".5"/>' +
      '</g>' +
      caps(30, 40, 'STRUCTURE', pal, 5.4) +
      '<g opacity=".85" stroke="' + pal.soft + '" fill="none" stroke-width=".9" stroke-dasharray="3 3"><path d="M290 62h74v54h-74z"/><path d="M290 62l37 27 37-27M327 89v27"/></g>' +
      caps(327, 132, 'DIELINE', pal, 4.6, 'middle') +
      caps(30, 268, 'KRAFT / MATTE LAMINATE', pal, 5.2) +
      caps(370, 268, s.tag || 'SMALL BATCH', pal, 5.2, 'end'),
      pal, { label: s.title + ' packaging' }
    );
  };

  /* Stationery: a notebook and a pad, both with a printed header. */
  LAYOUT.stationery = function (pal, s) {
    return svg(
      '<rect width="400" height="300" fill="' + pal.panel + '"/>' +
      '<g transform="rotate(-4 150 160)">' +
        '<rect x="52" y="54" width="176" height="216" rx="4" fill="' + pal.bg + '" stroke="' + pal.line + '"/>' +
        '<rect x="52" y="54" width="10" height="216" fill="' + pal.accent + '" opacity=".85"/>' +
        '<g transform="translate(84,96)">' + mark(0, 0, 20, pal, s.mark) + '</g>' +
        display(84, 138, s.title, pal, 15) +
        caps(84, 152, s.sub || 'EXERCISE BOOK', pal, 4.8) +
        '<path d="M84 166h110" stroke="' + pal.line + '"/>' +
        body(84, 182, 'Name .................................', pal, 6.4) +
        body(84, 198, 'Class .................................', pal, 6.4) +
        body(84, 214, 'Subject ...............................', pal, 6.4) +
        '<g opacity=".5">' + [0,1,2].map(function (i) { return '<rect x="84" y="' + (232 + i*10) + '" width="110" height="2" rx="1" fill="' + pal.soft + '"/>'; }).join('') + '</g>' +
      '</g>' +
      '<g transform="rotate(4 290 150)">' +
        '<rect x="222" y="92" width="148" height="150" rx="3" fill="' + pal.bg + '" stroke="' + pal.line + '"/>' +
        '<rect x="222" y="92" width="148" height="34" fill="' + pal.ink + '" opacity=".92"/>' +
        '<text x="234" y="113" fill="' + pal.bg + '" font-family="Outfit,system-ui,sans-serif" font-size="7.4" font-weight="800">' + esc(s.title) + ' · MEMO</text>' +
        [0,1,2,3,4].map(function (i) { return '<rect x="234" y="' + (144 + i*18) + '" width="124" height="1.4" fill="' + pal.soft + '" opacity=".45"/>'; }).join('') +
        '<rect x="352" y="92" width="18" height="34" fill="' + pal.accent + '" opacity=".6"/>' +
      '</g>' +
      caps(30, 288, '80GSM · PERFORATED', pal, 5) +
      caps(370, 288, s.tag || 'BULK READY', pal, 5, 'end'),
      pal, { label: s.title + ' stationery' }
    );
  };

  /* Label: die-cut labels on a sheet — round, rectangular, and a care tag. */
  LAYOUT.label = function (pal, s) {
    return svg(
      '<rect width="400" height="300" fill="' + pal.panel + '"/>' +
      '<rect x="34" y="34" width="332" height="232" rx="4" fill="' + pal.bg + '" stroke="' + pal.line + '"/>' +
      '<circle cx="118" cy="124" r="52" fill="' + pal.accent + '"/>' +
      '<text x="118" y="136" fill="' + pal.bg + '" font-family="Outfit,system-ui,sans-serif" font-size="30" font-weight="800" text-anchor="middle" letter-spacing="-1.5">' + esc((s.title || 'P').charAt(0)) + '</text>' +
      caps(118, 192, 'ROUND · 60MM', pal, 4.8, 'middle') +
      '<rect x="196" y="76" width="140" height="70" rx="3" fill="' + pal.bg + '" stroke="' + pal.line + '"/>' +
      '<g transform="translate(212,96)">' + mark(0, 0, 18, pal, s.mark) + '</g>' +
      caps(230, 96, s.title, pal, 5.6) +
      caps(230, 108, s.sub || 'HANDMADE IN ABUJA', pal, 4.2) +
      '<rect x="212" y="120" width="90" height="2" rx="1" fill="' + pal.accent + '"/>' +
      '<rect x="212" y="128" width="60" height="2" rx="1" fill="' + pal.soft + '" opacity=".5"/>' +
      '<path d="M196 168h140l-14 34h-112z" fill="' + pal.bg + '" stroke="' + pal.line + '"/>' +
      '<g transform="translate(266,180)">' + mark(0, 0, 14, pal, 'circle') + '</g>' +
      caps(266, 196, 'CARE LABEL', pal, 4.2, 'middle') +
      '<g opacity=".55" stroke="' + pal.soft + '" stroke-width=".8" fill="none"><path d="M34 150h332M34 34v232" stroke-dasharray="2 6"/></g>' +
      caps(34, 282, 'WATERPROOF VINYL', pal, 5) +
      caps(366, 282, s.tag || 'SHEET OF 24', pal, 5, 'end'),
      pal, { label: s.title + ' labels' }
    );
  };

  /* Invitation: the folded card, the envelope, and the RSVP slip. */
  LAYOUT.invitation = function (pal, s) {
    return svg(
      '<rect width="400" height="300" fill="' + pal.panel + '"/>' +
      '<rect x="46" y="40" width="200" height="216" rx="2" fill="' + pal.bg + '" stroke="' + pal.line + '"/>' +
      '<rect x="58" y="52" width="176" height="192" fill="none" stroke="' + pal.accent + '" opacity=".55"/>' +
      caps(146, 84, s.tag || 'TOGETHER WITH FAMILIES', pal, 4.6, 'middle') +
      display(146, 122, s.title, pal, 21, 'middle') +
      '<path d="M118 136h56" stroke="' + pal.accent + '"/>' +
      body(146, 156, s.sub || 'request the pleasure of your company', pal, 5.6, 'middle') +
      caps(146, 186, 'SATURDAY · 12 DECEMBER', pal, 4.8, 'middle') +
      caps(146, 200, 'THE GARDEN PAVILION, ABUJA', pal, 4.4, 'middle') +
      caps(146, 226, 'RSVP BY 01 DEC', pal, 4.2, 'middle') +
      '<g transform="translate(280,150) rotate(6)">' +
        '<rect width="96" height="70" rx="2" fill="' + pal.bg + '" stroke="' + pal.line + '"/>' +
        '<path d="M0 0l48 34 48-34" fill="none" stroke="' + pal.line + '"/>' +
        '<g transform="translate(48,44)">' + mark(0, 0, 14, pal, s.mark) + '</g>' +
      '</g>' +
      '<g transform="translate(272,216) rotate(-3)">' +
        '<rect width="102" height="50" rx="2" fill="' + pal.bg + '" stroke="' + pal.line + '"/>' +
        '<path d="M0 0l51 30 51-30" fill="none" stroke="' + pal.line + '"/>' +
        caps(51, 44, 'RSVP', pal, 4.4, 'middle') +
      '</g>',
      pal, { label: s.title + ' invitation' }
    );
  };

  /* Key holder: a fob with a ring, embossed mark, and the room number. */
  LAYOUT.key = function (pal, s) {
    return svg(
      '<rect width="400" height="300" fill="' + pal.panel + '"/>' +
      '<circle cx="120" cy="96" r="34" fill="none" stroke="' + pal.soft + '" stroke-width="4" opacity=".55"/>' +
      '<g transform="translate(148,150) rotate(-8)">' +
        '<rect width="150" height="94" rx="8" fill="' + pal.bg + '" stroke="' + pal.line + '"/>' +
        '<circle cx="20" cy="47" r="9" fill="none" stroke="' + pal.soft + '" stroke-width="2.4" opacity=".7"/>' +
        '<g transform="translate(44,36)">' + mark(0, 0, 22, pal, s.mark) + '</g>' +
        display(64, 34, s.title, pal, 10) +
        caps(64, 46, s.sub || 'HOTEL & SUITES', pal, 4.2) +
        caps(20, 74, 'ROOM 214', pal, 5.2) +
        '<rect x="20" y="80" width="110" height="2" rx="1" fill="' + pal.accent + '"/>' +
      '</g>' +
      '<g transform="translate(250,120) rotate(7)" opacity=".9">' +
        '<rect width="110" height="66" rx="6" fill="' + pal.accent + '"/>' +
        '<text x="16" y="42" fill="' + pal.bg + '" font-family="Outfit,system-ui,sans-serif" font-size="22" font-weight="800" letter-spacing="-1">' + esc((s.title || 'P').charAt(0)) + '</text>' +
        caps(62, 22, 'ACCESS', pal, 4, 'start', pal.bg) +
      '</g>' +
      caps(30, 274, 'LEATHER · EMBOSSED', pal, 5) +
      caps(370, 274, s.tag || 'GIFT PACK', pal, 5, 'end'),
      pal, { label: s.title + ' key holder' }
    );
  };

  /* Badge: a pin badge and a lanyard card side by side. */
  LAYOUT.badge = function (pal, s) {
    return svg(
      '<rect width="400" height="300" fill="' + pal.panel + '"/>' +
      '<circle cx="128" cy="150" r="66" fill="' + pal.accent + '"/>' +
      '<circle cx="128" cy="150" r="56" fill="none" stroke="' + pal.bg + '" opacity=".4"/>' +
      mark(128, 132, 34, { bg: pal.accent, accent: pal.bg, ink: pal.bg, soft: pal.bg, line: pal.bg, panel: pal.accent, photo: pal.accent }, s.mark || 'circle') +
      '<text x="128" y="182" fill="' + pal.bg + '" font-family="Outfit,system-ui,sans-serif" font-size="8.6" font-weight="800" text-anchor="middle" letter-spacing="1.4">' + esc(s.title.toUpperCase()) + '</text>' +
      caps(128, 236, 'PIN · 58MM', pal, 4.8, 'middle') +
      '<g transform="translate(226,58)">' +
        '<rect width="130" height="176" rx="7" fill="' + pal.bg + '" stroke="' + pal.line + '"/>' +
        '<rect width="130" height="6" rx="3" fill="' + pal.accent + '"/>' +
        '<rect x="24" y="26" width="10" height="26" rx="5" fill="none" stroke="' + pal.soft + '" opacity=".6"/>' +
        photo(14, 66, 102, 64, pal, 'PORTRAIT') +
        display(65, 148, s.sub || 'Adaeze Obi', pal, 8.4, 'middle') +
        caps(65, 160, 'SALES · TEAM 04', pal, 4.2, 'middle') +
        '<g opacity=".8">' + [0,1,2,3,4,5,6,7,8,9,10].map(function (i) { return '<rect x="' + (14 + i*10) + '" y="120" width="' + (i%3?1:2.4) + '" height="8" fill="' + pal.soft + '" opacity=".5"/>'; }).join('') + '</g>' +
        '<rect x="14" y="166" width="102" height="2" fill="' + pal.line + '"/>' +
      '</g>' +
      caps(370, 274, s.tag || 'EVENT READY', pal, 5, 'end'),
      pal, { label: s.title + ' badge' }
    );
  };

  /* Banner: a roll-up stand with a headline and a photo panel. */
  LAYOUT.banner = function (pal, s) {
    return svg(
      '<rect width="400" height="300" fill="' + pal.panel + '"/>' +
      '<g transform="translate(120,30)">' +
        '<rect width="160" height="214" rx="2" fill="' + pal.bg + '" stroke="' + pal.line + '"/>' +
        photo(10, 10, 140, 84, pal, 'PHOTO') +
        display(14, 118, s.title, pal, 13) +
        caps(14, 130, s.sub || 'GRAND OPENING', pal, 4.4) +
        '<path d="M14 142h132" stroke="' + pal.accent + '"/>' +
        body(14, 158, 'Saturday · 10am', pal, 5.6) +
        body(14, 170, '12 Ademola Way, Abuja', pal, 5.6) +
        '<g transform="translate(126,166)" opacity=".85">' + [0,1,2,3,4,5].map(function (i) { return '<rect x="' + (i*4) + '" y="0" width="' + (i%3?1:2.4) + '" height="14" fill="' + pal.soft + '" opacity=".6"/>'; }).join('') + '</g>' +
        '<rect x="14" y="186" width="76" height="18" rx="9" fill="' + pal.accent + '"/>' +
        '<text x="52" y="198" fill="' + pal.bg + '" font-family="Outfit,system-ui,sans-serif" font-size="5.6" font-weight="800" text-anchor="middle">Visit us</text>' +
      '</g>' +
      '<rect x="112" y="244" width="176" height="8" rx="4" fill="' + pal.bg + '" stroke="' + pal.line + '"/>' +
      '<rect x="112" y="252" width="176" height="4" rx="2" fill="' + pal.soft + '" opacity=".3"/>' +
      caps(30, 44, 'ROLL-UP', pal, 5.4) +
      caps(370, 44, '850 × 2000MM', pal, 5.4, 'end') +
      caps(30, 282, 'OUTDOOR INK', pal, 5) +
      caps(370, 282, s.tag || 'REUSABLE', pal, 5, 'end'),
      pal, { label: s.title + ' banner' }
    );
  };

  /* ------------------------------------------------------- card faces -- */
  /* A smart card, drawn flat at true card proportions so it can be flipped in
     CSS 3D. Front and back are a matched pair: same mark, same accent. */
  function cardFace(name, side, pal, s) {
    var g = 'cf' + side + Math.abs((s.title + s.name).length * 7);
    var w = 400, h = 252;
    if (side === 'front') {
      return '<svg viewBox="0 0 400 252" role="img" aria-label="Front of the card">' +
        '<defs><linearGradient id="' + g + '" x1="0" y1="0" x2="1" y2="1">' +
          '<stop offset="0" stop-color="' + pal.panel + '"/><stop offset="1" stop-color="' + pal.bg + '"/></linearGradient></defs>' +
        '<rect width="400" height="252" rx="16" fill="url(#' + g + ')"/>' +
        '<rect x=".6" y=".6" width="398.8" height="250.8" rx="15.4" fill="none" stroke="' + pal.line + '"/>' +
        '<circle cx="352" cy="24" r="86" fill="' + pal.accent + '" opacity=".07"/>' +
        mark(48, 52, 30, pal, s.mark || 'circle') +
        caps(74, 50, s.title, pal, 7.4) +
        caps(74, 61, 'DIGITAL BUSINESS CARD', pal, 4.2) +
        '<g transform="translate(350,50)" fill="none" stroke="' + pal.accent + '" stroke-width="2" stroke-linecap="round">' +
          '<path d="M-8-9a12 12 0 0 1 0 18"/><path d="M-18-17a24 24 0 0 1 0 34" opacity=".55"/><path d="M2-3a5 5 0 0 1 0 6"/>' +
        '</g>' +
        '<rect x="48" y="104" width="46" height="34" rx="6" fill="' + pal.accent + '"/>' +
        '<g stroke="' + pal.bg + '" stroke-width="1" opacity=".75"><path d="M56 113h30M56 122h30M56 131h30"/><path d="M62 104v34M74 104v34M86 104v34"/></g>' +
        '<text x="48" y="176" fill="' + pal.ink + '" font-family="Outfit,system-ui,sans-serif" font-size="26" font-weight="800" letter-spacing="-1">' + esc(s.name) + '</text>' +
        '<text x="48" y="196" fill="' + pal.soft + '" font-family="Outfit,system-ui,sans-serif" font-size="9.4" letter-spacing=".6">' + esc(s.role || 'Tap or scan to open my profile') + '</text>' +
        '<path d="M48 210h180" stroke="' + pal.line + '"/>' +
        '<g transform="translate(48,220)" fill="' + pal.soft + '" opacity=".9">' +
          '<path d="M0 0h6v6H0zM8 0h3v3H8zM13 0h3v3h-3zM8 5h3v3H8zM13 6h3v3h-3zM18 0h3v6h-3zM22 4h3v3h-3zM18 8h3v2h-3z"/>' +
        '</g>' +
        caps(76, 230, 'PIXELSTUDIOS.COM.NG', pal, 4.6) +
        caps(352, 230, 'NFC + QR', pal, 4.6, 'end') +
      '</svg>';
    }
    return '<svg viewBox="0 0 400 252" role="img" aria-label="Back of the card">' +
      '<rect width="400" height="252" rx="16" fill="' + pal.accent + '"/>' +
      '<g opacity=".16" fill="' + pal.bg + '"><circle cx="330" cy="220" r="96"/><circle cx="330" cy="220" r="66"/></g>' +
      mark(74, 106, 54, { bg: pal.accent, accent: pal.bg, ink: pal.bg, soft: pal.bg, line: pal.bg, panel: pal.accent, photo: pal.accent }, s.mark || 'circle') +
      '<text x="74" y="160" fill="' + pal.bg + '" font-family="Outfit,system-ui,sans-serif" font-size="7" font-weight="700" letter-spacing="2.6">' + esc(s.title.toUpperCase()) + '</text>' +
      '<g transform="translate(300,196)" opacity=".9">' +
        [0,1,2,3,4,5].map(function (i) { return '<rect x="' + (i*5) + '" y="0" width="' + (i % 3 ? 1.6 : 3) + '" height="20" fill="' + pal.bg + '"/>'; }).join('') +
      '</g>' +
      caps(74, 206, 'TAP TO SHARE', pal, 5, 'start', pal.bg) +
      caps(74, 218, 'NO APP NEEDED', pal, 5, 'start', pal.bg) +
      '<rect x="74" y="188" width="86" height="1.4" fill="' + pal.bg + '" opacity=".5"/>' +
    '</svg>';
  }

  /** Front + back faces for the 3D preview, from a product's palette. */
  function faces(paletteName, sample) {
    var pal = P[paletteName] || P.noir;
    var s = { title: sample.title, name: sample.name || 'Your Name', role: sample.role || 'Tap or scan to open my profile', mark: sample.mark || 'circle' };
    return { front: cardFace('x', 'front', pal, s), back: cardFace('x', 'back', pal, s), palette: paletteName };
  }

  /* -------------------------------------------------------------- binding -- */
  var KIND_LAYOUT = {
    brand:      ['lockup', 'monogram', 'emblem'],
    social:     ['social'],
    menu:       ['menu'],
    poster:     ['poster'],
    card:       ['card2', 'smartcard'],
    nfc:        ['smartcard', 'card2'],
    profile:    ['profile', 'web'],
    web:        ['web'],
    shop:       ['shop'],
    device:     ['app'],
    dashboard:  ['dashboard'],
    apparel:    ['apparel'],
    mug:        ['mug'],
    package:    ['package'],
    stationery: ['stationery'],
    key:        ['key'],
    label:      ['label'],
    invitation: ['invitation'],
    badge:      ['badge'],
    banner:     ['banner']
  };

  var PALETTE_ORDER = ['noir', 'ivory', 'clay', 'sage', 'ink', 'ocean', 'plum', 'night'];

  /**
   * Pick a palette + layout for a sample, deterministically, so the same
   * sample always looks the same across reloads and pages.
   */
  function art(kind, index, sample) {
    var layouts = KIND_LAYOUT[kind] || ['lockup'];
    var layoutName = layouts[index % layouts.length];
    var paletteName = PALETTE_ORDER[(index * 3 + kind.length) % PALETTE_ORDER.length];
    var pal = P[paletteName];
    var title = sample.title;
    var s = {
      title: title,
      sub: sample.sub || '',
      tag: sample.tag || '',
      mark: sample.mark || ['circle', 'bars', 'arc', 'diamond', 'stack'][index % 5]
    };
    var draw = LAYOUT[layoutName] || LAYOUT.lockup;
    return {
      palette: paletteName,
      svg: draw(pal, s),
      layout: layoutName
    };
  }

  root.PixelSampleArt = { art: art, faces: faces, palettes: P, esc: esc };
})(window);
