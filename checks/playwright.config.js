// Shivar app checks. Runs ONLY in demo mode (?demo=1) — never touches real retailers, orders or sheets.
const { defineConfig, devices } = require('@playwright/test');

module.exports = defineConfig({
  testDir: './tests',
  timeout: 60_000,
  retries: 1,                       // one retry absorbs a slow network blip
  reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    baseURL: process.env.SHIVAR_URL || 'https://retailer.nectarguard.in',
    screenshot: 'only-on-failure',
    trace: 'retain-on-failure',
    serviceWorkers: 'block',        // always test the newest files, not a cached copy
  },
  projects: [
    { name: 'android', use: { ...devices['Pixel 7'] } },
    { name: 'iphone',  use: { ...devices['iPhone 13'] } },
  ],
});
