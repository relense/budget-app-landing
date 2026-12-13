import { defineConfig } from "astro/config";
import tailwindcss from "@tailwindcss/vite";
import sitemap from "@astrojs/sitemap";

export default defineConfig({
  site: "https://otterbond.app",
  output: "static",
  // The pricing pages were removed when Otterbond became free (2026-12-13). The host (Render) doesn't
  // read _redirects and kept serving the old /pricing/ file, so build a redirect page over that path.
  redirects: {
    "/pricing": "/",
    "/pt-pt/pricing": "/pt-pt/",
  },
  i18n: {
    defaultLocale: "en",
    locales: ["en", { path: "pt-pt", codes: ["pt-PT"] }],
    routing: {
      prefixDefaultLocale: false,
    },
  },
  integrations: [
    sitemap({
      i18n: {
        defaultLocale: "en",
        locales: {
          en: "en",
          "pt-pt": "pt-PT",
        },
      },
    }),
  ],
  vite: {
    plugins: [tailwindcss()],
  },
});
