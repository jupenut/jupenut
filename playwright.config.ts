import { defineConfig, devices } from '@playwright/test';

// Two servers: the built app exactly as it's published, and the development
// server, which also serves the import harness used to replay clipboard samples.
export default defineConfig({
  testDir: 'tests/browser',
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [['github'], ['list']] : 'list',
  use: {
    trace: 'retain-on-failure',
  },
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
    { name: 'firefox', use: { ...devices['Desktop Firefox'] } },
    { name: 'webkit', use: { ...devices['Desktop Safari'] } },
  ],
  webServer: [
    {
      command: 'npx vite preview --port 4173 --strictPort',
      url: 'http://localhost:4173/',
      reuseExistingServer: !process.env.CI,
    },
    {
      command: 'npx vite --port 5173 --strictPort',
      url: 'http://localhost:5173/tests/browser/harness.html',
      reuseExistingServer: !process.env.CI,
    },
  ],
});
