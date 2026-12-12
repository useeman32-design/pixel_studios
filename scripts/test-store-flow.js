#!/usr/bin/env node
/**
 * Store flow audit — runs the real landing page in jsdom and walks the whole
 * journey a customer takes:
 *
 *   View on a service row → sample room opens → Custom is first →
 *   Add a direction → brief sheet with that product's questions →
 *   submit → cart line → add another service → checkout → order posted →
 *   success card with the order number and a WhatsApp link that carries it.
 *
 * The API is stubbed at fetch level, so this proves the wiring, not the server
 * (that is test-api-http.py's job).
 *
 *   node scripts/test-store-flow.js
 */
"use strict";

const fs = require("fs");
const path = require("path");
const { JSDOM, VirtualConsole } = require("jsdom");

const ROOT = path.join(__dirname, "..", "nfc-site");
let checks = 0;
const failures = [];
const ok = (label) => { checks++; console.log("  ✓ " + label); };
const fail = (label, extra) => { failures.push(label + (extra ? " — " + extra : "")); console.log("  ✗ " + label + (extra ? " — " + extra : "")); };
const expect = (cond, label, extra) => cond ? ok(label) : fail(label, extra);

const html = fs.readFileSync(path.join(ROOT, "index.html"), "utf8");

const posted = [];
const virtualConsole = new VirtualConsole();
virtualConsole.on("jsdomError", (e) => { if (!/Could not parse CSS/.test(e.message)) failures.push("jsdom: " + e.message); });

const dom = new JSDOM(html, {
  url: "http://localhost/",
  runScripts: "dangerously",
  pretendToBeVisual: true,
  virtualConsole,
  beforeParse(window) {
    /* A predictable fetch: /api/order succeeds and returns an order number. */
    window.fetch = function (url, opts) {
      const body = opts && opts.body ? JSON.parse(opts.body) : null;
      if (String(url).includes("order")) {
        posted.push(body);
        return Promise.resolve({
          ok: true,
          status: 200,
          json: () => Promise.resolve({ ok: true, id: 7, orderNo: "PS-2609-TEST", whatsapp: "https://wa.me/2349031528732" })
        });
      }
      return Promise.resolve({ ok: true, status: 200, json: () => Promise.resolve({ ok: true, data: {} }) });
    };
    window.matchMedia = window.matchMedia || function () {
      return { matches: false, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} };
    };
    window.HTMLElement.prototype.scrollIntoView = function () {};
    window.IntersectionObserver = class { observe() {} unobserve() {} disconnect() {} };
    window.requestAnimationFrame = (fn) => setTimeout(fn, 0);
    /* jsdom has no <dialog>; give it the two methods the store uses. */
    const proto = window.HTMLDialogElement ? window.HTMLDialogElement.prototype : null;
    if (proto) {
      proto.showModal = function () { this.setAttribute("open", ""); };
      proto.show = function () { this.setAttribute("open", ""); };
      proto.close = function () { this.removeAttribute("open"); this.dispatchEvent(new window.Event("close")); };
      Object.defineProperty(proto, "open", {
        get() { return this.hasAttribute("open"); },
        set(v) { if (v) this.setAttribute("open", ""); else this.removeAttribute("open"); }
      });
    }
  }
});

const { window } = dom;
const { document } = window;

function loadScript(file) {
  const code = fs.readFileSync(path.join(ROOT, file), "utf8");
  const s = document.createElement("script");
  s.textContent = code;
  document.body.appendChild(s);
}

function click(el) {
  el.dispatchEvent(new window.MouseEvent("click", { bubbles: true, cancelable: true }));
}
function submit(form) {
  form.dispatchEvent(new window.Event("submit", { bubbles: true, cancelable: true }));
}
function wait(ms) { return new Promise((r) => setTimeout(r, ms)); }

const tick = () => new Promise((r) => setTimeout(r, 0));

(async function run() {
  console.log("Store flow");

  /* Load the page's own scripts in the order index.html loads them. */
  ["assets/js/product-samples.js", "assets/js/sample-art.js", "assets/js/pixel-api.js", "assets/js/store.js"].forEach(loadScript);
  await tick();

  /* ---------------------------------------------------- 1. the rows -- */
  const rows = document.querySelectorAll("[data-open-sample][data-item]");
  expect(rows.length === 27, "all 27 service rows are wired", String(rows.length));
  const addish = Array.from(rows).filter((b) => !/^View$/.test((b.querySelector("span:last-child") || {}).textContent || ""));
  expect(addish.length === 0, 'every row button reads "View"', addish.length + " still differ");

  const catalog = window.PixelStudiosCatalog;
  expect(Object.keys(catalog).length === 27, "catalogue exposes 27 products", String(Object.keys(catalog).length));

  /* --------------------------------------------------- 2. sample room -- */
  const logoRow = Array.from(rows).find((b) => b.getAttribute("data-item") === "logo-design");
  click(logoRow);
  await tick();
  const dialog = document.getElementById("productSampleDialog");
  expect(dialog.open || dialog.hasAttribute("open"), "the sample room opens");

  const cards = Array.from(document.querySelectorAll(".sr-card"));
  expect(cards.length === 4, "logo room shows Custom plus 3 directions", String(cards.length));
  expect(/Custom direction/.test(cards[0].textContent), "Custom sits first in the room");
  expect(cards.slice(1).every((c) => c.querySelector(".sr-art svg")), "every non-custom direction is drawn as artwork");
  expect(document.querySelectorAll(".sr-custom-art").length === 1, "the Custom card has its own blank-canvas art");
  expect(/3 directions|4 directions/.test(document.getElementById("sampleRoomCount").textContent), "room reports how many directions", document.getElementById("sampleRoomCount").textContent);

  /* Same rule for every other product. */
  let customFirstEverywhere = true;
  let everyRoom = 0;
  Object.keys(catalog).forEach((id) => {
    window.PixelStore.open(id);
    const first = document.querySelector(".sr-card");
    everyRoom++;
    if (!first || !/Custom direction/.test(first.textContent)) customFirstEverywhere = false;
  });
  expect(customFirstEverywhere, "Custom is first in all " + everyRoom + " sample rooms");

  /* Smart Cards must offer premade Pixel Studios designs and a 3D preview. */
  window.PixelStore.open("premium-portfolio-card");
  const smartCards = Array.from(document.querySelectorAll(".sr-card"));
  expect(smartCards.length >= 4, "premium portfolio card has 3 premade directions + Custom", String(smartCards.length));
  expect(document.querySelectorAll(".card3d-face").length === 2, "the card has a front and a back face");
  expect(!!document.querySelector("[data-card3d-flip]"), "the card can be flipped");
  expect(!!document.querySelector("[data-card3d-front] svg") && !!document.querySelector("[data-card3d-back] svg"), "both faces are drawn");
  const before = document.querySelector("[data-card3d-obj]").style.transform;
  click(document.querySelector("[data-card3d-flip]"));
  await tick();
  const after = document.querySelector("[data-card3d-obj]").style.transform;
  expect(before !== after, "flipping turns the card", before + " → " + after);
  const nameField = document.querySelector("[data-card3d-name]");
  nameField.value = "Adaeze Obi";
  nameField.dispatchEvent(new window.Event("input", { bubbles: true }));
  await tick();
  expect(/Adaeze Obi/.test(document.querySelector("[data-card3d-front]").innerHTML), "the card preview updates as the name is typed");
  click(document.querySelector('[data-card3d-colour="ivory"]'));
  await tick();
  expect(document.querySelector('[data-card3d-colour="ivory"]').getAttribute("aria-pressed") === "true", "the colourway switches");

  /* ------------------------------------------------------- 3. a brief -- */
  window.PixelStore.open("logo-design");
  const logoAdd = Array.from(document.querySelectorAll("[data-add-sample]")).find((b) => b.getAttribute("data-sample-name") === "Wordmark");
  expect(!!logoAdd, "each sample has its own Add button");
  click(logoAdd);
  await tick();
  const backdrop = document.getElementById("briefBackdrop");
  expect(!backdrop.hidden, "the brief sheet opens");

  const form = document.getElementById("briefForm");
  const fields = Array.from(form.querySelectorAll("[name]")).map((f) => f.name);
  expect(fields.includes("business"), "the logo brief asks for a brand name", fields.join(","));
  expect(fields.includes("colours"), "the logo brief asks for preferred colours", fields.join(","));
  expect(fields.includes("describe"), "the logo brief asks what they are building");
  expect(fields.includes("wordmarkType"), "product-specific question is included");

  /* Required-field guard: sending an empty brief must not add anything. */
  submit(form);
  await tick();
  expect(document.getElementById("briefBackdrop").hidden === false, "an incomplete brief is refused, sheet stays open");
  expect(!window.PixelStore.cart().length, "nothing was added to the cart");

  form.elements.business.value = "Okafor & Co.";
  form.elements.describe.value = "A law practice — we need something that reads well on brass.";
  form.elements.colours.value = "Deep green, ivory, brass";
  const wordmark = form.querySelector('[name="wordmarkType"][value="Wordmark"]');
  if (wordmark) wordmark.checked = true;
  submit(form);
  await tick();

  let cart = window.PixelStore.cart();
  expect(cart.length === 1, "submitting the brief adds one cart line", String(cart.length));
  expect(cart[0].service === "logo-design" && cart[0].sample === "Wordmark", "the cart line keeps service and direction");
  expect(cart[0].answers.business === "Okafor & Co.", "the answers travel with the line");
  expect(document.getElementById("briefBackdrop").hidden === false || document.getElementById("briefBackdrop").classList.contains("is-open") === false, "the sheet closes after adding");
  expect(document.getElementById("cartCount").textContent === "1", "the header cart badge updates", document.getElementById("cartCount").textContent);
  expect(logoRow.querySelector(".offer-add-count"), "the service row shows how many lines it has");

  /* ------------------------------------------------------ 4. the cart -- */
  click(document.querySelector("[data-open-cart]"));
  await tick();
  const lines = document.querySelectorAll(".cart-line");
  expect(lines.length === 1, "the cart screen lists the line", String(lines.length));
  expect(/Okafor & Co/.test(document.querySelector(".cart-line-answers").textContent), "the cart shows the brief answers");
  expect(!!document.querySelector("[data-checkout]"), "the cart has a checkout action");

  /* Add a second, different service — proving "go back and add more" works. */
  click(document.querySelector("[data-close-cart]"));
  await tick();
  window.PixelStore.open("premium-portfolio-card");
  const pvc = Array.from(document.querySelectorAll("[data-add-sample]"))[1];
  click(pvc);
  await tick();
  const form2 = document.getElementById("briefForm");
  const names2 = Array.from(form2.querySelectorAll("[name]")).map((f) => f.name);
  expect(names2.includes("cardType") && names2.includes("name"), "the smart card brief asks card-specific questions", Array.from(new Set(names2)).join(","));
  form2.elements.business.value = "Okafor & Co.";
  form2.elements.name.value = "Adaeze Obi";
  submit(form2);
  await tick();
  expect(window.PixelStore.cart().length === 2, "a second service joins the same cart", String(window.PixelStore.cart().length));

  /* Custom direction keeps its own line and its own questions. */
  window.PixelStore.open("custom-mugs");
  const customBtn = Array.from(document.querySelectorAll("[data-add-sample]"))[0];
  expect(customBtn.getAttribute("data-sample-name") === "Custom direction", "the Custom button opens a custom brief");
  click(customBtn);
  await tick();
  const form3 = document.getElementById("briefForm");
  const names3 = Array.from(form3.querySelectorAll("[name]")).map((f) => f.name);
  expect(names3.includes("describe") && names3.includes("budget"), "the custom brief asks them to describe their design", names3.join(","));
  form3.elements.business.value = "Brewhaus";
  form3.elements.describe.value = "A 500ml stoneware mug with a wrap print.";
  submit(form3);
  await tick();
  expect(window.PixelStore.cart().length === 3, "three lines in the cart", String(window.PixelStore.cart().length));

  /* ------------------------------------------- 5. checkout + success -- */
  click(document.querySelector("[data-open-cart]"));
  await tick();
  click(document.querySelector("[data-checkout]"));
  await tick();
  const checkout = document.getElementById("checkoutModal");
  expect(checkout.open || checkout.hasAttribute("open"), "checkout opens");
  const cf = document.getElementById("checkoutForm");
  submit(cf);
  await tick();
  expect(document.getElementById("checkoutError").hidden === false, "checkout validates missing details");
  expect(posted.length === 0, "nothing is posted from an incomplete form");

  cf.elements.name.value = "Adaeze Obi";
  cf.elements.email.value = "adaeze@okalegal.ng";
  cf.elements.phone.value = "+234 803 111 2244";
  cf.elements.business.value = "Okafor & Co.";
  submit(cf);
  await wait(40);

  expect(posted.length === 1, "the finished brief is posted to /api/order", String(posted.length));
  const payload = posted[0] || { customer: {}, items: [] };
  expect(payload.customer.email === "adaeze@okalegal.ng", "the customer details are included");
  expect(payload.items.length === 3, "all three lines are included", String(payload.items.length));
  expect(payload.items.every((i) => i.service && i.answers && typeof i.answers === "object"), "each line carries its own answers");
  expect(payload.items.some((i) => i.custom), "the custom direction is flagged as custom");

  const success = document.getElementById("successModal");
  expect(success.open || success.hasAttribute("open"), "the success card opens");
  expect(document.getElementById("successOrderNo").textContent === "PS-2609-TEST", "the success card shows the order number");
  expect(/contact you soon/i.test(success.textContent), 'the success card says the team will contact you soon');
  expect(!!success.querySelector(".success-anim"), "the success card has its animation");
  const wa = document.getElementById("successWhatsapp").getAttribute("href");
  expect(wa.includes("wa.me") && decodeURIComponent(wa).includes("PS-2609-TEST"), "the WhatsApp link carries the order ID", wa.slice(0, 90));
  expect(/complete your order on whatsapp/i.test(success.textContent), "WhatsApp is offered as the optional second step");
  expect(window.PixelStore.cart().length === 0, "the cart empties once the order is in");

  /* ---------------------------------------------------- 6. resilience -- */
  const realFetch = window.fetch;
  window.fetch = () => Promise.reject(new Error("offline"));
  window.PixelStore.open("business-websites");
  click(Array.from(document.querySelectorAll("[data-add-sample]"))[1]);
  await tick();
  const f4 = document.getElementById("briefForm");
  f4.elements.business.value = "Okafor & Co.";
  f4.elements.goal.value = "A five page site with a booking form.";
  submit(f4);
  await tick();
  click(document.querySelector("[data-open-cart]"));
  await tick();
  click(document.querySelector("[data-checkout]"));
  await tick();
  const c2 = document.getElementById("checkoutForm");
  c2.elements.name.value = "Adaeze Obi";
  c2.elements.email.value = "adaeze@okalegal.ng";
  c2.elements.phone.value = "08031112244";
  submit(c2);
  await wait(60);
  expect(document.getElementById("checkoutError").hidden === false, "a dropped connection is reported, not swallowed");
  const fallback = document.getElementById("checkoutFallback");
  expect(!fallback.hidden, "the WhatsApp fallback appears so the enquiry is not lost");
  expect(decodeURIComponent(fallback.querySelector("a").getAttribute("href")).includes("Adaeze Obi"), "the fallback message carries the brief");
  window.fetch = realFetch;

  console.log("\n" + checks + " checks, " + failures.length + " failures");
  if (failures.length) {
    failures.forEach((f) => console.log("  ! " + f));
    process.exit(1);
  }
  console.log("PASS");
})().catch((e) => { console.error(e); process.exit(1); });
