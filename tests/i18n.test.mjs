import assert from "node:assert/strict";
import { readFileSync, readdirSync, existsSync } from "node:fs";
import { resolve } from "node:path";
import { test } from "node:test";
import { locales as languages } from "../src/i18n/locales.ts";

const base = `${(process.env.BASE_PATH || "/").replace(/\/$/, "")}/`;
const origin = process.env.SITE_URL || "https://osinek280.github.io";
const dist = resolve(process.env.DIST_DIR || "dist");
const docs = readdirSync("src/content/docs/features").filter((file) =>
  file.endsWith(".md"),
);
const routes = [
  "",
  "pricing/",
  "ios-waitlist/",
  "privacy-policy/",
  "terms-of-service/",
  "contact/",
  ...docs.map((file) =>
    file === "index.md" ? "features/" : `features/${file.slice(0, -3)}/`,
  ),
];
const prefix = (locale) => (locale === "en" ? "" : `${locale}/`);
const read = (file) => readFileSync(file, "utf8").replace(/\r\n/g, "\n");
const catalog = (locale) =>
  JSON.parse(read(`src/i18n/messages/${locale}.json`));

test("every language has the complete message catalog", () => {
  const keys = Object.keys(catalog("en")).sort();
  for (const locale of languages) {
    const messages = catalog(locale);
    for (const key of keys) {
      assert.equal(typeof messages[key], "string", `${locale}: ${key}`);
      assert.doesNotMatch(
        messages[key],
        /ZXQ|QXZ|\[\[VK\d/,
        `${locale}: ${key}`,
      );
    }
  }
});

for (const locale of languages) {
  test(`${locale}: every existing page is static, localized and linked to its equivalents`, () => {
    for (const route of routes) {
      const location = `${prefix(locale)}${route}`;
      const html = read(resolve(dist, location, "index.html"));
      assert.doesNotMatch(
        html,
        /data-language-preference|navigator\.languages|window\.location\.replace/,
      );
      assert.doesNotMatch(html, /language-suggestion|data-suggested-language/);
      assert.match(html, new RegExp(`<html[^>]+lang="${locale}"`));
      assert.ok(
        html.includes(
          `rel="canonical" href="${new URL(base + location, origin).href}"`,
        ),
        location,
      );
      const menus = [
        ...html.matchAll(/<language-menu\b[^>]*>(.*?)<\/language-menu>/gs),
      ];
      assert.ok(menus.length, location);
      for (const [, menu] of menus) {
        for (const target of languages) {
          assert.ok(
            menu.includes(`href="${base}${prefix(target)}${route}"`),
            `${location} -> ${target}`,
          );
          assert.ok(menu.includes(`data-language="${target}"`));
        }
      }
      if (!route.startsWith("features/")) {
        for (const target of languages) {
          assert.ok(
            html.includes(
              `hreflang="${target}" href="${new URL(base + prefix(target) + route, origin).href}"`,
            ),
            location,
          );
        }
        const nav = html.match(/<header\b.*?<\/header>/s)[0];
        if (["pricing/", "ios-waitlist/"].includes(route)) {
          for (const className of ["header-link", "mobile-navigation-link"]) {
            const current = [...nav.matchAll(/<a\b[^>]*>/g)].find(
              ([tag]) =>
                tag.includes(className) &&
                tag.includes(`href="${base}${location}"`),
            );
            assert.ok(
              current?.[0].includes('aria-current="page"'),
              `${location}: ${className} has no active page`,
            );
          }
        }
        if (["privacy-policy/", "terms-of-service/"].includes(route)) {
          const current = [...html.matchAll(/<a\b[^>]*>/g)].find(
            ([tag]) =>
              (tag.match(/\bclass="([^"]*)"/)?.[1] || "")
                .split(/\s+/)
                .includes("footer-link") &&
              tag.includes(`href="${base}${location}"`),
          );
          assert.ok(
            current?.[0].includes('aria-current="page"'),
            `${location}: legal footer has no active page`,
          );
        }
        for (const [link, href] of nav.matchAll(
          /<a\b[^>]*href="([^"]+)"[^>]*>/g,
        )) {
          if (link.includes("data-language=")) continue;
          if (href.startsWith(base))
            assert.ok(href.startsWith(base + prefix(locale)), href);
        }
      }
      // Check real generated links, assets, search resources and translated heading anchors.
      for (const [, reference] of html.matchAll(/\b(?:href|src)="([^"]+)"/g)) {
        const url = new URL(reference, new URL(base + location, origin));
        if (url.origin !== new URL(origin).origin) continue;
        assert.ok(url.pathname.startsWith(base), reference);
        const target = resolve(
          dist,
          decodeURIComponent(url.pathname.slice(base.length)),
          url.pathname.endsWith("/") ? "index.html" : "",
        );
        assert.ok(existsSync(target), `${location}: missing ${reference}`);
        if (url.hash)
          assert.ok(
            read(target).includes(
              `id="${decodeURIComponent(url.hash.slice(1))}"`,
            ),
            `${location}: missing ${reference}`,
          );
      }
    }
  });
}

test("translated guide articles retain their links, code examples and foreign-language sentences", () => {
  for (const file of docs) {
    const english = read(`src/content/docs/features/${file}`);
    const destinations = [...english.matchAll(/\]\(([^)]+)\)/g)].map(
      (match) => match[1],
    );
    for (const locale of languages.filter((language) => language !== "en")) {
      const translated = read(`src/content/docs/${locale}/features/${file}`);
      assert.equal(
        (translated.match(/^## /gm) || []).length,
        (english.match(/^## /gm) || []).length,
        `${locale}/${file}: headings`,
      );
      const localizedDestinations = [
        ...translated.matchAll(/\]\(([^)]+)\)/g),
      ].map((match) =>
        match[1].replace("../../../../assets/", "../../../assets/"),
      );
      assert.deepEqual(
        localizedDestinations,
        destinations,
        `${locale}/${file}: Markdown links`,
      );
      const tableShape = (text) =>
        text
          .split("\n")
          .filter((line) => line.startsWith("|"))
          .map((line) => line.split("|").length);
      assert.deepEqual(
        tableShape(translated),
        tableShape(english),
        `${locale}/${file}: table structure`,
      );
      for (const [example] of english.matchAll(
        /```[\s\S]*?```|<p lang="[^"]+">[\s\S]*?<\/p>/g,
      )) {
        assert.ok(
          translated.includes(example),
          `${locale}/${file}: modified example`,
        );
      }
    }
  }
});
