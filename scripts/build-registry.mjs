import assert from 'node:assert/strict';
import { mkdir, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import ts from 'typescript';

const root = fileURLToPath(new URL('../', import.meta.url));
const uiSrc = path.join(root, 'packages/ui/src');
const tokensDist = path.join(root, 'packages/tokens/dist');
const outDir = path.join(root, 'apps/lab/public/r');
const checkMode = process.argv.includes('--check');

const REGISTRY_NAMESPACE = '@ringkits';
const REGISTRY_SCHEMA = 'https://ui.shadcn.com/schema/registry.json';
const ITEM_SCHEMA = 'https://ui.shadcn.com/schema/registry-item.json';
const HOMEPAGE = 'https://ui.reito.fun/';

const BUNDLED_CHILDREN = {
  'basic/combobox': ['primitives/combobox-parts.tsx', 'basic/combobox-multiple.tsx', 'basic/combobox-remote.tsx', 'basic/combobox-remote-multiple.tsx', 'basic/combobox-options.tsx'],
  'primitives/field': ['primitives/label.tsx'],
  'complex/tree': ['complex/tree-types.ts', 'complex/tree-items.tsx', 'complex/tree-loading.tsx', 'complex/tree-navigation.tsx', 'complex/tree-reorder.ts'],
  'complex/virtual-scroller': ['complex/virtual-scroller-types.ts', 'complex/virtual-scroller-surface.tsx', 'complex/virtual-scroller-list.tsx', 'complex/virtual-scroller-grid.tsx'],
  'complex/date-picker': ['complex/date-picker-calendar.tsx', 'complex/date-picker-date.tsx', 'complex/date-picker-time.tsx', 'complex/date-picker-datetime.tsx', 'complex/date-picker-range.tsx', 'complex/date-picker-datetime-range.tsx'],
  'complex/data-table': [
    'complex/data-table-elements.tsx',
    'complex/data-table-columns.tsx',
    'complex/data-table-editing.tsx',
    'complex/data-table-filter.tsx',
    'complex/data-table-grouping.tsx',
    'complex/data-table-preferences.tsx',
    'complex/data-table-virtual.tsx',
  ],
  'complex/form': ['complex/async-form-controller.ts', 'complex/form-resolver.ts'],
  'complex/chart': ['complex/chart-model.ts'],
  'complex/kanban': ['complex/kanban-model.ts'],
  'complex/scheduler': ['complex/scheduler-model.ts', 'complex/scheduler-theme.ts'],
  'complex/rich-text-editor': [
    'complex/rich-text-editor-blocks.tsx',
    'complex/rich-text-editor-suggestions.tsx',
    'complex/rich-text-editor.css',
  ],
  'content/code-block': ['content/code-highlight.tsx', 'content/code-block.css'],
  'content/markdown-content': ['content/markdown-content.css'],
  'complex/terminal': [
    'complex/terminal-prompt.tsx',
    'complex/terminal-viewport.tsx',
    'complex/terminal-styles.ts',
  ],
};

const toPosix = (p) => p.replaceAll('\\', '/');

function packageNameFromSpecifier(specifier) {
  if (specifier.startsWith('@')) return specifier.split('/').slice(0, 2).join('/');
  return specifier.split('/')[0];
}

function stripExt(filePath) {
  return filePath.replace(/\.(?:tsx?|css|mjs|js)$/, '');
}

async function resolveRelativeModule(fromRel, specifier) {
  const fromDir = path.posix.dirname(fromRel);
  const raw = path.posix.normalize(path.posix.join(fromDir, specifier));
  const candidates = [];
  if (raw.endsWith('.js')) {
    const base = raw.slice(0, -3);
    candidates.push(`${base}.tsx`, `${base}.ts`, `${base}.js`);
  } else if (raw.endsWith('.css')) {
    candidates.push(raw);
  } else {
    candidates.push(`${raw}.tsx`, `${raw}.ts`, `${raw}/index.tsx`, `${raw}/index.ts`, raw);
  }
  for (const rel of candidates) {
    try {
      const statPath = path.join(uiSrc, rel);
      const rawContent = await readFile(statPath, 'utf8');
      if (rawContent !== undefined) return rel;
    } catch {
      // keep probing candidates
    }
  }
  throw new Error(`Unable to resolve local import "${specifier}" from "${fromRel}"`);
}

function extractButtonTypes(buttonSourceText) {
  const extractKeys = (groupName) => {
    const match = buttonSourceText.match(new RegExp(`${groupName}:\\s*\\{([\\s\\S]*?)\\n\\s{6}\\}`, 'm'));
    if (!match) return [];
    const keys = [];
    for (const m of match[1].matchAll(/^\s{8}(?:'([^']+)'|([a-zA-Z0-9_-]+))\s*:/gm)) {
      keys.push(m[1] || m[2]);
    }
    return keys;
  };
  const variants = extractKeys('variant');
  const sizes = extractKeys('size');
  assert.ok(variants.length > 0 && sizes.length > 0, 'Failed to extract Button variant/size keys');
  return { variants, sizes };
}

function transformRegistrySpecials(relPath, content, buttonTypes) {
  if (relPath === 'lib/button-size-context.ts') {
    const sizeUnion = buttonTypes.sizes.map((s) => `'${s}'`).join(' | ');
    return [
      "import { createContext } from 'react';",
      '',
      `export type RingButtonSize = ${sizeUnion};`,
      '',
      '// 表格等组合只为未指定尺寸的按钮提供默认值，不改变显式 props 或用户主题。',
      '// 弹层开启新的操作区域，清除此组合默认值，保留原主题和密度。',
      'export const ButtonSizeContext = createContext<RingButtonSize | undefined>(undefined);',
      '',
    ].join('\n');
  }
  if (relPath === 'theme.tsx') {
    const variantUnion = buttonTypes.variants.map((v) => `'${v}'`).join(' | ');
    const sizeUnion = buttonTypes.sizes.map((s) => `'${s}'`).join(' | ');
    return content
      .replace(/import type \{ VariantProps \} from 'class-variance-authority';\r?\n/, '')
      .replace(/import type \{ buttonVariants \} from '\.\/primitives\/button\.js';\r?\n/, '')
      .replace(
        /Button\?: VariantProps<typeof buttonVariants> & \{ color\?: ThemeColor \};/,
        `Button?: { variant?: ${variantUnion} | null; size?: ${sizeUnion} | null; color?: ThemeColor };`,
      );
  }
  return content;
}

async function rewriteTsSource(relPath, rawContent, context) {
  const content = transformRegistrySpecials(relPath, rawContent, context.buttonTypes);
  const sf = ts.createSourceFile(
    relPath,
    content,
    relPath.endsWith('.tsx') ? ts.ScriptTarget.Latest : ts.ScriptTarget.Latest,
    true,
    relPath.endsWith('.tsx') ? ts.ScriptKind.TSX : ts.ScriptKind.TS,
  );
  const edits = [];
  const deps = new Set();
  const regDeps = new Set();

  const rewriteSpecifier = async (specifier) => {
    if (!specifier.startsWith('.')) {
      if (specifier === '@ringkits/tokens/themes') {
        if (context.currentItem === 'ring-theme') return './tokens-themes';
        regDeps.add(`${REGISTRY_NAMESPACE}/ring-theme`);
        return '@/lib/ring-ui/tokens-themes';
      }
      if (specifier === '@ringkits/tokens/metrics') {
        if (context.currentItem === 'ring-theme') return './tokens-metrics';
        regDeps.add(`${REGISTRY_NAMESPACE}/ring-theme`);
        return '@/lib/ring-ui/tokens-metrics';
      }
      if (specifier.startsWith('@ringkits/')) {
        throw new Error(`Unexpected workspace import "${specifier}" in registry source ${relPath}`);
      }
      const pkg = packageNameFromSpecifier(specifier);
      if (pkg !== 'react' && pkg !== 'react-dom' && !pkg.startsWith('node:')) {
        deps.add(pkg);
      }
      return null;
    }

    const targetRel = await resolveRelativeModule(relPath, specifier);

    // Same-item bundled files resolve cleanly as sibling relative imports.
    if (context.itemFilesMap.has(targetRel)) {
      const targetDest = context.itemFilesMap.get(targetRel);
      const fromDest = context.itemFilesMap.get(relPath);
      let rel = path.posix.relative(path.posix.dirname(fromDest), targetDest);
      if (!rel.endsWith('.css')) rel = stripExt(rel);
      if (!rel.startsWith('.')) rel = `./${rel}`;
      return rel;
    }

    if (targetRel.startsWith('lib/')) {
      regDeps.add(`${REGISTRY_NAMESPACE}/ring-utils`);
      return `@/lib/ring-ui/${stripExt(targetRel.slice('lib/'.length))}`;
    }
    if (targetRel.startsWith('hooks/')) {
      regDeps.add(`${REGISTRY_NAMESPACE}/ring-utils`);
      return `@/hooks/ring-ui/${stripExt(targetRel.slice('hooks/'.length))}`;
    }
    if (targetRel === 'theme.tsx' || targetRel === 'theme-geometry.ts') {
      regDeps.add(`${REGISTRY_NAMESPACE}/ring-theme`);
      return `@/lib/ring-ui/${stripExt(targetRel)}`;
    }
    if (targetRel.startsWith('recipes/')) {
      regDeps.add(`${REGISTRY_NAMESPACE}/ring-recipes`);
      const tail = stripExt(targetRel.slice('recipes/'.length));
      return tail === 'index' ? '@/lib/ring-ui/recipes' : `@/lib/ring-ui/recipes/${tail}`;
    }

    const owner = context.fileOwnerMap.get(targetRel);
    if (!owner) {
      throw new Error(`Unmapped local import "${specifier}" -> "${targetRel}" in "${relPath}"`);
    }
    if (owner.itemName !== context.currentItem) {
      regDeps.add(`${REGISTRY_NAMESPACE}/${owner.itemName}`);
    }
    return `@/${stripExt(owner.target)}`;
  };

  const pendingSpecs = [];
  function visit(node) {
    if (
      (ts.isImportDeclaration(node) || ts.isExportDeclaration(node)) &&
      node.moduleSpecifier &&
      ts.isStringLiteral(node.moduleSpecifier)
    ) {
      pendingSpecs.push(node.moduleSpecifier);
    } else if (
      ts.isCallExpression(node) &&
      node.expression.kind === ts.SyntaxKind.ImportKeyword &&
      node.arguments.length &&
      ts.isStringLiteral(node.arguments[0])
    ) {
      pendingSpecs.push(node.arguments[0]);
    }
    ts.forEachChild(node, visit);
  }
  visit(sf);

  for (const lit of pendingSpecs) {
    const replacement = await rewriteSpecifier(lit.text);
    if (replacement && replacement !== lit.text) {
      const start = lit.getStart(sf) + 1;
      const end = lit.getEnd() - 1;
      edits.push({ start, end, text: replacement });
    }
  }

  edits.sort((a, b) => b.start - a.start);
  let out = content;
  for (const edit of edits) {
    out = out.slice(0, edit.start) + edit.text + out.slice(edit.end);
  }
  return { content: out, dependencies: deps, registryDependencies: regDeps };
}

async function generateRegistry() {
  const manifest = JSON.parse(await readFile(path.join(root, 'apps/lab/src/catalog-manifest.json'), 'utf8'));
  const catalogById = new Map(manifest.entries.map((e) => [e.id, e]));
  const buttonSourceText = await readFile(path.join(uiSrc, 'primitives/button.tsx'), 'utf8');
  const buttonTypes = extractButtonTypes(buttonSourceText);

  // 1. Discover all component/helper files across primitives, basic, complex, ai.
  const childSet = new Set();
  for (const list of Object.values(BUNDLED_CHILDREN)) {
    for (const c of list) childSet.add(c);
  }

  const componentSpecs = [];
  const fileOwnerMap = new Map();

  for (const layer of ['primitives', 'basic', 'complex', 'content']) {
    const entries = (await readdir(path.join(uiSrc, layer))).sort();
    for (const name of entries) {
      if (!/\.(?:ts|tsx)$/.test(name)) continue;
      if (name === 'index.ts' || name === 'catalog.tsx' || name.endsWith('-demo.tsx')) continue;
      const rel = `${layer}/${name}`;
      if (childSet.has(rel)) continue;

      const stem = stripExt(name);
      const itemName = stem;
      const primaryTarget = `components/ui/${itemName}${path.posix.extname(name)}`;
      const bundleKey = `${layer}/${stem}`;
      const childFiles = BUNDLED_CHILDREN[bundleKey] ?? [];
      const files = [
        { rel, target: primaryTarget, type: 'registry:ui', ext: path.posix.extname(name) },
        ...childFiles.map((childRel) => ({
          rel: childRel,
          target: `components/ui/${path.posix.basename(childRel)}`,
          type: childRel.endsWith('.css') ? 'registry:file' : 'registry:ui',
          ext: path.posix.extname(childRel),
        })),
      ];
      for (const f of files) {
        fileOwnerMap.set(f.rel, { itemName, target: f.target });
      }
      componentSpecs.push({ itemName, layer, files });
    }
  }

  // 2. Build foundation items: ring-styles, ring-utils, ring-theme, ring-recipes.
  const styleRawCssFiles = (await readdir(path.join(uiSrc, 'styles'))).filter((f) => f.endsWith('.css')).sort();
  const stylesIndexCss = [
    "@import 'tw-animate-css';",
    "@import '@fontsource-variable/inter/index.css';",
    "@import '@fontsource-variable/geist-mono/index.css';",
    "@import './tokens.css';",
    "@import './tailwind.css';",
    ...styleRawCssFiles.map((f) => `@import './${f}';`),
    "@import './theme-metric-probe.css';",
    '',
    '/* Query the nearest generated theme flag. A variant on the scope element itself uses its attribute. */',
    '@custom-variant dark {',
    "  &:where([data-theme='dark'], .dark:not([data-theme='light'])) {",
    '    @slot;',
    '  }',
    '  @container style(--rui-variant-scheme: dark) {',
    "    &:not(:where([data-theme='light'])) {",
    '      @slot;',
    '    }',
    '  }',
    '}',
    '@custom-variant dense {',
    "  &:where([data-density='dense'], [data-density='0']) {",
    '    @slot;',
    '  }',
    '  @container style(--rui-variant-density: dense) {',
    "    &:not(:where([data-density]:not([data-density='dense'], [data-density='0']))) {",
    '      @slot;',
    '    }',
    '  }',
    '}',
    '',
  ].join('\n');

  const ringStylesItem = {
    $schema: ITEM_SCHEMA,
    name: 'ring-styles',
    type: 'registry:style',
    title: 'Ring UI Styles & Tokens',
    description: 'Ring UI theme tokens CSS, Tailwind v4 semantic bridge, surface/scrollbar/motion utilities, and dark/dense custom variants.',
    dependencies: ['@fontsource-variable/geist-mono', '@fontsource-variable/inter', 'tw-animate-css'],
    files: [
      {
        path: 'registry/ringkits/styles/ring-ui/index.css',
        type: 'registry:file',
        target: 'styles/ring-ui/index.css',
        content: stylesIndexCss,
      },
      {
        path: 'registry/ringkits/styles/ring-ui/tokens.css',
        type: 'registry:file',
        target: 'styles/ring-ui/tokens.css',
        content: await readFile(path.join(tokensDist, 'tokens.css'), 'utf8'),
      },
      {
        path: 'registry/ringkits/styles/ring-ui/tailwind.css',
        type: 'registry:file',
        target: 'styles/ring-ui/tailwind.css',
        content: await readFile(path.join(tokensDist, 'tailwind.css'), 'utf8'),
      },
      {
        path: 'registry/ringkits/styles/ring-ui/theme-metric-probe.css',
        type: 'registry:file',
        target: 'styles/ring-ui/theme-metric-probe.css',
        content: await readFile(path.join(uiSrc, 'lib/theme-metric-probe.css'), 'utf8'),
      },
      ...(await Promise.all(
        styleRawCssFiles.map(async (f) => ({
          path: `registry/ringkits/styles/ring-ui/${f}`,
          type: 'registry:file',
          target: `styles/ring-ui/${f}`,
          content: await readFile(path.join(uiSrc, 'styles', f), 'utf8'),
        })),
      )),
    ],
  };

  async function buildSourceBundleItem({ name, type, title, description, sourceFiles, extraFiles = [], baseRegistryDeps = [], includeStylesDep = false }) {
    const itemFilesMap = new Map(sourceFiles.map((f) => [f.rel, f.target]));
    const deps = new Set();
    const regDeps = new Set(baseRegistryDeps);
    const outFiles = [...extraFiles];
    for (const f of sourceFiles) {
      const raw = await readFile(path.join(uiSrc, f.rel), 'utf8');
      if (f.rel.endsWith('.css')) {
        outFiles.push({
          path: `registry/ringkits/${f.target}`,
          type: f.type,
          target: f.target,
          content: raw,
        });
        continue;
      }
      const res = await rewriteTsSource(f.rel, raw, {
        currentItem: name,
        itemFilesMap,
        fileOwnerMap,
        buttonTypes,
      });
      for (const d of res.dependencies) deps.add(d);
      for (const rd of res.registryDependencies) regDeps.add(rd);
      outFiles.push({
        path: `registry/ringkits/${f.target}`,
        type: f.type,
        target: f.target,
        content: res.content,
      });
    }
    if (includeStylesDep) regDeps.add(`${REGISTRY_NAMESPACE}/ring-styles`);
    regDeps.delete(`${REGISTRY_NAMESPACE}/${name}`);

    const item = {
      $schema: ITEM_SCHEMA,
      name,
      type,
      title,
      description,
      ...(deps.size > 0 ? { dependencies: [...deps].sort() } : {}),
      ...(regDeps.size > 0 ? { registryDependencies: [...regDeps].sort() } : {}),
      files: outFiles,
    };
    return item;
  }

  const libFiles = (await readdir(path.join(uiSrc, 'lib'))).filter((f) => f.endsWith('.ts')).sort();
  const hookFiles = (await readdir(path.join(uiSrc, 'hooks'))).filter((f) => f.endsWith('.ts')).sort();
  const ringUtilsItem = await buildSourceBundleItem({
    name: 'ring-utils',
    type: 'registry:lib',
    title: 'Ring UI Utilities & Hooks',
    description: 'Class merging, keyboard helpers, focus restoration, element metric probes, and responsive/motion hooks.',
    sourceFiles: [
      ...libFiles.map((f) => ({ rel: `lib/${f}`, target: `lib/ring-ui/${f}`, type: 'registry:lib' })),
      ...hookFiles.map((f) => ({ rel: `hooks/${f}`, target: `hooks/ring-ui/${f}`, type: 'registry:hook' })),
    ],
  });

  const ringThemeItem = await buildSourceBundleItem({
    name: 'ring-theme',
    type: 'registry:lib',
    title: 'Ring UI Theme Provider',
    description: 'RingThemeProvider, useRingTheme, createTheme, surface styles (card/tactile/flat), density, and standalone token data.',
    sourceFiles: [
      { rel: 'theme-geometry.ts', target: 'lib/ring-ui/theme-geometry.ts', type: 'registry:lib' },
      { rel: 'theme.tsx', target: 'lib/ring-ui/theme.tsx', type: 'registry:lib' },
    ],
    extraFiles: [
      {
        path: 'registry/ringkits/lib/ring-ui/tokens-themes.js',
        type: 'registry:file',
        target: 'lib/ring-ui/tokens-themes.js',
        content: await readFile(path.join(tokensDist, 'themes.js'), 'utf8'),
      },
      {
        path: 'registry/ringkits/lib/ring-ui/tokens-themes.d.ts',
        type: 'registry:file',
        target: 'lib/ring-ui/tokens-themes.d.ts',
        content: await readFile(path.join(tokensDist, 'themes.d.ts'), 'utf8'),
      },
      {
        path: 'registry/ringkits/lib/ring-ui/tokens-metrics.js',
        type: 'registry:file',
        target: 'lib/ring-ui/tokens-metrics.js',
        content: await readFile(path.join(tokensDist, 'metrics.js'), 'utf8'),
      },
      {
        path: 'registry/ringkits/lib/ring-ui/tokens-metrics.d.ts',
        type: 'registry:file',
        target: 'lib/ring-ui/tokens-metrics.d.ts',
        content: await readFile(path.join(tokensDist, 'metrics.d.ts'), 'utf8'),
      },
    ],
    baseRegistryDeps: [`${REGISTRY_NAMESPACE}/ring-styles`, `${REGISTRY_NAMESPACE}/ring-utils`],
  });

  const recipeFiles = (await readdir(path.join(uiSrc, 'recipes')))
    .filter((f) => f.endsWith('.ts') || f.endsWith('.tsx'))
    .sort();
  const ringRecipesItem = await buildSourceBundleItem({
    name: 'ring-recipes',
    type: 'registry:lib',
    title: 'Ring UI Class Recipes',
    description: 'Shared control, field, item, popup, state, and surface class recipes reading --rui-* tokens.',
    sourceFiles: recipeFiles.map((f) => ({
      rel: `recipes/${f}`,
      target: `lib/ring-ui/recipes/${f}`,
      type: 'registry:lib',
    })),
  });

  const items = [ringStylesItem, ringUtilsItem, ringThemeItem, ringRecipesItem];

  // 3. Build every component registry item.
  for (const spec of componentSpecs.sort((a, b) => a.itemName.localeCompare(b.itemName))) {
    const meta = catalogById.get(spec.itemName);
    const title = meta?.name ?? spec.itemName;
    const description = meta?.description ?? `Ring UI ${spec.layer} module (${spec.itemName}).`;
    const item = await buildSourceBundleItem({
      name: spec.itemName,
      type: 'registry:ui',
      title,
      description,
      sourceFiles: spec.files,
      includeStylesDep: true,
    });
    items.push(item);
  }

  // 4. Build installable page blocks from maintained single-source recipes.
  const workbenchBlockContent = await readFile(path.join(root, 'skills/ring-ui/assets/workbench.tsx'), 'utf8');
  const settingsBlockContent = await readFile(path.join(root, 'skills/ring-ui/assets/settings.tsx'), 'utf8');
  items.push(
    {
      $schema: ITEM_SCHEMA,
      name: 'block-records-page',
      type: 'registry:block',
      title: 'Records & Operations Page Block',
      description:
        'Complete Ring UI records/operations page with DashboardGroup, Page/Panel regions, filters, ItemGroup, Empty, and Dialog using zero application CSS.',
      dependencies: ['@ringkits/tokens', '@ringkits/ui', 'lucide-react'],
      files: [
        {
          path: 'registry/ringkits/blocks/records-page.tsx',
          type: 'registry:block',
          target: 'components/blocks/records-page.tsx',
          content: workbenchBlockContent,
        },
      ],
    },
    {
      $schema: ITEM_SCHEMA,
      name: 'block-settings-page',
      type: 'registry:block',
      title: 'Workspace Settings Page Block',
      description:
        'Complete Ring UI settings page using Page, Stack, SettingsSection, SettingsRow, Input, SelectInput, and Switch with zero application CSS.',
      dependencies: ['@ringkits/tokens', '@ringkits/ui'],
      files: [
        {
          path: 'registry/ringkits/blocks/settings-page.tsx',
          type: 'registry:block',
          target: 'components/blocks/settings-page.tsx',
          content: settingsBlockContent,
        },
      ],
    },
  );

  const registryIndex = {
    $schema: REGISTRY_SCHEMA,
    name: REGISTRY_NAMESPACE,
    homepage: HOMEPAGE,
    items: items.map(({ name, type, title, description, dependencies, registryDependencies }) => ({
      name,
      type,
      title,
      description,
      ...(dependencies ? { dependencies } : {}),
      ...(registryDependencies ? { registryDependencies } : {}),
    })),
  };

  return { registryIndex, items };
}

const { registryIndex, items } = await generateRegistry();
const expectedFiles = new Map();
expectedFiles.set('registry.json', JSON.stringify(registryIndex, null, 2) + '\n');
for (const item of items) {
  expectedFiles.set(`${item.name}.json`, JSON.stringify(item, null, 2) + '\n');
}

if (checkMode) {
  let existingNames = [];
  try {
    existingNames = (await readdir(outDir)).filter((f) => f.endsWith('.json')).sort();
  } catch {
    throw new Error(`Missing registry directory ${toPosix(path.relative(root, outDir))}; run npm run registry:build.`);
  }
  const expectedNames = [...expectedFiles.keys()].sort();
  assert.deepEqual(existingNames, expectedNames, 'Registry file set is out of date; run npm run registry:build.');
  for (const name of expectedNames) {
    const actual = await readFile(path.join(outDir, name), 'utf8');
    assert.equal(actual, expectedFiles.get(name), `Registry item ${name} differs; run npm run registry:build.`);
  }
  console.log(`Registry check passed: ${items.length} items verified in apps/lab/public/r.`);
} else {
  await rm(outDir, { recursive: true, force: true });
  await mkdir(outDir, { recursive: true });
  await Promise.all(
    [...expectedFiles.entries()].map(([name, body]) => writeFile(path.join(outDir, name), body, 'utf8')),
  );
  console.log(`Generated ${items.length} shadcn registry items (+ registry.json) in apps/lab/public/r.`);
}
