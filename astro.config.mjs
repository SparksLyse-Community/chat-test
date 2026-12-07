// @ts-check
import fs from "node:fs";
import path from "node:path";
import { defineConfig } from "astro/config";
import react from "@astrojs/react";
import tailwindcss from "@tailwindcss/vite";

/** @param {string[]} files */
function loadDotEnv(files) {
  /** @type {Record<string, string>} */
  const vars = {};
  for (const file of files) {
    const fullPath = path.resolve(process.cwd(), file);
    if (!fs.existsSync(fullPath)) continue;
    for (const rawLine of fs.readFileSync(fullPath, "utf8").split(/\r?\n/)) {
      const line = rawLine.trim();
      if (!line || line.startsWith("#")) continue;
      const eq = line.indexOf("=");
      if (eq === -1) continue;
      const key = line.slice(0, eq).trim().replace(/^export\s+/, "");
      let val = line.slice(eq + 1).trim();
      if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
        val = val.slice(1, -1);
      }
      vars[key] = val;
    }
  }
  return vars;
}

const dotEnv = loadDotEnv([".env", ".env.local"]);
const hfToken = (
  process.env["HF_TOKEN"] ||
  process.env["TOKEN-HUGGING_FACE_API_KEY"] ||
  dotEnv["HF_TOKEN"] ||
  dotEnv["TOKEN-HUGGING_FACE_API_KEY"] ||
  ""
).trim();
const upstreamSpaceUrl = (
  process.env["HF_SPACE_URL"] ||
  dotEnv["HF_SPACE_URL"] ||
  "https://electrolynx-sparkslyse-320m.hf.space"
).replace(/\/+$/, "");

const devProxyHeaders = hfToken
  ? { Authorization: /^Bearer\s+/i.test(hfToken) ? hfToken : `Bearer ${hfToken}` }
  : undefined;

export default defineConfig({
  site: "https://sparkslyse-community.github.io",
  base: process.env.BASE_PATH ?? "/",
  integrations: [react()],
  devToolbar: { enabled: false },
  vite: {
    plugins: [tailwindcss()],
    server: {
      // Proxy serveur local (/api -> HF Space) : le token reste côté Node et n'est jamais envoyé au navigateur.
      proxy: {
        "/api/gradio_api": {
          target: upstreamSpaceUrl,
          changeOrigin: true,
          rewrite: (p) => p.replace(/^\/api/, ""),
          headers: devProxyHeaders,
        },
      },
    },
    // Sans ça, Vite sert react-dom/client en CommonJS brut en dev et l'îlot ne s'hydrate pas.
    optimizeDeps: { include: ["react-dom/client"] },
  },
  server: { port: 4321 },
});
