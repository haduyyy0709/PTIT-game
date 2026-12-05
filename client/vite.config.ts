import { defineConfig } from "vite";

export default defineConfig({
  build: {
    // Three.js alone is ~550 kB minified (~140 kB gzip).
    chunkSizeWarningLimit: 700,
  },
});
