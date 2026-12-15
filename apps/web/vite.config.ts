import { resolve } from "node:path";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import { VitePWA } from "vite-plugin-pwa";
import { voltContent } from "./plugins/volt-content.ts";

const appRoot = import.meta.dirname;
const contentDir = resolve(appRoot, "../../content");
const outDir = resolve(appRoot, "dist");

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    voltContent({ contentDir, outDir }),
    VitePWA({
      registerType: "autoUpdate",
      includeAssets: ["favicon.svg", "apple-touch-icon.png"],
      manifest: {
        name: "Volt — Learn by doing",
        short_name: "Volt",
        description: "Free, open-source, interactive CBSE learning for maths and science.",
        theme_color: "#0e1b2c",
        background_color: "#f7f5ef",
        display: "standalone",
        start_url: "/",
        icons: [
          { src: "/icons/pwa-192.png", sizes: "192x192", type: "image/png" },
          { src: "/icons/pwa-512.png", sizes: "512x512", type: "image/png" },
          { src: "/icons/pwa-512-maskable.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
        ],
      },
      workbox: {
        globPatterns: ["**/*.{js,css,html,ico,png,svg,woff2,json}"],
        navigateFallback: "/index.html",
        cleanupOutdatedCaches: true,
      },
    }),
  ],
  resolve: {
    alias: {
      "@": resolve(appRoot, "src"),
    },
  },
  server: {
    port: 5173,
  },
  build: {
    outDir,
    target: "es2022",
  },
});
