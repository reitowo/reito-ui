import { createHash, randomUUID } from 'node:crypto';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { parseEnv } from 'node:util';
import catalog from '../../apps/lab/src/site/additional/catalog.json' with { type: 'json' };
import { previewDirectory } from './paths.ts';

const validSlug = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const official = 'https://www.affectui.com';

function references() {
  const slugs = new Set();
  for (const row of catalog.flatMap((family) => [family, ...(family.variants ?? [])])) {
    const source = row.sources.affect;
    if (!source) continue;
    const url = new URL(source.url);
    const match = /^\/(?:components|blocks|screens|illustrations|motion)\/([^/]+)\/?$/.exec(
      url.pathname,
    );
    if (url.origin !== official || !match || !validSlug.test(match[1]))
      throw new Error('Invalid AffectUI reference: ' + row.id);
    slugs.add(match[1]);
  }
  return [...slugs].sort();
}

async function fetchItem(slug, token) {
  const address = official + '/r/' + slug + '.json';
  // Never follow a redirect with the buyer's Authorization header.
  const response = await fetch(address, {
    redirect: 'error',
    cache: 'no-store',
    signal: AbortSignal.timeout(35000),
    headers: { Accept: 'application/json', Authorization: 'Bearer ' + token },
  });
  if (!response.ok) throw new Error(slug + ' · official registry HTTP ' + response.status);
  const item = await response.json();
  const source = item.files?.find(
    (file) => file.path?.split('/').at(-1) === slug + '.tsx',
  )?.content;
  if (item.name !== slug || typeof source !== 'string' || !source.trim())
    throw new Error('Missing component in registry response: ' + slug);
  const dependencies = new Set(
    [...source.matchAll(/['"]@\/components\/ui\/([a-z0-9-]+)['"]/g)].map((m) => m[1]),
  );
  for (const ref of item.registryDependencies ?? []) {
    const name = ref
      .replace(/^@affectui\//, '')
      .replace(/^https:\/\/www\.affectui\.com\/r\//, '')
      .replace(/\.json$/, '');
    if (!validSlug.test(name)) throw new Error('Unsupported registry dependency of ' + slug);
    dependencies.add(name);
  }
  return {
    source,
    dependencies: [...dependencies],
    sha256: createHash('sha256').update(source).digest('hex'),
  };
}

export async function downloadCurrent() {
  let token = process.env.AFFECTUI_TOKEN;
  if (!token) {
    try {
      token = parseEnv(
        await readFile(new URL('../../.env.local', import.meta.url), 'utf8'),
      ).AFFECTUI_TOKEN;
    } catch (error) {
      if (error.code !== 'ENOENT') throw error;
    }
  }
  if (!token)
    throw new Error('Set AFFECTUI_TOKEN in the terminal or .env.local to refresh AffectUI.');
  const id = randomUUID();
  const directory = path.join(previewDirectory(), 'versions', id);
  const sources = path.join(directory, 'sources');
  await mkdir(sources, { recursive: true });
  const targets = references();
  const downloaded = new Map();
  let queue = [...targets];
  while (queue.length) {
    const dependencies = new Set();
    // Limit concurrent requests to the publisher. Wait for a whole batch before starting the next one.
    for (let start = 0; start < queue.length; start += 4) {
      await Promise.all(
        queue.slice(start, start + 4).map(async (slug) => {
          const item = await fetchItem(slug, token);
          await writeFile(path.join(sources, slug + '.tsx'), item.source, 'utf8');
          downloaded.set(slug, item.sha256);
          for (const dependency of item.dependencies) dependencies.add(dependency);
        }),
      );
    }
    queue = [...dependencies].filter((slug) => !downloaded.has(slug));
  }
  const release = {
    id,
    fetchedAt: new Date().toISOString(),
    targets,
    sha256: Object.fromEntries([...downloaded].sort()),
  };
  await writeFile(path.join(directory, 'release.json'), JSON.stringify(release, null, 2) + '\n');
  return { directory, release };
}
