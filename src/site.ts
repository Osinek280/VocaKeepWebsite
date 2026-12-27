export const withBase = (path: string) =>
  `${import.meta.env.BASE_URL.replace(/\/$/, "")}/${path.replace(/^\//, "")}`;

export const site = {
  name: "VocaKeep",
  email: "contact@vocakeep.com",
};

// Shared identity and retention commitments for the website and Android app.
export const legal = {
  operator: "Norbert Osiński On-Tech",
  address: "ul. Wypoczynkowa 14, 42-480 Poręba, Polska",
  registration: "NIP 8781715599 · CEIDG",
  phone: "+48 575 642 010",
  retention: {
    support: "12 months",
    posthog: "12 months",
    gaEvents: "2 months",
    gaCookies: "2 years",
    cookieChoice: "6 months",
  },
} as const;

// Keep all external navigation destinations here, including email links.
export const externalLinks = {
  githubPrivacy:
    "https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement",
  googlePrivacy: "https://policies.google.com/privacy",
  posthogPrivacy: "https://posthog.com/privacy",
  seohostPrivacy: "https://seohost.pl/polityka-prywatnosci",
  brevoPrivacy: "https://www.brevo.com/legal/privacypolicy/",
  privacyContact: "mailto:privacy@vocakeep.com",
  analyticsCookies:
    "https://support.google.com/analytics/answer/11397207?hl=en",
  mlKitData: "https://developers.google.com/ml-kit/android-data-disclosure",
  playRefunds: "https://support.google.com/googleplay/answer/2479637?hl=en",
  dataAuthority: "https://uodo.gov.pl/en",
  playStore:
    "https://play.google.com/store/apps/details?id=com.ontech.vocakeep",
  subscriptions: "https://play.google.com/store/account/subscriptions",
  contact: `mailto:${site.email}`,
} as const;

export const documentLinks = [
  { href: withBase("/privacy-policy/"), label: "Privacy Policy" },
  { href: withBase("/terms-of-service/"), label: "Terms of Service" },
] as const;

export const navigationLinks = [
  { href: withBase("/pricing/"), label: "Pricing" },
  { href: withBase("/features/"), label: "Features" },
  { href: withBase("/ios-waitlist/"), label: "iOS" },
] as const;

// Published website prices. Google Play confirms the user's final local offer.
export const planPrices = {
  monthly: { USD: 4.99, PLN: 24.99 },
  yearly: { USD: 49.99, PLN: 249.99 },
  lifetime: { USD: 149.99, PLN: 749.99 },
} as const;
