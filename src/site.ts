export const withBase = (path: string) =>
  `${import.meta.env.BASE_URL.replace(/\/$/, "")}/${path.replace(/^\//, "")}`;

export const site = {
  name: "VocaKeep",
  email: "support@vocakeep.com",
};

// Keep all external navigation destinations here, including email links.
export const externalLinks = {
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
