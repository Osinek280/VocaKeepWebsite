// Only this module loads the Google tag. Never preload it or add a noscript tag.
const measurementId = "G-RV156TVVHL";
const storageKey = "vocakeep-analytics-consent";
const consentLifetime = 180 * 24 * 60 * 60 * 1000;
type Choice = "granted" | "denied";
type Consent = { version: 1; choice: Choice; expires: number };
type AnalyticsWindow = Window & {
  dataLayer?: unknown[];
  gtag?: (...args: unknown[]) => void;
  [key: `ga-disable-${string}`]: boolean;
};
const analyticsWindow = window as unknown as AnalyticsWindow;
let memoryConsent: Consent | undefined;
let started = false;
let lastPage = "";
let previousPage = safeReferrer(document.referrer);
let returnFocus: HTMLElement | null = null;

function safeReferrer(value: string) {
  try {
    const url = new URL(value);
    return url.origin === location.origin
      ? url.origin + url.pathname
      : url.origin + "/";
  } catch {
    return "";
  }
}

function readConsent(): Consent | undefined {
  let value = memoryConsent;
  if (!value) {
    for (const storage of ["localStorage", "sessionStorage"] as const) {
      try {
        const raw = window[storage].getItem(storageKey);
        const saved = raw ? JSON.parse(raw) : undefined;
        if (
          saved?.version === 1 &&
          ["granted", "denied"].includes(saved.choice) &&
          Number.isFinite(saved.expires) &&
          saved.expires > Date.now() &&
          saved.expires <= Date.now() + consentLifetime &&
          (!value ||
            saved.expires > value.expires ||
            (saved.expires === value.expires && saved.choice === "denied"))
        )
          value = saved;
      } catch {
        /* Storage can be blocked; keep the choice for this document. */
      }
    }
  }
  if (
    value?.version === 1 &&
    ["granted", "denied"].includes(value.choice) &&
    Number.isFinite(value.expires) &&
    value.expires > Date.now() &&
    value.expires <= Date.now() + consentLifetime
  )
    return value;
  return undefined;
}

function enabled() {
  return (
    document.querySelector<HTMLElement>("[data-analytics-banner]")?.dataset
      .enabled === "true" && location.origin === "https://vocakeep.com"
  );
}

function permitted() {
  return enabled() && readConsent()?.choice === "granted";
}

function clearCookies() {
  try {
    for (const cookie of document.cookie.split(";")) {
      const name = cookie.trim().split("=")[0];
      if (!/^_ga(?:_|$)/.test(name)) continue;
      // Cover both host-only and domain cookies, including earlier Google defaults.
      for (const domain of [
        "",
        `; Domain=${location.hostname}`,
        "; Domain=.vocakeep.com",
      ]) {
        document.cookie = `${name}=; Max-Age=0; Path=/; SameSite=Lax${domain}`;
      }
    }
  } catch {
    // Blocking browser cookies must not prevent rejecting Analytics.
  }
}

function stop() {
  analyticsWindow[`ga-disable-${measurementId}`] = true;
  if (started) {
    // Drop commands still queued while the remote tag is downloading.
    analyticsWindow.dataLayer?.splice(0);
    // Keep the existing loader/queue available if all storage is blocked and
    // consent is granted again in this document. The disable flag prevents
    // requests and cookie writes, including Google's automatic events.
  }
  clearCookies();
}

function pageFields() {
  return {
    page_location: location.origin + location.pathname,
    page_referrer: previousPage,
    page_title: document.title,
    language: document.documentElement.lang,
  };
}

function track(name: string, fields: Record<string, string> = {}) {
  if (!permitted() || !started) return;
  analyticsWindow.gtag?.("event", name, {
    ...pageFields(),
    ...fields,
    send_to: measurementId,
  });
}

function pageView() {
  if (!permitted()) return;
  const page = location.origin + location.pathname;
  if (lastPage && page !== lastPage) previousPage = lastPage;
  const firstStart = !started;
  if (firstStart || analyticsWindow[`ga-disable-${measurementId}`]) {
    started = true;
    analyticsWindow[`ga-disable-${measurementId}`] = false;
    if (firstStart) {
      analyticsWindow.dataLayer = [];
      analyticsWindow.gtag = function () {
        analyticsWindow.dataLayer!.push(arguments);
      };
    }
    analyticsWindow.gtag!("consent", firstStart ? "default" : "update", {
      analytics_storage: "granted",
      ad_storage: "denied",
      ad_user_data: "denied",
      ad_personalization: "denied",
    });
    // An upgraded Google tag can initialize its destination before processing
    // our stream config. Suppress its automatic view globally before `js`,
    // including when a browser still has the previous container version cached.
    analyticsWindow.gtag!("set", {
      ...pageFields(),
      send_page_view: false,
      allow_google_signals: false,
      allow_ad_personalization_signals: false,
    });
    if (firstStart) analyticsWindow.gtag!("js", new Date());
    analyticsWindow.gtag!("config", measurementId, {
      send_page_view: false,
      allow_google_signals: false,
      allow_ad_personalization_signals: false,
      cookie_domain: "none",
      cookie_expires: 63072000,
      cookie_flags: "SameSite=Lax;Secure",
    });
    if (firstStart) {
      const script = document.createElement("script");
      script.id = "vocakeep-google-tag";
      script.async = true;
      script.src = `https://www.googletagmanager.com/gtag/js?id=${measurementId}`;
      document.head.append(script);
    }
    lastPage = "";
  }
  if (page === lastPage) return;
  analyticsWindow.gtag?.("set", pageFields());
  track("page_view");
  lastPage = page;
}

function sync() {
  const consent = readConsent();
  const banner = document.querySelector<HTMLElement>("[data-analytics-banner]");
  if (banner) banner.hidden = !!consent;
  document
    .querySelectorAll<HTMLElement>("[data-cookie-settings]")
    .forEach((button) => {
      button.hidden = false;
    });
  if (permitted()) pageView();
  else stop();
}

function choose(choice: Choice) {
  const wasStopped = started && analyticsWindow[`ga-disable-${measurementId}`];
  memoryConsent = { version: 1, choice, expires: Date.now() + consentLifetime };
  let saved = false;
  for (const storage of ["localStorage", "sessionStorage"] as const) {
    try {
      const value = JSON.stringify(memoryConsent);
      window[storage].setItem(storageKey, value);
      saved = window[storage].getItem(storageKey) === value || saved;
    } catch {
      /* Use the other storage or memory. */
    }
  }
  // Only keep an in-memory override when no storage accepted the choice.
  // Otherwise pageshow/visibilitychange must re-read changes made while this
  // document was suspended (e.g. back/forward cache or another tab).
  if (saved) memoryConsent = undefined;
  if (choice === "denied") stop();
  // A fresh document removes all Google timers/listeners after withdrawal, and
  // reinitializes the tag safely if another tab previously revoked consent.
  if (started && (choice === "denied" || wasStopped) && saved) {
    location.reload();
    return;
  }
  sync();
  if (returnFocus?.isConnected) returnFocus.focus();
  else if (document.activeElement?.closest("[data-analytics-banner]"))
    document
      .querySelector<HTMLElement>("[data-cookie-settings]")
      ?.focus({ preventScroll: true });
  returnFocus = null;
}

document.addEventListener("click", (event) => {
  if (!(event.target instanceof Element)) return;
  const settings = event.target.closest<HTMLElement>("[data-cookie-settings]");
  if (settings) {
    returnFocus = settings;
    const banner = document.querySelector<HTMLElement>(
      "[data-analytics-banner]",
    );
    if (banner) {
      banner.hidden = false;
      banner.focus({ preventScroll: true });
    }
    return;
  }
  const choice = event.target.closest<HTMLElement>("[data-analytics-choice]")
    ?.dataset.analyticsChoice;
  if (choice === "granted" || choice === "denied") {
    choose(choice);
    return;
  }
  const link = event.target.closest<HTMLAnchorElement>("a[href]");
  if (!link || !permitted()) return;
  const url = new URL(link.href, location.href);
  if (url.hostname === "play.google.com") {
    const position = link.dataset.analyticsPosition;
    track("play_store_click", {
      button_position: [
        "hero",
        "home",
        "pricing",
        "footer",
        "header",
        "mobile_menu",
      ].includes(position || "")
        ? position!
        : "other",
    });
  }
});

document.addEventListener("vocakeep:form-success", (event) => {
  const kind = (event as CustomEvent).detail?.kind;
  if (kind === "contact" || kind === "waitlist")
    track("form_success", { form_kind: kind });
});
document.addEventListener("astro:page-load", sync);
// Reconcile before rendering a cached/replaced body; all handlers are delegated.
window.addEventListener("pageshow", sync);
window.addEventListener("storage", (event) => {
  if (event.key !== storageKey && event.key !== null) return;
  memoryConsent = undefined;
  try {
    sessionStorage.removeItem(storageKey);
  } catch {
    /* Storage blocked. */
  }
  if (started && !permitted()) {
    stop();
    location.reload();
    return;
  }
  sync();
});
document.addEventListener("visibilitychange", () => {
  if (!document.hidden) sync();
});
// Expiry also applies to a page left open for longer than the saved consent.
setInterval(() => {
  if (started && !permitted()) {
    stop();
    location.reload();
  }
}, 60000);
sync();
