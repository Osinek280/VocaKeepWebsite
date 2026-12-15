// @ts-check
import { defineConfig } from "astro/config";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  site: process.env.SITE_URL || "https://osinek280.github.io",
  base: process.env.BASE_PATH || "/VocaKeepWebsite",
  trailingSlash: "always",
  vite: {
    plugins: [tailwindcss()],
  },
});
