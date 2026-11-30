#!/usr/bin/env node
/* Integrity, SEO, and honesty checker for elysasecret.com.
   Run: node check.js
   Exit 0 = pass, exit 1 = fail. */
"use strict";

var fs = require("fs");
var path = require("path");
var vm = require("vm");

var ROOT = __dirname;
var SITE = path.join(ROOT, "public");
var failures = [];
var passed = 0;

function fail(name, detail) {
  failures.push(name + (detail ? "  ->  " + detail : ""));
}
function ok() {
  passed++;
}
function read(file) {
  var p = path.join(SITE, file);
  if (!fs.existsSync(p)) {
    fail("file exists: public/" + file);
    return null;
  }
  return fs.readFileSync(p, "utf8");
}

/* ---- 1. load SITE_CONFIG ------------------------------------------------ */
var ctx = { window: {} };
vm.createContext(ctx);
var configSrc = read("config.js");
if (configSrc) vm.runInContext(configSrc, ctx);
var config = ctx.window.SITE_CONFIG;
if (config) ok();
else fail("SITE_CONFIG present in config.js");

/* ---- 2. required files exist & public/ stays clean ---------------------- */
var PAGES = ["index.html", "nordic-ai-cup.html", "edth.html", "hyperbloom.html", "brand.html", "thanks.html"];
var SITE_FILES = PAGES.concat(["styles.css", "config.js", "script.js"]);

SITE_FILES.forEach(function (f) {
  if (fs.existsSync(path.join(SITE, f))) ok();
  else fail("required site file present: public/" + f);
});
if (fs.existsSync(path.join(ROOT, "README.md"))) ok();
else fail("required file present: README.md");

var ALLOWED_IN_PUBLIC = SITE_FILES.concat(["images", "_headers", "_redirects", "_routes.json"]);
if (fs.existsSync(SITE)) {
  var strays = fs.readdirSync(SITE).filter(function (f) {
    if (f.charAt(0) === ".") return false;
    return ALLOWED_IN_PUBLIC.indexOf(f) === -1;
  });
  if (strays.length) fail("deployable folder contains only site files", "unexpected in public/: " + strays.join(", "));
  else ok();
}

/* ---- 3. read all site sources ------------------------------------------- */
var sources = {};
SITE_FILES.forEach(function (f) { sources[f] = read(f) || ""; });

/* ---- 4. static HTML SEO & copy requirements on index.html --------------- */
var home = sources["index.html"];
[
  { label: "hero name in static HTML", needle: "Elysa's Secret" },
  { label: "hero tagline in static HTML", needle: "Applied AI research team" },
  { label: "meta description uses new tagline", needle: "Applied AI research team · Danish national champions" },
  { label: "proof bar Danish champions", needle: "1st in Denmark" },
  { label: "proof bar Reykjavik finalist", needle: "Reykjavík" },
  { label: "proof bar Junction", needle: "Junction" },
  { label: "capabilities section present", needle: "What we do" },
  { label: "team section present", needle: "Alexandru Zaitzev" },
  { label: "work section present", needle: ">Work</h2>" },
  { label: "partner offer present", needle: "Paid prototypes" },
  { label: "Book a prototype CTA present", needle: "Book a prototype" },
  { label: "Partner with us CTA present", needle: "Partner with us" },
  { label: "contact email in static HTML", needle: "elysassecret@gmail.com" }
].forEach(function (req) {
  if (home.indexOf(req.needle) !== -1) ok();
  else fail("index.html static SEO check (" + req.label + ")", "missing " + JSON.stringify(req.needle));
});

/* ---- 5. verified numeric figures in SITE_CONFIG ------------------------- */
var ALLOWED_NUMBERS = [
  "1", "2", "45.00", "35.97", "12.00", "10.00", "8.00", "25.00", "0.97",
  "1405.256", "0.263", "0.2630", "0.822", "0.82225",
  "308", "437", "570", "709", "1014", "1239", "1484", "1815",
  "0.035", "0.132", "0.2365", "0.3048", "0.4618", "0.5055", "0.5841",
  "0.732", "0.75457", "0.79296", "0.80197", "0.80939", "0.81677", "0.83079"
];

function collectNumeric(node, trail, out) {
  out = out || [];
  if ((typeof node === "string" || typeof node === "number") &&
      /(?:^|\.)(value|raw|points|total|place)$/.test(trail || "")) {
    out.push(String(node));
  }
  if (node && typeof node === "object") {
    Object.keys(node).forEach(function (k) {
      collectNumeric(node[k], trail ? trail + "." + k : k, out);
    });
  }
  return out;
}

if (config) {
  var claimRoots = [config.run];
  Object.keys((config.board && config.board.boards) || {}).forEach(function (id) {
    (config.board.boards[id].rows || []).forEach(function (r) {
      if (r.highlight) claimRoots.push(r);
    });
  });
  var claimed = [];
  claimRoots.forEach(function (root) { collectNumeric(root, "", claimed); });
  var badNums = claimed.filter(function (n) { return ALLOWED_NUMBERS.indexOf(n) === -1; });
  if (badNums.length) fail("verified figures allowlist", badNums.join(", "));
  else ok();
}

/* ---- 6. forbidden strings ----------------------------------------------- */
var banned = [
  { re: /Secrete/i, why: "team name is Elysa's Secret" },
  { re: /hackathon\s+(club|team)/i, why: "avoid 'hackathon club' / 'hackathon team'" },
  { re: /first-year|førsteårs/i, why: "avoid 'first-year students'" },
  { re: /\[GALLERY\]/i, why: "no placeholder gallery strips" },
  { re: /\[Your |\[Feature|\[Item |\[Eyebrow|\[Short tagline/i, why: "template placeholder text" },
  { re: /crazy-motors/i, why: "template source project leak" },
  { re: /hi@example\.com|\+00 000 000 000/, why: "template contact placeholder" }
];
banned.forEach(function (b) {
  var hits = Object.keys(sources).filter(function (f) { return b.re.test(sources[f]); });
  if (hits.length) fail("no forbidden string (" + b.why + ")", hits.join(", "));
  else ok();
});

/* ---- 7. only team email is published ------------------------------------ */
if (config && config.contact) {
  var PLACEHOLDER_DOMAINS = ["@example.com", "@example.org"];
  var mailRe = /[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}/gi;
  var found = Object.keys(sources)
    .map(function (f) { return sources[f]; })
    .join("\n")
    .match(mailRe) || [];
  var unexpected = found.filter(function (a) {
    return a !== config.contact.email &&
      !PLACEHOLDER_DOMAINS.some(function (d) { return a.indexOf(d) !== -1; });
  });
  if (unexpected.length) fail("only " + config.contact.email + " is published", unexpected.join(", "));
  else ok();
}

/* ---- 8. internal links resolve to real pages/anchors & local images exist */
var allIds = {};
PAGES.forEach(function (p) {
  allIds[p] = (sources[p].match(/ id="([^"]+)"/g) || []).map(function (m) {
    return m.replace(/ id="|"/g, "");
  });
});

var badLinks = [];
PAGES.forEach(function (p) {
  var hrefs = (sources[p].match(/href="([^"]+)"/g) || []).map(function (m) {
    return m.replace(/href="|"/g, "");
  });
  hrefs.forEach(function (href) {
    if (!href || /^(https?:|mailto:)/.test(href)) return;
    if (href === "./") return;
    if (href.indexOf("./#") === 0) {
      var h = href.slice(3);
      if (allIds["index.html"].indexOf(h) === -1) badLinks.push(p + " -> " + href);
      return;
    }
    if (href.charAt(0) === "#") {
      var id = href.slice(1);
      if (allIds[p].indexOf(id) === -1) badLinks.push(p + " -> " + href);
      return;
    }
    var clean = href.replace(/^\.\//, "").split("#")[0];
    if (!fs.existsSync(path.join(SITE, clean))) badLinks.push(p + " -> " + href);
  });

  var srcs = (sources[p].match(/src="([^"]+)"/g) || []).map(function (m) {
    return m.replace(/src="|"/g, "");
  });
  srcs.forEach(function (src) {
    if (!src || /^https?:/.test(src)) return;
    var clean = src.replace(/^\.\//, "");
    if (!fs.existsSync(path.join(SITE, clean))) badLinks.push(p + " img/script -> " + src);
  });
});
if (badLinks.length) fail("internal links and local assets resolve", badLinks.join(", "));
else ok();

/* ---- 9. every [data-slot] queried by script.js exists in HTML ----------- */
var allHtml = PAGES.map(function (p) { return sources[p]; }).join("\n");
var declaredSlots = (allHtml.match(/data-slot="([^"]+)"/g) || []).map(function (s) {
  return s.replace(/data-slot="|"/g, "");
});
var queriedSlots = (sources["script.js"].match(/\[data-slot="([^"]+)"\]/g) || []).map(function (m) {
  return m.replace(/\[data-slot="|"\]/g, "");
});
var missingSlots = queriedSlots.filter(function (s) { return declaredSlots.indexOf(s) === -1; });
if (missingSlots.length) fail("every [data-slot] selector matches an HTML element", missingSlots.join(", "));
else ok();

/* ---- report ------------------------------------------------------------- */
console.log("\n  elysasecret.com — integrity check\n");
if (failures.length) {
  console.log("  FAILED  " + failures.length + "  (passed " + passed + ")\n");
  failures.forEach(function (f) { console.log("    x " + f); });
  console.log("");
  process.exit(1);
}
console.log("  ok — all " + passed + " checks passed\n");
process.exit(0);
