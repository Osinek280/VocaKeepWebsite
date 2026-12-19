import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { test } from "node:test";
import { locales } from "../src/i18n/locales.ts";
const dist = resolve(process.env.DIST_DIR || "dist");
const read = (file) => readFileSync(file, "utf8");
test("confirmation emails repeat the same consent as the website in every language", () => {
  const copy = JSON.parse(read("server/mail-copy.json"));
  for (const language of locales) {
    const messages = JSON.parse(read(`src/i18n/messages/${language}.json`));
    assert.equal(copy[language][2], messages["Notify me about the iOS launch"]);
  }
});
for (const language of locales) {
  test(`${language}: forms send the page language, keep consent separate and expose no credentials`, () => {
    const prefix = language === "en" ? "" : `${language}/`;
    for (const [route, kind] of [
      ["contact", "contact"],
      ["ios-waitlist", "waitlist"],
    ]) {
      const html = read(resolve(dist, prefix, route, "index.html"));
      assert.match(html, new RegExp(`name="language" value="${language}"`));
      assert.match(html, new RegExp(`name="kind" value="${kind}"`));
      assert.match(html, /action="https:\/\/vocakeep\.com\/api\/forms\.php"/);
      assert.match(html, /name="email"[^>]*required/);
      assert.match(html, /data-status[^>]*role="status"/);
      assert.doesNotMatch(html, /xkeysib-|SET_PRIVATELY|support@vocakeep\.com/);
      if (kind === "waitlist") {
        assert.match(
          html,
          /type="hidden" name="consent" value="ios-launch-button-v2"/,
        );
        assert.doesNotMatch(html, /type="checkbox"/);
        const messages = JSON.parse(read(`src/i18n/messages/${language}.json`));
        assert.ok(html.includes(messages["Notify me about the iOS launch"]));
      } else {
        assert.match(html, /name="message"[^>]*maxlength="5000"/);
        assert.doesNotMatch(html, /name="consent"/);
      }
    }
  });
}
