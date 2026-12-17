// @ts-check
import { defineConfig } from "astro/config";
import tailwindcss from "@tailwindcss/vite";
import starlight from "@astrojs/starlight";
import { languages, defaultLocale } from "./src/i18n/locales.ts";

export default defineConfig({
  site: process.env.SITE_URL || "https://osinek280.github.io",
  base: process.env.BASE_PATH || "/VocaKeepWebsite",
  trailingSlash: "always",
  integrations: [
    starlight({
      title: {
        en: "VocaKeep Guide",
        pl: "Poradnik VocaKeep",
        de: "VocaKeep-Anleitung",
        es: "Guía de VocaKeep",
        fr: "Guide VocaKeep",
        uk: "Посібник VocaKeep",
      },
      defaultLocale: "root",
      locales: Object.fromEntries(
        Object.entries(languages).map(([lang, label]) => [
          lang === defaultLocale ? "root" : lang,
          { label, lang },
        ]),
      ),
      favicon: "/favicon.svg",
      disable404Route: true,
      head: [
        { tag: "meta", attrs: { name: "robots", content: "noindex, follow" } },
      ],
      customCss: ["./src/styles/guide.css"],
      components: {
        Head: "./src/components/GuideHead.astro",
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
          translations: {
            pl: "Pierwsze kroki",
            de: "Erste Schritte",
            es: "Primeros pasos",
            fr: "Premiers pas",
            uk: "Перші кроки",
          },
          items: [
            {
              slug: "features",
              label: "👋 Welcome",
              translations: {
                pl: "👋 Witaj",
                de: "👋 Willkommen",
                es: "👋 Bienvenida",
                fr: "👋 Bienvenue",
                uk: "👋 Вітаємо",
              },
            },
            "features/setup",
          ],
        },
        {
          label: "Dictionary",
          translations: {
            pl: "Słownik",
            de: "Wörterbuch",
            es: "Diccionario",
            fr: "Dictionnaire",
            uk: "Словник",
          },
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
          translations: {
            pl: "Nauka",
            de: "Lernen",
            es: "Aprendizaje",
            fr: "Apprentissage",
            uk: "Навчання",
          },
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
          translations: {
            pl: "Postępy i nawyki",
            de: "Fortschritt und Routine",
            es: "Progreso y rutina",
            fr: "Progrès et habitudes",
            uk: "Прогрес і звички",
          },
          items: [
            "features/streaks",
            "features/statistics",
            "features/reminders",
          ],
        },
        {
          label: "Tools & data",
          translations: {
            pl: "Narzędzia i dane",
            de: "Werkzeuge und Daten",
            es: "Herramientas y datos",
            fr: "Outils et données",
            uk: "Інструменти й дані",
          },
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
