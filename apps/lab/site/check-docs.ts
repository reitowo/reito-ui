import assert from 'node:assert/strict';
import { llmsFull, llmsIndex, loadDocs } from './docs-pipeline.ts';
import { publishedStoryExamples } from '../src/examples/manifest.ts';
import { designSystemPages } from '../src/site/design-system-pages.ts';

const urls = {
  site: 'https://ringkits.github.io/ui',
  storybook: 'https://ringkits.github.io/ui/storybook',
};
const data = loadDocs();
const slugs = new Set(data.pages.map((page) => page.slug));
for (const page of data.pages) {
  const component = page.component;
  if (!component) continue;
  assert.ok(component.demoCode.trim(), `missing live demo source for ${page.slug}`);
  const selected = publishedStoryExamples[component.id];
  const names = component.examples.examples.map(({ name }) => name);
  assert.ok(names.length > 0, `missing public examples for ${page.slug}`);
  assert.equal(new Set(names).size, names.length, `duplicate examples for ${page.slug}`);
  if (selected) assert.deepEqual(names, selected, `public example selection for ${page.slug}`);
  else if (!component.examples.curated) {
    assert.ok(
      names.length >= component.stories - 1 && names.length <= component.stories,
      `example inventory for ${page.slug}`,
    );
  }
  assert.ok(component.stories > 0, `missing examples for ${page.slug}`);
  assert.ok(component.api.components.length > 0, `missing public API for ${page.slug}`);
}
for (const slug of [
  'introduction',
  'installation',
  'getting-started',
  'theming',
  'ai',
  'composition',
  'components/button',
  ...designSystemPages.map(({ slug }) => slug),
]) {
  assert.ok(slugs.has(slug), `missing docs page ${slug}`);
}
// Discovery taxonomy and technical package boundaries are separate contracts.
const components = data.pages.filter((page) => page.component);
const assignments = data.sections
  .filter((section) => section.collection)
  .flatMap((section) => section.slugs);
assert.equal(assignments.length, components.length, 'every component must be assigned');
assert.equal(
  new Set(assignments).size,
  components.length,
  'component categories must not duplicate pages',
);
for (const collection of data.collections) {
  const members = components.filter((page) => page.component!.collection === collection.id);
  assert.equal(collection.count, members.length, 'collection count drift: ' + collection.id);
  assert.equal(
    collection.categories.reduce((count, item) => count + item.count, 0),
    members.length,
  );
  for (const page of members)
    assert.ok(collection.categories.some((item) => item.id === page.component!.category));
}
const index = llmsIndex(data, urls);
assert.match(index, /# Ring UI/);
assert.match(index, /\/docs\/installation\.md/);
assert.match(index, /\/docs\/components\/button\.md/);
const full = llmsFull(data, urls);
assert.match(full, /# 安装/);
assert.doesNotMatch(full, /127\.0\.0\.1:6006/);
console.log(`docs site: ${data.pages.length} pages, ${data.sections.length} sections`);
