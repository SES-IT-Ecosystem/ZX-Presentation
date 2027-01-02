import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import { readFileSync } from "fs";
import path from "path";

// https://vitejs.dev/config/
export default defineConfig(({ isSsrBuild }) => ({
  // The server build only exists to turn pages into HTML (scripts/prerender.mjs).
  build: { copyPublicDir: !isSsrBuild },
  ssr: { noExternal: true },
  server: {
    host: "::",
    port: 8080,
    hmr: {
      overlay: false,
    },
    watch: {
      ignored: ["**/*.mp4", "**/*.pptx"],
    },
  },
  plugins: [
    react(),
    {
      // The PHP API fills its database from this file the first time it runs.
      name: "listings-seed",
      apply: "build",
      generateBundle() {
        this.emitFile({
          type: "asset",
          fileName: "api/seed-listings.json",
          source: readFileSync(
            path.resolve(__dirname, "src/data/listings.json"),
            "utf8"
          ),
        });
      },
    },
  ],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
}));
