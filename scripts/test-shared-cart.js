#!/usr/bin/env node
/**
 * Cross-screen cart + header/auth regressions.
 *
 * These are the four things that were wrong on the live site:
 *   1. two header auth buttons instead of one
 *   2. an auth panel that could not be scrolled on a short screen
 *   3. a brief sheet that opened *behind* the sample room
 *   4. a cart number that only agreed with itself on the landing page
 */
'use strict';

const assert = require('assert');
const fs = require('fs');
const path = require('path');
const { JSDOM } = require('jsdom');

const ROOT = path.resolve(__dirname, '..');
const SITE = path.join(ROOT, 'nfc-site');
let pass = 0, fail = 0;
function check(ok, label) {
  if (ok) { pass++; console.log('  ✓ ' + label); }
  else { fail++; console.log('  ✗ ' + label); }
}

/* ------------------------------------------------------------ 1. markup -- */
const landing = fs.readFileSync(path.join(SITE, 'index.html'), 'utf8');
const heads = landing.split('<header class="nav"')[1].split('</header>')[0];
check((heads.match(/data-auth-open/g) || []).length === 1, 'the desktop header carries exactly one auth button');
check(/Sign in <span aria-hidden="true">\/<\/span> Sign up/.test(heads), 'that button reads “Sign in / Sign up”');
const menu = landing.split('id="mobileMenu"')[1].split('</div>')[0];
check((menu.match(/data-auth-open/g) || []).length === 1, 'the mobile menu carries one auth button too');
check(/data-cart-count/.test(landing), 'cart badges share the data-cart-count contract');

/* --------------------------------------------------------- 2. layering -- */
const css = fs.readFileSync(path.join(SITE, 'assets/css/store.css'), 'utf8');
const briefZ = Number((css.match(/\.brief-backdrop \{[^}]*z-index:\s*(\d+)/) || [])[1]);
check(briefZ >= 900, 'the brief sheet sits in the top layer, above any dialog');
check(/\.brief-backdrop\[popover\]/.test(css), 'the sheet is promoted with the popover API');
check(/\.auth-main \{[^}]*overflow:\s*auto/.test(css), 'the auth panel scrolls its own content');
check(/\.auth-shell \{[^}]*max-height:\s*calc\(100dvh - 36px\)/.test(css), 'the auth panel is capped to the viewport');

/* --------------------------------------------------- 3. one shared cart -- */
const shell = `<!DOCTYPE html><html><head></head><body>
  <header class="nav"><div class="nav-inner"><div class="nav-cta">
    <button class="theme-toggle" data-theme-toggle></button>
    <a class="btn btn-primary" href="#">Start a project</a>
  </div></div></header>
  <b data-cart-count hidden>0</b>
</body></html>`;

const dom = new JSDOM(shell, { runScripts: 'outside-only', url: 'https://pixelstudios.com.ng/profiles/' });
const { window } = dom;

/* Deterministic storage, shared by both "screens" in this file. */
const store = new Map();
Object.defineProperty(window, 'localStorage', {
  value: {
    getItem: (k) => (store.has(k) ? store.get(k) : null),
    setItem: (k, v) => store.set(k, String(v)),
    removeItem: (k) => store.delete(k),
    clear: () => store.clear()
  }
});
window.CustomEvent = window.CustomEvent || window.Event;

const load = (file) => window.eval(fs.readFileSync(path.join(SITE, file), 'utf8'));
load('assets/js/store-cart.js');

check(typeof window.PixelCart === 'object', 'store-cart.js exposes PixelCart');
window.PixelCart.add({ service: 'logo-design', sample: 'Wordmark', title: 'Logo Design', price: 'From ₦25,000', answers: { business: 'Okafor & Co.' } });
check(window.PixelCart.count() === 1, 'adding a line updates the shared count');
check(store.has('ps_cart_v2'), 'the line is written to the one storage key');

const badges = () => Array.from(window.document.querySelectorAll('[data-cart-count]'));
check(badges().every((b) => b.textContent === '1'), 'every badge on the page shows the same number');

/* The same cart, read from a second "screen". */
const dom2 = new JSDOM(shell.replace('data-cart-count', 'data-cart-count'), { runScripts: 'outside-only', url: 'https://pixelstudios.com.ng/card/amina' });
const w2 = dom2.window;
Object.defineProperty(w2, 'localStorage', {
  value: { getItem: (k) => (store.has(k) ? store.get(k) : null), setItem: (k, v) => store.set(k, String(v)), removeItem: (k) => store.delete(k) }
});
w2.CustomEvent = w2.CustomEvent || w2.Event;
w2.eval(fs.readFileSync(path.join(SITE, 'assets/js/store-cart.js'), 'utf8'));
/* jsdom is still "loading" at eval time; that is exactly when a <script> in
   <head> runs, so let the module finish its own boot before reading it. */
w2.document.dispatchEvent(new w2.Event('DOMContentLoaded'));
check(w2.PixelCart.count() === 1, 'a second screen reads the same cart, not zero');
check(w2.document.querySelector('[data-cart-count]').textContent === '1', 'the second screen paints the real number');

/* A second tab writing a line must be picked up. */
store.set('ps_cart_v2', JSON.stringify([
  { id: 'a1', service: 'logo-design', sample: 'Wordmark' },
  { id: 'a2', service: 'smart-card', sample: 'Custom direction', custom: true }
]));
window.PixelCart.refresh();
check(window.PixelCart.count() === 2, 'a change made elsewhere refreshes the cart');
check(badges().every((b) => b.textContent === '2'), 'the badges follow that change');

/* Editing and removing keep the count honest. */
window.PixelCart.remove('a1');
check(window.PixelCart.count() === 1, 'removing a line updates the count');
window.PixelCart.clear();
check(window.PixelCart.count() === 0 && badges().every((b) => b.hidden), 'an emptied cart hides every badge');

/* ------------------------------------------- 4. cart-ui injects a button -- */
window.PixelCart.add({ id: 'z1', service: 'logo-design', sample: 'Wordmark', title: 'Logo Design' });
window.eval(fs.readFileSync(path.join(SITE, 'assets/js/cart-ui.js'), 'utf8'));
window.document.dispatchEvent(new window.Event('DOMContentLoaded'));
const injected = window.document.querySelector('.nav-cta [data-open-cart]');
check(!!injected, 'a page without the store gets a cart button in its header');
check(window.document.querySelectorAll('.nav-cta [data-open-cart]').length === 1, 'and only one of them');
if (injected) {
  check(/1/.test(injected.textContent), 'the injected button carries the shared number');
}

console.log(`\n${pass} passed, ${fail} failed`);
if (fail) { console.log('FAIL'); process.exit(1); }
console.log('PASS');
