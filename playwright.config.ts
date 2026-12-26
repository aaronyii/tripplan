import { defineConfig } from "@playwright/test";

const baseURL = "http://127.0.0.1:3191";
export default defineConfig({
  testDir: "./tests",
  use: { baseURL },
  webServer: {
    command: "node node_modules/next/dist/bin/next start -H 127.0.0.1 -p 3191",
    url: baseURL,
  },
});
