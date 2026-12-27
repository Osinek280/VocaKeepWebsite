import assert from "node:assert/strict";
import { readFileSync, readdirSync, existsSync } from "node:fs";
import { resolve } from "node:path";
import { test } from "node:test";
import { runInNewContext } from "node:vm";
import { locales as languages } from "../src/i18n/locales.ts";
import { saveLanguagePreference } from "../src/i18n/preferences.ts";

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
      assert.match(html, /data-language-preference/);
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

test("language selection prefers saved choices, then browser languages, without a prompt or redirect loop", () => {
  function select({
    locale = "en",
    route = "pricing/",
    saved = null,
    session = null,
    browserLanguages = ["pl-PL"],
    browserLanguage = "en-US",
    blocked = false,
    suffix = "?source=test#faq-title",
  } = {}) {
    const html = read(resolve(dist, prefix(locale) + route, "index.html"));
    const script = html.match(
      /<script\b[^>]*data-language-preference[^>]*>(.*?)<\/script>/s,
    )?.[1];
    assert.ok(script, `${locale}/${route}`);
    const location = {
      href: new URL(base + prefix(locale) + route + suffix, origin).href,
      replace: (target) => redirects.push(target),
    };
    const redirects = [];
    const cleaned = [];
    const storage = (value) => ({
      getItem() {
        if (blocked) throw new Error("Storage disabled");
        return value;
      },
    });
    runInNewContext(script, {
      URL,
      navigator: { languages: browserLanguages, language: browserLanguage },
      window: {
        location,
        localStorage: storage(saved),
        sessionStorage: storage(session),
        history: {
          state: null,
          replaceState: (_state, _title, url) => cleaned.push(url.href),
        },
      },
    });
    return { redirects, cleaned };
  }
  assert.deepEqual(select({ saved: "de" }).redirects, [
    base + "de/pricing/?source=test#faq-title",
  ]);
  assert.deepEqual(select({ saved: "en" }).redirects, []);
  assert.deepEqual(
    select({ saved: "invalid", browserLanguages: ["pt-BR", "uk-UA"] })
      .redirects,
    [base + "uk/pricing/?source=test#faq-title"],
  );
  assert.deepEqual(select({ blocked: true }).redirects, [
    base + "pl/pricing/?source=test#faq-title",
  ]);
  assert.deepEqual(select({ session: "fr" }).redirects, [
    base + "fr/pricing/?source=test#faq-title",
  ]);
  assert.deepEqual(
    select({ locale: "pl", browserLanguages: ["ja-JP"] }).redirects,
    [base + "pricing/?source=test#faq-title"],
  );
  assert.deepEqual(
    select({ browserLanguages: [], browserLanguage: "es-MX" }).redirects,
    [base + "es/pricing/?source=test#faq-title"],
  );
  assert.deepEqual(select({ locale: "de", saved: "de" }).redirects, []);
  assert.deepEqual(
    select({
      saved: "de",
      session: JSON.stringify({ language: "fr", updatedAt: 1 }),
    }).redirects,
    [base + "fr/pricing/?source=test#faq-title"],
  );
  assert.deepEqual(
    select({
      saved: JSON.stringify({ language: "de", updatedAt: 2 }),
      session: JSON.stringify({ language: "fr", updatedAt: 1 }),
    }).redirects,
    [base + "de/pricing/?source=test#faq-title"],
  );
  assert.deepEqual(
    select({ saved: '{"language":"de","updatedAt":"invalid"}' }).redirects,
    [base + "pl/pricing/?source=test#faq-title"],
  );
  assert.deepEqual(
    select({ route: "features/setup/", saved: "fr" }).redirects,
    [base + "fr/features/setup/?source=test"],
  );
  const manual = select({
    locale: "de",
    blocked: true,
    suffix: "?vk-language=de&source=test",
  });
  assert.deepEqual(manual.redirects, []);
  assert.equal(manual.cleaned.length, 1);
  assert.ok(manual.cleaned[0].endsWith("de/pricing/?source=test"));
});

test("manual language choices survive partially blocked storage and synchronize available copies", () => {
  const memory = (initial, readOnly = false) => ({
    value: initial,
    getItem() {
      return this.value;
    },
    setItem(_key, value) {
      if (readOnly) throw new Error("Read only");
      this.value = value;
    },
  });
  const local = memory("de", true);
  const session = memory("en");
  assert.equal(
    saveLanguagePreference("pl", [() => local, () => session], 100),
    true,
  );
  assert.deepEqual(JSON.parse(session.value), {
    language: "pl",
    updatedAt: 100,
  });
  assert.equal(local.value, "de");
  const writableLocal = memory(session.value);
  assert.equal(
    saveLanguagePreference("fr", [() => writableLocal, () => session], 99),
    true,
  );
  assert.equal(writableLocal.value, session.value);
  assert.deepEqual(JSON.parse(session.value), {
    language: "fr",
    updatedAt: 101,
  });
  assert.equal(
    saveLanguagePreference(
      "uk",
      [
        () => {
          throw new Error("Disabled");
        },
        () => memory("en", true),
      ],
      102,
    ),
    false,
  );
});
