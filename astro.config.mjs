// @ts-check
import { defineConfig } from "astro/config";
import tailwindcss from "@tailwindcss/vite";
import starlight from "@astrojs/starlight";

export default defineConfig({
  site: process.env.SITE_URL || "https://osinek280.github.io",
  base: process.env.BASE_PATH || "/VocaKeepWebsite",
  trailingSlash: "always",
  integrations: [
    starlight({
      title: "VocaKeep Guide",
      favicon: "/favicon.svg",
      disable404Route: true,
      head: [
        { tag: "meta", attrs: { name: "robots", content: "noindex, follow" } },
      ],
      customCss: ["./src/styles/guide.css"],
      components: {
        Header: "./src/components/GuideHeader.astro",
        ThemeSelect: "./src/components/GuideThemeSelect.astro",
        Sidebar: "./src/components/GuideSidebar.astro",
        PageSidebar: "./src/components/GuideOutline.astro",
        PageTitle: "./src/components/GuideTitle.astro",
        Footer: "@astrojs/starlight/components/Pagination.astro",
      },
      sidebar: [
        {
          label: "Getting started",
          items: [{ slug: "features", label: "👋 Welcome" }, "features/setup"],
        },
        {
          label: "Dictionary",
          items: [
            "features/entries",
            "features/contexts",
            "features/organise",
            "features/sharing",
            "features/packs",
          ],
        },
        {
          label: "Learning",
          items: [
            "features/modes",
            "features/exercises",
            "features/answers",
            "features/spaced-repetition",
            "features/focused-learning",
            "features/practice",
          ],
        },
        {
          label: "Progress & routine",
          items: [
            "features/streaks",
            "features/statistics",
            "features/reminders",
          ],
        },
        {
          label: "Tools & data",
          items: [
            "features/translation",
            "features/import",
            "features/export",
            "features/privacy",
          ],
        },
      ],
    }),
  ],
  vite: {
    plugins: [tailwindcss()],
  },
});
