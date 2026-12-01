// @ts-check
import { defineConfig } from "astro/config";
import react from "@astrojs/react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  site: "https://sparkslyse-community.github.io",
  base: process.env.BASE_PATH ?? "/",
  integrations: [react()],
  devToolbar: { enabled: false },
  vite: {
    plugins: [tailwindcss()],
    // Sans ça, Vite sert react-dom/client en CommonJS brut en dev et l'îlot ne s'hydrate pas.
    optimizeDeps: { include: ["react-dom/client"] },
  },
  // Port 4321 : origine déjà autorisée par le CORS de chat.php.
  server: { port: 4321 },
});
