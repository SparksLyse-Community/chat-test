import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

// Port 4321 : origine déjà autorisée par le CORS de chat.php.
export default defineConfig({
  base: process.env.BASE_PATH ?? "/",
  plugins: [react(), tailwindcss()],
  server: { port: 4321, strictPort: true },
  preview: { port: 4321, strictPort: true },
});
