import { defineConfig } from '@playwright/test'

const PORT = 4173

// The two end-to-end paths (ADR 0007) at a phone and a desktop viewport, against the production build.
export default defineConfig({
  testDir: 'e2e',
  testMatch: '*.e2e.ts',
  // A full run waits for every chat message to fade in, one after another.
  timeout: 120_000,
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? 'github' : 'list',
  use: {
    baseURL: `http://localhost:${PORT}`,
    browserName: 'chromium',
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
  projects: [
    { name: 'mobile', use: { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true } },
    // Wider than the 64rem breakpoint, so the desktop layout (DEN-19) is what gets played.
    { name: 'desktop', use: { viewport: { width: 1280, height: 800 } } },
  ],
  webServer: {
    command: `npm run build && npm run preview -- --port ${PORT} --strictPort`,
    url: `http://localhost:${PORT}`,
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
  },
})
