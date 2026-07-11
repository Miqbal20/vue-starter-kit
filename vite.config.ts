import { fileURLToPath, URL } from "node:url";

import tailwindcss from "@tailwindcss/vite";
import vue from "@vitejs/plugin-vue";
import { defineConfig } from "vitest/config";

export default defineConfig({
  plugins: [vue(), tailwindcss()],
  resolve: {
    alias: {
      "@": fileURLToPath(new URL("./src", import.meta.url)),
    },
  },
  server: {
    port: 5173,
  },
  test: {
    environment: "jsdom",
    environmentOptions: {
      // api-client.ts redirects to "/login" on a 401 unless already there.
      // Defaulting the test URL there keeps that branch a no-op for tests
      // that merely trigger a 401 incidentally; the redirect itself is
      // covered explicitly in api-client.spec.ts by stubbing a different path.
      jsdom: { url: "http://localhost:3000/login" },
    },
    globals: true,
    setupFiles: ["./src/test/setup.ts"],
  },
});
