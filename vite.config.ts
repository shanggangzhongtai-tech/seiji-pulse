import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import netlify from "@netlify/vite-plugin";

const isGitHubPages = process.env.GITHUB_PAGES === "true";

export default defineConfig({
  base: isGitHubPages ? "/seiji-pulse/" : "/",
  plugins: isGitHubPages ? [react()] : [react(), netlify()],
  build: {
    outDir: "dist",
  },
});
