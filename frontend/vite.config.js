import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

// Tailwind CSS v4 is wired up through the official Vite plugin (the same
// approach used in the class-11 training repo). There is no tailwind.config.js
// and no PostCSS file in v4 — configuration lives in src/index.css instead.
export default defineConfig({
  plugins: [react(), tailwindcss()],
});
