import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import galleryPlugin from "./plugins/galleryPlugin.js";

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), galleryPlugin()],
});
