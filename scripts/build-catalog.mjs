import { readFile, readdir, writeFile } from 'node:fs/promises';
import ts from 'typescript';
import path from 'node:path';
import { format, resolveConfig } from 'prettier';
import { toId } from 'storybook/internal/csf';
import './check-storybook-names.mjs';

const parse = (file, text) =>
  ts.createSourceFile(file, text, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
function unwrap(node) {
  while (
    node &&
    (ts.isSatisfiesExpression(node) ||
      ts.isAsExpression(node) ||
      ts.isParenthesizedExpression(node))
  )
    node = node.expression;
  return node;
}
function variable(source, name) {
  let found;
  function visit(node) {
    if (ts.isVariableDeclaration(node) && node.name.getText(source) === name)
      found = unwrap(node.initializer);
    else ts.forEachChild(node, visit);
  }
  visit(source);
  return found;
}
const property = (object, name) =>
  object?.properties?.find((p) => p.name?.getText().replace(/['"]/g, '') === name)?.initializer;
const string = (node) => (node && ts.isStringLiteral(node) ? node.text : undefined);
const stories = [];
for (const layer of ['basic', 'complex', 'content']) {
  for (const file of await readdir(`apps/storybook/stories/${layer}`)) {
    if (!file.endsWith('.stories.tsx')) continue;
    const path = `apps/storybook/stories/${layer}/${file}`;
    const source = parse(path, await readFile(path, 'utf8'));
    const title = string(property(variable(source, 'meta'), 'title'));
    if (!title) throw new Error(`Missing literal Storybook title in ${path}`);
    const exports = source.statements
      .filter(
        (s) =>
          ts.isVariableStatement(s) &&
          s.modifiers?.some((m) => m.kind === ts.SyntaxKind.ExportKeyword),
      )
      .flatMap((s) => Array.from(s.declarationList.declarations, (declaration) => {
        const name = declaration.name.getText(source);
        const title = string(property(unwrap(declaration.initializer), 'name'));
        const line = source.getLineAndCharacterOfPosition(s.getStart(source)).line + 1;
        if (!title) throw new Error(`Missing example title: ${path}/${name}`);
        return { name, title, line };
      }));
    const byName = new Map(exports.map((example) => [example.name, example]));
    const isComparison = (name) => /总览|对比/.test(byName.get(name)?.title || '');
    const primary =
      ['Playground', 'Default', 'Guidelines', 'Overview', 'Interactive'].find(
        (name) => byName.has(name) && !isComparison(name),
      ) ||
      exports.find(({ name }) => !isComparison(name))?.name ||
      exports[0]?.name;
    if (!primary) throw new Error(`No stories in ${path}`);
    const stableId = string(property(variable(source, 'meta'), 'id')) || title;
    stories.push({
      layer,
      title,
      id: toId(stableId, primary),
      file: path,
      examples: exports,
    });
  }
}
const entries = [];
const examplesIndex = {};
for (const layer of ['basic', 'complex', 'content']) {
  const file = `packages/ui/src/${layer}/catalog.tsx`;
  const source = parse(file, await readFile(file, 'utf8'));
  const array = variable(source, `${layer}Catalog`);
  if (!array || !ts.isArrayLiteralExpression(array)) throw new Error(`Missing catalog in ${file}`);
  for (const entry of array.elements) {
    const id = string(property(entry, 'id')),
      name = string(property(entry, 'name'));
    const description = string(property(entry, 'description'));
    const component = property(entry, 'component');
    if (!id || !name || !component) throw new Error(`Incomplete entry in ${file}`);
    const explicitModule = string(property(component, 'module'));
    const demo = ts.isIdentifier(component)
      ? component.text
      : string(property(component, 'exportName'));
    if (
      !demo ||
      !/^[\w$]+$/.test(demo) ||
      (!ts.isIdentifier(component) && !explicitModule?.startsWith('./'))
    )
      throw new Error(`Demo must reference an exported identifier or a sibling module: ${id}`);
    const family = id === 'sources' ? 'Sources' : name.split('/')[0].trim();
    const normalized = (value) => value.replace(/[^\p{L}\p{N}]/gu, '').toLowerCase();
    const english = (value) =>
      value
        .match(/^[a-zA-Z ]+/)?.[0]
        .replaceAll(' ', '')
        .toLowerCase();
    const matches = stories.filter(
      (story) =>
        story.layer === layer &&
        (normalized(story.title.split('/')[1]) === normalized(family) ||
          english(story.title.split('/')[1]) === english(family)),
    );
    if (matches.length !== 1)
      throw new Error(`${layer}/${id}: expected one story family; found ${matches.length}`);
    const story = matches[0];
    examplesIndex[id] = { file: story.file, examples: story.examples };
    const binding = explicitModule
      ? { specifier: explicitModule, name: demo }
      : source.statements.filter(ts.isImportDeclaration).flatMap((node) => {
          const names = node.importClause?.namedBindings;
          return names && ts.isNamedImports(names) && ts.isStringLiteral(node.moduleSpecifier)
            ? names.elements
                .filter((name) => name.name.text === demo)
                .map((name) => ({
                  specifier: node.moduleSpecifier.text,
                  name: name.propertyName?.text ?? name.name.text,
                }))
            : [];
        })[0];
    let demoFile = file,
      demoExport = demo;
    if (binding?.specifier.startsWith('.')) {
      const stem = path.posix
        .join(path.posix.dirname(file), binding.specifier)
        .replace(/\.(?:js|tsx?)$/, '');
      const candidates = [`${stem}.tsx`, `${stem}.ts`, `${stem}/index.tsx`, `${stem}/index.ts`];
      const checks = await Promise.all(
        candidates.map((candidate) =>
          readFile(candidate, 'utf8').then(
            () => candidate,
            () => undefined,
          ),
        ),
      );
      demoFile = checks.find(Boolean);
      if (!demoFile) throw new Error(`Missing demo source for ${id}`);
      demoExport = binding.name;
    }
    entries.push({
      layer,
      id,
      name,
      description,
      storyId: story.id,
      sourceFile: file,
      demo,
      demoFile,
      demoExport,
      stories: story.examples.length,
    });
  }
}
const counts = Object.fromEntries(
  ['basic', 'complex', 'content'].map((layer) => [
    layer,
    entries.filter((e) => e.layer === layer).length,
  ]),
);
// Discovery follows product purpose; package layers remain an independent API/dependency axis.
const taxonomy = JSON.parse(await readFile('packages/ui/src/component-groups.json', 'utf8'));
if (taxonomy.schema !== 1) throw new Error('Unknown component classification schema');
const byId = new Map(entries.map((entry) => [entry.id, entry]));
if (byId.size !== entries.length) throw new Error('Duplicate canonical component IDs');
const assigned = new Set(),
  collectionIds = new Set(),
  categoryIds = new Set();
const collections = taxonomy.collections.map((collection) => {
  if (!collection.id || !collection.label || collectionIds.has(collection.id))
    throw new Error('Invalid/duplicate collection');
  collectionIds.add(collection.id);
  const categories = collection.categories.map((category) => {
    if (!category.id || !category.label || categoryIds.has(category.id))
      throw new Error('Invalid/duplicate category');
    categoryIds.add(category.id);
    for (const id of category.components) {
      const entry = byId.get(id);
      if (!entry || assigned.has(id))
        throw new Error('Unknown/duplicate classified component: ' + id);
      assigned.add(id);
      Object.assign(entry, { collection: collection.id, category: category.id });
    }
    return {
      id: category.id,
      label: category.label,
      description: category.description,
      count: category.components.length,
      components: category.components,
    };
  });
  return {
    id: collection.id,
    label: collection.label,
    description: collection.description,
    count: categories.reduce((sum, category) => sum + category.count, 0),
    categories,
  };
});
const unassigned = entries.filter((entry) => !assigned.has(entry.id));
if (unassigned.length)
  throw new Error(
    'Missing functional classification: ' + unassigned.map((entry) => entry.id).join(', '),
  );
const families = taxonomy.families ?? [];
const familyMembers = new Set();
for (const family of families) {
  const parent = byId.get(family.id);
  if (!parent || !family.examples.some((example) => example.id === family.id))
    throw new Error('Missing parent example for component family: ' + family.id);
  for (const example of family.examples) {
    if (
      byId.get(example.component ?? example.id)?.category !== parent.category ||
      familyMembers.has(example.id)
    )
      throw new Error('Invalid or duplicate component family member: ' + example.id);
    familyMembers.add(example.id);
  }
}
const content =
  JSON.stringify(
    {
      counts,
      collections,
      families,
      total: entries.length,
      stories: entries.reduce((sum, e) => sum + e.stories, 0),
      entries,
    },
    null,
    2,
  ) + '\n';
const target = 'apps/lab/src/catalog-manifest.json';
const examplesTarget = 'apps/lab/src/component-examples.generated.json';
const loadersTarget = 'apps/lab/src/site/demo-loaders.generated.ts';
const loaders = await format(
  `// Generated by scripts/build-catalog.mjs. Do not edit.\nimport type { ComponentType } from 'react';\n\nexport const demoLoaders = {\n${entries.map((entry) => `  ${JSON.stringify(entry.id)}: () => import(${JSON.stringify(path.posix.relative('apps/lab/src/site', entry.demoFile).replace(/\.(?:tsx?|js)$/, ''))}).then(module => ({ default: module.${entry.demoExport} })),`).join('\n')}\n} satisfies Record<string, () => Promise<{ default: ComponentType }>>;\n`,
  { ...(await resolveConfig(loadersTarget)), parser: 'typescript' },
);

const tokensCssText = await readFile('packages/tokens/dist/tokens.css', 'utf8');
const validCssTokens = new Set([...tokensCssText.matchAll(/(--rui-[\w-]+)\s*:/g)].map((m) => m[1]));
const aliasMap = new Map(
  [...tokensCssText.matchAll(/--(?!rui-)([\w-]+)\s*:\s*var\((--rui-[\w-]+)\)/g)].map((m) => [
    m[1],
    m[2],
  ]),
);
const tailwindRoleTokens = [
  [/\bbg-popover\b/, '--rui-elevated'],
  [/\btext-popover-foreground\b/, '--rui-text'],
  [/\bbg-card\b/, '--rui-surface-fill'],
  [/\btext-card-foreground\b/, '--rui-text'],
  [/\bbg-background\b|\btext-background\b/, '--rui-bg'],
  [/\bbg-foreground\b|\btext-foreground\b/, '--rui-text'],
  [/\btext-muted-foreground\b/, '--rui-text-muted'],
  [/\bbg-muted\b/, '--rui-surface'],
  [/\bbg-primary\b|\btext-primary\b/, '--rui-primary'],
  [/\btext-primary-foreground\b/, '--rui-on-primary'],
  [/\b(?:border|divide)-border\b/, '--rui-border'],
  [/\bborder-border-strong\b/, '--rui-border-strong'],
  [/\bbg-accent\b/, '--rui-hover'],
  [/\b(?:ring|border)-ring\b/, '--rui-focus'],
  [/\b(?:bg|text)-destructive\b/, '--rui-danger'],
  [/\b(?:bg|text)-success\b/, '--rui-success'],
  [/\b(?:bg|text)-warning\b/, '--rui-warning'],
  [/\brounded-control\b/, '--rui-radius-control'],
  [/\brounded-surface\b/, '--rui-radius-surface'],
  [/\brounded-lg\b/, '--rui-radius-lg'],
  [/\brounded-md\b/, '--rui-radius-md'],
  [/\brounded-sm\b/, '--rui-radius-sm'],
  [/\brounded-full\b/, '--rui-radius-full'],
];
const materialImpliedTokens = {
  panel: [
    '--rui-surface-fill',
    '--rui-surface-edge',
    '--rui-surface-elevation',
    '--rui-panel-backdrop',
  ],
  floating: [
    '--rui-floating-fill',
    '--rui-floating-elevation',
    '--rui-surface-floating-edge',
    '--rui-floating-backdrop',
  ],
  field: ['--rui-field-elevation'],
  control: ['--rui-control-elevation'],
  item: ['--rui-active', '--rui-menu-item-elevation'],
};
const uiFileCache = new Map();
async function readUiFile(relPath) {
  if (!uiFileCache.has(relPath)) {
    uiFileCache.set(
      relPath,
      await readFile(relPath, 'utf8').catch(() => null),
    );
  }
  return uiFileCache.get(relPath);
}
async function resolveRelativeUiFile(fromFile, specifier) {
  const joined = path.posix.join(path.posix.dirname(fromFile), specifier);
  const stem = joined.replace(/\.(?:jsx?|tsx?|css)$/, '');
  const candidates = specifier.endsWith('.css')
    ? [joined]
    : [`${stem}.tsx`, `${stem}.ts`, `${stem}/index.tsx`, `${stem}/index.ts`];
  for (const candidate of candidates) {
    if ((await readUiFile(candidate)) !== null) return candidate;
  }
  return null;
}
const layerBarrels = {
  basic: 'packages/ui/src/basic.ts',
  complex: 'packages/ui/src/complex/index.ts',
  content: 'packages/ui/src/content/index.ts',
};
const siblingModuleIds = {
  field: ['label'],
  select: ['select-input'],
  'input-otp': ['one-time-code'],
};
const barrelModulesByLayer = {};
for (const [layer, barrelFile] of Object.entries(layerBarrels)) {
  const text = (await readUiFile(barrelFile)) ?? '';
  const map = new Map();
  for (const match of text.matchAll(
    /export\s+(?!type\s)\{([^}]+)\}\s+from\s+['"]([^'"]+)['"]/g,
  )) {
    const resolved = await resolveRelativeUiFile(barrelFile, match[2]);
    if (!resolved) continue;
    for (const part of match[1].split(',')) {
      const symbol = part.trim().split(/\s+as\s+/).at(-1)?.trim();
      if (symbol) map.set(symbol.replace(/[^a-z0-9]/gi, '').toLowerCase(), resolved);
    }
  }
  barrelModulesByLayer[layer] = map;
}

const recipeExports = new Map();
for (const recipeFile of await readdir('packages/ui/src/recipes')) {
  if (!recipeFile.endsWith('.ts') || recipeFile === 'index.ts') continue;
  const relRecipe = `packages/ui/src/recipes/${recipeFile}`;
  const recipeText = (await readUiFile(relRecipe)) ?? '';
  const sf = parse(relRecipe, recipeText);
  for (const stmt of sf.statements) {
    if (
      ts.isVariableStatement(stmt) &&
      stmt.modifiers?.some((m) => m.kind === ts.SyntaxKind.ExportKeyword)
    ) {
      for (const decl of stmt.declarationList.declarations) {
        if (ts.isIdentifier(decl.name)) {
          recipeExports.set(decl.name.text, decl.getText(sf));
        }
      }
    }
  }
}

const byComponent = {};
const byTokenMap = new Map();
for (const entry of entries) {
  const rootsSet = new Set();
  const stem = (file) => path.posix.basename(file, path.posix.extname(file));
  const idMatch = siblingModuleIds[entry.id] ?? [];
  const candidateFiles = [
    `packages/ui/src/primitives/${entry.id}.tsx`,
    `packages/ui/src/${entry.layer}/${entry.id}.tsx`,
    ...idMatch.flatMap((alt) => [
      `packages/ui/src/primitives/${alt}.tsx`,
      `packages/ui/src/${entry.layer}/${alt}.tsx`,
    ]),
  ];
  for (const file of candidateFiles) {
    if ((await readUiFile(file)) !== null) rootsSet.add(file);
  }
  const preferredKey = (entry.name.match(/^[\w -]+/)?.[0] ?? entry.name)
    .replace(/[^a-z0-9]/gi, '')
    .toLowerCase();
  const fromBarrel =
    barrelModulesByLayer[entry.layer].get(preferredKey) ??
    barrelModulesByLayer[entry.layer].get(entry.id.replace(/[^a-z0-9]/gi, '').toLowerCase());
  if (fromBarrel) rootsSet.add(fromBarrel);
  if (!rootsSet.size && !entry.demoFile.endsWith('/catalog.tsx')) rootsSet.add(entry.demoFile);

  const visited = new Set();
  const queue = [...rootsSet].map((file) => ({ file, depth: 0 }));
  const texts = [];
  const referencedRecipes = new Set();
  while (queue.length) {
    const { file, depth } = queue.shift();
    if (visited.has(file)) continue;
    visited.add(file);
    const content = await readUiFile(file);
    if (content === null) continue;
    texts.push(content);
    // Collect exact imported recipe symbols instead of walking the entire recipes barrel.
    for (const match of content.matchAll(
      /import\s+\{([^}]+)\}\s+from\s+['"][^'"]*\/recipes(?:\/[^'"]+)?['"]/g,
    )) {
      for (const part of match[1].split(',')) {
        const sym = part.trim().split(/\s+as\s+/)[0]?.trim();
        if (sym && recipeExports.has(sym)) referencedRecipes.add(sym);
      }
    }
    if (depth >= 2 || file.endsWith('.css')) continue;
    const baseDir = path.posix.dirname(file);
    for (const match of content.matchAll(
      /(?:import|export)\s+(?:[^'"]*\s+from\s+)?['"](\.[^'"]+)['"]/g,
    )) {
      const target = await resolveRelativeUiFile(file, match[1]);
      if (
        !target ||
        target.includes('/recipes/') ||
        target.endsWith('/theme.tsx') ||
        target.includes('-demo.')
      )
        continue;
      const targetDir = path.posix.dirname(target);
      const targetStem = stem(target);
      const isOwnSubmodule =
        targetStem === entry.id ||
        targetStem.startsWith(`${entry.id}-`) ||
        [...rootsSet].some((rootFile) => {
          const rootStem = stem(rootFile);
          return targetStem === rootStem || targetStem.startsWith(`${rootStem}-`);
        }) ||
        (entry.id === 'markdown' && targetStem.startsWith('markdown-')) ||
        (entry.id === 'code-block' && targetStem.startsWith('code-'));
      const isCss = target.endsWith('.css');
      if (isCss || (targetDir === baseDir && isOwnSubmodule)) {
        queue.push({ file: target, depth: depth + 1 });
      }
    }
  }
  // Include referenced recipe expressions and one extra transitive recipe reference if used inside another recipe.
  for (const sym of [...referencedRecipes]) {
    const body = recipeExports.get(sym) ?? '';
    texts.push(body);
    for (const other of recipeExports.keys()) {
      if (other !== sym && new RegExp(`\\b${other}\\b`).test(body)) {
        texts.push(recipeExports.get(other));
      }
    }
  }
  // Component-specific CSS stylesheets if matching name (e.g. code-block.css, markdown-content.css).
  for (const cssCandidate of [
    `packages/ui/src/${entry.layer}/${stem([...rootsSet][0] ?? entry.id)}.css`,
    `packages/ui/src/${entry.layer}/${entry.id}.css`,
    ...(entry.id === 'scroll-area' ? ['packages/ui/src/styles/scrollbars.css'] : []),
  ]) {
    if (!visited.has(cssCandidate)) {
      const cssContent = await readUiFile(cssCandidate);
      if (cssContent !== null) texts.push(cssContent);
    }
  }
  if (entry.id === 'toggle') {
    const surfacesCss = (await readUiFile('packages/ui/src/styles/surfaces.css')) ?? '';
    const toggleMatches = surfacesCss.match(/--rui-component-toggle-[\w-]+/g) ?? [];
    if (toggleMatches.length) texts.push(toggleMatches.join(' '));
  }

  const combined = texts.join('\n');
  const materials = [];
  for (const slot of ['panel', 'floating', 'field', 'control', 'item']) {
    if (combined.includes(`rui-material-${slot}`)) materials.push(slot);
  }
  const componentTokens = new Set();
  const semanticTokens = new Set();
  for (const match of combined.matchAll(/--rui-[\w-]+/g)) {
    const token = match[0];
    if (!validCssTokens.has(token) || token.startsWith('--rui-palette-')) continue;
    if (token.startsWith('--rui-component-')) componentTokens.add(token);
    else semanticTokens.add(token);
  }
  for (const match of combined.matchAll(/var\(--(?!rui-)([\w-]+)\)/g)) {
    const mapped = aliasMap.get(match[1]);
    if (mapped && validCssTokens.has(mapped)) semanticTokens.add(mapped);
  }
  for (const [pattern, mapped] of tailwindRoleTokens) {
    if (pattern.test(combined) && validCssTokens.has(mapped)) semanticTokens.add(mapped);
  }
  for (const slot of materials) {
    for (const mapped of materialImpliedTokens[slot] ?? []) {
      if (validCssTokens.has(mapped)) semanticTokens.add(mapped);
    }
  }
  const compList = [...componentTokens].sort();
  const semList = [...semanticTokens].sort();
  byComponent[entry.id] = {
    materials,
    componentTokens: compList,
    semanticTokens: semList,
  };
  for (const token of [...compList, ...semList]) {
    if (!byTokenMap.has(token)) byTokenMap.set(token, []);
    byTokenMap.get(token).push({ id: entry.id, name: entry.name });
  }
}
const byToken = Object.fromEntries(
  [...byTokenMap.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([token, list]) => [token, list.sort((a, b) => a.name.localeCompare(b.name, 'en'))]),
);
const skillEntryById = new Map(entries.map((entry) => [entry.id, entry]));
const groupsSpec = JSON.parse(await readFile('packages/ui/src/component-groups.json', 'utf8'));
const skillComponentsLines = [
  '# Ring UI Component Index (Auto-generated)',
  '',
  `> Generated by \`scripts/build-catalog.mjs\` (${entries.length} components). Always check this list before building custom UI from \`<div>\` or native elements.`,
  '> Import from `@ringkits/ui/basic`, `@ringkits/ui/complex`, or `@ringkits/ui/content` as listed below.',
  '',
];
for (const collection of groupsSpec.collections ?? []) {
  for (const category of collection.categories ?? []) {
    skillComponentsLines.push(`## ${category.label}`, '', category.description, '', '| Component | Import | When to use |', '| --- | --- | --- |');
    for (const id of category.components ?? []) {
      const entry = skillEntryById.get(id);
      if (!entry) continue;
      const pkg = `@ringkits/ui/${entry.layer}`;
      const desc = String(entry.description ?? '').replace(/\|/g, '\\|');
      skillComponentsLines.push(`| \`${entry.id}\` (${entry.name}) | \`${pkg}\` | ${desc} |`);
    }
    skillComponentsLines.push('');
  }
}
const skillComponentsTarget = 'skills/ring-ui/references/components.md';
const tokenUsageTarget = 'apps/lab/src/site/token-usage.generated.json';
for (const [file, text] of [
  [target, content],
  [examplesTarget, JSON.stringify(examplesIndex, null, 2) + '\n'],
  [loadersTarget, loaders],
  [tokenUsageTarget, JSON.stringify({ byComponent, byToken }, null, 2) + '\n'],
  [skillComponentsTarget, skillComponentsLines.join('\n') + '\n'],
]) {
  if (process.argv.includes('--check')) {
    if ((await readFile(file, 'utf8').catch(() => '')) !== text)
      throw new Error('Catalog changed. Run npm run catalog:build.');
  } else await writeFile(file, text);
}
console.log(
  `Catalog: ${entries.length} component families, ${JSON.stringify(counts)}; every family has one Storybook link.`,
);
