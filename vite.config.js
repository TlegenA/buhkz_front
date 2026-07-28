import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import path from "path";

const routes = ["calendar", "calculator", "ip", "payroll", "rates", "benefits", "about", "privacy", "terms"];
const input = Object.fromEntries([
  ["index", path.resolve(__dirname, "index.html")],
  ...routes.map((route) => [route, path.resolve(__dirname, route, "index.html")]),
]);

export default defineConfig({
  plugins: [react()],
  build: {
    rollupOptions: { input },
  },
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  server: {
    proxy: {
      "/api": "https://buhkzbackend-production.up.railway.app",
    },
  },
  define: {
    "process.env": {},
  },
});