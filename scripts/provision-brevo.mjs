// Maintenance tool: inject BREVO_API_KEY securely in the process environment.
// Maintains the six DOI templates, localized final confirmation and missing attributes.
import { readFileSync } from "node:fs";
import { welcomeTemplate } from "./email-design.mjs";
const key = process.env.BREVO_API_KEY;
if (!key)
  throw new Error(
    "BREVO_API_KEY is required; never put it in a public Astro variable.",
  );
const copy = JSON.parse(
  readFileSync(new URL("../server/mail-copy.json", import.meta.url), "utf8"),
);
const welcomeCopy = JSON.parse(
  readFileSync(new URL("../server/welcome-copy.json", import.meta.url), "utf8"),
);
const escape = (text) =>
  text
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
async function api(method, path, body) {
  const response = await fetch(`https://api.brevo.com/v3/${path}`, {
    method,
    headers: { "api-key": key, "Content-Type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
    signal: AbortSignal.timeout(20000),
  });
  if (!response.ok)
    throw new Error(`Brevo ${method} ${path}: HTTP ${response.status}`);
  const text = await response.text();
  return text ? JSON.parse(text) : {};
}
const attributes = new Set(
  (await api("GET", "contacts/attributes")).attributes.map(
    (attribute) => attribute.name,
  ),
);
for (const name of [
  "WAITLIST_LANGUAGE",
  "WAITLIST_CONSENT",
  "WAITLIST_REQUESTED_AT",
  "WAITLIST_WELCOME_SUBJECT",
]) {
  if (!attributes.has(name))
    await api("POST", `contacts/attributes/normal/${name}`, { type: "text" });
}
const templates = [];
for (let offset = 0; ; offset += 100) {
  const page = (await api("GET", `smtp/templates?limit=100&offset=${offset}`))
    .templates;
  templates.push(...page);
  if (page.length < 100) break;
}
const result = {};
for (const [
  language,
  [subject, title, consent, button, ignore, privacy],
] of Object.entries(copy)) {
  const prefix = language === "en" ? "" : `${language}/`;
  const body = {
    templateName: `VocaKeep iOS confirmation — ${language}`,
    subject,
    sender: { name: "VocaKeep", email: "updates@vocakeep.com" },
    replyTo: "contact@vocakeep.com",
    isActive: true,
    tag: "optin",
    htmlContent: `<!doctype html><html lang="${language}"><head><meta charset="utf-8"></head><body style="margin:0;background:#fdfbf7;color:#2a1a4a;font-family:Arial,sans-serif"><table role="presentation" width="100%"><tr><td style="padding:32px 16px"><table role="presentation" width="100%" style="max-width:560px;margin:auto;background:white;border:1px solid #e6e1f0;border-radius:20px"><tr><td style="padding:32px"><p style="font-size:20px;font-weight:bold;color:#4c2a85">VocaKeep</p><h1 style="font-size:25px;line-height:1.3">${escape(title)}</h1><p style="line-height:1.7">${escape(consent)}</p><p style="margin:28px 0"><a href="{{ params.DOIurl }}" style="display:inline-block;background:#4c2a85;color:white;padding:16px 24px;border-radius:12px;text-decoration:none;font-weight:bold">${escape(button)}</a></p><p style="font-size:14px;line-height:1.7;color:#6b6480">${escape(ignore)}</p><p style="font-size:13px"><a href="https://vocakeep.com/${prefix}privacy-policy/" style="color:#4c2a85">${escape(privacy)}</a> · <a href="mailto:contact@vocakeep.com" style="color:#4c2a85">contact@vocakeep.com</a></p></td></tr></table></td></tr></table></body></html>`,
  };
  let id = templates.find(
    (template) => template.name === body.templateName,
  )?.id;
  if (id) await api("PUT", `smtp/templates/${id}`, body);
  else id = (await api("POST", "smtp/templates", body)).id;
  const detail = await api("GET", `smtp/templates/${id}`);
  if (!detail.isActive || !detail.doiTemplate)
    throw new Error(`Invalid DOI template for ${language}`);
  result[language] = id;
}
const welcomeBody = {
  templateName: "VocaKeep iOS — signup confirmed",
  subject:
    '{{ contact.WAITLIST_WELCOME_SUBJECT | default:"VocaKeep — iOS waitlist" }}',
  sender: { name: "VocaKeep", email: "updates@vocakeep.com" },
  replyTo: "contact@vocakeep.com",
  isActive: true,
  tag: "website-waitlist-welcome",
  htmlContent: welcomeTemplate(welcomeCopy),
};
let welcomeId = templates.find(
  (template) => template.name === welcomeBody.templateName,
)?.id;
if (welcomeId) await api("PUT", `smtp/templates/${welcomeId}`, welcomeBody);
else welcomeId = (await api("POST", "smtp/templates", welcomeBody)).id;
console.log(
  JSON.stringify({ templates: result, welcomeTemplate: welcomeId }, null, 2),
);
