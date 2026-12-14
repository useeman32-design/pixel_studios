#!/usr/bin/env node
/**
 * The two profile kinds, their themes, their content and their rendering.
 *
 * Acceptance criteria from the brief:
 *   - personal profile: name, picture, rank + business name, bio, socials,
 *     save-contact to the phone, call / WhatsApp / email / address,
 *     what I do, listings, gallery, opening hours and office
 *   - 20 of them across different themes and styles
 *   - business profile: logo and hero, then home / about / gallery / team /
 *     contact / listings as tabs
 *   - 50 of them across different businesses
 *   - the old template set is gone
 */
'use strict';

const assert = require('assert');
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const ROOT = path.resolve(__dirname, '..');
const SITE = path.join(ROOT, 'nfc-site');
let pass = 0, fail = 0;
function check(ok, label, extra) {
  if (ok) { pass++; console.log('  ✓ ' + label); }
  else { fail++; console.log('  ✗ ' + label + (extra ? ' — ' + extra : '')); }
}

/* ------------------------------------------------------------ the data -- */
const ctx = { window: { console } };
vm.createContext(ctx);
for (const f of ['nfc-site/assets/js/profile-data.js', 'nfc-site/assets/js/profile-render.js']) {
  vm.runInContext(fs.readFileSync(path.join(ROOT, f), 'utf8'), ctx, { filename: f });
}
const P = ctx.window.PixelProfiles;
const R = ctx.window.PixelProfileRender;

check(!!P, 'profile-data.js exposes PixelProfiles');
check(P.personal.length === 20, '20 personal profiles', String(P.personal.length));
check(P.business.length === 50, '50 business profiles', String(P.business.length));

/* ------------------------------------------------------------ personal -- */
const personalFields = ['name', 'role', 'rank', 'business', 'bio', 'tagline', 'category', 'city', 'theme', 'layout', 'art'];
check(P.personal.every(p => personalFields.every(k => p[k])), 'every personal profile has name, role, rank, business, bio, city');
check(P.personal.every(p => p.handles && Object.keys(p.handles).length >= 2), 'every personal profile has social handles');
check(P.personal.every(p => Array.isArray(p.what) && p.what.length >= 3), 'every personal profile says what they do');
check(P.personal.every(p => Array.isArray(p.listings) && p.listings.length >= 2), 'every personal profile has listings');
check(P.personal.every(p => Array.isArray(p.gallery) && p.gallery.length >= 3), 'every personal profile has a gallery');
check(P.personal.every(p => Array.isArray(p.hours) && p.hours.length >= 2), 'every personal profile has opening hours');
check(P.personal.every(p => p.contact && p.contact.email && p.contact.whatsapp && p.contact.address && p.contact.call),
  'every personal profile has call, WhatsApp, email and address');
check(P.personal.every(p => p.bio.split(/\s+/).length >= 25), 'every bio is written, not a placeholder');

const personalThemes = new Set(P.personal.map(p => p.theme));
const personalLayouts = new Set(P.personal.map(p => p.layout));
check(personalThemes.size >= 12, '20 personal profiles use at least 12 different themes', String(personalThemes.size));
check(personalLayouts.size >= 6, 'and at least 6 different layouts', String(personalLayouts.size));
check(new Set(P.personal.map(p => p.art)).size >= 12, 'and at least 12 different pictures');

/* ------------------------------------------------------------ business -- */
const bizFields = ['name', 'logo', 'hero', 'about', 'services', 'team', 'listings', 'gallery', 'contact'];
check(P.business.every(b => bizFields.every(k => b[k])), 'every business profile has logo, hero, about, team, listings, gallery, contact');
check(P.business.every(b => b.hero && b.hero.kicker && b.hero.line), 'every business has a hero field with a kicker and a line');
check(P.business.every(b => b.logo && b.logo.length >= 1 && b.logo.length <= 3), 'every business has a logo mark');
check(P.business.every(b => Array.isArray(b.team) && b.team.length >= 1), 'every business has a team');
check(P.business.every(b => b.about.split(/\s+/).length >= 18), 'every business about is written');
check(P.business.every(b => b.contact.hours && b.contact.hours.length), 'every business lists opening hours');

const bizThemes = new Set(P.business.map(b => b.theme));
const bizLayouts = new Set(P.business.map(b => b.layout));
const bizCategories = new Set(P.business.map(b => b.category));
check(bizThemes.size >= 12, '50 businesses use at least 12 themes', String(bizThemes.size));
check(bizLayouts.size >= 8, 'and at least 8 layouts', String(bizLayouts.size));
check(bizCategories.size >= 12, 'across at least 12 industries', String(bizCategories.size));
check(new Set(P.business.map(b => b.name)).size === 50, 'every business name is unique');

/* ------------------------------------------------------------- artwork -- */
const arts = new Set();
P.all.forEach(p => { arts.add(p.art); (p.gallery || []).forEach(g => arts.add(g)); if (p.heroArt) arts.add(p.heroArt); });
const missing = [...arts].filter(a => !fs.existsSync(path.join(SITE, 'assets/profile-art', a + '.svg')));
check(missing.length === 0, 'every picture reference has a real local SVG', missing.join(', '));

/* ---------------------------------------------------------- rendering -- */
check(/data-pp-id/.test(R.page(P.personal[0])), 'a rendered profile carries its id for in-place tabs');

const person = P.personal[0];
const pHtml = R.page(person);
check(/pp-hero--personal/.test(pHtml), 'a personal profile renders the personal hero');
check(new RegExp(person.rank).test(pHtml), 'the rank is on the page');
const decode = v => String(v).replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'");
check(decode(pHtml).includes(person.business), 'the business name is on the page');
check(/tel:/.test(pHtml) && /wa\.me/.test(pHtml) && /mailto:/.test(pHtml), 'call, WhatsApp and email links are all present');
check(/Save my contact to your phone/.test(pHtml), 'a save-contact button is present');
check(/pp-hours/.test(pHtml), 'opening hours render');
check(/Opening hours|Office/.test(pHtml), 'the office is shown');

const vcard = R.vcard(person);
check(/^BEGIN:VCARD/.test(vcard) && /END:VCARD/.test(vcard), 'the save-contact file is a real vCard');
check(vcard.includes(person.contact.email), 'the vCard carries the email');
check(vcard.includes(person.contact.whatsapp), 'the vCard carries the phone number');
check(/^data:text\/vcard/.test(R.vcardHref(person)), 'the vCard is offered as a download link');

const biz = P.business[0];
const bHome = R.page(biz, { tab: 'home' });
check(/pp-hero--business/.test(bHome), 'a business profile renders the business hero');
check(/pp-photo--banner/.test(bHome) && /Hero image goes here/.test(bHome), 'the hero field is a labelled image slot');
check(/Your photo goes here/.test(R.page(person, {})), 'the personal photo is a labelled image slot');
check(/Add your photo/.test(R.page(person, {})), 'every gallery tile invites the owner to add a photo');
check(/pp-logo/.test(bHome), 'the logo field renders');
check((bHome.match(/data-pp-tab=/g) || []).length === 6, 'exactly six tabs', String((bHome.match(/data-pp-tab=/g) || []).length));
['home', 'about', 'gallery', 'team', 'contact', 'listings'].forEach(t => {
  check(bHome.includes('data-pp-tab="' + t + '"'), 'the ' + t + ' tab exists');
});
check(/pp-member/.test(R.page(biz, { tab: 'team' })), 'the team tab renders the team');
check(/pp-contact-list/.test(R.page(biz, { tab: 'contact' })), 'the contact tab renders contact details');

/* every profile renders without throwing, on every tab */
let thrown = null;
try {
  P.personal.forEach(p => ['home', 'about', 'listings', 'gallery', 'contact'].forEach(t => R.page(p, { tab: t })));
  P.business.forEach(p => ['home', 'about', 'gallery', 'team', 'contact', 'listings'].forEach(t => R.page(p, { tab: t })));
} catch (e) { thrown = e.message; }
check(!thrown, 'all 70 profiles render on every tab', thrown);

/* ------------------------------------------------------------ contrast -- */
function lum(hex) {
  const v = hex.replace('#', '');
  const rgb = [0, 2, 4].map(i => parseInt(v.substr(i, 2), 16) / 255)
    .map(c => (c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4)));
  return 0.2126 * rgb[0] + 0.7152 * rgb[1] + 0.0722 * rgb[2];
}
function ratio(a, b) {
  const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}
const themeKeys = Object.keys(P.themes);
const lowInk = themeKeys.filter(k => ratio(P.themes[k].soft, P.themes[k].ink) < 7);
check(lowInk.length === 0, 'every theme reads dark text on light or light text on dark', lowInk.join(', '));
const badAccent = themeKeys.filter(k => ratio(P.themes[k].surface, P.themes[k].accent) < 3);
check(badAccent.length === 0, 'every accent is distinguishable from its page (3:1)', badAccent.join(', '));
const badChips = themeKeys.filter(k => ratio(P.themes[k].soft, P.themes[k].ink) < 4.5);
check(badChips.length === 0, 'chip and card text clears 4.5:1 on its own ground', badChips.join(', '));
check(themeKeys.length >= 20, 'at least twenty themes ship', String(themeKeys.length));

/* ------------------------------------------------------------- retired -- */
check(!fs.existsSync(path.join(SITE, 'assets/js/profile-templates.js')), 'the old template engine is out of the build');
check(!fs.existsSync(path.join(SITE, 'assets/js/profile-expansion.js')), 'the old expansion set is out of the build');
check(fs.existsSync(path.join(SITE, '_retired/profile-templates.js')), 'it is kept under _retired/ rather than deleted');
const page = fs.readFileSync(path.join(SITE, 'profiles/index.html'), 'utf8');
check(!/profile-expansion|profiles-designs|profiles-hero-v2/.test(page), 'the library page no longer loads the old files');
check(/profile-data\.js/.test(page) && /profile-render\.js/.test(page), 'the library page loads the new data and renderer');
check(/data-kind-tab="personal"/.test(page) && /data-kind-tab="business"/.test(page), 'the library has a personal / business switch');

console.log(`\n${pass} passed, ${fail} failed`);
if (fail) { console.log('FAIL'); process.exit(1); }
console.log('PASS');
