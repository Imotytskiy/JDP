import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: "./tests",
  use: {
    baseURL: "http://127.0.0.1:4321",
    launchOptions: { executablePath: process.env.CHROME_PATH },
  },
  webServer: {
    command: "python3 -m http.server 4321 --bind 127.0.0.1",
    url: "http://127.0.0.1:4321",
  },
});
