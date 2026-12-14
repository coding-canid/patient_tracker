import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// When you add a backend, requests to /api will be proxied to it in dev.
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      "/api": "http://localhost:8000",
    },
  },
});
