import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { VitePWA } from "vite-plugin-pwa";

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: "autoUpdate",
      includeAssets: ["pos-icon.svg"],
      manifest: {
        name: "Counter Offline POS",
        short_name: "Counter",
        description: "A fast, offline-first point of sale for small shops.",
        theme_color: "#123c33",
        background_color: "#f5f6f2",
        display: "standalone",
        orientation: "portrait",
        start_url: "/",
        icons: [{ src: "/pos-icon.svg", sizes: "any", type: "image/svg+xml", purpose: "any maskable" }]
      },
      workbox: {
        globPatterns: ["**/*.{js,css,html,svg,ico,png,woff2}"],
        navigateFallback: "/index.html"
      }
    })
  ]
});
