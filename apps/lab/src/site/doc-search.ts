import type { DocSummary } from './docs-types';

const normalize = (value: string) =>
  value
    .normalize('NFKC')
    .toLocaleLowerCase()
    .replace(/[\s_\-/]+/g, '');

/** Public API names, readable titles, Chinese descriptions and canonical ids share one index. */
export function matchesDoc(page: DocSummary, query: string) {
  const needle = normalize(query.trim());
  if (!needle) return true;
  const component = page.component;
  return [
    page.title,
    page.description,
    page.slug,
    component?.name,
    component?.id,
    component?.categoryName,
    component?.collectionName,
  ].some((value) => value && normalize(value).includes(needle));
}
