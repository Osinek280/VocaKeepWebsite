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

const structuredData = (html) =>
  [
    ...html.matchAll(
      /<script\b[^>]*type="application\/ld\+json"[^>]*>(.*?)<\/script>/gs,
    ),
  ].map(([, json]) => JSON.parse(json));

test("localized URLs stay in their requested language and have complete share previews", () => {
  for (const locale of locales) {
    for (const route of [...ready, ...drafts]) {
      const location = `${locale === "en" ? "" : `${locale}/`}${route}`;
      const html = readFileSync(resolve(dist, location, "index.html"), "utf8");
      assert.doesNotMatch(
        html,
        /navigator\.languages|data-language-preference|window\.location\.replace/,
        location,
      );
      assert.equal((html.match(/<title>/g) || []).length, 1, location);
      for (const property of ["og:image", "og:image:alt", "og:title"]) {
        assert.equal(
          (html.match(new RegExp(`property="${property}"`, "g")) || []).length,
          1,
          location,
        );
      }
      assert.ok(
        html.includes(
          `property="og:image" content="${new URL(base + "brand/social-card.png", origin).href}"`,
        ),
        location,
      );
      assert.match(
        html,
        /name="twitter:card" content="summary_large_image"/,
        location,
      );
      assert.match(html, /name="twitter:image"/, location);
      if (route.startsWith("features/")) {
        const breadcrumb = structuredData(html).find(
          (item) => item["@type"] === "BreadcrumbList",
        );
        const last = breadcrumb.itemListElement.at(-1);
        assert.equal(
          last.item,
          new URL(base + location, origin).href,
          location,
        );
        assert.equal(
          breadcrumb.itemListElement.length,
          route === "features/" ? 2 : 3,
        );
      }
    }
  }
});

test("guide screenshots offer small responsive sources with readable descriptions", () => {
  for (const locale of locales) {
    for (const route of guides) {
      const location = `${locale === "en" ? "" : `${locale}/`}${route}`;
      const html = readFileSync(resolve(dist, location, "index.html"), "utf8");
      for (const [image] of html.matchAll(/<img\b[^>]*>/g)) {
        if (image.includes("logo-horizontal")) continue;
        assert.match(image, /alt="[^"]+"/, location);
        assert.match(image, /width="\d+"/, location);
        assert.match(image, /height="\d+"/, location);
        assert.match(image, /300w/, location);
        assert.match(image, /600w/, location);
        assert.match(image, /sizes="[^"]+"/, location);
        assert.match(image, /loading="lazy"/, location);
      }
      assert.doesNotMatch(html, /class="sample"/, location);
    }
  }
});

test("application metadata describes published paid plans without invented ratings", () => {
  for (const locale of locales) {
    const prefix = locale === "en" ? "" : `${locale}/`;
    const html = readFileSync(resolve(dist, prefix, "index.html"), "utf8");
    const graph = structuredData(html).find((item) => item["@graph"])["@graph"];
    const app = graph.find((item) => item["@type"] === "MobileApplication");
    assert.ok(graph.some((item) => item["@type"] === "WebSite"));
    assert.ok(graph.some((item) => item["@id"] === app.publisher["@id"]));
    assert.equal(
      app.downloadUrl,
      "https://play.google.com/store/apps/details?id=com.ontech.vocakeep",
    );
    assert.equal(app.aggregateRating, undefined);
    assert.equal(app.review, undefined);
    assert.equal(app.offers.length, 6);
    for (const currency of ["USD", "PLN"]) {
      const offers = app.offers.filter(
        (offer) => offer.priceCurrency === currency,
      );
      assert.deepEqual(
        offers.map((offer) => offer.price),
        currency === "USD" ? [4.99, 49.99, 149.99] : [24.99, 249.99, 749.99],
      );
      assert.equal(offers[0].priceSpecification.billingDuration, "P1M");
      assert.equal(offers[1].priceSpecification.billingDuration, "P1Y");
      assert.equal(offers[2].priceSpecification, undefined);
      for (const offer of offers)
        assert.equal(
          offer.url,
          new URL(base + prefix + "pricing/", origin).href,
        );
    }
  }
});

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

test("the build publishes the www to apex redirect", () => {
  const rules = readFileSync(resolve(dist, ".htaccess"), "utf8");
  assert.match(rules, /RewriteCond %\{HTTP_HOST\} \^www\\\.vocakeep\\\.com\$/);
  assert.match(
    rules,
    /RewriteRule \^ https:\/\/vocakeep\.com%\{REQUEST_URI\} \[R=301,L\]/,
  );
});
