import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { resolve } from "node:path";
import { runInNewContext } from "node:vm";
import { test } from "node:test";
import ts from "typescript";

const source = readFileSync("src/scripts/analytics.ts", "utf8");
const script = ts.transpile(source, { target: ts.ScriptTarget.ES2022 });
const key = "vocakeep-analytics-consent";
const id = "G-RV156TVVHL";
const record = (choice, expires = Date.now() + 86400000) =>
  JSON.stringify({ version: 1, choice, expires });

function fixture({
  consent,
  enabled = true,
  origin = "https://vocakeep.com",
  blocked = false,
  writeBlocked = false,
  sessionConsent,
  cookiesBlocked = false,
  silentWrites = false,
} = {}) {
  const handlers = {};
  const listeners = {};
  const jar = new Map([
    ["_ga", "old"],
    ["_ga_RV156TVVHL", "old"],
    ["essential", "keep"],
  ]);
  const local = new Map(consent ? [[key, consent]] : []);
  const session = new Map(sessionConsent ? [[key, sessionConsent]] : []);
  const storage = (values) => ({
    getItem(name) {
      if (blocked) throw Error("blocked");
      return values.get(name) ?? null;
    },
    setItem(name, value) {
      if (blocked || writeBlocked) throw Error("blocked");
      if (silentWrites) return;
      values.set(name, value);
    },
    removeItem(name) {
      if (blocked || writeBlocked) throw Error("blocked");
      values.delete(name);
    },
  });
  class Element {
    hidden = true;
    focused = false;
    isConnected = true;
    constructor(selector, dataset = {}) {
      this.selector = selector;
      this.dataset = dataset;
    }
    closest(selector) {
      return selector === this.selector ? this : null;
    }
    focus() {
      this.focused = true;
      document.activeElement = this;
    }
    remove() {
      scripts.splice(scripts.indexOf(this), 1);
    }
  }
  let reloads = 0;
  let now = Date.now();
  class Clock extends Date {
    static now() {
      return now;
    }
  }
  let interval;
  const scripts = [];
  const banner = new Element("[data-analytics-banner]", {
    enabled: String(enabled),
  });
  const settings = new Element("[data-cookie-settings]");
  const document = {
    title: "VocaKeep | Home",
    documentElement: { lang: "pl" },
    referrer:
      "https://example.org/private/person@example.org?email=private@example.org#secret",
    hidden: false,
    activeElement: null,
    head: {
      append(element) {
        scripts.push(element);
      },
    },
    createElement() {
      return new Element("script");
    },
    getElementById(name) {
      return scripts.find((element) => element.id === name);
    },
    querySelector(selector) {
      return selector === "[data-analytics-banner]"
        ? banner
        : selector === "[data-cookie-settings]"
          ? settings
          : null;
    },
    querySelectorAll(selector) {
      return selector === "[data-cookie-settings]" ? [settings] : [];
    },
    addEventListener(name, listener) {
      handlers[name] = listener;
    },
    get cookie() {
      if (cookiesBlocked) throw Error("cookies blocked");
      return [...jar].map(([name, value]) => `${name}=${value}`).join("; ");
    },
    set cookie(value) {
      if (cookiesBlocked) throw Error("cookies blocked");
      const name = value.split("=")[0];
      if (value.includes("Max-Age=0")) jar.delete(name);
    },
  };
  const location = {
    origin,
    hostname: new URL(origin).hostname,
    pathname: "/pl/",
    href: `${origin}/pl/?email=private@example.org#secret`,
    reload() {
      reloads++;
    },
  };
  const window = {
    localStorage: storage(local),
    sessionStorage: storage(session),
    addEventListener(name, listener) {
      listeners[name] = listener;
    },
  };
  runInNewContext(script, {
    window,
    document,
    location,
    sessionStorage: window.sessionStorage,
    Element,
    URL,
    Date: Clock,
    setInterval(callback) {
      interval = callback;
    },
  });
  const click = (element) => handlers.click({ target: element });
  return {
    window,
    document,
    banner,
    settings,
    scripts,
    jar,
    local,
    session,
    get reloads() {
      return reloads;
    },
    commands: () => (window.dataLayer || []).map((args) => Array.from(args)),
    choose: (choice) =>
      click(
        new Element("[data-analytics-choice]", { analyticsChoice: choice }),
      ),
    open: () => click(settings),
    navigate(path) {
      location.pathname = path;
      location.href = origin + path + "?secret=value";
      handlers["astro:page-load"]();
    },
    repeatLoad() {
      handlers["astro:page-load"]();
    },
    form(kind, extra = {}) {
      handlers["vocakeep:form-success"]({ detail: { kind, ...extra } });
    },
    link(position) {
      const link = new Element("a[href]", { analyticsPosition: position });
      link.href = "https://play.google.com/store?email=private@example.org";
      click(link);
    },
    storage(value) {
      if (value === null) local.delete(key);
      else local.set(key, value);
      listeners.storage({ key });
    },
    tick: () => interval(),
    advance(milliseconds) {
      now += milliseconds;
      interval();
    },
    restore() {
      listeners.pageshow();
    },
  };
}

test("no consent or rejection loads no remote tag, sends nothing and preserves unrelated cookies", () => {
  const ui = fixture();
  assert.equal(ui.banner.hidden, false);
  assert.equal(ui.settings.hidden, false);
  assert.equal(ui.scripts.length, 0);
  assert.equal(ui.commands().length, 0);
  assert.equal(ui.jar.has("_ga"), false);
  assert.equal(ui.jar.get("essential"), "keep");
  ui.form("contact");
  ui.link("hero");
  ui.choose("denied");
  assert.equal(JSON.parse(ui.local.get(key)).choice, "denied");
  assert.equal(ui.banner.hidden, true);
  assert.equal(ui.scripts.length, 0);
  assert.equal(ui.commands().length, 0);
  assert.equal(ui.reloads, 0);
  const rejected = fixture({ consent: ui.local.get(key) });
  assert.equal(rejected.banner.hidden, true);
  assert.equal(rejected.scripts.length, 0);
});

test("acceptance loads one GA4 tag with advertising denied and sanitized page data", () => {
  const ui = fixture();
  ui.choose("granted");
  ui.repeatLoad();
  assert.equal(ui.scripts.length, 1);
  assert.equal(
    ui.scripts[0].src,
    `https://www.googletagmanager.com/gtag/js?id=${id}`,
  );
  const commands = ui.commands();
  assert.equal(commands[0][0], "consent");
  assert.equal(commands[0][2].ad_storage, "denied");
  assert.equal(commands[0][2].ad_user_data, "denied");
  assert.equal(commands[0][2].ad_personalization, "denied");
  const globalSettings = commands.find(([type]) => type === "set");
  assert.equal(globalSettings[1].send_page_view, false);
  assert.equal(globalSettings[1].allow_google_signals, false);
  assert.equal(globalSettings[1].allow_ad_personalization_signals, false);
  assert.ok(
    commands.indexOf(globalSettings) <
      commands.findIndex(([type]) => type === "js"),
  );
  const config = commands.find(([type]) => type === "config")[2];
  assert.equal(config.send_page_view, false);
  assert.equal(config.allow_google_signals, false);
  assert.equal(config.cookie_domain, "none");
  const events = commands.filter(([type]) => type === "event");
  assert.equal(events.length, 1);
  assert.equal(events[0][1], "page_view");
  assert.equal(events[0][2].page_location, "https://vocakeep.com/pl/");
  assert.equal(events[0][2].page_referrer, "https://example.org/");
  assert.doesNotMatch(
    JSON.stringify(commands),
    /private@example|person@example|#secret|\?email/,
  );
});

test("Astro navigation, back navigation and repeat lifecycle events count each view once", () => {
  const ui = fixture({ consent: record("granted") });
  ui.repeatLoad();
  ui.navigate("/pl/pricing/");
  ui.repeatLoad();
  ui.navigate("/pl/");
  const views = ui.commands().filter((command) => command[1] === "page_view");
  assert.equal(views.length, 3);
  assert.equal(views[1][2].page_referrer, "https://vocakeep.com/pl/");
  assert.equal(views[2][2].page_referrer, "https://vocakeep.com/pl/pricing/");
  ui.form("contact");
  const form = ui.commands().find((command) => command[1] === "form_success");
  assert.equal(form[2].page_referrer, views[2][2].page_referrer);
  assert.equal(ui.scripts.length, 1);
});

test("only known form kinds and button positions are sent, never form contents", () => {
  const ui = fixture({ consent: record("granted") });
  ui.form("contact", { email: "secret@example.org", message: "private text" });
  ui.form("waitlist");
  ui.form("secret@example.org");
  ui.link("hero");
  ui.link("private text");
  const commands = ui.commands();
  const forms = commands.filter((command) => command[1] === "form_success");
  assert.equal(forms.length, 2);
  assert.equal(forms[0][2].form_kind, "contact");
  assert.equal(forms[1][2].form_kind, "waitlist");
  const clicks = commands.filter(
    (command) => command[1] === "play_store_click",
  );
  assert.equal(clicks[0][2].button_position, "hero");
  assert.equal(clicks[1][2].button_position, "other");
  assert.doesNotMatch(
    JSON.stringify(commands),
    /secret@example|private text|\?email/,
  );
});

test("withdrawal disables measurement, drops queued events, removes cookies and reloads", () => {
  const ui = fixture({ consent: record("granted") });
  ui.jar.set("_ga", "new");
  ui.open();
  assert.equal(ui.banner.hidden, false);
  assert.equal(ui.banner.focused, true);
  ui.choose("denied");
  assert.equal(ui.window[`ga-disable-${id}`], true);
  // The already requested tag can remain until reload; the disable flag is
  // what blocks its existing timers and any in-flight script initialization.
  assert.equal(ui.scripts.length, 1);
  assert.equal(ui.commands().length, 0);
  assert.equal(ui.jar.has("_ga"), false);
  assert.equal(ui.reloads, 1);
  ui.form("contact");
  ui.navigate("/pricing/");
  assert.equal(ui.commands().length, 0);
});

test("the newest choice wins across localStorage and sessionStorage", () => {
  const ui = fixture({
    consent: record("granted", Date.now() + 50000),
    sessionConsent: record("denied", Date.now() + 60000),
  });
  assert.equal(ui.banner.hidden, true);
  assert.equal(ui.scripts.length, 0);
});

test("blocked storage supports the current document and never revives a stale saved grant", () => {
  for (const options of [
    { blocked: true },
    { writeBlocked: true, consent: record("granted") },
  ]) {
    const ui = fixture(options);
    if (!options.consent) ui.choose("granted");
    assert.equal(ui.scripts.length, 1);
    ui.choose("denied");
    ui.repeatLoad();
    assert.equal(ui.scripts.length, 1);
    assert.equal(ui.commands().length, 0);
    assert.equal(ui.banner.hidden, true);
    assert.equal(ui.reloads, 0);
  }
});

test("restoring a suspended document re-reads persisted consent instead of using a stale grant", () => {
  const ui = fixture();
  ui.choose("granted");
  ui.local.set(key, record("denied", Date.now() + 180 * 86400000));
  ui.session.clear();
  // Simulate a missed storage event while this document was in bfcache.
  ui.restore();
  assert.equal(ui.window[`ga-disable-${id}`], true);
  assert.equal(ui.commands().length, 0);
  ui.form("contact");
  assert.equal(ui.commands().length, 0);
});

test("cookie restrictions never break rejection or withdrawal", () => {
  const ui = fixture({ cookiesBlocked: true });
  ui.choose("denied");
  assert.equal(ui.banner.hidden, true);
  ui.choose("granted");
  ui.choose("denied");
  assert.equal(ui.window[`ga-disable-${id}`], true);
  assert.equal(ui.reloads, 1);
});

test("reaccepting with blocked or silently ignored storage reuses the loaded tag", () => {
  for (const options of [{ blocked: true }, { silentWrites: true }]) {
    const ui = fixture(options);
    ui.choose("granted");
    ui.choose("denied");
    assert.equal(ui.reloads, 0);
    ui.choose("granted");
    assert.equal(ui.window[`ga-disable-${id}`], false);
    assert.equal(ui.scripts.length, 1);
    assert.equal(ui.reloads, 0);
    assert.equal(
      ui.commands().filter((command) => command[1] === "page_view").length,
      1,
    );
  }
});

test("expiry stops an open page and a tie between saved choices favours rejection", () => {
  const ui = fixture({ consent: record("granted", Date.now() + 1000) });
  ui.advance(2000);
  assert.equal(ui.window[`ga-disable-${id}`], true);
  assert.equal(ui.commands().length, 0);
  assert.equal(ui.reloads, 1);
  const expires = Date.now() + 86400000;
  for (const [first, second] of [
    ["granted", "denied"],
    ["denied", "granted"],
  ]) {
    const tie = fixture({
      consent: record(first, expires),
      sessionConsent: record(second, expires),
    });
    assert.equal(tie.scripts.length, 0);
  }
});

test("invalid, expired, unknown-version and far-future consent never activate Analytics", () => {
  for (const consent of [
    "bad JSON",
    "null",
    "true",
    record("granted", Date.now() - 1),
    record("granted", Date.now() + 200 * 86400000),
    record("other"),
    JSON.stringify({
      version: 2,
      choice: "granted",
      expires: Date.now() + 100000,
    }),
  ]) {
    const ui = fixture({ consent });
    assert.equal(ui.scripts.length, 0, consent);
    assert.equal(ui.banner.hidden, false, consent);
  }
});

test("production build and browser origin must both match; previews never load Analytics", () => {
  for (const options of [
    { enabled: false },
    { origin: "http://localhost:4321" },
    { origin: "https://osinek280.github.io" },
    { origin: "https://www.vocakeep.com" },
  ]) {
    const ui = fixture({ ...options, consent: record("granted") });
    ui.choose("granted");
    ui.navigate("/pricing/");
    assert.equal(ui.scripts.length, 0);
    assert.equal(ui.commands().length, 0);
  }
});

test("cross-tab rejection and clearing storage immediately stop an accepted document", () => {
  for (const value of [record("denied"), null]) {
    const ui = fixture({ consent: record("granted") });
    ui.storage(value);
    assert.equal(ui.window[`ga-disable-${id}`], true);
    assert.equal(ui.commands().length, 0);
    assert.equal(ui.reloads, 1);
  }
});

test("cross-tab acceptance activates the current view without replaying earlier visits", () => {
  const ui = fixture();
  ui.navigate("/pricing/");
  ui.storage(record("granted"));
  assert.equal(ui.scripts.length, 1);
  const views = ui.commands().filter((command) => command[1] === "page_view");
  assert.equal(views.length, 1);
  assert.equal(views[0][2].page_location, "https://vocakeep.com/pricing/");
});

test("all built pages include one localized banner, settings and production gating", () => {
  const root = resolve(process.env.DIST_DIR || "dist");
  const enabled =
    (process.env.SITE_URL || "https://osinek280.github.io") ===
    "https://vocakeep.com";
  const files = readdirSync(root, { recursive: true }).filter((file) =>
    file.endsWith("index.html"),
  );
  assert.ok(files.length > 150);
  for (const file of files) {
    const html = readFileSync(resolve(root, file), "utf8");
    assert.equal(
      (html.match(/<section\b[^>]*data-analytics-banner\b/g) || []).length,
      1,
      file,
    );
    assert.match(html, /data-cookie-settings[^>]*hidden/, file);
    assert.match(html, new RegExp(`data-enabled="${enabled}"`), file);
    assert.doesNotMatch(
      html,
      /<script[^>]+src="https:\/\/(?:www\.)?googletagmanager/,
      file,
    );
    assert.doesNotMatch(
      html,
      /<link[^>]+(?:preconnect|dns-prefetch)[^>]+google/,
      file,
    );
  }
  const polish = readFileSync(resolve(root, "pl/index.html"), "utf8");
  assert.match(polish, /Akceptuję/);
  assert.match(polish, /Odrzucam/);
  assert.match(polish, /Ustawienia cookies/);
});
