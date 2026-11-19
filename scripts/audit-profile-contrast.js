#!/usr/bin/env node
'use strict';

/*
 * Audit actual rendered sample pages with axe-core's color-contrast rule.
 * Unlike a detached renderer sweep, this mounts each page inside the open
 * profile preview so palette tokens, family CSS, and preview styles are active.
 *
 * Prerequisites: Playwright, axe-core, Chromium, and a static server for nfc-site.
 * Example:
 *   python3 -m http.server 8000 --bind 0.0.0.0 --directory nfc-site
 *   NODE_PATH=/tmp/profile-qa/node_modules \
 *   PLAYWRIGHT_BROWSERS_PATH=/tmp/profile-browsers \
 *   node scripts/audit-profile-contrast.js
 *
 * Optional environment:
 *   PROFILE_TEST_URL          Base URL (default http://127.0.0.1:8000)
 *   PROFILE_AUDIT_WIDTH       Browser viewport width (default 1440)
 *   PROFILE_AUDIT_HEIGHT      Browser viewport height (default 1050)
 *   PROFILE_AUDIT_DEVICE      Preview width: mobile (default) or desktop
 *   PROFILE_AUDIT_THEME       Library theme: light (default) or dark
 *   PROFILE_AUDIT_IDS         Comma-separated profile IDs; defaults to all 200
 *   PROFILE_AUDIT_TABS        Comma-separated tabs; defaults to all four
 *   PROFILE_AUDIT_OUTPUT      Optional JSON report path
 *   PROFILE_AUDIT_ALLOW_FAILURES=1  Return success even when violations exist
 */
const fs = require('fs');
const path = require('path');
const baseUrl = (process.env.PROFILE_TEST_URL || 'http://127.0.0.1:8000').replace(/\/$/, '');
const libraryUrl = baseUrl + '/profiles/';
const axePath = process.env.AXE_SCRIPT || require.resolve('axe-core/axe.min.js');
const playwrightModule = process.env.PLAYWRIGHT_MODULE || 'playwright';
const { chromium } = require(playwrightModule);
const tabs = (process.env.PROFILE_AUDIT_TABS || 'overview,services,sections,team')
  .split(',').map(value => value.trim()).filter(Boolean);
const width = Number(process.env.PROFILE_AUDIT_WIDTH || 1440);
const height = Number(process.env.PROFILE_AUDIT_HEIGHT || 1050);
const device = (process.env.PROFILE_AUDIT_DEVICE || 'mobile').toLowerCase();
const theme = (process.env.PROFILE_AUDIT_THEME || 'light').toLowerCase();
const outputPath = process.env.PROFILE_AUDIT_OUTPUT || '';
const requestedIds = (process.env.PROFILE_AUDIT_IDS || '').split(',').map(s => s.trim()).filter(Boolean);

function colorDetails(node) {
  const check = (node.any || []).find(item => item.data && item.data.contrastRatio !== undefined);
  const data = check && check.data || {};
  return {
    foreground: data.fgColor || null,
    background: data.bgColor || null,
    ratio: data.contrastRatio == null ? null : data.contrastRatio,
    fontSize: data.fontSize || null,
    fontWeight: data.fontWeight || null,
  };
}

function grouped(nodes, keyFn) {
  const counts = new Map();
  for (const node of nodes) {
    const key = keyFn(node);
    const current = counts.get(key) || { count: 0, example: node };
    current.count++;
    counts.set(key, current);
  }
  return [...counts.entries()]
    .map(([key, value]) => ({ key, count: value.count, example: value.example }))
    .sort((a, b) => b.count - a.count || a.key.localeCompare(b.key));
}

async function main() {
  if (!['mobile', 'desktop'].includes(device)) throw new Error('PROFILE_AUDIT_DEVICE must be mobile or desktop');
  if (!['light', 'dark'].includes(theme)) throw new Error('PROFILE_AUDIT_THEME must be light or dark');
  const browser = await chromium.launch({ headless: true, args: ['--no-sandbox'] });
  const context = await browser.newContext({ viewport: { width, height } });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));

  try {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.addInitScript(value => localStorage.setItem('ps_theme', value), theme);
    const response = await page.goto(libraryUrl, { waitUntil: 'domcontentloaded' });
    if (!response || !response.ok()) throw new Error(`Profile library returned ${response && response.status()}`);
    await page.locator('.library-card').first().waitFor();
    await page.locator('[data-preview-profile="cedarstone-realty"]').click();
    await page.locator('#profilePreview[open]').waitFor();
    await page.addScriptTag({ path: axePath });
    await page.locator('#profilePageLive .sample-site').waitFor();
    await page.evaluate(({ width, device }) => {
      const win = document.querySelector('#previewWindow');
      const desktop = device === 'desktop';
      win.classList.toggle('is-desktop', desktop);
      document.querySelectorAll('[data-preview-size]').forEach(button => {
        button.setAttribute('aria-pressed', String(button.dataset.previewSize === (desktop ? 'desktop' : 'mobile')));
      });
      // Flush style/layout before reading contrast. A mobile preview width is
      // intentional even on a desktop viewport, matching the modal's default.
      void win.getBoundingClientRect().width;
      void width;
    }, { width, device });

    const profiles = await page.evaluate(() => window.PSProfileTemplates.profiles.map(profile => ({
      id: profile.id,
      family: profile.family,
      palette: profile.palette || 'teal',
    })));
    const selectedProfiles = requestedIds.length
      ? profiles.filter(profile => requestedIds.includes(profile.id))
      : profiles;
    const missingIds = requestedIds.filter(id => !profiles.some(profile => profile.id === id));
    if (missingIds.length) throw new Error(`Unknown PROFILE_AUDIT_IDS: ${missingIds.join(', ')}`);
    if (!selectedProfiles.length) throw new Error('No profiles selected for audit');
    if (tabs.some(tab => !['overview', 'services', 'sections', 'team'].includes(tab))) {
      throw new Error('PROFILE_AUDIT_TABS accepts overview, services, sections, and team');
    }

    const failures = [];
    const incompleteCounts = {};
    let pagesScanned = 0;
    for (let index = 0; index < selectedProfiles.length; index++) {
      const profile = selectedProfiles[index];
      for (const tab of tabs) {
        const scan = await page.evaluate(async ({ profile, tab }) => {
          const root = document.querySelector('#profilePageLive');
          root.classList.remove('sample-playing');
          root.setAttribute('data-palette', profile.palette);
          root.setAttribute('data-family', profile.family);
          root.innerHTML = window.PSProfileLibrary.renderSample(profile.id, tab);
          root.querySelectorAll('.sample-site-tabs [data-page]').forEach(button => {
            const selected = button.getAttribute('data-page') === tab;
            button.setAttribute('aria-selected', String(selected));
            button.setAttribute('tabindex', selected ? '0' : '-1');
          });
          const sample = root.querySelector('.sample-site');
          if (!sample) throw new Error(`No sample markup for ${profile.id}/${tab}`);
          void sample.getBoundingClientRect().width;
          const result = await axe.run(root, { runOnly: ['color-contrast'] });
          return {
            violations: result.violations.flatMap(violation => violation.nodes.map(node => ({
              profileId: profile.id,
              family: profile.family,
              palette: profile.palette,
              tab,
              rule: violation.id,
              target: (node.target || []).join(' '),
              html: node.html,
              failureSummary: node.failureSummary || '',
              ...(() => {
                const check = (node.any || []).find(item => item.data && item.data.contrastRatio !== undefined);
                const data = check && check.data || {};
                return {
                  foreground: data.fgColor || null,
                  background: data.bgColor || null,
                  ratio: data.contrastRatio == null ? null : data.contrastRatio,
                  fontSize: data.fontSize || null,
                  fontWeight: data.fontWeight || null,
                };
              })(),
            }))),
            incomplete: result.incomplete.reduce((summary, violation) => {
              summary[violation.id] = (summary[violation.id] || 0) + violation.nodes.length;
              return summary;
            }, {}),
          };
        }, { profile, tab });
        failures.push(...scan.violations);
        for (const [rule, count] of Object.entries(scan.incomplete)) {
          incompleteCounts[rule] = (incompleteCounts[rule] || 0) + count;
        }
        pagesScanned++;
      }
      if ((index + 1) % 20 === 0 || index + 1 === selectedProfiles.length) {
        console.log(`Scanned ${index + 1}/${selectedProfiles.length} profiles (${pagesScanned} rendered pages); ${failures.length} contrast nodes found.`);
      }
    }

    const selectorGroups = grouped(failures, node => [node.family, node.palette, node.tab, node.target, node.foreground, node.background].join(' | '));
    const familyCounts = grouped(failures, node => `${node.family} (${node.palette})`).map(group => ({ family: group.key, count: group.count }));
    const profileCounts = grouped(failures, node => `${node.profileId} (${node.family}, ${node.palette})`).map(group => ({ profile: group.key, count: group.count }));
    const report = {
      url: libraryUrl,
      generatedAt: new Date().toISOString(),
      viewport: { width, height },
      previewDevice: device,
      theme,
      profilesScanned: selectedProfiles.length,
      tabsScanned: tabs,
      pagesScanned,
      contrastNodes: failures.length,
      incompleteCounts,
      profilesWithViolations: profileCounts.length,
      familyPaletteGroupsWithViolations: familyCounts.length,
      familyCounts,
      profileCounts,
      selectorGroups,
      failures,
      browserErrors: errors,
    };

    console.log(`\nContrast audit: ${selectedProfiles.length} profiles × ${tabs.length} tabs = ${pagesScanned} rendered preview pages at ${width}px (${device} preview).`);
    console.log(`Found ${failures.length} contrast nodes across ${profileCounts.length} profiles and ${familyCounts.length} family/palette groups.`);
    console.log(`Incomplete axe checks: ${JSON.stringify(incompleteCounts)}.`);
    if (selectorGroups.length) {
      console.log('\nMost frequent failure groups:');
      for (const group of selectorGroups.slice(0, 40)) {
        const x = group.example;
        console.log(`${String(group.count).padStart(4)} × ${group.key} | ${x.foreground || '?'} on ${x.background || '?'} = ${x.ratio || '?'}:1`);
      }
      console.log('\nExample nodes:');
      for (const node of failures.slice(0, 24)) {
        console.log(`${node.profileId}/${node.tab} ${node.target}: ${node.foreground || '?'} on ${node.background || '?'} = ${node.ratio || '?'}:1`);
      }
    }
    if (outputPath) {
      const absolutePath = path.resolve(outputPath);
      fs.mkdirSync(path.dirname(absolutePath), { recursive: true });
      fs.writeFileSync(absolutePath, JSON.stringify(report, null, 2) + '\n');
      console.log(`\nJSON report saved: ${absolutePath}`);
    }
    if (errors.length) throw new Error(`Browser errors during audit:\n${errors.join('\n')}`);
    if (failures.length && process.env.PROFILE_AUDIT_ALLOW_FAILURES !== '1') process.exitCode = 1;
  } finally {
    await context.close();
    await browser.close();
  }
}

main().catch(error => {
  console.error(error && error.stack || error);
  process.exitCode = 1;
});
