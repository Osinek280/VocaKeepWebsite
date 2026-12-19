export const escapeHtml = (text) =>
  text
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");

/** Inline styles and table layout retain the design in desktop and mobile mail clients. */
export function welcomeHtml(
  language,
  copy,
  unsubscribeUrl = "{{ unsubscribe }}",
) {
  const c = Object.fromEntries(
    Object.entries(copy).map(([key, text]) => [key, escapeHtml(text)]),
  );
  const prefix = language === "en" ? "" : `${language}/`;
  return `<html lang="${language}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light"><title>${c.subject}</title></head>
<body style="margin:0;padding:0;background:#fdfbf7;color:#2a1a4a;font-family:Inter,Arial,sans-serif;-webkit-text-size-adjust:100%">
<div style="display:none;max-height:0;overflow:hidden;mso-hide:all">${c.detail}</div>
<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#fdfbf7"><tr><td align="center" style="padding:28px 16px">
<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:560px"><tr><td style="padding:0 8px 20px;font-size:21px;font-weight:700;letter-spacing:-0.5px;color:#4c2a85">VocaKeep <span style="font-size:12px;letter-spacing:1px;color:#6b6480;font-weight:500">&nbsp;·&nbsp; iOS</span></td></tr>
<tr><td style="background:#ffffff;border:1px solid #e6e1f0;border-radius:24px;padding:32px 24px">
<table role="presentation" cellspacing="0" cellpadding="0"><tr><td width="48" height="48" align="center" style="background:#ede7fa;border-radius:16px;color:#4c2a85;font-size:26px;font-weight:700" aria-hidden="true">&#10003;</td></tr></table>
<h1 style="margin:24px 0 16px;font-size:30px;line-height:1.2;letter-spacing:-0.8px;font-weight:700;color:#2a1a4a">${c.title}</h1>
<p style="margin:0 0 16px;font-size:16px;line-height:1.7;color:#2a1a4a">${c.lead}</p>
<p style="margin:0;font-size:16px;line-height:1.7;color:#6b6480">${c.detail}</p>
<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="margin-top:28px;border-top:1px solid #e6e1f0"><tr><td style="padding-top:24px">
<p style="margin:0 0 16px;font-size:14px;line-height:1.7;color:#6b6480">${c.note}</p>
<a href="${escapeHtml(unsubscribeUrl)}" style="display:inline-block;border:1px solid #4c2a85;border-radius:12px;padding:12px 18px;font-size:14px;line-height:1.5;font-weight:600;text-align:center;text-decoration:none;color:#4c2a85;background:#ffffff">${c.unsubscribe}</a>
</td></tr></table></td></tr>
<tr><td style="padding:20px 8px 0;font-size:12px;line-height:1.7;color:#6b6480"><p style="margin:0 0 12px">${c.reason}</p><a href="mailto:contact@vocakeep.com" style="color:#4c2a85;text-decoration:underline">${c.contact}</a> &nbsp;·&nbsp; <a href="https://vocakeep.com/${prefix}privacy-policy/" style="color:#4c2a85;text-decoration:underline">${c.privacy}</a></td></tr>
</table></td></tr></table></body></html>`;
}

/** A single automation message uses the already confirmed contact language. */
export function welcomeTemplate(copy) {
  const variants = Object.keys(copy).filter((language) => language !== "en");
  return (
    "<!doctype html>" +
    variants
      .map(
        (language, index) =>
          `{% ${index === 0 ? "if" : "elif"} contact.WAITLIST_LANGUAGE == "${language}" %}${welcomeHtml(language, copy[language])}`,
      )
      .join("") +
    `{% else %}${welcomeHtml("en", copy.en)}{% endif %}`
  );
}
