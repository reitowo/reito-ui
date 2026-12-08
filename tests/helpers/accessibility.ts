import type { Page } from '@playwright/test';
import { readFileSync } from 'node:fs';
import type { RunOptions } from 'axe-core';
import { axeViolations } from '../axe-scan';

/** Serialize manual scans with Storybook's automatic accessibility scan. */
export async function scanAccessibility(page: Page, options: RunOptions) {
  await page.addScriptTag({ content: readFileSync('node_modules/axe-core/axe.min.js', 'utf8') });
  return axeViolations(page, options, { waitTimeoutMs: 10_000 });
}
