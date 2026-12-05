import { defineConfig } from "vite";

// The game is served from GitHub Pages project site: https://<user>.github.io/Poe/
// The build and preview use /Poe/ so the built dist/ matches the Pages URL.
// Dev server runs at the root so local URLs stay short.
export default defineConfig(({ command, isPreview }) => ({
  base: command === "build" || isPreview ? "/Poe/" : "/",
  build: {
    outDir: "dist",
    emptyOutDir: true,
  },
}));
