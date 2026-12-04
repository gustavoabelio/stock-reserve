import { defineConfig } from "@playwright/test";

try {
  process.loadEnvFile("../.env");
} catch (error) {
  if (error.code !== "ENOENT") throw error;
}
export default defineConfig({
  testDir: "./tests",
  workers: 1,
  timeout: 90000,
  use: {
    actionTimeout: 15000,
    baseURL:
      process.env.E2E_BASE_URL ||
      `http://127.0.0.1:${process.env.PORT || 8080}`,
    trace: "retain-on-failure",
  },
});
