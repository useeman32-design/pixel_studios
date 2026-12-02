#!/usr/bin/env node
/**
 * Wiring audit: every element a page script reaches for must either exist in
 * the HTML or be markup the script renders itself. Catches the "nothing
 * happens when I click" class of bug without a browser.
 *
 *   node scripts/test-frontend-wiring.js
 */
"use strict";

const fs = require("fs");
const path = require("path");

const ROOT = path.join(__dirname, "..", "nfc-site");

const PAGES = [
  { html: "dashboard/login.html", scripts: ["assets/js/login.js"] },
  { html: "dashboard/reset.html", scripts: ["assets/js/reset.js"] },
  { html: "dashboard/index.html", scripts: ["assets/js/dashboard.js"] },
  { html: "dashboard/admin.html", scripts: ["assets/js/admin.js"] },
  { html: "dashboard/verify.html", scripts: [] },
  { html: "card/amina.html", scripts: ["assets/js/card.js", "assets/js/card-live.js"] },
  { html: "card/page.html", scripts: ["assets/js/card.js", "assets/js/card-live.js"] }
];

let checks = 0;
const failures = [];

const fail = (msg) => { failures.push(msg); console.log("  ✗ " + msg); };
const ok = () => { checks++; };
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

function idsIn(html) {
  const ids = new Set();
  const re = /\sid\s*=\s*"([^"]+)"/g;
  let m;
  while ((m = re.exec(html))) ids.add(m[1]);
  return ids;
}

function classesIn(html) {
  const set = new Set();
  const re = /\sclass\s*=\s*"([^"]+)"/g;
  let m;
  while ((m = re.exec(html))) m[1].split(/\s+/).forEach((c) => c && set.add(c));
  return set;
}

/** $("…") / $$("…") selectors used by a script */
function selectorsIn(js) {
  const found = new Set();
  const re = /\$\$?\(\s*"([^"]+)"\s*[,)]/g;
  let m;
  while ((m = re.exec(js))) found.add(m[1]);
  return found;
}

/** Does the script itself emit this id/class in a template string? */
function generatedBy(js, sel) {
  if (sel.startsWith("#")) {
    const id = sel.slice(1).split(/[.#:[]/)[0];
    return js.includes('id="' + id + '"') || js.includes("id='" + id + "'");
  }
  const cls = sel.slice(1).split(/[.:[]/)[0];
  const re = new RegExp('class="[^"]*\\b' + esc(cls) + '\\b');
  const re2 = new RegExp("class='[^']*\\b" + esc(cls) + "\\b");
  return re.test(js) || re2.test(js);
}

console.log("Front-end wiring audit\n======================");

for (const page of PAGES) {
  const htmlPath = path.join(ROOT, page.html);
  if (!fs.existsSync(htmlPath)) { fail("missing page " + page.html); continue; }
  const html = fs.readFileSync(htmlPath, "utf8");
  const ids = idsIn(html);
  const classes = classesIn(html);

  for (const rel of page.scripts) {
    const jsPath = path.join(ROOT, rel);
    if (!fs.existsSync(jsPath)) { fail(page.html + " → missing script " + rel); continue; }
    const js = fs.readFileSync(jsPath, "utf8");

    if (!html.includes(path.basename(rel))) {
      fail(page.html + " does not include " + path.basename(rel));
    } else ok();

    for (const sel of selectorsIn(js)) {
      if (/[ >+~,\[]/.test(sel) && !sel.startsWith("#")) continue;   // complex selectors

      const first = sel.split(/[ >+~]/)[0];
      if (first.startsWith("#")) {
        const id = first.slice(1).split(/[.#:[]/)[0];
        const guarded = new RegExp('if \\(\\$\\("' + esc(first) + '"\\)\\)').test(js);
        if (!ids.has(id) && !guarded && !generatedBy(js, first)) {
          fail(page.html + ": " + rel + ' looks for $("' + first + '") but #' + id + " is not there");
        } else ok();
      } else if (first.startsWith(".")) {
        const cls = first.slice(1).split(/[.:[]/)[0];
        if (!classes.has(cls) && !generatedBy(js, first)) {
          fail(page.html + ": " + rel + ' looks for "' + first + '" but .' + cls + " is not there");
        } else ok();
      }
    }
  }
}

/* ---------------- every local asset reference resolves ---------------- */
for (const page of PAGES) {
  const html = fs.readFileSync(path.join(ROOT, page.html), "utf8");
  const dir = path.dirname(path.join(ROOT, page.html));
  const re = /(?:src|href)="([^"]+)"/g;
  let m;
  while ((m = re.exec(html))) {
    const ref = m[1];
    if (/^(https?:|data:|mailto:|tel:|#|\/)/.test(ref)) continue;
    const target = path.resolve(dir, ref.split("?")[0].split("#")[0]);
    if (!fs.existsSync(target)) fail(page.html + " references a missing file: " + ref);
    else ok();
  }
}

/* ---------------- the demo bypass is really off ---------------- */
const loginJs = fs.readFileSync(path.join(ROOT, "assets/js/login.js"), "utf8");
if (/DEMO_MODE\s*=\s*true/.test(loginJs)) fail("login.js still ships DEMO_MODE = true");
else ok();

const dashJs = fs.readFileSync(path.join(ROOT, "assets/js/dashboard.js"), "utf8");
if (/REQUIRE_LOGIN\s*=\s*false/.test(dashJs)) fail("dashboard.js still runs without a session");
else ok();

if (/localStorage\.removeItem\("ps_auth_token"\);\s*Dash\.save\("logout"/.test(dashJs)) {
  fail("dashboard.js still fakes logout instead of revoking the token");
} else ok();

console.log("\n" + checks + " checks passed, " + failures.length + " failed");
if (failures.length) process.exit(1);
console.log("PASS — every page script matches the markup it ships with.");
