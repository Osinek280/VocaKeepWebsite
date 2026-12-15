import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { test } from "node:test";

const base = `${(process.env.BASE_PATH || "/VocaKeepWebsite").replace(/\/$/, "")}/`;
const routes = [
  "",
  "pricing/",
  "features/",
  "ios-waitlist/",
  "privacy-policy/",
  "terms-of-service/",
];
const dist = resolve("dist");

for (const route of routes) {
  test(`static page and local references: ${base}${route}`, () => {
    const html = readFileSync(resolve(dist, route, "index.html"), "utf8");
    assert.match(html, /<html[^>]+lang="en"/);
    assert.match(html, /<main[^>]+id="main"/);
    assert.match(html, /<h1[\s>]/);
    assert.match(html, /<title>VocaKeep \| [^<]+<\/title>/);

    const references = [...html.matchAll(/\b(?:href|src)="([^"]+)"/g)];
    assert.ok(references.length > 10, "Expected navigation and assets");
    for (const [, reference] of references) {
      const url = new URL(reference, `https://example.test${base}${route}`);
      if (url.origin !== "https://example.test") continue;
      assert.ok(
        url.pathname.startsWith(base),
        `Outside deployment path: ${reference}`,
      );
      const relativePath = decodeURIComponent(url.pathname.slice(base.length));
      const target = resolve(
        dist,
        relativePath,
        url.pathname.endsWith("/") ? "index.html" : "",
      );
      assert.ok(
        target.startsWith(`${dist}/`) || target.startsWith(`${dist}\\`),
        `Outside dist: ${reference}`,
      );
      assert.ok(existsSync(target), `Missing target: ${reference}`);
      if (url.hash) {
        const targetHtml = readFileSync(target, "utf8");
        assert.ok(
          targetHtml.includes(`id="${url.hash.slice(1)}"`),
          `Missing anchor: ${reference}`,
        );
      }
    }

    const activeLinks = [
      ...html.matchAll(/<a\b[^>]*aria-current="page"[^>]*>/g),
    ];
    assert.ok(
      activeLinks.length > 0,
      "Current page must be marked in navigation",
    );
    for (const [link] of activeLinks) {
      assert.ok(
        link.includes(`href="${base}${route}"`),
        `Wrong active link: ${link}`,
      );
    }
    assert.ok(html.includes(`href="${base}favicon.svg"`));
    assert.ok(html.includes(`src="${base}brand/logo-horizontal.svg"`));
  });
}
