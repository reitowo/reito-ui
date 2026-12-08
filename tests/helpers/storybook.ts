import { expect, type Page } from '@playwright/test';

type StoryArgs = Record<string, string | number | boolean>;
type StoryPreview = {
  currentRender?: { id: string; phase: string };
  storyStoreValue?: { args: { get(id: string): StoryArgs } };
};

/** The manager can accept an update while the preview is still running its initial accessibility pass. */
export async function expectStoryArgs(page: Page, expected: StoryArgs = {}) {
  const body = new URL(page.url()).pathname.endsWith('/iframe.html')
    ? page.locator('body')
    : page.frameLocator('#storybook-preview-iframe').locator('body');
  await expect
    .poll(
      () =>
        body.evaluate((_, expected) => {
          const preview = (window as Window & { __STORYBOOK_PREVIEW__?: StoryPreview })
            .__STORYBOOK_PREVIEW__;
          const render = preview?.currentRender;
          if (render?.phase !== 'finished') return false;
          const args = preview?.storyStoreValue?.args.get(render.id);
          return !!args && Object.entries(expected).every(([key, value]) => args[key] === value);
        }, expected),
      { timeout: 20_000 },
    )
    .toBe(true);
}

export async function setStorySwitch(page: Page, name: string, checked: boolean) {
  await expectStoryArgs(page, { [name]: !checked });
  await page.locator(`label[for="control-${name}"]`).click();
  await expectStoryArgs(page, { [name]: checked });
  await expect(page.getByRole('switch', { name, exact: true })).toBeChecked({ checked });
}
