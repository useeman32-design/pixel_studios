/* ============================================================================
 * PIXEL STUDIOS · profile library data
 * ----------------------------------------------------------------------------
 * Two kinds of profile, deliberately not one:
 *
 *   PERSONAL  someone selling their own skill — a name, a face, a rank,
 *             what they do, listings, a gallery, hours, an office.
 *   BUSINESS  an organisation with tabs — home, about, gallery, team,
 *             contact, listings — a logo field and a hero field.
 *
 * Every entry here is demo content for a fictional person or company. The
 * names, numbers, addresses and prices are invented; nothing is a real client
 * or an endorsement.
 *
 * Each profile carries:
 *   id, kind, theme, layout, name, logo/initials, category, city, tagline,
 *   accent + surface colours, art (the bundled SVG), and kind-specific data.
 *
 * THEMES  20 for personal profiles, 10 shared with the business set.
 * LAYOUTS personal: classic, split, magazine, compact, banner, editorial,
 *          sideline, poster
 *         business: classic, storefront, split, banner, editorial, catalog,
 *          showcase, grid, card, directory
 * ==========================================================================*/

(function (window) {
  'use strict';

  function slug(s) {
    return String(s).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  }
  function initials(name) {
    return String(name).split(/\s+/).filter(Boolean).slice(0, 2)
      .map(function (w) { return w[0]; }).join('').toUpperCase();
  }
  function phone(n) { return '+234 ' + n; }

  /* ------------------------------------------------------------------ themes -- */
  /* mode decides which ink the layout uses; surface is the page ground. */
  var THEMES = {
    sandstone: { name: 'Sandstone', surface: '#faf6f0', ink: '#241c12', accent: '#b06a3b', soft: '#f0e5d8', mode: 'light' },
    ink: { name: 'Ink & Bone', surface: '#14161a', ink: '#f4f1ea', accent: '#d8c9a8', soft: '#1e2228', mode: 'dark' },
    northline: { name: 'Northline', surface: '#101a24', ink: '#eaf1f6', accent: '#4fc3d9', soft: '#16232f', mode: 'dark' },
    grove: { name: 'Grove', surface: '#f5f8f2', ink: '#18251a', accent: '#3d7a4a', soft: '#e4eddf', mode: 'light' },
    brass: { name: 'Brass', surface: '#1a130a', ink: '#f6ecd6', accent: '#d9a441', soft: '#251b0f', mode: 'dark' },
    clay: { name: 'Clay', surface: '#fbf3f0', ink: '#2c1a16', accent: '#b4553c', soft: '#f3e2dd', mode: 'light' },
    slate: { name: 'Slate', surface: '#1b1f24', ink: '#eef1f4', accent: '#8fb3c9', soft: '#242a31', mode: 'dark' },
    linen: { name: 'Linen', surface: '#fbfaf7', ink: '#1c1d1a', accent: '#7c8577', soft: '#eeeee7', mode: 'light' },
    midnight: { name: 'Midnight', surface: '#0d1220', ink: '#e9edfb', accent: '#7b8cff', soft: '#151d31', mode: 'dark' },
    coral: { name: 'Coral', surface: '#fff7f4', ink: '#2a1b19', accent: '#e4694a', soft: '#ffe6dd', mode: 'light' },
    olive: { name: 'Olive', surface: '#f6f6ee', ink: '#23261a', accent: '#78823f', soft: '#e8ead6', mode: 'light' },
    cocoa: { name: 'Cocoa', surface: '#1a1210', ink: '#f7ece4', accent: '#c98a63', soft: '#251a16', mode: 'dark' },
    azure: { name: 'Azure', surface: '#f2f8fd', ink: '#102434', accent: '#1d7fbf', soft: '#e0eefa', mode: 'light' },
    plum: { name: 'Plum', surface: '#1a1020', ink: '#f4eaf9', accent: '#c084d8', soft: '#251630', mode: 'dark' },
    bone: { name: 'Bone', surface: '#fdfcf9', ink: '#1a1a17', accent: '#1f6f5b', soft: '#f1efe6', mode: 'light' },
    ember: { name: 'Ember', surface: '#17110d', ink: '#fbeade', accent: '#ff8a4c', soft: '#231812', mode: 'dark' },
    sage: { name: 'Sage', surface: '#f4f7f5', ink: '#1b2620', accent: '#5c8a73', soft: '#e3ece6', mode: 'light' },
    rose: { name: 'Rose', surface: '#fdf5f6', ink: '#2a1a1e', accent: '#c0566e', soft: '#f8e5e9', mode: 'light' },
    graphite: { name: 'Graphite', surface: '#151617', ink: '#f0f0ee', accent: '#b9beb4', soft: '#202224', mode: 'dark' },
    gold: { name: 'Old Gold', surface: '#100f0b', ink: '#f7f1e0', accent: '#c9a75a', soft: '#1c1a13', mode: 'dark' },
    tide: { name: 'Tide', surface: '#eef6f7', ink: '#0f2b2e', accent: '#12858c', soft: '#dcecee', mode: 'light' }
  };

  /* ----------------------------------------------------------- the people -- */
  var PEOPLE = [
    {
      id: 'adaeze-okafor', name: 'Adaeze Okafor', role: 'Brand Designer', rank: 'Senior Partner',
      business: 'Okafor & Co. Brand Studio', category: 'Design', city: 'Enugu, Enugu State',
      theme: 'sandstone', layout: 'classic', art: 'brand',
      tagline: 'Identity systems that hold up on a 3cm card and a 3m wall.',
      bio: 'Fourteen years building brand systems for firms that outgrew their first logo. I work end to end — naming, mark, type, guidelines — and I stay for the rollout so the work survives contact with reality.',
      handles: { instagram: '@adaeze.designs', behance: 'adaezeokafor', linkedin: 'in/adaezeokafor', website: 'adaeze.studio' },
      what: ['Brand identity systems', 'Logo & wordmark design', 'Packaging & print', 'Brand guidelines'],
      listings: [
        { title: 'Identity sprint', meta: '2 weeks · fixed scope', price: 'From ₦850,000' },
        { title: 'Full brand system', meta: '5–7 weeks · mark, type, colour, guidelines', price: 'From ₦2.4m' },
        { title: 'Package design', meta: 'Per SKU · dielines included', price: 'From ₦320,000' }
      ],
      gallery: ['brand', 'atelier', 'print', 'motif'],
      hours: [
        { d: 'Monday – Thursday', t: '9:00 – 18:00' },
        { d: 'Friday', t: '9:00 – 15:00' },
        { d: 'Saturday', t: 'By appointment' },
        { d: 'Sunday', t: 'Closed' }
      ],
      office: '12 Amaechi Lane, New Haven, Enugu', email: 'hello@adaeze.studio', whatsapp: '903 411 8820'
    },
    {
      id: 'tunde-adeyemi', name: 'Tunde Adeyemi', role: 'Coffee Roaster', rank: 'Founder',
      business: 'Brewhaus Roastery', category: 'Food & drink', city: 'Lekki, Lagos',
      theme: 'cocoa', layout: 'split', art: 'coffee',
      tagline: 'Small-batch Nigerian coffee, roasted the week you drink it.',
      bio: 'I started roasting out of a shop in Yaba in 2019 with one 5kg drum and a stubborn belief that Nigerian-grown coffee could hold its own. We now roast weekly for cafés and kitchens across Lagos.',
      handles: { instagram: '@brewhaus.ng', x: '@brewhausng', linkedin: 'in/tundeadeyemi', website: 'brewhaus.ng' },
      what: ['Weekly roasting', 'Wholesale supply', 'Barista training', 'Café consulting'],
      listings: [
        { title: 'Wholesale beans', meta: '5kg minimum · roasted to order', price: '₦14,500 / kg' },
        { title: 'Barista fundamentals', meta: 'Two-day course, six seats', price: '₦95,000 / seat' },
        { title: 'Café launch consult', meta: 'Menu, kit list, staffing', price: 'From ₦450,000' }
      ],
      gallery: ['coffee', 'bakery', 'kitchen', 'market'],
      hours: [
        { d: 'Monday – Friday', t: '7:30 – 17:00' },
        { d: 'Saturday', t: '8:00 – 14:00' },
        { d: 'Sunday', t: 'Closed' }
      ],
      office: '7 Admiralty Way, Lekki Phase 1, Lagos', email: 'tunde@brewhaus.ng', whatsapp: '802 774 6119'
    },
    {
      id: 'ifeoma-nwosu', name: 'Ifeoma Nwosu', role: 'Product Designer', rank: 'Lead Designer',
      business: 'Independent', category: 'Product & tech', city: 'Abuja, FCT',
      theme: 'midnight', layout: 'magazine', art: 'product',
      tagline: 'Interfaces for real users, on real devices, on real networks.',
      bio: 'I design product surfaces for fintech and health teams, mostly across West Africa. My work starts with the support inbox, not the moodboard — the complaints tell you what to build.',
      handles: { dribbble: 'ifeomanwosu', linkedin: 'in/ifeomanwosu', x: '@ifeoma_builds', website: 'ifeoma.design' },
      what: ['Product strategy', 'Interaction design', 'Design systems', 'Usability research'],
      listings: [
        { title: 'Product discovery sprint', meta: '1 week · research + map', price: 'From ₦620,000' },
        { title: 'Design system build', meta: 'Tokens, components, docs', price: 'From ₦1.8m' },
        { title: 'Monthly design partner', meta: 'Two days a week, rolling', price: '₦1.1m / month' }
      ],
      gallery: ['product', 'analytics', 'screen', 'mobile'],
      hours: [
        { d: 'Monday – Friday', t: '10:00 – 18:00' },
        { d: 'Saturday', t: 'Closed' },
        { d: 'Sunday', t: 'Closed' }
      ],
      office: 'Wuse 2, Abuja — visits by appointment', email: 'hello@ifeoma.design', whatsapp: '806 221 4407'
    },
    {
      id: 'amara-eze', name: 'Amara Eze', role: 'Family Physician', rank: 'Consultant',
      business: 'Cedar Care Family Clinic', category: 'Health', city: 'Ikeja, Lagos',
      theme: 'azure', layout: 'compact', art: 'care',
      tagline: 'A family doctor who remembers your family.',
      bio: 'Consultant family physician with twelve years in primary care. I run a small, deliberately unhurried practice — twenty patients a day, maximum, so an appointment is a conversation rather than a queue.',
      handles: { linkedin: 'in/amaraeze', instagram: '@cedarcare.ng', website: 'cedarcare.ng' },
      what: ['Family medicine', 'Chronic care', 'Women\'s health', 'Child wellness'],
      listings: [
        { title: 'New patient consult', meta: '45 minutes, full history', price: '₦25,000' },
        { title: 'Annual health review', meta: 'Screening panel + report', price: '₦68,000' },
        { title: 'Family plan', meta: 'Up to four people, yearly', price: '₦210,000' }
      ],
      gallery: ['care', 'clinic', 'wellness', 'green'],
      hours: [
        { d: 'Monday – Friday', t: '8:00 – 16:00' },
        { d: 'Saturday', t: '9:00 – 13:00' },
        { d: 'Sunday', t: 'Emergency only' }
      ],
      office: '3 Allen Avenue, Ikeja, Lagos', email: 'appointments@cedarcare.ng', whatsapp: '813 660 2201'
    },
    {
      id: 'chidi-obi', name: 'Chidi Obi', role: 'Structural Engineer', rank: 'Principal',
      business: 'Manifold Engineering', category: 'Property & built', city: 'Port Harcourt, Rivers',
      theme: 'graphite', layout: 'banner', art: 'engineering',
      tagline: 'Structures that behave the way the drawings promised.',
      bio: 'I lead structural design for mid-rise commercial work in the Niger Delta. My insistence is boring and effective: soil data first, conservative assumptions, and a supervisor on site who can stop the pour.',
      handles: { linkedin: 'in/chidiobi', website: 'manifold.ng' },
      what: ['Structural design', 'Site supervision', 'Due diligence', 'Remedial works'],
      listings: [
        { title: 'Structural appraisal', meta: 'Existing building, written report', price: 'From ₦480,000' },
        { title: 'Design & drawings', meta: 'Per floor, stamped', price: 'From ₦1.2m' },
        { title: 'Site supervision', meta: 'Weekly visits, monthly sign-off', price: '₦260,000 / month' }
      ],
      gallery: ['engineering', 'blueprint', 'bridge', 'site'],
      hours: [
        { d: 'Monday – Friday', t: '8:30 – 17:30' },
        { d: 'Saturday', t: '9:00 – 12:00' },
        { d: 'Sunday', t: 'Closed' }
      ],
      office: '18 Olu Obasanjo Road, Port Harcourt', email: 'chidi@manifold.ng', whatsapp: '805 330 9912'
    },
    {
      id: 'hauwa-abubakar', name: 'Hauwa Abubakar', role: 'Architect', rank: 'Founder',
      business: 'Formline Architects', category: 'Property & built', city: 'Abuja, FCT',
      theme: 'linen', layout: 'editorial', art: 'architecture',
      tagline: 'Houses that are cool in April and cheap to run in January.',
      bio: 'I design homes and small commercial buildings in the north, where the climate does most of the deciding. Courtyards, deep reveals, cross-ventilation — the oldest tricks, drawn precisely.',
      handles: { instagram: '@formline.arch', linkedin: 'in/hauwaabubakar', website: 'formline.ng' },
      what: ['Residential architecture', 'Small commercial', 'Passive climate design', 'Interior planning'],
      listings: [
        { title: 'Concept design', meta: 'Site study + three options', price: 'From ₦900,000' },
        { title: 'Full architectural set', meta: 'Drawings + approvals support', price: 'From ₦3.2m' },
        { title: 'Climate retrofit', meta: 'Existing home, one season of data', price: 'From ₦540,000' }
      ],
      gallery: ['architecture', 'interior', 'courtyard', 'blueprint'],
      hours: [
        { d: 'Monday – Thursday', t: '9:00 – 17:00' },
        { d: 'Friday', t: '9:00 – 13:00' },
        { d: 'Saturday – Sunday', t: 'Closed' }
      ],
      office: '41 Aminu Kano Crescent, Wuse 2, Abuja', email: 'studio@formline.ng', whatsapp: '809 771 3344'
    },
    {
      id: 'bola-oshodi', name: 'Bola Oshodi', role: 'Commercial Photographer', rank: 'Principal Photographer',
      business: 'Olu Frame', category: 'Creative', city: 'Surulere, Lagos',
      theme: 'ink', layout: 'poster', art: 'photography',
      tagline: 'Pictures that make a product look like it costs what it costs.',
      bio: 'Product and food photography for brands that sell online. I shoot on a blacked-out set in Surulere, light everything by hand, and deliver colour-managed files the same week — not a folder of raw images and an apology.',
      handles: { instagram: '@oluframe', behance: 'oluframe', website: 'oluframe.ng' },
      what: ['Product photography', 'Food & drink', 'E-commerce sets', 'Retouching'],
      listings: [
        { title: 'Studio half day', meta: '15 finished images', price: '₦180,000' },
        { title: 'E-commerce set', meta: 'Per SKU, three angles, cut-outs', price: '₦22,000 / SKU' },
        { title: 'Campaign shoot', meta: 'Full day, crew and lighting', price: 'From ₦650,000' }
      ],
      gallery: ['photography', 'studio', 'food', 'product'],
      hours: [
        { d: 'Monday – Friday', t: '9:00 – 18:00' },
        { d: 'Saturday', t: 'Shoots by booking' },
        { d: 'Sunday', t: 'Closed' }
      ],
      office: '9 Bode Thomas Road, Surulere, Lagos', email: 'book@oluframe.ng', whatsapp: '816 440 2277'
    },
    {
      id: 'mariam-yusuf', name: 'Mariam Yusuf', role: 'Academic Coach', rank: 'Director of Studies',
      business: 'Lingua House', category: 'Education', city: 'Kaduna, Kaduna State',
      theme: 'sage', layout: 'classic', art: 'education',
      tagline: 'Exam technique is a skill. It can be taught.',
      bio: 'Fifteen years preparing students for WAEC, JAMB and IELTS. I teach the paper, not just the subject — timing, structure, how the examiner marks — and I keep every class under eight students.',
      handles: { instagram: '@linguahouse', linkedin: 'in/mariamyusuf', website: 'linguahouse.ng' },
      what: ['IELTS preparation', 'JAMB & WAEC', 'Academic writing', 'University applications'],
      listings: [
        { title: 'IELTS intensive', meta: '6 weeks, twice weekly', price: '₦120,000' },
        { title: 'One-to-one coaching', meta: 'Per hour, in person or online', price: '₦18,000' },
        { title: 'Application review', meta: 'Essay + shortlist support', price: 'From ₦85,000' }
      ],
      gallery: ['education', 'books', 'classroom', 'study'],
      hours: [
        { d: 'Monday – Saturday', t: '8:00 – 19:00' },
        { d: 'Sunday', t: 'Closed' }
      ],
      office: '22 Constitution Road, Kaduna', email: 'study@linguahouse.ng', whatsapp: '803 220 8890'
    },
    {
      id: 'pulse-kelechi', name: 'Kelechi Umeh', role: 'Strength Coach', rank: 'Head Coach',
      business: 'Pulse Fitness', category: 'Sport & wellness', city: 'Gwarinpa, Abuja',
      theme: 'ember', layout: 'split', art: 'fitness',
      tagline: 'Progressive overload, written down, week after week.',
      bio: 'I coach people who have tried and quit. Every client gets a written programme, a monthly review and no shouting. Most of my clients are still training three years later.',
      handles: { instagram: '@pulsefit.ng', tiktok: '@pulsefit', whatsapp: '0814 000 1122' },
      what: ['Strength coaching', 'Beginner programmes', 'Small-group training', 'Nutrition basics'],
      listings: [
        { title: 'Assessment + programme', meta: '90 minutes, 8-week plan', price: '₦45,000' },
        { title: 'Personal training', meta: 'Ten-session block', price: '₦220,000' },
        { title: 'Small group', meta: 'Four people, 45 minutes', price: '₦9,000 / session' }
      ],
      gallery: ['fitness', 'gym', 'training', 'wellness'],
      hours: [
        { d: 'Monday – Friday', t: '5:30 – 21:00' },
        { d: 'Saturday', t: '6:00 – 14:00' },
        { d: 'Sunday', t: 'Closed' }
      ],
      office: '5th Avenue, Gwarinpa Estate, Abuja', email: 'train@pulsefit.ng', whatsapp: '814 000 1122'
    },
    {
      id: 'saffron-ngozi', name: 'Ngozi Ilo', role: 'Chef & Owner', rank: 'Chef Patron',
      business: 'Saffron Bowl', category: 'Food & drink', city: 'Victoria Island, Lagos',
      theme: 'brass', layout: 'magazine', art: 'kitchen',
      tagline: 'A fifteen-seat kitchen with one idea on the menu.',
      bio: 'I cook one seasonal menu at a time, changed every six weeks, built around what the market actually had on Saturday morning. No à la carte, no compromises on the sauce.',
      handles: { instagram: '@saffronbowl.ng', x: '@saffronbowl', website: 'saffronbowl.ng' },
      what: ['Tasting menus', 'Private dining', 'Chef\'s table', 'Cooking classes'],
      listings: [
        { title: 'Tasting menu', meta: 'Seven courses, Tuesday–Saturday', price: '₦72,000 / seat' },
        { title: 'Private dining', meta: 'Up to fifteen, menu on request', price: 'From ₦950,000' },
        { title: 'Class', meta: 'Saturday morning, ten seats', price: '₦38,000 / seat' }
      ],
      gallery: ['kitchen', 'food', 'plating', 'market'],
      hours: [
        { d: 'Tuesday – Saturday', t: '18:00 – 23:00' },
        { d: 'Sunday – Monday', t: 'Closed' }
      ],
      office: '14A Akin Adesola Street, Victoria Island, Lagos', email: 'table@saffronbowl.ng', whatsapp: '807 998 1234'
    },
    {
      id: 'dami-adeleke', name: 'Damilola Adeleke', role: 'Fashion Tailor', rank: 'Creative Director',
      business: 'Sable Thread', category: 'Fashion', city: 'Yaba, Lagos',
      theme: 'plum', layout: 'editorial', art: 'fashion',
      tagline: 'Cut for the body in front of me, not the mannequin.',
      bio: 'Bespoke tailoring for men and women, made in a small workshop where everything is cut by hand. I make two suits a week, and I will talk you out of a fabric that will not work.',
      handles: { instagram: '@sablethread', tiktok: '@sablethread', website: 'sablethread.ng' },
      what: ['Bespoke suits', 'Bridal & occasion', 'Alterations', 'Fabric sourcing'],
      listings: [
        { title: 'Two-piece suit', meta: 'Three fittings, six weeks', price: 'From ₦480,000' },
        { title: 'Aso-ebi set', meta: 'Per person, fabric included', price: 'From ₦95,000' },
        { title: 'Fitting consult', meta: '45 minutes, style + fabric', price: '₦15,000' }
      ],
      gallery: ['fashion', 'atelier', 'fabric', 'bridal'],
      hours: [
        { d: 'Monday – Friday', t: '10:00 – 18:00' },
        { d: 'Saturday', t: '10:00 – 16:00' },
        { d: 'Sunday', t: 'Closed' }
      ],
      office: '27 Herbert Macaulay Way, Yaba, Lagos', email: 'fitting@sablethread.ng', whatsapp: '805 112 6677'
    },
    {
      id: 'onyeka-okafor', name: 'Onyeka Okafor', role: 'Interior Stylist', rank: 'Principal Stylist',
      business: 'Aro Interiors', category: 'Property & built', city: 'Ikoyi, Lagos',
      theme: 'clay', layout: 'sideline', art: 'interior',
      tagline: 'Rooms finished down to the last switch plate.',
      bio: 'I style completed homes for people who have the furniture and none of the confidence. I work with what is already there first, then buy only what the room is actually missing.',
      handles: { instagram: '@arointeriors', pinterest: 'arointeriors', website: 'arointeriors.ng' },
      what: ['Room styling', 'Furniture sourcing', 'Colour planning', 'Styling for sale'],
      listings: [
        { title: 'Room styling', meta: 'One room, shoppable plan', price: 'From ₦260,000' },
        { title: 'Whole-home finish', meta: 'Three to six rooms', price: 'From ₦1.4m' },
        { title: 'Sale styling', meta: 'Per property, two weeks', price: 'From ₦380,000' }
      ],
      gallery: ['interior', 'living', 'textile', 'ceramic'],
      hours: [
        { d: 'Monday – Friday', t: '9:00 – 17:00' },
        { d: 'Saturday', t: 'By appointment' },
        { d: 'Sunday', t: 'Closed' }
      ],
      office: '6 Bourdillon Road, Ikoyi, Lagos', email: 'studio@arointeriors.ng', whatsapp: '802 556 3311'
    },
    {
      id: 'grace-etim', name: 'Grace Etim', role: 'Makeup Artist', rank: 'Lead Artist',
      business: 'Aster Beauty', category: 'Beauty', city: 'Uyo, Akwa Ibom',
      theme: 'rose', layout: 'banner', art: 'beauty',
      tagline: 'Skin first. The rest is a decision.',
      bio: 'Bridal and editorial makeup for all skin tones, with a kit built for humidity. I do trials on the day of the wedding breakfast, not three months before.',
      handles: { instagram: '@asterbeauty', tiktok: '@asterbeauty', whatsapp: '0810 223 4455' },
      what: ['Bridal makeup', 'Editorial', 'Lessons', 'Group bookings'],
      listings: [
        { title: 'Bridal package', meta: 'Trial + wedding day', price: 'From ₦180,000' },
        { title: 'Occasion makeup', meta: 'Per face, at the studio', price: '₦35,000' },
        { title: 'Personal lesson', meta: 'Two hours, your own kit', price: '₦55,000' }
      ],
      gallery: ['beauty', 'bridal', 'portrait', 'studio'],
      hours: [
        { d: 'Monday – Saturday', t: '8:00 – 19:00' },
        { d: 'Sunday', t: 'Bridals only' }
      ],
      office: '11 Oron Road, Uyo, Akwa Ibom', email: 'book@asterbeauty.ng', whatsapp: '810 223 4455'
    },
    {
      id: 'nasir-bello', name: 'Nasir Bello', role: 'Solar Installer', rank: 'Technical Lead',
      business: 'Sunpath Energy', category: 'Energy', city: 'Kano, Kano State',
      theme: 'olive', layout: 'compact', art: 'energy',
      tagline: 'Sized from your meter readings, not a catalogue.',
      bio: 'I install and maintain solar and inverter systems across Kano and Kaduna. Every quote starts with two weeks of your actual consumption, because most systems are sold too big.',
      handles: { linkedin: 'in/nasirbello', website: 'sunpath.ng' },
      what: ['Solar installation', 'Inverter systems', 'Maintenance', 'Load audits'],
      listings: [
        { title: 'Load audit', meta: 'Two weeks of data, written report', price: '₦45,000' },
        { title: '3kVA hybrid install', meta: 'Panels, battery, inverter', price: 'From ₦1.9m' },
        { title: 'Service visit', meta: 'Panels, wiring, battery health', price: '₦28,000' }
      ],
      gallery: ['energy', 'solar', 'install', 'grid'],
      hours: [
        { d: 'Monday – Friday', t: '8:00 – 17:00' },
        { d: 'Saturday', t: '9:00 – 14:00' },
        { d: 'Sunday', t: 'Emergency call-out' }
      ],
      office: '34 Zaria Road, Kano', email: 'hello@sunpath.ng', whatsapp: '806 774 2211'
    },
    {
      id: 'ebere-nnadi', name: 'Ebere Nnadi', role: 'Pharmacist', rank: 'Superintendent',
      business: 'Greenline Pharmacy', category: 'Health', city: 'Owerri, Imo State',
      theme: 'grove', layout: 'classic', art: 'pharmacy',
      tagline: 'The medicine, the dose, and the reason — every time.',
      bio: 'A community pharmacy that still explains things. We keep a file on every regular patient, check interactions properly, and will tell you when you do not need to buy anything.',
      handles: { instagram: '@greenlinepharm', linkedin: 'in/eberennadi', website: 'greenline.ng' },
      what: ['Prescriptions', 'Blood pressure checks', 'Medication reviews', 'Home delivery'],
      listings: [
        { title: 'Medication review', meta: '30 minutes with the pharmacist', price: '₦8,000' },
        { title: 'BP & sugar check', meta: 'Walk-in, results explained', price: '₦3,500' },
        { title: 'Delivery', meta: 'Same day within Owerri', price: '₦2,000' }
      ],
      gallery: ['pharmacy', 'care', 'wellness', 'clinic'],
      hours: [
        { d: 'Monday – Saturday', t: '8:00 – 20:00' },
        { d: 'Sunday', t: '10:00 – 16:00' }
      ],
      office: '8 Wetheral Road, Owerri, Imo State', email: 'care@greenline.ng', whatsapp: '803 449 1188'
    },
    {
      id: 'farida-sule', name: 'Farida Sule', role: 'Data Analyst', rank: 'Senior Analyst',
      business: 'Northstar Analytics', category: 'Product & tech', city: 'Abuja, FCT',
      theme: 'northline', layout: 'magazine', art: 'analytics',
      tagline: 'Dashboards nobody opens are decoration.',
      bio: 'I build reporting that a manager can read in ninety seconds and act on before lunch. Mostly SQL, Python and an unreasonable amount of time spent cleaning the source data.',
      handles: { linkedin: 'in/faridasule', github: 'faridasule', website: 'northstar.ng' },
      what: ['Reporting pipelines', 'Dashboard design', 'Data cleaning', 'Team training'],
      listings: [
        { title: 'Reporting audit', meta: 'What you have, what it misses', price: 'From ₦320,000' },
        { title: 'Dashboard build', meta: 'Up to three views, documented', price: 'From ₦780,000' },
        { title: 'Analyst training', meta: 'Two-day team workshop', price: '₦240,000' }
      ],
      gallery: ['analytics', 'data', 'screen', 'charts'],
      hours: [
        { d: 'Monday – Friday', t: '9:00 – 17:00' },
        { d: 'Saturday – Sunday', t: 'Closed' }
      ],
      office: 'Plot 12, Jabi District, Abuja', email: 'farida@northstar.ng', whatsapp: '807 330 5522'
    },
    {
      id: 'debola-akinyemi', name: 'Debola Akinyemi', role: 'Legal Counsel', rank: 'Managing Partner',
      business: 'Kora Legal', category: 'Professional', city: 'Ikoyi, Lagos',
      theme: 'bone', layout: 'sideline', art: 'legal',
      tagline: 'Plain-language contracts that hold up in court.',
      bio: 'Corporate and commercial work for founders and small institutions. My contracts are short on purpose: every clause is there to be enforced, not to look thorough.',
      handles: { linkedin: 'in/debolaakinyemi', website: 'koralegal.ng' },
      what: ['Company formation', 'Commercial contracts', 'Employment', 'Investor agreements'],
      listings: [
        { title: 'Contract review', meta: 'Up to 20 pages, mark-up', price: 'From ₦180,000' },
        { title: 'Company setup pack', meta: 'CAC, constitution, resolutions', price: 'From ₦350,000' },
        { title: 'Retainer', meta: 'Ten hours a month', price: '₦420,000 / month' }
      ],
      gallery: ['legal', 'office', 'books', 'city'],
      hours: [
        { d: 'Monday – Friday', t: '9:00 – 17:30' },
        { d: 'Saturday', t: 'Closed' },
        { d: 'Sunday', t: 'Closed' }
      ],
      office: '3 Queen\'s Drive, Ikoyi, Lagos', email: 'counsel@koralegal.ng', whatsapp: '805 011 7788'
    },
    {
      id: 'yemi-fadipe', name: 'Yemi Fadipe', role: 'Sound Engineer', rank: 'Studio Owner',
      business: 'Lightwell Sound', category: 'Creative', city: 'Ikeja, Lagos',
      theme: 'gold', layout: 'poster', art: 'audio',
      tagline: 'A room tuned properly, and someone who listens.',
      bio: 'Recording, mixing and mastering for artists who care what the low end does. The room is treated, the monitors are calibrated, and I do not rush a mix out on the same day.',
      handles: { instagram: '@lightwellsound', youtube: 'lightwellsound', website: 'lightwell.ng' },
      what: ['Recording', 'Mixing', 'Mastering', 'Voice-over'],
      listings: [
        { title: 'Recording day', meta: 'Eight hours, engineer included', price: '₦65,000' },
        { title: 'Mix', meta: 'Per song, two revisions', price: '₦120,000' },
        { title: 'Master', meta: 'Per song, streaming-ready', price: '₦35,000' }
      ],
      gallery: ['audio', 'studio', 'music', 'sound'],
      hours: [
        { d: 'Monday – Saturday', t: '10:00 – 22:00' },
        { d: 'Sunday', t: 'By booking' }
      ],
      office: '15 Awolowo Way, Ikeja, Lagos', email: 'studio@lightwell.ng', whatsapp: '809 552 4433'
    },
    {
      id: 'chiamaka-okonkwo', name: 'Chiamaka Okonkwo', role: 'Florist', rank: 'Founder',
      business: 'Dewdrop Botanics', category: 'Retail', city: 'Enugu, Enugu State',
      theme: 'tide', layout: 'split', art: 'flowers',
      tagline: 'Flowers that are still alive on Thursday.',
      bio: 'Seasonal stems, bought at the market the morning they are arranged, conditioned properly and delivered standing up. I do weekly office subscriptions, weddings, event work and the occasional very specific apology where the card matters more than the flowers.',
      handles: { instagram: '@dewdropbotanics', tiktok: '@dewdropbotanics', whatsapp: '0806 552 8899' },
      what: ['Weekly subscriptions', 'Weddings', 'Event flowers', 'Plant care'],
      listings: [
        { title: 'Weekly arrangement', meta: 'Office or home, delivered', price: '₦28,000 / week' },
        { title: 'Wedding florals', meta: 'Bouquets, tables, arch', price: 'From ₦480,000' },
        { title: 'Seasonal bouquet', meta: 'Same-day within Enugu', price: '₦18,500' }
      ],
      gallery: ['flowers', 'botanic', 'garden', 'ceramic'],
      hours: [
        { d: 'Monday – Friday', t: '8:00 – 18:00' },
        { d: 'Saturday', t: '8:00 – 17:00' },
        { d: 'Sunday', t: 'Closed' }
      ],
      office: '5 Ogui Road, Enugu', email: 'hello@dewdrop.ng', whatsapp: '806 552 8899'
    },
    {
      id: 'suleiman-garba', name: 'Suleiman Garba', role: 'Logistics Manager', rank: 'Operations Lead',
      business: 'Swiftline Dispatch', category: 'Logistics', city: 'Kano, Kano State',
      theme: 'slate', layout: 'banner', art: 'logistics',
      tagline: 'Same-day across Kano, with a number you can actually reach.',
      bio: 'A thirty-rider dispatch service for pharmacies, restaurants and online sellers. Every delivery is photographed at pickup and drop-off, and the tracking page works on a 3G phone.',
      handles: { linkedin: 'in/suleimangarba', website: 'swiftline.ng' },
      what: ['Same-day delivery', 'Bulk dispatch', 'Proof of delivery', 'API integration'],
      listings: [
        { title: 'Single delivery', meta: 'Within Kano, under 5kg', price: '₦2,200' },
        { title: 'Monthly account', meta: 'Up to 200 drops, invoiced', price: 'From ₦180,000' },
        { title: 'Bulk run', meta: 'Same-day, one route', price: '₦18,000' }
      ],
      gallery: ['logistics', 'bike', 'city', 'dispatch'],
      hours: [
        { d: 'Monday – Saturday', t: '7:00 – 21:00' },
        { d: 'Sunday', t: '9:00 – 16:00' }
      ],
      office: '9 Ahmadu Bello Way, Kano', email: 'ops@swiftline.ng', whatsapp: '802 887 6655'
    }
  ];

  /* --------------------------------------------------------- the companies -- */
  function biz(o) {
    return {
      id: o.id, kind: 'business', name: o.name, logo: initials(o.name), category: o.category,
      city: o.city, theme: o.theme, layout: o.layout, art: o.art, heroArt: o.heroArt || o.art, tagline: o.tagline,
      about: o.about, about2: o.about2 || '', founded: o.founded,
      hero: { kicker: o.heroKicker || (o.category + ' · ' + o.city), line: o.heroLine || o.tagline, caption: o.heroCaption || '' },
      handles: o.handles || {}, services: o.services, team: o.team, listings: o.listings,
      gallery: o.gallery,
      contact: {
        email: o.email, whatsapp: o.whatsapp, address: o.address, map: o.map || o.city,
        hours: o.hours
      }
    };
  }

  var COMPANIES = [
    biz({
      id: 'aurelia-homes', name: 'Aurelia Homes', category: 'Property & built', city: 'Abuja, FCT',
      theme: 'sandstone', layout: 'split', art: 'architecture', heroArt: 'interior', founded: 2016,
      tagline: 'Homes built around how your family actually lives.',
      heroLine: 'A place for what comes next.',
      about: 'Aurelia Homes designs and builds houses in Abuja and Nasarawa. We take on six projects a year so that the director on your site is the same person who signed your drawings.',
      about2: 'Every development starts with a soil test and a budget conversation. Nothing gets built that we cannot explain line by line.',
      handles: { instagram: '@aureliahomes', linkedin: 'in/aureliahomes', website: 'aureliahomes.ng' },
      services: ['Architectural design', 'Turnkey builds', 'Renovation', 'Project management'],
      team: [
        { name: 'Amina Bello', role: 'Managing Director', art: 'portrait' },
        { name: 'Emeka Uche', role: 'Head of Build', art: 'site' },
        { name: 'Halima Sadiq', role: 'Client Architect', art: 'blueprint' }
      ],
      listings: ['4-bed terrace, Gwarinpa', '5-bed detached, Katampe', '3-bed bungalow, Nasarawa', 'Renovation, Maitama'].map(function (t, i) {
        return { title: t, meta: ['Completed 2025', 'Completed 2024', 'Ongoing', 'Completed 2025'][i], price: ['₦185m', '₦260m', '₦95m', 'On request'][i] };
      }),
      gallery: ['architecture', 'interior', 'site', 'courtyard'], email: 'hello@aureliahomes.ng', whatsapp: '903 152 8732',
      address: 'Plot 447, Jabi Lake District, Abuja',
      hours: [{ d: 'Monday – Friday', t: '8:30 – 17:30' }, { d: 'Saturday', t: '10:00 – 14:00' }, { d: 'Sunday', t: 'Closed' }]
    }),
    biz({
      id: 'cedarstone-realty', name: 'Cedarstone Realty', category: 'Property & built', city: 'Abuja, FCT',
      theme: 'bone', layout: 'catalog', art: 'property', heroArt: 'living', founded: 2011,
      tagline: 'Property decisions with fewer surprises.',
      heroLine: 'Find a place that fits your next chapter.',
      about: 'Cedarstone advises buyers, sellers and landlords on residential property in the FCT. We handle searches, due diligence and documentation, and we turn down more listings than we take.',
      handles: { instagram: '@cedarstone.realty', website: 'cedarstone.ng' },
      services: ['Buyer advisory', 'Property search', 'Valuation', 'Title due diligence'],
      team: [{ name: 'Ibrahim Danjuma', role: 'Principal', art: 'portrait' }, { name: 'Nkeiru Obi', role: 'Client Advisor', art: 'city' }],
      listings: ['3-bed apartment, Wuse 2', '4-bed semi-detached, Life Camp', 'Land, 1,000sqm, Guzape'].map(function (t, i) {
        return { title: t, meta: 'Verified title', price: ['₦85m', '₦140m', '₦210m'][i] };
      }),
      gallery: ['property', 'living', 'city', 'interior'], email: 'hello@cedarstone.ng', whatsapp: '805 221 5544',
      address: '12 Adetokunbo Ademola Crescent, Wuse 2, Abuja',
      hours: [{ d: 'Monday – Saturday', t: '9:00 – 18:00' }, { d: 'Sunday', t: 'Closed' }]
    }),
    biz({
      id: 'northline-property', name: 'Northline Property', category: 'Property & built', city: 'Kano, Kano State',
      theme: 'northline', layout: 'classic', art: 'city', heroArt: 'property', founded: 2009,
      tagline: 'Northern property, properly documented.',
      about: 'Land and residential brokerage across Kano, Kaduna and Katsina, with a paperwork process that we are happy to walk you through before you pay anyone anything.',
      handles: { linkedin: 'in/northlineproperty', website: 'northline.ng' },
      services: ['Land sales', 'Agency', 'Documentation', 'Property management'],
      team: [{ name: 'Aisha Lawal', role: 'Managing Partner', art: 'portrait' }, { name: 'Musa Bature', role: 'Surveyor', art: 'blueprint' }],
      listings: ['300sqm, Hotoro', 'Plot, Rigasa Extension', 'Shop unit, Sabon Gari'].map(function (t, i) {
        return { title: t, meta: 'C of O available', price: ['₦32m', '₦18m', '₦24m'][i] };
      }),
      gallery: ['city', 'property', 'land', 'blueprint'], email: 'hello@northline.ng', whatsapp: '806 220 7744',
      address: '5 Lodge Road, Kano',
      hours: [{ d: 'Monday – Friday', t: '8:00 – 17:00' }, { d: 'Saturday', t: '9:00 – 13:00' }]
    }),
    biz({
      id: 'bridgepoint-buildworks', name: 'Bridgepoint Buildworks', category: 'Property & built', city: 'Port Harcourt, Rivers',
      theme: 'graphite', layout: 'banner', art: 'engineering', heroArt: 'site', founded: 2014,
      tagline: 'Industrial and commercial builds, on schedule.',
      about: 'We build and refurbish commercial structures in Rivers and Bayelsa, mostly warehouses, clinics and offices, with our own site teams rather than layers of subcontractors.',
      handles: { linkedin: 'in/bridgepoint', website: 'bridgepoint.ng' },
      services: ['Industrial builds', 'Commercial fit-out', 'Refurbishment', 'Civil works'],
      team: [{ name: 'Chidi Obi', role: 'Principal Engineer', art: 'site' }, { name: 'Tari Briggs', role: 'Project Manager', art: 'portrait' }],
      listings: ['Warehouse, Trans-Amadi', 'Clinic fit-out, GRA', 'Office refurbishment, Aba Road'].map(function (t, i) {
        return { title: t, meta: ['1,800sqm', 'Completed 2025', 'Ongoing'][i], price: 'On request' };
      }),
      gallery: ['engineering', 'site', 'bridge', 'install'], email: 'tender@bridgepoint.ng', whatsapp: '803 441 2200',
      address: '7 Trans-Amadi Industrial Layout, Port Harcourt',
      hours: [{ d: 'Monday – Friday', t: '8:00 – 17:00' }, { d: 'Saturday', t: '8:00 – 13:00' }]
    }),
    biz({
      id: 'formline-architects', name: 'Formline Architects', category: 'Property & built', city: 'Abuja, FCT',
      theme: 'linen', layout: 'editorial', art: 'architecture', heroArt: 'courtyard', founded: 2017,
      tagline: 'Buildings that answer to their climate.',
      about: 'An architecture practice working on homes, schools and small commercial buildings across northern Nigeria. Courtyards, shade and air movement before air conditioning.',
      handles: { instagram: '@formline.arch', website: 'formline.ng' },
      services: ['Concept design', 'Full architectural services', 'Interiors', 'Approvals'],
      team: [{ name: 'Hauwa Abubakar', role: 'Founder', art: 'portrait' }, { name: 'David Ekong', role: 'Project Architect', art: 'blueprint' }],
      listings: ['Family home, Gwarinpa', 'School block, Nasarawa', 'Clinic, Karu'].map(function (t, i) {
        return { title: t, meta: ['Completed 2025', 'Completed 2024', 'Ongoing'][i], price: 'On request' };
      }),
      gallery: ['architecture', 'courtyard', 'blueprint', 'interior'], email: 'studio@formline.ng', whatsapp: '809 771 3344',
      address: '41 Aminu Kano Crescent, Wuse 2, Abuja',
      hours: [{ d: 'Monday – Thursday', t: '9:00 – 17:00' }, { d: 'Friday', t: '9:00 – 13:00' }]
    }),
    biz({
      id: 'aro-interiors', name: 'Aro Interiors', category: 'Property & built', city: 'Ikoyi, Lagos',
      theme: 'clay', layout: 'showcase', art: 'interior', heroArt: 'living', founded: 2018,
      tagline: 'Rooms finished down to the switch plate.',
      about: 'Interior styling and furnishing for completed homes and short-let apartments in Lagos. We work with what you already own first, then source only what the room is missing.',
      handles: { instagram: '@arointeriors', pinterest: 'arointeriors', website: 'arointeriors.ng' },
      services: ['Room styling', 'Furniture sourcing', 'Colour planning', 'Short-let dressing'],
      team: [{ name: 'Onyeka Okafor', role: 'Principal Stylist', art: 'portrait' }, { name: 'Zainab Ojo', role: 'Sourcing Lead', art: 'textile' }],
      listings: ['Living room, Ikoyi', 'Short-let, Victoria Island', 'Whole home, Lekki'].map(function (t, i) {
        return { title: t, meta: 'Styled 2025', price: ['₦1.8m', '₦2.4m', '₦5.6m'][i] };
      }),
      gallery: ['interior', 'living', 'textile', 'ceramic'], email: 'studio@arointeriors.ng', whatsapp: '802 556 3311',
      address: '6 Bourdillon Road, Ikoyi, Lagos',
      hours: [{ d: 'Monday – Friday', t: '9:00 – 17:00' }, { d: 'Saturday', t: 'By appointment' }]
    }),
    biz({
      id: 'kora-legal', name: 'Kora Legal', category: 'Professional', city: 'Ikoyi, Lagos',
      theme: 'bone', layout: 'classic', art: 'legal', heroArt: 'books', founded: 2012,
      tagline: 'Plain-language contracts that hold up.',
      about: 'A commercial law practice built around founders and small institutions. Company formation, contracts, employment and investor paperwork, written to be enforced rather than admired.',
      handles: { linkedin: 'in/koralegal', website: 'koralegal.ng' },
      services: ['Company formation', 'Commercial contracts', 'Employment', 'Investment documents'],
      team: [{ name: 'Debola Akinyemi', role: 'Managing Partner', art: 'portrait' }, { name: 'Ruth Adeniyi', role: 'Senior Associate', art: 'books' }],
      listings: ['Contract review', 'Company setup pack', 'Employment handbook', 'Shareholder agreement'].map(function (t, i) {
        return { title: t, meta: ['20 pages, mark-up', 'CAC + constitution', 'Draft + briefing', 'Draft + briefing'][i], price: ['₦180,000', '₦350,000', '₦260,000', '₦290,000'][i] };
      }),
      gallery: ['legal', 'books', 'office', 'city'], email: 'counsel@koralegal.ng', whatsapp: '805 011 7788',
      address: '3 Queen\'s Drive, Ikoyi, Lagos',
      hours: [{ d: 'Monday – Friday', t: '9:00 – 17:30' }, { d: 'Saturday – Sunday', t: 'Closed' }]
    }),
    biz({
      id: 'meridia-accounting', name: 'Meridia Accounting', category: 'Professional', city: 'Ikeja, Lagos',
      theme: 'sage', layout: 'card', art: 'analytics', heroArt: 'data', founded: 2015,
      tagline: 'Books you can make a decision from.',
      about: 'Bookkeeping, payroll and tax for SMEs and small groups. Monthly management accounts that arrive by the fifth, with a one-page summary that says what changed.',
      handles: { linkedin: 'in/meridia', website: 'meridia.ng' },
      services: ['Bookkeeping', 'Payroll', 'Tax filing', 'Management accounts'],
      team: [{ name: 'Femi Adebayo', role: 'Managing Partner', art: 'portrait' }, { name: 'Chinwe Eke', role: 'Payroll Lead', art: 'data' }],
      listings: ['Monthly bookkeeping', 'Payroll, up to 20 staff', 'Annual tax filing', 'Management pack'].map(function (t, i) {
        return { title: t, meta: ['Ongoing', 'Monthly', 'Per year', 'Monthly'][i], price: ['₦85,000/m', '₦45,000/m', '₦240,000', '₦120,000/m'][i] };
      }),
      gallery: ['analytics', 'data', 'office', 'charts'], email: 'accounts@meridia.ng', whatsapp: '807 442 1133',
      address: '24 Oba Akran Avenue, Ikeja, Lagos',
      hours: [{ d: 'Monday – Friday', t: '8:30 – 17:00' }, { d: 'Saturday', t: 'Closed' }]
    }),
    biz({
      id: 'havenbridge-finance', name: 'Havenbridge Finance', category: 'Professional', city: 'Victoria Island, Lagos',
      theme: 'azure', layout: 'split', art: 'finance', heroArt: 'city', founded: 2013,
      tagline: 'Business finance explained before you sign.',
      about: 'Advisory on working capital, asset finance and SME loans. We sit on your side of the table, read the facility letter with you, and tell you when a product is wrong for you.',
      handles: { linkedin: 'in/havenbridge', website: 'havenbridge.ng' },
      services: ['Finance advisory', 'Facility structuring', 'Loan review', 'Cash-flow planning'],
      team: [{ name: 'Kemi Sorunke', role: 'Managing Director', art: 'portrait' }, { name: 'Ahmed Bala', role: 'Analyst', art: 'charts' }],
      listings: ['Facility review', 'Cash-flow model', 'Finance sourcing', 'Board briefing'].map(function (t, i) {
        return { title: t, meta: ['3-day turnaround', '12-month view', '3–6 weeks', 'Half day'][i], price: ['₦150,000', '₦420,000', 'Success fee', '₦280,000'][i] };
      }),
      gallery: ['finance', 'city', 'office', 'charts'], email: 'advisory@havenbridge.ng', whatsapp: '802 118 9922',
      address: '1 Akin Adesola Street, Victoria Island, Lagos',
      hours: [{ d: 'Monday – Friday', t: '9:00 – 17:00' }, { d: 'Saturday – Sunday', t: 'Closed' }]
    }),
    biz({
      id: 'peoplenorth-talent', name: 'Peoplenorth Talent', category: 'Professional', city: 'Abuja, FCT',
      theme: 'slate', layout: 'directory', art: 'people', heroArt: 'office', founded: 2019,
      tagline: 'Hiring that survives the first ninety days.',
      about: 'Recruitment for mid-level technical and operations roles. We shortlist four people, not forty, and we stay involved through probation so a bad fit shows up early.',
      handles: { linkedin: 'in/peoplenorth', website: 'peoplenorth.ng' },
      services: ['Retained search', 'Technical hiring', 'Salary benchmarking', 'Onboarding design'],
      team: [{ name: 'Ngozi Ali', role: 'Partner', art: 'portrait' }, { name: 'Peter Ashom', role: 'Search Lead', art: 'people' }],
      listings: ['Retained search', 'Salary benchmark', 'Onboarding design', 'Interview training'].map(function (t, i) {
        return { title: t, meta: ['Per role', 'Per role family', 'Per programme', 'Two days'][i], price: ['18% of salary', '₦180,000', '₦340,000', '₦220,000'][i] };
      }),
      gallery: ['people', 'office', 'team', 'city'], email: 'hire@peoplenorth.ng', whatsapp: '806 331 7744',
      address: 'Plot 9, Garki II, Abuja',
      hours: [{ d: 'Monday – Friday', t: '9:00 – 17:00' }, { d: 'Saturday – Sunday', t: 'Closed' }]
    }),
    biz({
      id: 'steadfast-risk', name: 'Steadfast Risk', category: 'Professional', city: 'Apapa, Lagos',
      theme: 'graphite', layout: 'banner', art: 'security', heroArt: 'site', founded: 2010,
      tagline: 'Risk assessed, not assumed.',
      about: 'Safety and risk consultancy for warehouses, plants and ports. Audits, training and emergency planning, delivered by people who have run the operations they are assessing.',
      handles: { linkedin: 'in/steadfastrisk', website: 'steadfastrisk.ng' },
      services: ['Risk audits', 'Fire safety', 'Staff training', 'Emergency planning'],
      team: [{ name: 'Bala Musa', role: 'Principal Consultant', art: 'site' }, { name: 'Ify Nwankwo', role: 'Training Lead', art: 'portrait' }],
      listings: ['Site risk audit', 'Fire drill programme', 'Staff training', 'Emergency plan'].map(function (t, i) {
        return { title: t, meta: ['2 days on site', 'Per quarter', 'Per cohort', 'Document set'][i], price: ['₦380,000', '₦220,000', '₦150,000', '₦190,000'][i] };
      }),
      gallery: ['security', 'site', 'install', 'grid'], email: 'risk@steadfast.ng', whatsapp: '805 660 2211',
      address: '11 Creek Road, Apapa, Lagos',
      hours: [{ d: 'Monday – Friday', t: '8:00 – 17:00' }, { d: 'Saturday', t: '9:00 – 13:00' }]
    }),
    biz({
      id: 'motif-house', name: 'Motif House', category: 'Creative', city: 'Lagos Island, Lagos',
      theme: 'ink', layout: 'showcase', art: 'motif', heroArt: 'brand', founded: 2015,
      tagline: 'A design studio that ships.',
      about: 'Brand and product design for companies that have already outgrown their first identity. Two-week sprints, one studio lead, everything handed off with a working system.',
      handles: { instagram: '@motifhouse', behance: 'motifhouse', website: 'motifhouse.ng' },
      services: ['Brand systems', 'Product design', 'Packaging', 'Design ops'],
      team: [{ name: 'Seyi Lawal', role: 'Creative Director', art: 'portrait' }, { name: 'Ada Nnamdi', role: 'Design Lead', art: 'brand' }],
      listings: ['Identity sprint', 'Brand system', 'Packaging range', 'Design retainer'].map(function (t, i) {
        return { title: t, meta: ['2 weeks', '6 weeks', 'Per SKU', 'Monthly'][i], price: ['₦900,000', '₦2.8m', '₦340,000', '₦1.2m/m'][i] };
      }),
      gallery: ['brand', 'motif', 'atelier', 'print'], email: 'studio@motifhouse.ng', whatsapp: '803 990 4411',
      address: '18 Idowu Martins Street, Victoria Island, Lagos',
      hours: [{ d: 'Monday – Friday', t: '10:00 – 18:00' }, { d: 'Saturday – Sunday', t: 'Closed' }]
    }),
    biz({
      id: 'olu-frame-photo', name: 'Olu Frame', category: 'Creative', city: 'Surulere, Lagos',
      theme: 'gold', layout: 'grid', art: 'photography', heroArt: 'studio', founded: 2017,
      tagline: 'Product pictures that sell the thing.',
      about: 'A product and food photography studio with a blacked-out set, a proper colour pipeline and a same-week delivery promise for e-commerce work.',
      handles: { instagram: '@oluframe', behance: 'oluframe', website: 'oluframe.ng' },
      services: ['Product photography', 'Food & drink', 'Campaign shoots', 'Retouching'],
      team: [{ name: 'Bola Oshodi', role: 'Principal', art: 'portrait' }, { name: 'Kunle Ajao', role: 'Retoucher', art: 'studio' }],
      listings: ['Studio half day', 'E-commerce set', 'Campaign day', 'Retouch pack'].map(function (t, i) {
        return { title: t, meta: ['15 images', 'Per SKU', 'Crew included', 'Per 20 images'][i], price: ['₦180,000', '₦22,000', '₦650,000', '₦90,000'][i] };
      }),
      gallery: ['photography', 'studio', 'food', 'product'], email: 'book@oluframe.ng', whatsapp: '816 440 2277',
      address: '9 Bode Thomas Road, Surulere, Lagos',
      hours: [{ d: 'Monday – Friday', t: '9:00 – 18:00' }, { d: 'Saturday', t: 'By booking' }]
    }),
    biz({
      id: 'lightwell-film', name: 'Lightwell Film', category: 'Creative', city: 'Ikeja, Lagos',
      theme: 'ember', layout: 'editorial', art: 'film', heroArt: 'studio', founded: 2016,
      tagline: 'Brand films with a script, not a montage.',
      about: 'Video production for brands and institutions, from script to colour grade. We shoot small crews and prepare properly, which is why our edit days stay short.',
      handles: { instagram: '@lightwell.film', youtube: 'lightwellfilm', website: 'lightwell.ng' },
      services: ['Brand films', 'Documentary', 'Interviews', 'Post-production'],
      team: [{ name: 'Yemi Fadipe', role: 'Director', art: 'portrait' }, { name: 'Sandra Udo', role: 'Producer', art: 'film' }],
      listings: ['Brand film', 'Interview set-up', 'Event coverage', 'Edit day'].map(function (t, i) {
        return { title: t, meta: ['3–4 minutes', 'Two-camera', 'Full day', 'Per day'][i], price: ['₦2.2m', '₦650,000', '₦480,000', '₦180,000'][i] };
      }),
      gallery: ['film', 'studio', 'audio', 'city'], email: 'hello@lightwell.ng', whatsapp: '809 552 4433',
      address: '15 Awolowo Way, Ikeja, Lagos',
      hours: [{ d: 'Monday – Friday', t: '9:00 – 18:00' }, { d: 'Saturday', t: 'Shoots only' }]
    }),
    biz({
      id: 'studio-tide-social', name: 'Studio Tide', category: 'Creative', city: 'Yaba, Lagos',
      theme: 'tide', layout: 'card', art: 'social', heroArt: 'mobile', founded: 2020,
      tagline: 'Social media that a real person runs.',
      about: 'Content and community management for brands with a small team and a real budget. We do not promise virality; we promise consistency and a monthly report you can read.',
      handles: { instagram: '@studiotide', tiktok: '@studiotide', website: 'studiotide.ng' },
      services: ['Content planning', 'Community management', 'Short-form video', 'Reporting'],
      team: [{ name: 'Tola Bello', role: 'Founder', art: 'portrait' }, { name: 'Uche Mba', role: 'Content Lead', art: 'social' }],
      listings: ['Content plan', 'Monthly management', 'Video pack', 'Reporting only'].map(function (t, i) {
        return { title: t, meta: ['One-off', '12 posts + stories', '8 clips', 'Monthly audit'][i], price: ['₦180,000', '₦320,000/m', '₦280,000', '₦120,000/m'][i] };
      }),
      gallery: ['social', 'mobile', 'studio', 'city'], email: 'hello@studiotide.ng', whatsapp: '812 330 9911',
      address: '3 Commercial Avenue, Yaba, Lagos',
      hours: [{ d: 'Monday – Friday', t: '9:30 – 18:00' }, { d: 'Saturday – Sunday', t: 'Closed' }]
    }),
    biz({
      id: 'gatherwell-events', name: 'Gatherwell Events', category: 'Creative', city: 'Abuja, FCT',
      theme: 'rose', layout: 'poster', art: 'events', heroArt: 'ceremony', founded: 2014,
      tagline: 'Events run to a minute-by-minute sheet.',
      about: 'Conferences, launches and weddings in Abuja and Lagos. We produce a run sheet that everyone can see, and we staff for the moment something goes wrong.',
      handles: { instagram: '@gatherwell', website: 'gatherwell.ng' },
      services: ['Event production', 'Conferences', 'Weddings', 'Vendor management'],
      team: [{ name: 'Halima Bello', role: 'Lead Producer', art: 'portrait' }, { name: 'Segun Ojo', role: 'Logistics', art: 'events' }],
      listings: ['Conference production', 'Wedding coordination', 'Vendor sourcing', 'Run-sheet planning'].map(function (t, i) {
        return { title: t, meta: ['Per day', 'Full package', 'Per vendor list', 'One-off'][i], price: ['₦1.4m', 'From ₦2.8m', '₦180,000', '₦240,000'][i] };
      }),
      gallery: ['events', 'ceremony', 'kitchen', 'flowers'], email: 'plan@gatherwell.ng', whatsapp: '805 990 3322',
      address: 'Plot 33, Wuse 2, Abuja',
      hours: [{ d: 'Monday – Friday', t: '9:00 – 18:00' }, { d: 'Saturday', t: 'Event days' }]
    }),
    biz({
      id: 'kinetik-software', name: 'Kinetik Software', category: 'Product & tech', city: 'Yaba, Lagos',
      theme: 'midnight', layout: 'classic', art: 'software', heroArt: 'product', founded: 2018,
      tagline: 'Software that works on a 3G phone.',
      about: 'A product engineering team building web and mobile tools for Nigerian businesses. We design for low bandwidth and intermittent power as a starting condition.',
      handles: { linkedin: 'in/kinetik', github: 'kinetik', website: 'kinetik.ng' },
      services: ['Web applications', 'Mobile apps', 'API integration', 'Maintenance'],
      team: [{ name: 'Fola Adeyemi', role: 'CTO', art: 'portrait' }, { name: 'Blessing Eze', role: 'Product Lead', art: 'software' }],
      listings: ['Discovery sprint', 'MVP build', 'Retainer', 'Audit'].map(function (t, i) {
        return { title: t, meta: ['2 weeks', '8–12 weeks', 'Monthly', 'One-off'][i], price: ['₦850,000', 'From ₦6.5m', '₦1.8m/m', '₦450,000'][i] };
      }),
      gallery: ['software', 'product', 'screen', 'data'], email: 'build@kinetik.ng', whatsapp: '807 220 5566',
      address: '12 Herbert Macaulay Way, Yaba, Lagos',
      hours: [{ d: 'Monday – Friday', t: '9:00 – 18:00' }, { d: 'Saturday – Sunday', t: 'Closed' }]
    }),
    biz({
      id: 'halo-product-labs', name: 'Halo Product Labs', category: 'Product & tech', city: 'Abuja, FCT',
      theme: 'plum', layout: 'split', art: 'product', heroArt: 'research', founded: 2021,
      tagline: 'Research first, interface second.',
      about: 'A small product studio doing discovery and design for health and finance teams. We spend the first two weeks with users before drawing anything.',
      handles: { linkedin: 'in/halolabs', dribbble: 'halolabs', website: 'halolabs.ng' },
      services: ['Product discovery', 'UX research', 'Interface design', 'Design systems'],
      team: [{ name: 'Ifeoma Nwosu', role: 'Design Lead', art: 'portrait' }, { name: 'Yusuf Idris', role: 'Researcher', art: 'research' }],
      listings: ['Discovery sprint', 'Research study', 'Design system', 'Interface sprint'].map(function (t, i) {
        return { title: t, meta: ['1 week', '10–15 users', 'Components + docs', '2 weeks'][i], price: ['₦620,000', '₦480,000', '₦1.8m', '₦720,000'][i] };
      }),
      gallery: ['product', 'research', 'screen', 'mobile'], email: 'hello@halolabs.ng', whatsapp: '806 221 4407',
      address: 'Wuse 2, Abuja',
      hours: [{ d: 'Monday – Friday', t: '10:00 – 18:00' }, { d: 'Saturday – Sunday', t: 'Closed' }]
    }),
    biz({
      id: 'sentinel-grid', name: 'Sentinel Grid', category: 'Product & tech', city: 'Lekki, Lagos',
      theme: 'northline', layout: 'banner', art: 'security', heroArt: 'install', founded: 2017,
      tagline: 'Security you can see on a dashboard.',
      about: 'Network and physical security integration for offices and estates. Cameras, access control and monitoring, installed and documented so someone else can maintain it.',
      handles: { linkedin: 'in/sentinelgrid', website: 'sentinelgrid.ng' },
      services: ['CCTV installation', 'Access control', 'Network security', 'Maintenance'],
      team: [{ name: 'Emeka Nwadike', role: 'Technical Director', art: 'portrait' }, { name: 'Sade Ogun', role: 'Operations', art: 'grid' }],
      listings: ['Site survey', 'Camera installation', 'Access control', 'Maintenance plan'].map(function (t, i) {
        return { title: t, meta: ['Per site', 'Per camera', 'Per door', 'Monthly'][i], price: ['₦85,000', '₦95,000', '₦140,000', '₦120,000/m'][i] };
      }),
      gallery: ['security', 'install', 'grid', 'city'], email: 'ops@sentinelgrid.ng', whatsapp: '814 220 7788',
      address: '5 Admiralty Way, Lekki Phase 1, Lagos',
      hours: [{ d: 'Monday – Saturday', t: '8:00 – 18:00' }, { d: 'Sunday', t: 'Emergency only' }]
    }),
    biz({
      id: 'northstar-it', name: 'Northstar IT', category: 'Product & tech', city: 'Kaduna, Kaduna State',
      theme: 'azure', layout: 'directory', art: 'automation', heroArt: 'grid', founded: 2012,
      tagline: 'Networks and systems that stay up.',
      about: 'IT support and infrastructure for schools, clinics and small businesses across Kaduna. Managed contracts with a four-hour response, not a best-effort promise.',
      handles: { linkedin: 'in/northstarit', website: 'northstar-it.ng' },
      services: ['Managed IT', 'Network setup', 'Backup', 'Staff support'],
      team: [{ name: 'Sani Ibrahim', role: 'Managing Director', art: 'portrait' }, { name: 'Joy Danladi', role: 'Support Lead', art: 'automation' }],
      listings: ['Managed support', 'Network install', 'Backup setup', 'On-site day'].map(function (t, i) {
        return { title: t, meta: ['Per month', 'Per building', 'Per site', 'Per visit'][i], price: ['₦140,000/m', '₦380,000', '₦95,000', '₦45,000'][i] };
      }),
      gallery: ['automation', 'grid', 'office', 'data'], email: 'support@northstar-it.ng', whatsapp: '803 771 2244',
      address: '8 Ahmadu Bello Way, Kaduna',
      hours: [{ d: 'Monday – Friday', t: '8:00 – 18:00' }, { d: 'Saturday', t: '9:00 – 13:00' }]
    }),
    biz({
      id: 'cedarcare-family', name: 'Cedar Care Family Clinic', category: 'Health', city: 'Ikeja, Lagos',
      theme: 'azure', layout: 'classic', art: 'care', heroArt: 'clinic', founded: 2018,
      tagline: 'Unhurried primary care for families.',
      about: 'A family practice that caps its daily appointments so consultations stay conversations. Chronic care, women\'s health and child wellness, with the same doctor each visit.',
      handles: { instagram: '@cedarcare.ng', website: 'cedarcare.ng' },
      services: ['Family medicine', 'Chronic care', 'Women\'s health', 'Child wellness'],
      team: [{ name: 'Amara Eze', role: 'Consultant Physician', art: 'portrait' }, { name: 'Nurse Kemi Ola', role: 'Head Nurse', art: 'care' }],
      listings: ['New patient consult', 'Annual review', 'Family plan', 'Home visit'].map(function (t, i) {
        return { title: t, meta: ['45 minutes', 'Screening panel', 'Up to 4 people', 'Within Ikeja'][i], price: ['₦25,000', '₦68,000', '₦210,000', '₦45,000'][i] };
      }),
      gallery: ['care', 'clinic', 'wellness', 'green'], email: 'appointments@cedarcare.ng', whatsapp: '813 660 2201',
      address: '3 Allen Avenue, Ikeja, Lagos',
      hours: [{ d: 'Monday – Friday', t: '8:00 – 16:00' }, { d: 'Saturday', t: '9:00 – 13:00' }, { d: 'Sunday', t: 'Emergency only' }]
    }),
    biz({
      id: 'clearview-dental', name: 'Clearview Dental', category: 'Health', city: 'Wuse 2, Abuja',
      theme: 'tide', layout: 'split', art: 'dental', heroArt: 'clinic', founded: 2019,
      tagline: 'Dentistry without the dread.',
      about: 'A two-chair practice with a treatment plan explained before anything starts, and a price given before anything is booked. We are good with nervous patients.',
      handles: { instagram: '@clearviewdental', website: 'clearview.ng' },
      services: ['Check-ups', 'Fillings & crowns', 'Teeth whitening', 'Children\'s dentistry'],
      team: [{ name: 'Dr. Nneka Uche', role: 'Principal Dentist', art: 'portrait' }, { name: 'Dr. Ahmed Sadiq', role: 'Dentist', art: 'clinic' }],
      listings: ['Check-up & clean', 'Whitening', 'Composite filling', 'Child check-up'].map(function (t, i) {
        return { title: t, meta: ['40 minutes', 'Two sessions', 'Per tooth', 'Under 12'][i], price: ['₦22,000', '₦95,000', '₦35,000', '₦15,000'][i] };
      }),
      gallery: ['dental', 'clinic', 'care', 'wellness'], email: 'smile@clearview.ng', whatsapp: '806 442 9900',
      address: '7 Adetokunbo Ademola Crescent, Wuse 2, Abuja',
      hours: [{ d: 'Monday – Saturday', t: '9:00 – 18:00' }, { d: 'Sunday', t: 'Closed' }]
    }),
    biz({
      id: 'greenline-pharmacy', name: 'Greenline Pharmacy', category: 'Health', city: 'Owerri, Imo State',
      theme: 'grove', layout: 'catalog', art: 'pharmacy', heroArt: 'care', founded: 2011,
      tagline: 'The medicine, the dose, and the reason.',
      about: 'A community pharmacy that explains things. Every regular patient has a file, interactions are checked properly, and we will tell you when you do not need to buy anything.',
      handles: { instagram: '@greenlinepharm', website: 'greenline.ng' },
      services: ['Prescriptions', 'BP & sugar checks', 'Medication review', 'Home delivery'],
      team: [{ name: 'Ebere Nnadi', role: 'Superintendent Pharmacist', art: 'portrait' }, { name: 'Chika Mba', role: 'Pharmacist', art: 'pharmacy' }],
      listings: ['Medication review', 'BP & sugar check', 'Delivery', 'Repeat prescription'].map(function (t, i) {
        return { title: t, meta: ['30 minutes', 'Walk-in', 'Same day', 'Monthly'][i], price: ['₦8,000', '₦3,500', '₦2,000', '₦1,500'][i] };
      }),
      gallery: ['pharmacy', 'care', 'wellness', 'clinic'], email: 'care@greenline.ng', whatsapp: '803 449 1188',
      address: '8 Wetheral Road, Owerri, Imo State',
      hours: [{ d: 'Monday – Saturday', t: '8:00 – 20:00' }, { d: 'Sunday', t: '10:00 – 16:00' }]
    }),
    biz({
      id: 'motionwell-physio', name: 'Motionwell Physio', category: 'Health', city: 'Lekki, Lagos',
      theme: 'sage', layout: 'showcase', art: 'physio', heroArt: 'training', founded: 2020,
      tagline: 'Recovery with a plan and a date.',
      about: 'Musculoskeletal physiotherapy for desk workers, runners and post-surgical recovery. Every client gets a written plan with milestones, and a reassessment every four weeks.',
      handles: { instagram: '@motionwell', website: 'motionwell.ng' },
      services: ['Sports injury', 'Post-surgical rehab', 'Back & neck pain', 'Movement screening'],
      team: [{ name: 'Tobi Adeleke', role: 'Lead Physiotherapist', art: 'portrait' }, { name: 'Grace Effiong', role: 'Physiotherapist', art: 'training' }],
      listings: ['Assessment', 'Treatment session', 'Rehab block', 'Movement screen'].map(function (t, i) {
        return { title: t, meta: ['60 minutes', '45 minutes', 'Twelve sessions', '45 minutes'][i], price: ['₦35,000', '₦28,000', '₦290,000', '₦30,000'][i] };
      }),
      gallery: ['physio', 'training', 'wellness', 'clinic'], email: 'care@motionwell.ng', whatsapp: '812 660 4488',
      address: '2 Admiralty Road, Lekki Phase 1, Lagos',
      hours: [{ d: 'Monday – Friday', t: '7:00 – 19:00' }, { d: 'Saturday', t: '8:00 – 14:00' }]
    }),
    biz({
      id: 'pulsefit-coaching', name: 'Pulse Fitness', category: 'Sport & wellness', city: 'Gwarinpa, Abuja',
      theme: 'ember', layout: 'banner', art: 'fitness', heroArt: 'gym', founded: 2018,
      tagline: 'Progressive overload, written down.',
      about: 'A coaching gym for people who have tried and quit. Written programmes, monthly reviews, small groups, and no shouting at anyone.',
      handles: { instagram: '@pulsefit.ng', tiktok: '@pulsefit', website: 'pulsefit.ng' },
      services: ['Strength coaching', 'Small group', 'Beginner programmes', 'Nutrition basics'],
      team: [{ name: 'Kelechi Umeh', role: 'Head Coach', art: 'portrait' }, { name: 'Ada Ozor', role: 'Coach', art: 'gym' }],
      listings: ['Assessment', 'PT block', 'Small group', 'Monthly plan'].map(function (t, i) {
        return { title: t, meta: ['90 minutes', 'Ten sessions', 'Four people', 'Written'][i], price: ['₦45,000', '₦220,000', '₦9,000', '₦35,000/m'][i] };
      }),
      gallery: ['fitness', 'gym', 'training', 'wellness'], email: 'train@pulsefit.ng', whatsapp: '814 000 1122',
      address: '5th Avenue, Gwarinpa Estate, Abuja',
      hours: [{ d: 'Monday – Friday', t: '5:30 – 21:00' }, { d: 'Saturday', t: '6:00 – 14:00' }, { d: 'Sunday', t: 'Closed' }]
    }),
    biz({
      id: 'saffron-bowl', name: 'Saffron Bowl', category: 'Food & drink', city: 'Victoria Island, Lagos',
      theme: 'brass', layout: 'editorial', art: 'kitchen', heroArt: 'food', founded: 2021,
      tagline: 'One seasonal menu, cooked properly.',
      about: 'A fifteen-seat kitchen with a single seven-course menu, rebuilt every six weeks around what the market had on Saturday morning.',
      handles: { instagram: '@saffronbowl.ng', website: 'saffronbowl.ng' },
      services: ['Tasting menu', 'Private dining', 'Cooking classes', 'Events'],
      team: [{ name: 'Ngozi Ilo', role: 'Chef Patron', art: 'portrait' }, { name: 'Bode Kuti', role: 'Head Chef', art: 'kitchen' }],
      listings: ['Tasting menu', 'Private dining', 'Saturday class', 'Chef\'s table'].map(function (t, i) {
        return { title: t, meta: ['Seven courses', 'Up to fifteen', 'Ten seats', 'Six seats'][i], price: ['₦72,000', 'From ₦950,000', '₦38,000', '₦110,000'][i] };
      }),
      gallery: ['kitchen', 'food', 'plating', 'market'], email: 'table@saffronbowl.ng', whatsapp: '807 998 1234',
      address: '14A Akin Adesola Street, Victoria Island, Lagos',
      hours: [{ d: 'Tuesday – Saturday', t: '18:00 – 23:00' }, { d: 'Sunday – Monday', t: 'Closed' }]
    }),
    biz({
      id: 'common-ground-cafe', name: 'Common Ground Café', category: 'Food & drink', city: 'Yaba, Lagos',
      theme: 'cocoa', layout: 'storefront', art: 'cafe', heroArt: 'coffee', founded: 2016,
      tagline: 'Coffee, plugs, and a table you can work at.',
      about: 'A café built for people who need to sit down for three hours. Good coffee, a proper lunch menu, and more sockets than seats.',
      handles: { instagram: '@commonground.ng', website: 'commonground.ng' },
      services: ['Coffee bar', 'All-day breakfast', 'Work tables', 'Small meetings'],
      team: [{ name: 'Tunde Adeyemi', role: 'Owner', art: 'portrait' }, { name: 'Chidinma Eze', role: 'Café Manager', art: 'cafe' }],
      listings: ['Coffee & pastry', 'All-day breakfast', 'Meeting table', 'Catering'].map(function (t, i) {
        return { title: t, meta: ['Walk-in', 'Until 3pm', 'Four people', 'Per order'][i], price: ['₦4,500', '₦8,500', '₦15,000', '₦45,000'][i] };
      }),
      gallery: ['cafe', 'coffee', 'bakery', 'kitchen'], email: 'hello@commonground.ng', whatsapp: '802 774 6119',
      address: '21 Herbert Macaulay Way, Yaba, Lagos',
      hours: [{ d: 'Monday – Friday', t: '7:00 – 20:00' }, { d: 'Saturday', t: '8:00 – 18:00' }, { d: 'Sunday', t: '9:00 – 16:00' }]
    }),
    biz({
      id: 'rise-crumb-bakery', name: 'Rise & Crumb Bakery', category: 'Food & drink', city: 'Enugu, Enugu State',
      theme: 'coral', layout: 'grid', art: 'bakery', heroArt: 'bread', founded: 2015,
      tagline: 'Bread that is baked this morning.',
      about: 'Sourdough, pastries and celebration cakes, baked overnight and sold the same day. Anything left at closing goes to a local kitchen.',
      handles: { instagram: '@riseandcrumb', whatsapp: '0813 220 6655' },
      services: ['Sourdough', 'Pastries', 'Celebration cakes', 'Wholesale'],
      team: [{ name: 'Ngozi Eze', role: 'Head Baker', art: 'portrait' }, { name: 'Emeka Duru', role: 'Pastry Chef', art: 'bakery' }],
      listings: ['Sourdough loaf', 'Pastry box', 'Celebration cake', 'Wholesale order'].map(function (t, i) {
        return { title: t, meta: ['Daily', 'Six pieces', '48h notice', '20+ units'][i], price: ['₦4,200', '₦9,500', 'From ₦65,000', '₦3,500/unit'][i] };
      }),
      gallery: ['bakery', 'bread', 'pastry', 'kitchen'], email: 'orders@riseandcrumb.ng', whatsapp: '813 220 6655',
      address: '14 Zik Avenue, Uwani, Enugu',
      hours: [{ d: 'Tuesday – Saturday', t: '6:30 – 18:00' }, { d: 'Sunday', t: '7:00 – 13:00' }, { d: 'Monday', t: 'Closed' }]
    }),
    biz({
      id: 'table-thyme-catering', name: 'Table & Thyme', category: 'Food & drink', city: 'Abuja, FCT',
      theme: 'olive', layout: 'classic', art: 'catering', heroArt: 'kitchen', founded: 2013,
      tagline: 'Catering that survives the queue.',
      about: 'Corporate lunches, trainings and private events in Abuja. Fixed menus priced per head, hot on arrival, and enough staff to serve the room in twenty minutes.',
      handles: { instagram: '@tableandthyme', website: 'tableandthyme.ng' },
      services: ['Corporate catering', 'Private events', 'Breakfast service', 'Drop-off lunch'],
      team: [{ name: 'Zara Bello', role: 'Director', art: 'portrait' }, { name: 'Ibrahim Sani', role: 'Head Chef', art: 'kitchen' }],
      listings: ['Lunch per head', 'Breakfast per head', 'Event staffing', 'Drop-off platter'].map(function (t, i) {
        return { title: t, meta: ['20 minimum', '30 minimum', 'Per server', '10 people'][i], price: ['₦7,500', '₦4,800', '₦25,000', '₦65,000'][i] };
      }),
      gallery: ['catering', 'kitchen', 'food', 'market'], email: 'orders@tableandthyme.ng', whatsapp: '805 118 2277',
      address: 'Plot 18, Jabi District, Abuja',
      hours: [{ d: 'Monday – Friday', t: '7:00 – 18:00' }, { d: 'Saturday', t: 'Events only' }]
    }),
    biz({
      id: 'nuru-stay', name: 'Nuru Stay', category: 'Hospitality', city: 'Abuja, FCT',
      theme: 'linen', layout: 'showcase', art: 'hotel', heroArt: 'living', founded: 2019,
      tagline: 'Twelve rooms, all of them quiet.',
      about: 'A small guest house in Wuse with twelve rooms, real breakfast, backup power and a front desk that answers the phone at eleven at night.',
      handles: { instagram: '@nurustay', website: 'nurustay.ng' },
      services: ['Short stays', 'Corporate rates', 'Breakfast', 'Airport pickup'],
      team: [{ name: 'Halima Yakubu', role: 'General Manager', art: 'portrait' }, { name: 'Samuel Ojo', role: 'Front Desk', art: 'hotel' }],
      listings: ['Standard room', 'Deluxe room', 'Corporate block', 'Airport pickup'].map(function (t, i) {
        return { title: t, meta: ['Per night', 'Per night', 'Five rooms', 'Per trip'][i], price: ['₦48,000', '₦72,000', 'On request', '₦18,000'][i] };
      }),
      gallery: ['hotel', 'living', 'interior', 'city'], email: 'stay@nurustay.ng', whatsapp: '806 220 9911',
      address: '9 Ademola Adetokunbo Crescent, Wuse 2, Abuja',
      hours: [{ d: 'Front desk', t: 'Open 24 hours' }, { d: 'Breakfast', t: '6:30 – 10:30' }]
    }),
    biz({
      id: 'sable-thread', name: 'Sable Thread', category: 'Fashion', city: 'Yaba, Lagos',
      theme: 'plum', layout: 'editorial', art: 'fashion', heroArt: 'atelier', founded: 2017,
      tagline: 'Cut for the body in front of me.',
      about: 'Bespoke tailoring and bridal, made in a small workshop where everything is cut by hand. Two suits a week, and honest advice about fabric.',
      handles: { instagram: '@sablethread', website: 'sablethread.ng' },
      services: ['Bespoke suits', 'Bridal', 'Aso-ebi', 'Alterations'],
      team: [{ name: 'Damilola Adeleke', role: 'Creative Director', art: 'portrait' }, { name: 'Yemi Salami', role: 'Master Tailor', art: 'fabric' }],
      listings: ['Two-piece suit', 'Bridal gown', 'Aso-ebi set', 'Alterations'].map(function (t, i) {
        return { title: t, meta: ['Six weeks', 'Eight weeks', 'Per person', 'Per garment'][i], price: ['From ₦480,000', 'From ₦850,000', 'From ₦95,000', '₦18,000'][i] };
      }),
      gallery: ['fashion', 'atelier', 'fabric', 'bridal'], email: 'fitting@sablethread.ng', whatsapp: '805 112 6677',
      address: '27 Herbert Macaulay Way, Yaba, Lagos',
      hours: [{ d: 'Monday – Friday', t: '10:00 – 18:00' }, { d: 'Saturday', t: '10:00 – 16:00' }]
    }),
    biz({
      id: 'aster-beauty', name: 'Aster Beauty', category: 'Beauty', city: 'Uyo, Akwa Ibom',
      theme: 'rose', layout: 'poster', art: 'beauty', heroArt: 'bridal', founded: 2018,
      tagline: 'Skin first. The rest is a decision.',
      about: 'A bridal and editorial makeup studio working across all skin tones, with a kit built for humidity and a daylight-checked finish.',
      handles: { instagram: '@asterbeauty', tiktok: '@asterbeauty', whatsapp: '0810 223 4455' },
      services: ['Bridal makeup', 'Editorial', 'Lessons', 'Group bookings'],
      team: [{ name: 'Grace Etim', role: 'Lead Artist', art: 'portrait' }, { name: 'Blessing Udo', role: 'Artist', art: 'beauty' }],
      listings: ['Bridal package', 'Occasion', 'Personal lesson', 'Group booking'].map(function (t, i) {
        return { title: t, meta: ['Trial + day', 'Per face', 'Two hours', 'Four+ faces'][i], price: ['From ₦180,000', '₦35,000', '₦55,000', '₦30,000'][i] };
      }),
      gallery: ['beauty', 'bridal', 'portrait', 'studio'], email: 'book@asterbeauty.ng', whatsapp: '810 223 4455',
      address: '11 Oron Road, Uyo, Akwa Ibom',
      hours: [{ d: 'Monday – Saturday', t: '8:00 – 19:00' }, { d: 'Sunday', t: 'Bridals only' }]
    }),
    biz({
      id: 'crown-coil', name: 'Crown & Coil', category: 'Beauty', city: 'Lekki, Lagos',
      theme: 'gold', layout: 'catalog', art: 'salon', heroArt: 'beauty', founded: 2020,
      tagline: 'Natural hair, handled by specialists.',
      about: 'A salon for textured hair, specialising in protective styles, silk press and scalp care, with a consultation before every new client is booked in.',
      handles: { instagram: '@crownandcoil', tiktok: '@crownandcoil', whatsapp: '0805 220 3311' },
      services: ['Protective styles', 'Silk press', 'Scalp treatment', 'Bridal hair'],
      team: [{ name: 'Ada Nwoke', role: 'Lead Stylist', art: 'portrait' }, { name: 'Temi Ojo', role: 'Stylist', art: 'beauty' }],
      listings: ['Consultation', 'Protective style', 'Silk press', 'Scalp treatment'].map(function (t, i) {
        return { title: t, meta: ['30 minutes', 'From 3 hours', '90 minutes', '45 minutes'][i], price: ['₦8,000', 'From ₦45,000', '₦28,000', '₦22,000'][i] };
      }),
      gallery: ['salon', 'beauty', 'studio', 'portrait'], email: 'hello@crownandcoil.ng', whatsapp: '805 220 3311',
      address: '4 Admiralty Way, Lekki Phase 1, Lagos',
      hours: [{ d: 'Tuesday – Saturday', t: '9:00 – 19:00' }, { d: 'Sunday – Monday', t: 'Closed' }]
    }),
    biz({
      id: 'dewdrop-botanics', name: 'Dewdrop Botanics', category: 'Retail', city: 'Enugu, Enugu State',
      theme: 'tide', layout: 'storefront', art: 'flowers', heroArt: 'botanic', founded: 2019,
      tagline: 'Flowers still alive on Thursday.',
      about: 'Seasonal stems bought at the market the morning they are arranged. Weekly office subscriptions, weddings and the occasional very specific apology.',
      handles: { instagram: '@dewdropbotanics', tiktok: '@dewdropbotanics', whatsapp: '0806 552 8899' },
      services: ['Weekly subscriptions', 'Weddings', 'Event flowers', 'Plant care'],
      team: [{ name: 'Chiamaka Okonkwo', role: 'Founder', art: 'portrait' }, { name: 'Ify Eze', role: 'Florist', art: 'flowers' }],
      listings: ['Weekly arrangement', 'Seasonal bouquet', 'Wedding florals', 'Event flowers'].map(function (t, i) {
        return { title: t, meta: ['Delivered weekly', 'Same day', 'Full package', 'Per event'][i], price: ['₦28,000/wk', '₦18,500', 'From ₦480,000', 'On request'][i] };
      }),
      gallery: ['flowers', 'botanic', 'garden', 'ceramic'], email: 'hello@dewdrop.ng', whatsapp: '806 552 8899',
      address: '5 Ogui Road, Enugu',
      hours: [{ d: 'Monday – Friday', t: '8:00 – 18:00' }, { d: 'Saturday', t: '8:00 – 17:00' }]
    }),
    biz({
      id: 'everyday-edit', name: 'Everyday Edit', category: 'Retail', city: 'Ikeja, Lagos',
      theme: 'bone', layout: 'grid', art: 'retail', heroArt: 'ceramic', founded: 2021,
      tagline: 'Fewer things, better chosen.',
      about: 'A small shop for useful objects: homeware, stationery and gifts, sourced in small runs from makers in Lagos and Aba.',
      handles: { instagram: '@everydayedit.ng', website: 'everydayedit.ng' },
      services: ['Homeware', 'Stationery', 'Gifting', 'Corporate hampers'],
      team: [{ name: 'Tara Ojo', role: 'Owner', art: 'portrait' }, { name: 'Femi Balogun', role: 'Buyer', art: 'retail' }],
      listings: ['Ceramic mug', 'Notebook set', 'Gift box', 'Corporate hamper'].map(function (t, i) {
        return { title: t, meta: ['Hand-thrown', 'Set of three', 'Six items', 'Twenty minimum'][i], price: ['₦12,500', '₦18,000', '₦45,000', '₦65,000'][i] };
      }),
      gallery: ['retail', 'ceramic', 'stationery', 'interior'], email: 'shop@everydayedit.ng', whatsapp: '807 330 1122',
      address: '3 Opebi Road, Ikeja, Lagos',
      hours: [{ d: 'Monday – Saturday', t: '10:00 – 19:00' }, { d: 'Sunday', t: '12:00 – 17:00' }]
    }),
    biz({
      id: 'brightsteps-academy', name: 'Brightsteps Academy', category: 'Education', city: 'Lekki, Lagos',
      theme: 'azure', layout: 'split', art: 'education', heroArt: 'classroom', founded: 2014,
      tagline: 'A primary school small enough to know every child.',
      about: 'A primary school with two classes per year group, a maximum of eighteen children per class and a teacher who stays with the cohort for two years.',
      handles: { instagram: '@brightsteps.ng', website: 'brightsteps.ng' },
      services: ['Primary years', 'Early years', 'After-school', 'Holiday clubs'],
      team: [{ name: 'Mrs. Funke Adeyemi', role: 'Head Teacher', art: 'portrait' }, { name: 'Mr. Paul Eze', role: 'Deputy Head', art: 'classroom' }],
      listings: ['Early years', 'Primary', 'After-school club', 'Holiday club'].map(function (t, i) {
        return { title: t, meta: ['Ages 2–5', 'Ages 6–11', 'Per term', 'Per week'][i], price: ['₦380,000/term', '₦450,000/term', '₦65,000/term', '₦28,000'][i] };
      }),
      gallery: ['education', 'classroom', 'books', 'study'], email: 'admissions@brightsteps.ng', whatsapp: '803 220 9988',
      address: '2 Lafia Close, Lekki Phase 1, Lagos',
      hours: [{ d: 'Monday – Friday', t: '7:30 – 16:30' }, { d: 'Saturday', t: 'By appointment' }]
    }),
    biz({
      id: 'northstar-learning', name: 'Northstar Learning', category: 'Education', city: 'Kaduna, Kaduna State',
      theme: 'sage', layout: 'classic', art: 'study', heroArt: 'books', founded: 2017,
      tagline: 'Exam preparation that teaches the paper.',
      about: 'IELTS, JAMB and WAEC preparation in classes capped at eight students, with weekly timed practice and a written progress note to parents.',
      handles: { instagram: '@northstarlearning', website: 'northstar-learning.ng' },
      services: ['IELTS', 'JAMB & WAEC', 'Academic writing', 'Applications'],
      team: [{ name: 'Mariam Yusuf', role: 'Director of Studies', art: 'portrait' }, { name: 'Aliyu Sani', role: 'Maths Lead', art: 'books' }],
      listings: ['IELTS intensive', 'JAMB class', 'One-to-one', 'Application review'].map(function (t, i) {
        return { title: t, meta: ['6 weeks', '10 weeks', 'Per hour', 'Essay + shortlist'][i], price: ['₦120,000', '₦95,000', '₦18,000', 'From ₦85,000'][i] };
      }),
      gallery: ['study', 'books', 'classroom', 'education'], email: 'study@northstar-learning.ng', whatsapp: '803 220 8890',
      address: '22 Constitution Road, Kaduna',
      hours: [{ d: 'Monday – Saturday', t: '8:00 – 19:00' }, { d: 'Sunday', t: 'Closed' }]
    }),
    biz({
      id: 'lingua-house', name: 'Lingua House', category: 'Education', city: 'Wuse 2, Abuja',
      theme: 'coral', layout: 'card', art: 'language', heroArt: 'books', founded: 2018,
      tagline: 'Languages you can actually use in a meeting.',
      about: 'French, Arabic and business English for professionals, taught in small groups by teachers who work in the language every day.',
      handles: { instagram: '@linguahouse', website: 'linguahouse.ng' },
      services: ['French', 'Arabic', 'Business English', 'Corporate groups'],
      team: [{ name: 'Claire Dubois', role: 'French Lead', art: 'portrait' }, { name: 'Yasmin Ali', role: 'Arabic Lead', art: 'books' }],
      listings: ['Group course', 'One-to-one', 'Corporate group', 'Placement test'].map(function (t, i) {
        return { title: t, meta: ['12 weeks', 'Per hour', 'Six staff', '30 minutes'][i], price: ['₦145,000', '₦20,000', '₦720,000', '₦5,000'][i] };
      }),
      gallery: ['language', 'books', 'classroom', 'study'], email: 'learn@linguahouse.ng', whatsapp: '806 331 5566',
      address: '9 Adetokunbo Ademola Crescent, Wuse 2, Abuja',
      hours: [{ d: 'Monday – Friday', t: '9:00 – 20:00' }, { d: 'Saturday', t: '9:00 – 15:00' }]
    }),
    biz({
      id: 'route-roam', name: 'Route & Roam', category: 'Travel', city: 'Victoria Island, Lagos',
      theme: 'northline', layout: 'poster', art: 'travel', heroArt: 'city', founded: 2016,
      tagline: 'Trips planned by someone who has been.',
      about: 'Custom itineraries and group travel for Nigeria and West Africa, with the boring parts — visas, transfers, insurance — actually handled.',
      handles: { instagram: '@routeandroam', website: 'routeandroam.ng' },
      services: ['Custom itineraries', 'Group travel', 'Visas', 'Corporate travel'],
      team: [{ name: 'Lola Adeyemi', role: 'Founder', art: 'portrait' }, { name: 'Kunle Ojo', role: 'Travel Lead', art: 'travel' }],
      listings: ['Itinerary planning', 'Group trip', 'Visa support', 'Corporate retainer'].map(function (t, i) {
        return { title: t, meta: ['Per trip', '8+ travellers', 'Per application', 'Monthly'][i], price: ['₦120,000', 'On request', '₦45,000', '₦180,000/m'][i] };
      }),
      gallery: ['travel', 'city', 'boat', 'trail'], email: 'travel@routeandroam.ng', whatsapp: '809 330 4477',
      address: '6 Akin Adesola Street, Victoria Island, Lagos',
      hours: [{ d: 'Monday – Friday', t: '9:00 – 18:00' }, { d: 'Saturday', t: '10:00 – 14:00' }]
    }),
    biz({
      id: 'swiftline-dispatch', name: 'Swiftline Dispatch', category: 'Logistics', city: 'Kano, Kano State',
      theme: 'slate', layout: 'banner', art: 'logistics', heroArt: 'bike', founded: 2017,
      tagline: 'Same-day across Kano, with proof.',
      about: 'A thirty-rider dispatch service for pharmacies, restaurants and online sellers. Every drop is photographed, and the tracking page works on a slow connection.',
      handles: { linkedin: 'in/swiftline', website: 'swiftline.ng' },
      services: ['Same-day delivery', 'Bulk dispatch', 'Proof of delivery', 'API integration'],
      team: [{ name: 'Suleiman Garba', role: 'Operations Lead', art: 'portrait' }, { name: 'Maryam Bello', role: 'Dispatch Desk', art: 'dispatch' }],
      listings: ['Single delivery', 'Monthly account', 'Bulk run', 'API access'].map(function (t, i) {
        return { title: t, meta: ['Within Kano', '200 drops', 'One route', 'Per month'][i], price: ['₦2,200', 'From ₦180,000', '₦18,000', '₦25,000'][i] };
      }),
      gallery: ['logistics', 'bike', 'city', 'dispatch'], email: 'ops@swiftline.ng', whatsapp: '802 887 6655',
      address: '9 Ahmadu Bello Way, Kano',
      hours: [{ d: 'Monday – Saturday', t: '7:00 – 21:00' }, { d: 'Sunday', t: '9:00 – 16:00' }]
    }),
    biz({
      id: 'autohaus-service', name: 'Autohaus Service', category: 'Automotive', city: 'Ikeja, Lagos',
      theme: 'graphite', layout: 'catalog', art: 'auto', heroArt: 'workshop', founded: 2012,
      tagline: 'Servicing with the old parts kept for you.',
      about: 'Independent servicing and diagnostics for European cars. Every job is photographed, every replaced part is bagged and labelled, and the invoice matches the quote.',
      handles: { instagram: '@autohaus.ng', website: 'autohaus.ng' },
      services: ['Scheduled servicing', 'Diagnostics', 'Suspension', 'Pre-purchase checks'],
      team: [{ name: 'Segun Ade', role: 'Workshop Manager', art: 'portrait' }, { name: 'Peter Uche', role: 'Diagnostics', art: 'auto' }],
      listings: ['Full service', 'Diagnostic scan', 'Pre-purchase check', 'Brake overhaul'].map(function (t, i) {
        return { title: t, meta: ['Per vehicle', '45 minutes', '90 minutes', 'Per axle'][i], price: ['From ₦65,000', '₦18,000', '₦35,000', '₦85,000'][i] };
      }),
      gallery: ['auto', 'workshop', 'install', 'city'], email: 'service@autohaus.ng', whatsapp: '805 220 3344',
      address: '12 Oba Akran Avenue, Ikeja, Lagos',
      hours: [{ d: 'Monday – Saturday', t: '8:00 – 18:00' }, { d: 'Sunday', t: 'Closed' }]
    }),
    biz({
      id: 'savanna-trails', name: 'Savanna Trails', category: 'Travel', city: 'Jos, Plateau State',
      theme: 'olive', layout: 'showcase', art: 'trail', heroArt: 'mountain', founded: 2015,
      tagline: 'Walks and climbs with guides from the plateau.',
      about: 'Guided hikes, rock climbing and weekend trips around Plateau and Bauchi, led by guides who grew up on the routes and carry the first-aid kit.',
      handles: { instagram: '@savannatrails', website: 'savannatrails.ng' },
      services: ['Guided hikes', 'Rock climbing', 'Weekend trips', 'Team retreats'],
      team: [{ name: 'Danjuma Pam', role: 'Lead Guide', art: 'portrait' }, { name: 'Ruth Gyang', role: 'Guide', art: 'trail' }],
      listings: ['Day hike', 'Weekend trip', 'Climbing intro', 'Team retreat'].map(function (t, i) {
        return { title: t, meta: ['Per person', 'Two nights', 'Half day', '8–20 people'][i], price: ['₦18,000', '₦95,000', '₦35,000', 'On request'][i] };
      }),
      gallery: ['trail', 'mountain', 'camp', 'green'], email: 'walk@savannatrails.ng', whatsapp: '806 770 2211',
      address: '7 Rayfield Road, Jos, Plateau State',
      hours: [{ d: 'Monday – Friday', t: '9:00 – 17:00' }, { d: 'Saturday', t: 'Trip days' }]
    }),
    biz({
      id: 'sunpath-energy', name: 'Sunpath Energy', category: 'Energy', city: 'Kano, Kano State',
      theme: 'olive', layout: 'split', art: 'energy', heroArt: 'solar', founded: 2016,
      tagline: 'Sized from your meter readings.',
      about: 'Solar and inverter installation across Kano and Kaduna. Every quote starts with two weeks of measured consumption, because most systems are sold too big.',
      handles: { linkedin: 'in/sunpathenergy', website: 'sunpath.ng' },
      services: ['Solar installation', 'Inverter systems', 'Maintenance', 'Load audits'],
      team: [{ name: 'Nasir Bello', role: 'Technical Lead', art: 'portrait' }, { name: 'Fatima Sani', role: 'Projects', art: 'solar' }],
      listings: ['Load audit', '3kVA install', '5kVA install', 'Service visit'].map(function (t, i) {
        return { title: t, meta: ['Two weeks of data', 'Panels + battery', 'Panels + battery', 'Panels & wiring'][i], price: ['₦45,000', 'From ₦1.9m', 'From ₦3.1m', '₦28,000'][i] };
      }),
      gallery: ['energy', 'solar', 'install', 'grid'], email: 'hello@sunpath.ng', whatsapp: '806 774 2211',
      address: '34 Zaria Road, Kano',
      hours: [{ d: 'Monday – Friday', t: '8:00 – 17:00' }, { d: 'Saturday', t: '9:00 – 14:00' }]
    }),
    biz({
      id: 'greenfields-produce', name: 'Greenfields Produce', category: 'Agriculture', city: 'Zaria, Kaduna State',
      theme: 'grove', layout: 'storefront', art: 'agriculture', heroArt: 'market', founded: 2014,
      tagline: 'Produce graded, packed and delivered.',
      about: 'Aggregation and supply of tomatoes, peppers and onions to hotels and supermarkets, graded and packed at a shed in Zaria rather than at the market.',
      handles: { instagram: '@greenfields.ng', whatsapp: '0803 556 7722' },
      services: ['Wholesale produce', 'Graded packs', 'Cold-chain delivery', 'Contract farming'],
      team: [{ name: 'Yusuf Bala', role: 'Managing Director', art: 'portrait' }, { name: 'Halima Aminu', role: 'Grading', art: 'agriculture' }],
      listings: ['Tomato crate', 'Pepper crate', 'Onion bag', 'Contract supply'].map(function (t, i) {
        return { title: t, meta: ['25kg graded', '25kg graded', '50kg', 'Per week'][i], price: ['₦28,000', '₦32,000', '₦45,000', 'On request'][i] };
      }),
      gallery: ['agriculture', 'market', 'farm', 'green'], email: 'supply@greenfields.ng', whatsapp: '803 556 7722',
      address: 'Zaria–Kano Road, Zaria, Kaduna State',
      hours: [{ d: 'Monday – Saturday', t: '6:00 – 17:00' }, { d: 'Sunday', t: 'Closed' }]
    }),
    biz({
      id: 'reliable-home-services', name: 'Reliable Home Services', category: 'Home services', city: 'Lekki, Lagos',
      theme: 'azure', layout: 'directory', art: 'tools', heroArt: 'install', founded: 2019,
      tagline: 'Vetted people, fixed prices, shown up on time.',
      about: 'Plumbing, electrical and appliance repair for homes in Lekki and Ikoyi. Artisans are vetted, arrive in uniform, and the price is agreed before the work starts.',
      handles: { instagram: '@reliablehome.ng', website: 'reliablehome.ng' },
      services: ['Plumbing', 'Electrical', 'Appliance repair', 'Handyman'],
      team: [{ name: 'Emeka Okoro', role: 'Operations', art: 'portrait' }, { name: 'Tayo Bello', role: 'Lead Technician', art: 'tools' }],
      listings: ['Call-out & diagnosis', 'Plumbing repair', 'Electrical repair', 'AC servicing'].map(function (t, i) {
        return { title: t, meta: ['Within Lekki', 'Per job', 'Per job', 'Per unit'][i], price: ['₦8,000', 'From ₦18,000', 'From ₦20,000', '₦25,000'][i] };
      }),
      gallery: ['tools', 'install', 'interior', 'city'], email: 'help@reliablehome.ng', whatsapp: '807 220 6644',
      address: '3 Admiralty Way, Lekki Phase 1, Lagos',
      hours: [{ d: 'Monday – Saturday', t: '8:00 – 18:00' }, { d: 'Sunday', t: 'Emergency only' }]
    }),
    biz({
      id: 'amara-career', name: 'Amara Career Coaching', category: 'Professional', city: 'Remote · Abuja, FCT',
      theme: 'bone', layout: 'card', art: 'career', heroArt: 'office', founded: 2020,
      tagline: 'Career decisions made with your eyes open.',
      about: 'One-to-one coaching for mid-career professionals moving between industries, or into their first management role. Six sessions, structured, with homework.',
      handles: { linkedin: 'in/amaracareer', website: 'amaracareer.ng' },
      services: ['Career coaching', 'CV & LinkedIn', 'Interview practice', 'Salary negotiation'],
      team: [{ name: 'Amara Obi', role: 'Coach', art: 'portrait' }],
      listings: ['Discovery call', 'Six-session programme', 'CV review', 'Interview practice'].map(function (t, i) {
        return { title: t, meta: ['30 minutes', 'Six sessions', 'Written feedback', '90 minutes'][i], price: ['Free', '₦280,000', '₦45,000', '₦55,000'][i] };
      }),
      gallery: ['career', 'office', 'people', 'study'], email: 'hello@amaracareer.ng', whatsapp: '806 220 8899',
      address: 'Remote — sessions on video, Abuja',
      hours: [{ d: 'Monday – Friday', t: '9:00 – 18:00' }, { d: 'Saturday', t: '10:00 – 14:00' }]
    }),
    biz({
      id: 'manifold-engineering', name: 'Manifold Engineering', category: 'Property & built', city: 'Port Harcourt, Rivers',
      theme: 'graphite', layout: 'classic', art: 'engineering', heroArt: 'blueprint', founded: 2011,
      tagline: 'Structural work that behaves as drawn.',
      about: 'Structural engineering for mid-rise commercial buildings in the Niger Delta. Soil data first, conservative assumptions, a supervisor on site who can stop a pour.',
      handles: { linkedin: 'in/manifold', website: 'manifold.ng' },
      services: ['Structural design', 'Site supervision', 'Appraisal', 'Remedial works'],
      team: [{ name: 'Chidi Obi', role: 'Principal', art: 'portrait' }, { name: 'Grace Tamuno', role: 'Structural Engineer', art: 'blueprint' }],
      listings: ['Appraisal', 'Design & drawings', 'Supervision', 'Remedial scheme'].map(function (t, i) {
        return { title: t, meta: ['Written report', 'Per floor', 'Per month', 'Per project'][i], price: ['From ₦480,000', 'From ₦1.2m', '₦260,000', 'On request'][i] };
      }),
      gallery: ['engineering', 'blueprint', 'bridge', 'site'], email: 'chidi@manifold.ng', whatsapp: '805 330 9912',
      address: '18 Olu Obasanjo Road, Port Harcourt',
      hours: [{ d: 'Monday – Friday', t: '8:30 – 17:30' }, { d: 'Saturday', t: '9:00 – 12:00' }]
    }),
    biz({
      id: 'crownview-legal', name: 'Crownview Chambers', category: 'Professional', city: 'Abuja, FCT',
      theme: 'gold', layout: 'directory', art: 'legal', heroArt: 'office', founded: 2008,
      tagline: 'Litigation and land disputes, handled carefully.',
      about: 'A litigation practice working on land, probate and commercial disputes in the FCT. We tell clients early when a case is not worth the cost of running it.',
      handles: { linkedin: 'in/crownviewchambers', website: 'crownview.ng' },
      services: ['Litigation', 'Land & title disputes', 'Probate', 'Commercial disputes'],
      team: [{ name: 'Barrister Ahmed Kolo', role: 'Principal Partner', art: 'portrait' }, { name: 'Ngozi Eze', role: 'Associate', art: 'books' }],
      listings: ['Case assessment', 'Title dispute', 'Probate filing', 'Contract dispute'].map(function (t, i) {
        return { title: t, meta: ['Written opinion', 'Per matter', 'Per estate', 'Per matter'][i], price: ['₦150,000', 'From ₦850,000', 'From ₦320,000', 'From ₦620,000'][i] };
      }),
      gallery: ['legal', 'office', 'books', 'city'], email: 'chambers@crownview.ng', whatsapp: '805 447 2211',
      address: 'Plot 21, Garki II, Abuja',
      hours: [{ d: 'Monday – Friday', t: '9:00 – 17:00' }, { d: 'Saturday', t: 'By appointment' }]
    }),
    biz({
      id: 'brightline-web', name: 'Brightline Web', category: 'Product & tech', city: 'Ibadan, Oyo State',
      theme: 'coral', layout: 'storefront', art: 'web', heroArt: 'screen', founded: 2019,
      tagline: 'Small business websites that load in two seconds.',
      about: 'Websites, catalogues and booking pages for small businesses outside Lagos. Fixed price, fixed scope, and a handover call so the owner can actually update the page.',
      handles: { instagram: '@brightline.web', website: 'brightline.ng' },
      services: ['Websites', 'Catalogues', 'Booking pages', 'Hosting & care'],
      team: [{ name: 'Tope Ayodele', role: 'Founder', art: 'portrait' }, { name: 'Bisi Ogun', role: 'Developer', art: 'web' }],
      listings: ['One-page site', 'Catalogue site', 'Booking page', 'Care plan'].map(function (t, i) {
        return { title: t, meta: ['2 weeks', '4 weeks', '3 weeks', 'Monthly'][i], price: ['₦280,000', '₦650,000', '₦420,000', '₦35,000/m'][i] };
      }),
      gallery: ['web', 'screen', 'software', 'office'], email: 'hello@brightline.ng', whatsapp: '806 330 4477',
      address: '11 Awolowo Avenue, Bodija, Ibadan',
      hours: [{ d: 'Monday – Friday', t: '9:00 – 17:00' }, { d: 'Saturday', t: '10:00 – 13:00' }]
    }),
    biz({
      id: 'harvest-table', name: 'Harvest Table', category: 'Food & drink', city: 'Ibadan, Oyo State',
      theme: 'olive', layout: 'grid', art: 'produce', heroArt: 'market', founded: 2018,
      tagline: 'A weekly market box, packed on Friday.',
      about: 'A subscription box of graded fruit and vegetables from farms around Oyo State, packed the morning they are cut and delivered the same evening.',
      handles: { instagram: '@harvesttable.ng', whatsapp: '0803 220 9933' },
      services: ['Weekly boxes', 'Office fruit', 'Event produce', 'Farm sourcing'],
      team: [{ name: 'Ronkẹ Adebayo', role: 'Owner', art: 'portrait' }, { name: 'Musa Lawal', role: 'Packing', art: 'produce' }],
      listings: ['Small box', 'Family box', 'Office box', 'Event crate'].map(function (t, i) {
        return { title: t, meta: ['Weekly', 'Weekly', 'Weekly', 'Per event'][i], price: ['₦12,500', '₦21,000', '₦38,000', 'On request'][i] };
      }),
      gallery: ['produce', 'market', 'agriculture', 'farm'], email: 'orders@harvesttable.ng', whatsapp: '803 220 9933',
      address: '5 Oke Ado Road, Ibadan, Oyo State',
      hours: [{ d: 'Monday – Saturday', t: '7:00 – 18:00' }, { d: 'Sunday', t: 'Closed' }]
    }),
  ];

  /* --------------------------------------------------------- final shape -- */
  var PERSONAL = PEOPLE.map(function (p) {
    return {
      kind: 'personal',
      id: p.id, name: p.name, role: p.role, rank: p.rank, business: p.business,
      category: p.category, city: p.city, theme: p.theme, layout: p.layout, art: p.art,
      tagline: p.tagline, bio: p.bio,
      handles: p.handles, what: p.what, listings: p.listings, gallery: p.gallery,
      hours: p.hours,
      contact: {
        email: p.email, whatsapp: p.whatsapp, address: p.office,
        call: '+234 ' + p.whatsapp
      }
    };
  });

  var PROFILES = PERSONAL.concat(COMPANIES);

  /* Index by id for the preview and the card page. */
  var BY_ID = {};
  PROFILES.forEach(function (p) { BY_ID[p.id] = p; });

  var CATEGORIES = [];
  PROFILES.forEach(function (p) {
    if (CATEGORIES.indexOf(p.category) === -1) CATEGORIES.push(p.category);
  });

  var THEME_LIST = Object.keys(THEMES).map(function (k) {
    return Object.assign({ key: k }, THEMES[k]);
  });

  window.PixelProfiles = {
    themes: THEMES,
    themeList: THEME_LIST,
    personal: PERSONAL,
    business: COMPANIES,
    all: PROFILES,
    byId: BY_ID,
    categories: CATEGORIES,
    get: function (id) { return BY_ID[id] || null; },
    theme: function (key) { return THEMES[key] || THEMES.linen; },
    slug: slug,
    initials: initials
  };
})(window);
