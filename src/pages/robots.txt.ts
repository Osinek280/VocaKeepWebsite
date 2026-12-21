import type { APIRoute } from "astro";
import { isProductionIndexing } from "../seo";

export const GET: APIRoute = ({ site }) => {
  const enabled =
    import.meta.env.PROD &&
    isProductionIndexing(site, import.meta.env.INDEX_SITE === "true");
  // Crawlers must be allowed to read staging HTML to see its noindex tags.
  const sitemap = enabled
    ? `Sitemap: ${new URL("sitemap-index.xml", new URL(import.meta.env.BASE_URL, site)).href}\n`
    : "";
  return new Response(`User-agent: *\nAllow: /\n${sitemap}`, {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
};
