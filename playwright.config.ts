import { defineConfig } from '@playwright/test';
import compositionConfig from './playwright.composition.config';

const reuseExistingServer = !process.env.CI;
const built = Boolean(process.env.CI || process.env.RING_TEST_BUILT);

export default defineConfig({
  testDir: './tests',
  testIgnore: compositionConfig.testMatch,
  timeout: 45_000,
  workers: 2,
  reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    baseURL: 'http://127.0.0.1:5173',
    channel:
      process.env.RING_BROWSER_CHANNEL || (process.platform === 'win32' ? 'msedge' : undefined),
    headless: true,
    viewport: { width: 1440, height: 1000 },
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
  webServer: [
    {
      command: built ? 'npm exec -- vite preview apps/lab --host 127.0.0.1 --port 5173 --strictPort' : 'npm run dev',
      env: { VITE_STORYBOOK_URL: 'http://127.0.0.1:6007' },
      url: 'http://127.0.0.1:5173',
      reuseExistingServer,
      timeout: 60_000,
    },
    {
      command: built ? 'npm exec -- vite preview apps/workbench --host 127.0.0.1 --port 5175 --strictPort' : 'npm run dev:workbench',
      url: 'http://127.0.0.1:5175',
      reuseExistingServer,
      timeout: 60_000,
    },
    {
      command:
        'npm exec -- vite preview apps/storybook --outDir storybook-static --host 127.0.0.1 --port 6007 --strictPort',
      url: 'http://127.0.0.1:6007/iframe.html',
      reuseExistingServer,
      timeout: 30_000,
    },
  ],
});
