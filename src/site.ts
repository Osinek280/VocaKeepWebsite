export const withBase = (path: string) =>
  `${import.meta.env.BASE_URL.replace(/\/$/, "")}/${path.replace(/^\//, "")}`;

export const site = {
  name: "VocaKeep",
  email: "contact@vocakeep.com",
};

// Replace sample identity and verify proposed retention settings before publication.
export const legal = {
  draft: true,
  operator: "Example Vocabulary Studio sp. z o.o.",
  address: "ul. Przykładowa 00, 00-000 Warsaw, Poland",
  registration: "KRS 0000000000 · NIP 0000000000",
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
  analyticsCookies:
    "https://support.google.com/analytics/answer/11397207?hl=en",
  mlKitData: "https://developers.google.com/ml-kit/android-data-disclosure",
  playRefunds: "https://support.google.com/googleplay/answer/2479637?hl=en",
  dataAuthority: "https://uodo.gov.pl/en",
  playStore: "https://play.google.com/store",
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
