import { defineConfig } from '@playwright/test';
import baseConfig from './playwright.config';

export default defineConfig({
  ...baseConfig,
  retries: 1,
  expect: { timeout: 10_000 },
  reporter: 'list',
});
