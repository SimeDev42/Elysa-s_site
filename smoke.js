#!/usr/bin/env node
/* Render and interaction smoke test for elysasecret.com — dev only.
   Verifies both static HTML structure (zero-JS crawlability) and JS behavior
   (inquiry routing, leaderboard switching, and score progression SVG rendering).
   Run: node smoke.js */
"use strict";

var fs = require("fs");
var path = require("path");
var vm = require("vm");

var ROOT = __dirname;
var SITE = path.join(ROOT, "public");
var failures = [];
var checked = 0;

function fail(msg) { failures.push(msg); }
function pass() { checked++; }
function expect(label, hay, needle) {
  if (String(hay || "").indexOf(needle) !== -1) pass();
  else fail(label + ": expected " + JSON.stringify(needle));
}
function expectEq(label, got, want) {
  if (String(got) === String(want)) pass();
  else fail(label + ": expected " + JSON.stringify(want) + ", got " + JSON.stringify(got));
}

/* ----------------------------------------------------- 1. static HTML checks */
var home = fs.readFileSync(path.join(SITE, "index.html"), "utf8");
var cup = fs.readFileSync(path.join(SITE, "nordic-ai-cup.html"), "utf8");
var edth = fs.readFileSync(path.join(SITE, "edth.html"), "utf8");
var ring = fs.readFileSync(path.join(SITE, "hyperbloom.html"), "utf8");

["Alexandru Zaitzev", "Jakub Furmaniuk", "Javier Arévalo Hernández",
 "Franciszek Kossut", "Simeone Gentile"].forEach(function (name) {
  expect("home includes team member " + name, home, name);
});
expectEq("home has 5 team rows", (home.match(/class="member"/g) || []).length, 5);
expectEq("home has 5 member flags", (home.match(/class="member__flag"/g) || []).length, 5);
expectEq("home has 4 capability rows", (home.match(/class="cap-row"/g) || []).length, 4);
expectEq("home has 3 case studies", (home.match(/data-case-panel="/g) || []).length, 3);
expectEq("home has 5 proof items", (home.match(/class="proof__item/g) || []).length, 5);
expect("home has Web3Forms endpoint", home, "https://api.web3forms.com/submit");
expect("home has honeypot", home, 'name="botcheck"');
expect("home has Book a prototype button", home, 'data-inquiry="prototype"');
expect("home has logo.png", home, "logo.png");

expect("cup static Denmark board", cup, "45.00");
expect("edth static PHAROS stats", edth, "387");
expect("ring static HyperBloom stats", ring, "239");

/* ----------------------------------------------------- 2. JS behaviour test */
function makeEl(attrs) {
  var listeners = {};
  var el = {
    _attrs: attrs || {},
    _html: "",
    _text: "",
    value: "",
    hidden: false,
    getAttribute: function (k) { return k in el._attrs ? el._attrs[k] : null; },
    setAttribute: function (k, v) { el._attrs[k] = String(v); },
    addEventListener: function (ev, fn) { (listeners[ev] = listeners[ev] || []).push(fn); },
    trigger: function (ev, payload) {
      (listeners[ev] || []).forEach(function (fn) { fn(payload || { target: el }); });
    },
    querySelector: function (sel) {
      if (sel === '[data-slot="form-redirect"]') return slots["form-redirect"];
      if (sel === '[data-slot="form-status"]') return slots["form-status"];
      return null;
    },
    querySelectorAll: function () { return []; },
    focus: function () {}
  };
  Object.defineProperty(el, "innerHTML", {
    get: function () { return el._html; },
    set: function (v) { el._html = String(v); }
  });
  Object.defineProperty(el, "textContent", {
    get: function () { return el._text; },
    set: function (v) { el._text = String(v); }
  });
  return el;
}

var slots = {
  year: makeEl({ "data-slot": "year" }),
  "inquiry-select": makeEl({ "data-slot": "inquiry-select" }),
  "contact-form": makeEl({ "data-slot": "contact-form" }),
  "form-redirect": makeEl({ "data-slot": "form-redirect" }),
  "form-status": makeEl({ "data-slot": "form-status" }),
  "board-tabs": makeEl({ "data-slot": "board-tabs" }),
  "board-table": makeEl({ "data-slot": "board-table" }),
  "run-tabs": makeEl({ "data-slot": "run-tabs" }),
  "run-task-sub": makeEl({ "data-slot": "run-task-sub" }),
  "run-svg": makeEl({ "data-slot": "run-svg" }),
  "run-note": makeEl({ "data-slot": "run-note" }),
  "run-legend": makeEl({ "data-slot": "run-legend" }),
  "run-closing": makeEl({ "data-slot": "run-closing" }),
  "home-run-tabs": makeEl({ "data-slot": "home-run-tabs" }),
  "home-run-svg": makeEl({ "data-slot": "home-run-svg" }),
  "home-run-caption": makeEl({ "data-slot": "home-run-caption" }),
  "home-run-metric": makeEl({ "data-slot": "home-run-metric" }),
  "home-run-milestone": makeEl({ "data-slot": "home-run-milestone" }),
  "scroll-progress": makeEl({ "data-slot": "scroll-progress" }),
  "theater-nav": makeEl({ "data-slot": "theater-nav" }),
  "theater-pill": makeEl({ "data-slot": "theater-pill" }),
  "theater-rail": makeEl({ "data-slot": "theater-rail" }),
  "theater-viewport": makeEl({ "data-slot": "theater-viewport" }),
  "theater-prev": makeEl({ "data-slot": "theater-prev" }),
  "theater-next": makeEl({ "data-slot": "theater-next" }),
  "theater-count": makeEl({ "data-slot": "theater-count" }),
  "copy-email": makeEl({ "data-slot": "copy-email" }),
  "topic-field": makeEl({ "data-slot": "topic-field" }),
  "topic-rail": makeEl({ "data-slot": "topic-rail" }),
  "topic-viewport": makeEl({ "data-slot": "topic-viewport" }),
  "topic-track": makeEl({ "data-slot": "topic-track" }),
  "topic-pill": makeEl({ "data-slot": "topic-pill" }),
  "topic-prev": makeEl({ "data-slot": "topic-prev" }),
  "topic-next": makeEl({ "data-slot": "topic-next" })
};

var protoCta = makeEl({ "data-inquiry": "prototype" });
var partnerCta = makeEl({ "data-inquiry": "partnership" });
var computeCta = makeEl({ "data-inquiry": "compute" });
var projectsCta = makeEl({ "data-inquiry": "projects" });
var travelCta = makeEl({ "data-inquiry": "travel" });
var nordicBtn = makeEl({ "data-board": "nordic" });
var medicalBtn = makeEl({ "data-run-task": "medical" });

var documentStub = {
  readyState: "complete",
  getElementById: function () { return makeEl({}); },
  querySelector: function (sel) {
    var m = sel.match(/\[data-slot="([^"]+)"\]/);
    return m ? (slots[m[1]] || null) : null;
  },
  querySelectorAll: function (sel) {
    if (sel === '[data-slot="year"]') return [slots.year];
    if (sel === "[data-inquiry]") return [protoCta, partnerCta, computeCta, projectsCta, travelCta];
    return [];
  },
  addEventListener: function () {}
};

var windowStub = {
  location: { protocol: "https:", origin: "https://elysasecret.com", pathname: "/" },
  setTimeout: function (fn) { fn(); return 0; },
  clearTimeout: function () {}
};

var ctx = { window: windowStub, document: documentStub, console: console };
vm.createContext(ctx);

try {
  vm.runInContext(fs.readFileSync(path.join(SITE, "config.js"), "utf8"), ctx, { filename: "config.js" });
  vm.runInContext(fs.readFileSync(path.join(SITE, "script.js"), "utf8"), ctx, { filename: "script.js" });
  pass();
} catch (e) {
  fail("script.js boot threw: " + e.message);
}

if (!failures.length) {
  expectEq("footer year synced", slots.year.textContent, String(new Date().getFullYear()));
  expectEq("form redirect set for current origin", slots["form-redirect"].value, "https://elysasecret.com/thanks.html");

  /* CTA inquiry pre-selection */
  protoCta.trigger("click");
  expectEq("Book a prototype selects paid prototype", slots["inquiry-select"].value, "Paid prototype (2-4 weeks)");
  partnerCta.trigger("click");
  expectEq("Partner with us selects partnership", slots["inquiry-select"].value, "Sponsorship & partnership");
  computeCta.trigger("click");
  expectEq("Compute funding selects Compute funding", slots["inquiry-select"].value, "Compute funding");
  projectsCta.trigger("click");
  expectEq("Partner projects selects Partner projects", slots["inquiry-select"].value, "Partner projects");
  travelCta.trigger("click");
  expectEq("Travel support selects Travel support", slots["inquiry-select"].value, "Travel support");

  /* Score progression chart initial render (survival) */
  expect("survival SVG segments rendered", slots["run-svg"].innerHTML, "run__seg");
  expect("survival marks Franciszek stretch", slots["run-svg"].innerHTML, "run__by-franek");
  expect("survival legend rendered", slots["run-legend"].innerHTML, "1815");
  expect("survival evaluated score rendered", slots["run-closing"].innerHTML, "1405.256");

  /* Switch leaderboard to Nordic */
  slots["board-tabs"].trigger("click", {
    target: { closest: function () { return nordicBtn; } }
  });
  expect("Nordic leaderboard renders Ifftikhar Amiri", slots["board-table"].innerHTML, "Ifftikhar Amiri");
  expect("Nordic leaderboard renders 35.97", slots["board-table"].innerHTML, "35.97");

  /* Switch score chart to Medical Appointment */
  slots["run-tabs"].trigger("click", {
    target: { closest: function () { return medicalBtn; } }
  });
  expect("Medical chart renders 0.82225", slots["run-closing"].innerHTML, "0.82225");
}

console.log("\n  elysasecret.com — render smoke test\n");
if (failures.length) {
  console.log("  FAILED  " + failures.length + "  (passed " + checked + ")\n");
  failures.forEach(function (f) { console.log("    x " + f); });
  console.log("");
  process.exit(1);
}
console.log("  ok — " + checked + " assertions passed\n");
process.exit(0);
