import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { resolve } from "node:path";
import { test } from "node:test";
import { isIndexablePage } from "../src/seo.ts";

const dist = resolve(process.env.DIST_DIR || "dist");
const origin = process.env.SITE_URL || "https://osinek280.github.io";
const base = `${(process.env.BASE_PATH || "/").replace(/\/$/, "")}/`;
const production =
  process.env.INDEX_SITE === "true" && origin === "https://vocakeep.com";
const locales = ["en", "pl", "de", "es", "fr", "uk"];
const guides = readdirSync("src/content/docs/features")
  .filter((name) => name.endsWith(".md"))
  .map((name) =>
    name === "index.md" ? "features/" : `features/${name.slice(0, -3)}/`,
  );
const ready = ["", "pricing/", "contact/", "ios-waitlist/", ...guides];
const drafts = ["privacy-policy/", "terms-of-service/"];

test("indexing cannot be enabled on previews or for draft and unknown routes", () => {
  for (const host of [
    "https://osinek280.github.io",
    "https://staging.vocakeep.com",
    "http://vocakeep.com",
    "http://localhost:4321",
  ]) {
    assert.equal(
      isIndexablePage(new URL("/pl/features/", host), true),
      false,
      host,
    );
  }
  assert.equal(isIndexablePage(new URL("https://vocakeep.com/"), false), false);
  for (const route of [
    "404.html",
    "404/",
    "api/",
    "unknown/",
    ...drafts,
    "pl/privacy-policy/",
    "de/terms-of-service/",
  ]) {
    assert.equal(
      isIndexablePage(new URL(route, "https://vocakeep.com/"), true),
      false,
      route,
    );
  }
});

test("all localized pages have one consistent robots rule and canonical URL", () => {
  for (const locale of locales) {
    for (const route of [...ready, ...drafts]) {
      const location = `${locale === "en" ? "" : `${locale}/`}${route}`;
      const html = readFileSync(resolve(dist, location, "index.html"), "utf8");
      const index = production && ready.includes(route);
      const robots = [...html.matchAll(/<meta\b[^>]*name="robots"[^>]*>/g)];
      assert.equal(robots.length, 1, location);
      assert.ok(
        robots[0][0].includes(
          `content="${index ? "index" : "noindex"}, follow"`,
        ),
        location,
      );
      const url = new URL(base + location, origin).href;
      assert.ok(html.includes(`rel="canonical" href="${url}"`), location);
    }
  }
  assert.match(
    readFileSync(resolve(dist, "404.html"), "utf8"),
    /name="robots" content="noindex, follow"/,
  );
});

test("sitemap contains exactly the indexable pages and their language equivalents", () => {
  const indexFile = resolve(dist, "sitemap-index.xml");
  if (!production) {
    assert.equal(existsSync(indexFile), false);
    assert.equal(existsSync(resolve(dist, "sitemap-0.xml")), false);
    return;
  }
  const index = readFileSync(indexFile, "utf8");
  assert.deepEqual(
    [...index.matchAll(/<loc>(.*?)<\/loc>/g)].map((match) => match[1]),
    [new URL(base + "sitemap-0.xml", origin).href],
  );
  const sitemap = readFileSync(resolve(dist, "sitemap-0.xml"), "utf8");
  const urls = [...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map(
    (match) => match[1],
  );
  // This expected set is based on the actual page inventory, not the policy helper.
  const expected = locales.flatMap((locale) =>
    ready.map(
      (route) =>
        new URL(`${base}${locale === "en" ? "" : `${locale}/`}${route}`, origin)
          .href,
    ),
  );
  assert.deepEqual(urls.sort(), expected.sort());
  assert.equal(new Set(urls).size, urls.length);
  for (const [, entry] of sitemap.matchAll(/<url>(.*?)<\/url>/g)) {
    for (const locale of locales) {
      assert.ok(entry.includes(`hreflang="${locale}"`));
    }
    const alternates = [
      ...entry.matchAll(/<xhtml:link\b[^>]*href="([^"]+)"/g),
    ].map((match) => match[1]);
    assert.equal(alternates.length, locales.length);
    for (const alternate of alternates)
      assert.ok(urls.includes(alternate), alternate);
  }
  assert.doesNotMatch(
    sitemap,
    /github\.io|privacy-policy|terms-of-service|404\.html|robots\.txt/,
  );
});

test("robots allows reading noindex and advertises a sitemap only on production", () => {
  const robots = readFileSync(resolve(dist, "robots.txt"), "utf8");
  assert.match(robots, /^User-agent: \*\nAllow: \/\n/);
  assert.doesNotMatch(robots, /Disallow:/);
  if (production) {
    assert.ok(
      robots.includes(
        `Sitemap: ${new URL(base + "sitemap-index.xml", origin).href}\n`,
      ),
    );
  } else {
    assert.doesNotMatch(robots, /Sitemap:/);
  }
});
