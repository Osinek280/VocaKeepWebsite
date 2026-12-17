import en from "./messages/en.json";
import pl from "./messages/pl.json";
import de from "./messages/de.json";
import es from "./messages/es.json";
import fr from "./messages/fr.json";
import uk from "./messages/uk.json";
import { languages, defaultLocale, type Locale } from "./locales";
export { languages, locales, defaultLocale, type Locale } from "./locales";
const messages: Record<Locale, Record<string, string>> = {
  en,
  pl,
  de,
  es,
  fr,
  uk,
};

export function isLocale(value: string): value is Locale {
  return Object.hasOwn(languages, value);
}

export function routeInfo(pathname: string) {
  const base = import.meta.env.BASE_URL.replace(/\/$/, "");
  const relative = pathname === base ? "/" : pathname.slice(base.length) || "/";
  const parts = relative.replace(/^\//, "").split("/");
  const locale: Locale = isLocale(parts[0])
    ? (parts.shift() as Locale)
    : defaultLocale;
  return { locale, path: "/" + parts.join("/") };
}

/** English keeps the original unprefixed URLs; translated versions use /{locale}/. */
export function localizedPath(path: string, locale: Locale) {
  const base = import.meta.env.BASE_URL.replace(/\/$/, "");
  const suffix = path.replace(/^\//, "");
  return `${base}/${locale === defaultLocale ? "" : locale + "/"}${suffix}`;
}

export function useTranslations(locale: Locale) {
  return (key: string) => messages[locale][key] ?? messages.en[key] ?? key;
}

export function getI18n(url: URL) {
  const { locale, path } = routeInfo(url.pathname);
  return {
    locale,
    path,
    t: useTranslations(locale),
    href: (target: string) => localizedPath(target, locale),
  };
}
