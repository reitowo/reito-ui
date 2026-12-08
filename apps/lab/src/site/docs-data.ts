import rawDocs from 'virtual:ring-docs';

export const docs = rawDocs;
export const pages = new Map(docs.pages.map((page) => [page.slug, page]));

const guideSlugs = docs.sections
  .filter((section) => !section.collection)
  .flatMap((section) => section.slugs);

export const componentCategories = docs.sections.flatMap(({ title, collection, category, slugs }) => {
  if (!collection || !category) return [];
  const categoryMeta = docs.collections
    .find((item) => item.id === collection)
    ?.categories.find((item) => item.id === category);
  const items = slugs.map((slug) => pages.get(slug)!).filter((page) => Boolean(page?.component));
  return items.length
    ? [{ title, description: categoryMeta?.description ?? '', collection, category, items }]
    : [];
});

export const componentPages = componentCategories.flatMap((category) => category.items);
export const order = [...guideSlugs, ...componentPages.map((page) => page.slug)];

export const directoryHref = (collection: string, category?: string) => {
  const params = new URLSearchParams();
  if (collection !== 'components') params.set('collection', collection);
  if (category && category !== collection) params.set('category', category);
  return `docs/components${params.size ? `?${params}` : ''}`;
};
