export const site = {
  name: "VocaKeep",
  email: "support@vocakeep.com",
};

// Keep all external navigation destinations here, including email links.
export const externalLinks = {
  playStore: "https://play.google.com/store",
  contact: `mailto:${site.email}`,
} as const;

export const documentLinks = [
  { href: "/privacy-policy/", label: "Privacy Policy" },
  { href: "/terms-of-service/", label: "Terms of Service" },
] as const;

export const navigationLinks = [
  { href: "/pricing/", label: "Pricing" },
  { href: "/features/", label: "Features" },
  { href: "/ios-waitlist/", label: "iOS" },
] as const;
