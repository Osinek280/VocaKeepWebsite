import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { resolve } from "node:path";
import { test } from "node:test";
import { runInNewContext } from "node:vm";
import { isIndexablePage } from "../src/seo.ts";

const base = `${(process.env.BASE_PATH || "/").replace(/\/$/, "")}/`;
const guideRoutes = readdirSync("src/content/docs/features")
  .filter((name) => name.endsWith(".md"))
  .map((name) => name.replace(/\.md$/, ""))
  .map((slug) => (slug === "index" ? "features/" : `features/${slug}/`));
const routes = [
  "",
  "pricing/",
  ...guideRoutes,
  "ios-waitlist/",
  "privacy-policy/",
  "terms-of-service/",
  "contact/",
];
const dist = resolve(process.env.DIST_DIR || "dist");
const origin = process.env.SITE_URL || "https://osinek280.github.io";

test("unknown URLs return to home within the deployment path and language", () => {
  const html = readFileSync(resolve(dist, "404.html"), "utf8");
  const script = html.match(/<script\b[^>]*>([\s\S]*?)<\/script>/)[1];
  for (const [path, target] of [
    ["missing/", ""],
    ["missing/nested/page", ""],
    ["pl/missing/", "pl/"],
    ["de/features/missing/", "de/"],
    ["en/missing/", ""],
    ["unknown/missing/", ""],
    ["404.html", ""],
  ]) {
    let redirected;
    runInNewContext(script, {
      window: {
        location: {
          pathname: base + path,
          replace: (value) => (redirected = value),
        },
      },
    });
    assert.equal(redirected, base + target, path);
  }
  assert.ok(html.includes(`content="0;url=${base}"`));
  assert.ok(html.includes(`href="${base}"`));
});

test("the guide links every topic and gives each article a working outline", () => {
  const home = readFileSync(resolve(dist, "index.html"), "utf8");
  for (const slug of ["focused-learning", "spaced-repetition"]) {
    assert.ok(home.includes(`href="${base}features/${slug}/"`));
  }
  for (const route of guideRoutes) {
    const html = readFileSync(resolve(dist, route, "index.html"), "utf8");
    assert.match(html, /name="generator" content="Starlight v/);
    assert.match(html, /<site-search\b/);
    assert.doesNotMatch(html, /<footer\b|Download VocaKeep/);
    assert.ok(html.includes(`href="${base}"`));
    const menu = html.match(/<nav class="sidebar\b.*?<\/nav>/s)[0];
    for (const target of guideRoutes)
      assert.ok(menu.includes(`href="${base}${target}"`), target);
    const article = html.match(/<main\b.*?<\/main>/s)[0];
    assert.equal(article.match(/<h1\b/g)?.length, 1);
    const ids = [...article.matchAll(/<h2 id="([^"]+)"/g)].map(
      (match) => match[1],
    );
    assert.ok(ids.length >= 2);
    const outline = html.match(/<starlight-toc\b.*?<\/starlight-toc>/s)[0];
    for (const id of ids) assert.ok(outline.includes(`href="#${id}"`));
  }
});

for (const route of routes) {
  test(`static page and local references: ${base}${route}`, () => {
    const html = readFileSync(resolve(dist, route, "index.html"), "utf8");
    assert.match(html, /<html[^>]+lang="en"/);
    const guide = guideRoutes.includes(route);
    assert.match(
      html,
      guide ? /<main\b[^>]*data-pagefind-body/ : /<main[^>]+id="main"/,
    );
    assert.match(html, /<h1[\s>]/);
    assert.match(
      html,
      guide
        ? /<title>[^<]*VocaKeep[^<]*<\/title>/
        : /<title>VocaKeep \| [^<]+<\/title>/,
    );

    const canonical = new URL(base + route, origin);
    assert.ok(html.includes(`rel="canonical" href="${canonical.href}"`));
    assert.ok(html.includes(`property="og:url" content="${canonical.href}"`));
    const indexed = isIndexablePage(
      canonical,
      process.env.INDEX_SITE === "true",
      base,
    );
    assert.ok(
      html.includes(
        `name="robots" content="${indexed ? "index" : "noindex"}, follow"`,
      ),
    );

    const references = Array.from(
      html.matchAll(/\b(?:href|src)="([^"]+)"/g),
      (match) => match[1],
    );
    for (const [, candidates] of html.matchAll(/\bsrcset="([^"]+)"/g)) {
      for (const candidate of candidates.split(",")) {
        references.push(candidate.trim().split(/\s+/)[0]);
      }
    }
    assert.ok(references.length > 10, "Expected navigation and assets");
    for (const reference of references) {
      const url = new URL(reference, canonical);
      if (url.origin !== canonical.origin) continue;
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
    assert.ok(html.includes(`href="${base}favicon.png"`));
    assert.ok(html.includes(`src="${base}brand/logo-horizontal.svg"`));
  });
}

test("legal pages explain the separate analytics choices and link to each other", () => {
  const page = (route) =>
    readFileSync(resolve(dist, route, "index.html"), "utf8").match(
      /<article\b.*?<\/article>/s,
    )[0];
  const privacy = page("privacy-policy");
  const terms = page("terms-of-service");
  for (const html of [privacy, terms]) {
    assert.doesNotMatch(html, /lorem ipsum/i);
    assert.match(html, /<address\b/);
    assert.match(html, /mailto:contact@vocakeep\.com/);
  }
  assert.match(privacy, /Google Analytics 4/);
  assert.match(privacy, /PostHog/);
  assert.match(privacy, /App usage data/);
  assert.ok(privacy.includes('href="' + base + 'terms-of-service/"'));
  assert.ok(terms.includes('href="' + base + 'privacy-policy/"'));
  assert.match(terms, /store\/account\/subscriptions/);
});

test("home presents the Android app, screenshots and production SEO", () => {
  const html = readFileSync(resolve(dist, "index.html"), "utf8");
  const canonical = new URL(base, origin);
  const indexed = isIndexablePage(
    canonical,
    process.env.INDEX_SITE === "true",
    base,
  );
  assert.ok(
    html.includes(
      'name="robots" content="' + (indexed ? "index" : "noindex") + ', follow"',
    ),
  );
  assert.equal(html.match(/<h1\b/g)?.length, 1);
  const main = html.match(/<main\b.*?<\/main>/s)[0];
  assert.ok(main.match(/<h2\b/g)?.length >= 4);
  assert.match(html, /spaced repetition/i);
  const graph = JSON.parse(
    html.match(/<script type="application\/ld\+json"[^>]*>(.*?)<\/script>/s)[1],
  );
  const app = graph["@graph"].find(
    (item) => item["@type"] === "MobileApplication",
  );
  assert.equal(app.url, canonical.href);
  assert.equal(app.operatingSystem, "Android");
  assert.ok(app.screenshot.startsWith(canonical.href));
  assert.ok(
    html.includes(
      `property="og:image" content="${new URL(base + "brand/social-card.png", origin).href}"`,
    ),
  );
  const images = main.match(/<img\b[^>]*>/g);
  assert.ok(images[0].includes(new URL(app.screenshot).pathname));
  assert.equal(images.length, 8);
  assert.match(images[0], /fetchpriority="high"/);
  for (const image of images) {
    assert.match(image, /alt="[^"]+"/);
    assert.match(image, /1560w/);
  }
  assert.ok(images.slice(1).every((img) => img.includes('loading="lazy"')));
});

test("exercise selector covers all five Android exercises and defaults to choosing a translation", () => {
  const html = readFileSync(resolve(dist, "index.html"), "utf8");
  const preview = html.match(/<section id="how-it-works".*?<\/section>/s)[0];
  const radios = preview.match(/<input\b[^>]+>/g);
  const groups = ["translation", "context", "flashcards"];
  const screens = [];
  function checkGroup(name, ids, suffix) {
    const buttons = radios.filter((button) =>
      button.includes(`name="${name}"`),
    );
    assert.equal(buttons.length, ids.length);
    ids.forEach((id, i) => {
      const button = buttons.find((button) => button.includes(`id="${id}"`));
      assert.ok(button, id);
      assert.equal(button.includes("checked"), i === 0);
      assert.ok(preview.includes(`for="${id}"`));
      assert.ok(button.includes(`aria-controls="${id}-${suffix}"`));
      assert.ok(preview.includes(`id="${id}-${suffix}"`));
    });
  }
  checkGroup("exercise-preview", groups, "example");
  for (const id of groups) {
    assert.ok(preview.includes(`aria-describedby="${id}-description"`));
    assert.ok(preview.includes(`id="${id}-description"`));
    if (id === "flashcards") {
      screens.push(id);
    } else {
      const modes = [`${id}-choose`, `${id}-type`];
      checkGroup(`${id}-mode`, modes, "screen");
      screens.push(...modes);
    }
  }
  assert.equal(radios.length, 7);
  const sources = screens.map((id) => {
    const figure = preview.match(
      new RegExp(`<figure id="${id}-screen".*?</figure>`, "s"),
    )[0];
    return figure.match(/<img\b[^>]*\bsrc="([^"]+)"/)[1];
  });
  assert.equal(new Set(sources).size, 5);
});
