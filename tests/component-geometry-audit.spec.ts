import { test, expect } from '@playwright/test';
import { writeFileSync } from 'node:fs';
for (const theme of ['dark', 'light'])
  for (const density of ['compact', 'comfortable']) {
    test(`shared control geometry in unified docs: ${theme}/${density}`, async ({
      page,
    }) => {
      test.setTimeout(120_000);
      await page.addInitScript(
        ({ theme, density }) => {
          localStorage.setItem('ring-theme', theme);
          localStorage.setItem('ring-density', density);
        },
        { theme, density },
      );
      const height = density === 'compact' ? '32px' : '36px';
      const records: unknown[] = [];
      for (const id of [
        'button',
        'input',
        'select',
        'toggle',
        'toggle-group',
        'tabs',
        'menubar',
      ]) {
        await page.goto(`/docs/components/${id}`);
        const preview = page.getByTestId('site-component-preview').locator('.site-preview-stage');
        await expect(preview.locator(':scope > *').first()).toBeVisible();
        records.push({
          id,
          controls: await preview
            .locator('[data-slot]')
            .evaluateAll((nodes) =>
              nodes
                .filter((node) =>
                  [
                    'button',
                    'input',
                    'select-trigger',
                    'toggle',
                    'toggle-group-item',
                    'tabs-trigger',
                    'menubar-trigger',
                  ].includes(node.getAttribute('data-slot') ?? ''),
                )
                .map((node) => ({
                  slot: node.getAttribute('data-slot'),
                  height: getComputedStyle(node).height,
                })),
            ),
        });
        if (id === 'button')
          await expect(preview.getByRole('button', { name: '保存更改', exact: true })).toHaveCSS(
            'height',
            height,
          );
        if (id === 'toggle')
          await expect(preview.locator('[data-slot=toggle]').first()).toHaveCSS('height', height);
        if (id === 'select')
          await expect(
            preview.getByRole('combobox', { name: '选择执行位置', exact: true }),
          ).toHaveCSS('height', height);
      }
      writeFileSync(
        `.logs/component-geometry-${theme}-${density}.json`,
        JSON.stringify(records, null, 2),
      );
    });
  }
