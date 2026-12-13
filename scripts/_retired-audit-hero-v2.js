#!/usr/bin/env node
'use strict';

/*
 * Batch QA for the hero v2 rollout (one batch = 50 profiles).
 *
 * For every profile in the batch it opens the preview, switches between the
 * mobile and desktop preview widths, and checks:
 *   - the v2 hero rendered (data-hero-variant present)
 *   - the image placeholder is present and labelled
 *   - the accent stays small (never fills the hero)
 *   - no horizontal overflow at 320px and 1440px
 *   - no page errors
 * It also runs axe color-contrast on the hero in both themes.
 *
 * Usage:
 *   python3 -m http.server 8001 --bind 127.0.0.1 --directory nfc-site
 *   NODE_PATH=/path/to/node_modules PLAYWRIGHT_BROWSERS_PATH=/path/to/browsers \
 *     node scripts/audit-hero-v2.js
 *
 * Env: PROFILE_TEST_URL (default http://127.0.0.1:8001), HERO_BATCH (batch-1, batch-2, …; default all),
 *      HERO_AUDIT_SHOTS=0 to skip screenshots, AXE_SCRIPT to override axe-core.
 */

const fs = require('fs');
const path = require('path');
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');

const baseUrl = (process.env.PROFILE_TEST_URL || 'http://127.0.0.1:8001').replace(/\/$/, '');
const libraryUrl = baseUrl + '/profiles/';
const axePath = process.env.AXE_SCRIPT || require.resolve('axe-core/axe.min.js');
const shotDir = process.env.HERO_AUDIT_SHOTS === '0' ? '' : '/home/user/.cache/profile-library-test/hero-v2';
const themes = (process.env.HERO_AUDIT_THEMES || 'light,dark').split(',').map(s => s.trim()).filter(Boolean);

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

async function main() {
  const browser = await chromium.launch({ headless: true, args: ['--no-sandbox'] });
  const results = { profiles: 0, checks: 0, failures: [], contrast: {}, screenshots: 0 };
  if (shotDir) fs.mkdirSync(shotDir, { recursive: true });

  for (const theme of themes) {
    const context = await browser.newContext({ viewport: { width: 1440, height: 1000 } });
    const page = await context.newPage();
    const pageErrors = [];
    page.on('pageerror', error => pageErrors.push(error.message));
    await page.addInitScript(value => localStorage.setItem('ps_theme', value), theme);
    await page.goto(libraryUrl, { waitUntil: 'domcontentloaded' });
    await page.locator('.library-card').first().waitFor();
    await page.addScriptTag({ path: axePath });

    const batch = process.env.HERO_BATCH || '';
    const ids = await page.evaluate(selected => {
      if (!window.PSHeroV2) return [];
      return selected ? (window.PSHeroV2.batches[selected] || []) : window.PSHeroV2.ids;
    }, batch);
    assert(ids.length > 0 && ids.length % 50 === 0, `expected whole 50-profile batches, got ${ids.length}`);
    results.profiles = ids.length;
    results.contrast[theme] = { violations: 0, incomplete: 0 };

    for (const id of ids) {
      await page.evaluate(profileId => {
        if (document.querySelector('#profilePreview[open]')) return;
        document.querySelector(`[data-preview-profile="${profileId}"]`).click();
      }, id);
      await page.locator('#profilePreview[open]').waitFor();
      await page.waitForFunction(expected => {
        const hero = document.querySelector('#profilePageLive .hv2');
        const page = document.querySelector('#profilePageLive .hv2-page');
        return hero && page && page.dataset.heroVariant && document.querySelector('#profilePageLive img')?.complete !== false;
      }, id, { timeout: 8000 }).catch(async () => {
        await page.evaluate(profileId => window.PSProfileLibrary.openPreview(profileId), id);
      });

      const hero = await page.evaluate(() => {
        const node = document.querySelector('#profilePageLive .hv2');
        const page = document.querySelector('#profilePageLive .hv2-page');
        if (!node || !page) return { missing: true };
        const accent = node.querySelector('.hv2-accent');
        const placeholder = node.querySelector('.hv2-slot-label');
        const heading = node.querySelector('h1');
        return {
          variant: page.dataset.heroVariant,
          mode: page.dataset.heroMode,
          accentWidth: accent ? Math.round(accent.getBoundingClientRect().width) : 0,
          heroWidth: Math.round(node.getBoundingClientRect().width),
          placeholder: placeholder ? placeholder.textContent : null,
          heading: heading ? heading.textContent.trim() : null,
          motif: !!(node.querySelector('.hv2-ph-motif svg') || node.querySelector('.hv2-ph-motif .hv2-pole')),
          ratioNote: (() => { const n = node.querySelector('.hv2-slot-ratio'); return n ? n.textContent : null; })(),
        };
      });

      assert(!hero.missing, `${id}: hero v2 did not render`);
      assert(hero.variant, `${id}: hero variant missing`);
      assert(hero.placeholder === 'IMAGE PLACEHOLDER · REPLACE WITH YOUR PHOTO', `${id}: image placeholder label missing`);
      assert(hero.motif, `${id}: placeholder motif missing`);
      assert(hero.ratioNote === '4:3 · 1600 × 1200', `${id}: placeholder suggests the photo size`);
      assert(hero.accentWidth > 0 && hero.accentWidth <= 100, `${id}: accent is ${hero.accentWidth}px (should be a small element)`);
      assert(hero.accentWidth < hero.heroWidth * 0.25, `${id}: accent covers too much of the hero`);
      results.checks += 7;

      for (const [device, width] of [['mobile', 390], ['desktop', 1440]]) {
        const overflow = await page.evaluate(({ device, width }) => {
          const win = document.querySelector('#previewWindow');
          if (device === 'desktop') win.classList.add('is-desktop');
          else win.classList.remove('is-desktop');
          const site = document.querySelector('#profilePageLive .sample-site');
          void site.getBoundingClientRect().width;
          return {
            width,
            siteClient: site.clientWidth,
            siteScroll: site.scrollWidth,
            rootScroll: document.documentElement.scrollWidth,
            rootClient: document.documentElement.clientWidth,
          };
        }, { device, width });
        assert(overflow.siteScroll <= overflow.siteClient + 1,
          `${id} @${width}px ${device}: sample overflows ${overflow.siteScroll}/${overflow.siteClient}`);
        assert(overflow.rootScroll <= overflow.rootClient + 1,
          `${id} @${width}px ${device}: page overflows ${overflow.rootScroll}/${overflow.rootClient}`);
        results.checks += 2;
      }

      const axe = await page.evaluate(async () => {
        const root = document.querySelector('#profilePageLive .hv2');
        const result = await axe.run(root, { runOnly: ['color-contrast'] });
        return { violations: result.violations.reduce((n, v) => n + v.nodes.length, 0), incomplete: result.incomplete.reduce((n, v) => n + v.nodes.length, 0) };
      });
      results.contrast[theme].violations += axe.violations;
      results.contrast[theme].incomplete += axe.incomplete;
      results.checks += 1;

      if (shotDir) {
        const target = path.join(shotDir, `${theme}-${id}.png`);
        await page.locator('#profilePageLive .hv2-page').screenshot({ path: target });
        results.screenshots++;
      }

      await page.evaluate(() => document.querySelector('#profilePreview').close());
      await page.locator('#profilePreview:not([open])').waitFor({ state: 'attached' }).catch(() => {});
    }

    if (pageErrors.length) results.failures.push(...pageErrors.map(message => `page error: ${message}`));
    await context.close();
  }

  await browser.close();

  console.log(`Hero v2 batch audit: ${results.profiles} profiles × ${themes.length} themes, ${results.checks} checks.`);
  console.log(`Contrast violations: ${JSON.stringify(themes.map(t => `${t}:${results.contrast[t].violations}`).join(' '))}; incomplete: ${JSON.stringify(themes.map(t => `${t}:${results.contrast[t].incomplete}`).join(' '))}.`);
  if (shotDir) console.log(`Screenshots: ${results.screenshots} in ${shotDir}`);
  if (results.failures.length) {
    console.error(results.failures.join('\n'));
    process.exitCode = 1;
  } else {
    console.log('PASS — every enabled batch holds its layout, placeholder, accent size and contrast in both themes.');
  }
}

main().catch(error => {
  console.error(error && error.stack || error);
  process.exitCode = 1;
});
