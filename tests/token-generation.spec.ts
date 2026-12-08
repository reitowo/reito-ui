import { expect, test } from '@playwright/test';
import { copyFile, mkdir, mkdtemp, readFile, writeFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve, sep } from 'node:path';
import { spawnSync } from 'node:child_process';

for (const invalid of [
  'missing target',
  'alias cycle',
  'expression cycle',
  'namespace self-reference',
  'missing density scale',
]) {
  test(`token generator rejects ${invalid} before emitting CSS`, async () => {
    const root = await mkdtemp(join(tmpdir(), 'ring-token-validation-'));
    try {
      await mkdir(join(root, 'scripts'));
      await mkdir(join(root, 'packages/tokens/src'), { recursive: true });
      await copyFile('scripts/build-tokens.mjs', join(root, 'scripts/build-tokens.mjs'));
      const source = JSON.parse(await readFile('packages/tokens/src/tokens.json', 'utf8'));
      if (invalid === 'missing target')
        source.components.button.height.$value = '{foundation.missing}';
      if (invalid === 'missing density scale')
        delete source.density.compact['switch-height'].$extensions;
      if (invalid === 'alias cycle')
        source.components.button.height.$value = '{components.button.height}';
      if (invalid === 'expression cycle')
        source.components.menu['item-padding-y'].$extensions.ring.css =
          'calc({components.menu.item-padding-y})';
      if (invalid === 'namespace self-reference') {
        source.density.compact['switch-height'].$value = '{foundation.switch-height}';
      }
      await writeFile(join(root, 'packages/tokens/src/tokens.json'), JSON.stringify(source));
      const result = spawnSync(process.execPath, [join(root, 'scripts/build-tokens.mjs')], {
        encoding: 'utf8',
      });
      expect(result.status).not.toBe(0);
      expect(result.stderr).toContain(
        invalid === 'missing target'
          ? 'Invalid token reference'
          : invalid === 'namespace self-reference'
            ? 'Cyclic CSS token reference'
            : invalid === 'missing density scale'
              ? 'Density literal must declare scale'
              : 'Cyclic token reference',
      );
      expect(
        await readFile(join(root, 'packages/tokens/dist/tokens.css'), 'utf8').catch(() => null),
      ).toBeNull();
    } finally {
      // Only remove the temporary fixture this test just created.
      if (!resolve(root).startsWith(resolve(tmpdir()) + sep))
        throw new Error('Unexpected fixture path');
      await rm(root, { recursive: true, force: true });
    }
  });
}

test('CSS-only nested theme scopes preserve selected density and scaled component aliases', async ({
  page,
}) => {
  const css = await readFile('packages/tokens/dist/tokens.css', 'utf8');
  await page.setContent(
    `<style>${css}</style><main data-density="comfortable"><div data-theme="light"><div id="button" style="height:var(--rui-component-button-height)"></div><div id="page" style="padding:var(--rui-component-page-padding-y) var(--rui-component-page-padding-x)"></div><div id="switch" style="height:var(--rui-switch-height)"></div></div></main>`,
  );
  await expect(page.locator('#button')).toHaveCSS('height', '36px');
  await expect(page.locator('#page')).toHaveCSS('padding-left', '18px');
  await expect(page.locator('#switch')).toHaveCSS('height', '22px');
  await page.locator('main').evaluate((node) => {
    node.setAttribute('data-density', 'dense');
    node.style.setProperty('--rui-scale-size', '1.25');
  });
  await expect(page.locator('#button')).toHaveCSS('height', '30px');
  await expect(page.locator('#switch')).toHaveCSS('height', '20px');
});

test('embedded aliases in string expressions paint and remain live in nested theme scopes', async ({
  page,
}) => {
  const css = await readFile('packages/tokens/dist/tokens.css', 'utf8');
  await page.setContent(
    `<style>${css}</style><div data-theme="dark"><div id="dark" style="background:var(--rui-component-button-secondary-bg-rest)"></div><div data-theme="light" id="scope"><div id="light" style="background:var(--rui-component-button-secondary-bg-rest)"></div></div></div>`,
  );
  const paint = (id: string) =>
    page.locator(id).evaluate((node) => getComputedStyle(node).backgroundColor);
  const dark = await paint('#dark'),
    light = await paint('#light');
  expect(dark).not.toBe('rgba(0, 0, 0, 0)');
  expect(light).not.toBe('rgba(0, 0, 0, 0)');
  expect(dark).not.toBe(light);
  await page
    .locator('#scope')
    .evaluate((node) => node.style.setProperty('--rui-hover', 'rgb(255 0 0)'));
  const overridden = await paint('#light');
  expect(overridden).not.toBe(light);
  expect(overridden).not.toBe('rgba(0, 0, 0, 0)');
  expect(await paint('#dark')).toBe(dark);
});
