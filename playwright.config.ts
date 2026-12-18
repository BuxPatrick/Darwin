import { defineConfig } from "@playwright/test";
export default defineConfig({
  testDir: "e2e",
  use: {
    baseURL: "http://127.0.0.1:5174",
    browserName: "chromium",
    viewport: { width: 1440, height: 980 },
  },
  webServer: {
    command: "npm run dev",
    url: "http://127.0.0.1:5174",
    reuseExistingServer: !process.env.CI,
    env: {
      VITE_FIREBASE_API_KEY: "test-firebase-key",
      VITE_FIREBASE_AUTH_DOMAIN: "darwin-test.firebaseapp.com",
      VITE_FIREBASE_PROJECT_ID: "darwin-test",
      VITE_FIREBASE_APP_ID: "test-app",
    },
  },
});
