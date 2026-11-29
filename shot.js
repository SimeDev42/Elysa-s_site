#!/usr/bin/env node
/* Render the site in headless Chrome and capture desktop & mobile screenshots.
   Checks console errors, page errors, and horizontal overflow across all pages.
   Run: node shot.js */
"use strict";

var fs = require("fs");
var path = require("path");
var puppeteer = require("puppeteer");

var ROOT = __dirname;
var SITE = path.join(ROOT, "public");
var OUT = path.join(ROOT, "shots");

if (!fs.existsSync(OUT)) fs.mkdirSync(OUT, { recursive: true });

var problems = [];

async function capture(browser, file, name, width, height) {
  var page = await browser.newPage();
  var logs = [];

  page.on("console", function (m) {
    if (m.type() === "error" || m.type() === "warning") logs.push(m.type() + ": " + m.text());
  });
  page.on("pageerror", function (e) {
    logs.push("pageerror: " + e.message);
  });

  await page.setViewport({ width: width, height: height, deviceScaleFactor: 2 });
  await page.goto("file://" + path.join(SITE, file), { waitUntil: "domcontentloaded", timeout: 30000 });
  await new Promise(function (r) { setTimeout(r, 400); });

  var metrics = await page.evaluate(function () {
    return {
      title: document.title,
      h1: (document.querySelector("h1") || {}).textContent || "",
      overflowX: document.documentElement.scrollWidth - window.innerWidth,
      brokenImages: Array.prototype.filter.call(document.querySelectorAll("img"), function (img) {
        return !img.complete || img.naturalWidth === 0;
      }).map(function (img) { return img.getAttribute("src"); })
    };
  });

  await page.screenshot({ path: path.join(OUT, name + "-fold.png") });
  await page.screenshot({ path: path.join(OUT, name + "-full.png"), fullPage: true });
  await page.close();

  console.log("  " + name + " (" + width + "x" + height + ")  overflowX=" + metrics.overflowX +
    "px  brokenImages=" + metrics.brokenImages.length + "  logs=" + logs.length);

  if (metrics.overflowX > 1) problems.push(name + ": horizontal overflow " + metrics.overflowX + "px");
  if (metrics.brokenImages.length) problems.push(name + ": broken images " + metrics.brokenImages.join(", "));
  if (!metrics.h1.trim()) problems.push(name + ": empty h1");
  if (logs.some(function (l) { return l.indexOf("pageerror") === 0; })) problems.push(name + ": page error");
}

(async function () {
  var browser = await puppeteer.launch({ headless: "new" });
  try {
    console.log("\n  elysasecret.com — visual capture\n");
    await capture(browser, "index.html", "home-desktop", 1440, 900);
    await capture(browser, "index.html", "home-mobile", 390, 844);
    await capture(browser, "nordic-ai-cup.html", "cup-desktop", 1440, 900);
    await capture(browser, "edth.html", "edth-desktop", 1440, 900);
    await capture(browser, "hyperbloom.html", "ring-desktop", 1440, 900);
  } finally {
    await browser.close();
  }

  if (problems.length) {
    console.log("\n  FAILED:\n");
    problems.forEach(function (p) { console.log("    x " + p); });
    console.log("");
    process.exit(1);
  }
  console.log("\n  ok — screenshots written to ./shots/\n");
  process.exit(0);
})();
