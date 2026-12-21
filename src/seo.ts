import { locales, defaultLocale } from "./i18n/locales.ts";

export const productionOrigin = "https://vocakeep.com";

export function isProductionIndexing(site: URL | undefined, enabled: boolean) {
  return enabled && site?.origin === productionOrigin;
}

/** Shared by HTML metadata and the sitemap so drafts never get advertised. */
export function isIndexablePage(url: URL, enabled: boolean, basePath = "/") {
  if (!isProductionIndexing(url, enabled)) return false;
  const base = `${basePath.replace(/\/$/, "")}/`;
  if (!url.pathname.startsWith(base)) return false;
  const parts = url.pathname.slice(base.length).split("/");
  if (locales.some((locale) => locale !== defaultLocale && locale === parts[0]))
    parts.shift();
  const path = parts.join("/");
  return (
    ["", "pricing/", "contact/", "ios-waitlist/"].includes(path) ||
    /^features\/(?:[a-z-]+\/)?$/.test(path)
  );
}
