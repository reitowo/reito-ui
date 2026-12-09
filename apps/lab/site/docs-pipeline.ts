import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import ts from 'typescript';
import { demoModule } from './demo-module.ts';
import { createComponentApi } from './component-api.ts';
import { designSystemPages, designSystemSection, designSystemSlug } from '../src/site/design-system-pages.ts';
import { curatedExampleManifest, publishedStoryExamples } from '../src/examples/manifest.ts';
import type {
  DocCollection,
  DocComponent,
  DocExamples,
  DocPage,
  DocSection,
  DocsData,
} from '../src/site/docs-types.ts';

/**
 * One content source for the docs pages, `/llms.txt`, `/llms-full.txt` and the per-page `.md`
 * mirrors. Bodies keep root-relative site links (`/docs/x`) and the `{{SITE_URL}}` /
 * `{{STORYBOOK_URL}}` placeholders; each output resolves them for its own medium.
 */

export const repository = 'https://github.com/ringkits/ui';
const repoRoot = fileURLToPath(new URL('../../../', import.meta.url));
const contentDir = fileURLToPath(new URL('../content/docs/', import.meta.url));
const manifestPath = fileURLToPath(new URL('../src/catalog-manifest.json', import.meta.url));
const exampleIndexPath = fileURLToPath(new URL('../src/component-examples.generated.json', import.meta.url));

interface SourceSpec {
  slug: string;
  file: string;
  title: string;
  description: string;
}

const authored: Array<Omit<SourceSpec, 'title' | 'description'>> = [
  { slug: 'introduction', file: 'apps/lab/content/docs/introduction.md' },
  { slug: 'installation', file: 'apps/lab/content/docs/installation.md' },
  { slug: 'getting-started', file: 'apps/lab/content/docs/getting-started.md' },
  { slug: 'theming', file: 'apps/lab/content/docs/theming.md' },
  { slug: 'ai', file: 'apps/lab/content/docs/ai.md' },
  { slug: 'site-map', file: 'apps/lab/content/docs/site-map.md' },
];

const guides: SourceSpec[] = [
  {
    slug: 'composition',
    file: 'apps/lab/content/docs/guides/composition.md',
    title: '页面组合',
    description: '基础接入、壳层结构、区域内距归属与默认控件尺度。',
  },
  {
    slug: 'design-contract',
    file: 'apps/lab/content/docs/guides/design-contract.md',
    title: '设计契约',
    description: '常见页面骨架、组件选型、文字层级、面板取舍与主题接入。',
  },
  {
    slug: 'layouts/dashboard',
    file: 'apps/lab/content/docs/guides/dashboard-layout.md',
    title: '工作台布局',
    description: '带侧栏工作台的标准外壳、滚动划分与多栏叠加方式。',
  },
  {
    slug: 'layouts/settings',
    file: 'apps/lab/content/docs/guides/settings-layout.md',
    title: '设置页布局',
    description: '设置分组、标签行方向、表单组合以及常见误区对照。',
  },
];

const design: SourceSpec[] = designSystemPages.map((page) => ({
  ...page,
  file: page.slug === designSystemSlug
    ? 'apps/lab/content/docs/guides/design-language.md'
    : `apps/lab/content/docs/${page.slug}.md`,
}));

const recipes: SourceSpec[] = [
  {
    slug: 'recipes/dashboard-workspace',
    file: 'apps/lab/content/docs/recipes/dashboard-workspace.md',
    title: '工作台配方',
    description: '使用工作台壳层、分栏、表格、表单与命令检索搭建多栏桌面界面。',
  },
  {
    slug: 'recipes/content-workspace',
    file: 'apps/lab/content/docs/recipes/content-workspace.md',
    title: '内容工作面',
    description: '结合文档列表、正文阅读与联动目录构建阅读工作区。',
  },
  {
    slug: 'recipes/dynamic-form',
    file: 'apps/lab/content/docs/recipes/dynamic-form.md',
    title: '动态条件表单',
    description: '条件显隐字段的校验规则、草稿保留策略与动态数组要点。',
  },
];

const legacyGuideAliases: Readonly<Record<string, string>> = {
  'docs/composition.md': 'composition',
  'docs/design-language.md': 'design-language',
  'skills/ring-ui/references/design-contract.md': 'design-contract',
  'skills/ring-ui/references/layouts/dashboard.md': 'layouts/dashboard',
  'skills/ring-ui/references/layouts/settings.md': 'layouts/settings',
  'docs/recipes/dashboard-workspace.md': 'recipes/dashboard-workspace',
  'docs/recipes/content-workspace.md': 'recipes/content-workspace',
  'docs/components/dynamic-form.md': 'recipes/dynamic-form',
};

/** Guides whose file name is not a catalog id. */
const guideAliases: Record<string, string> = {
  command: 'docs/components/application-search.md',
};

const layerInfo = {
  basic: { name: '基础', importPath: '@ringkits/ui/basic' },
  complex: { name: '复杂', importPath: '@ringkits/ui/complex' },
  content: { name: '内容', importPath: '@ringkits/ui/content' },
} as const;

const read = (file: string) =>
  fs.readFileSync(path.join(repoRoot, file), 'utf8').replace(/\r\n/g, '\n');

export function componentTitle(name: string) {
  return (
    name
      .replace(/\s*[\u3400-\u9fff].*$/u, '')
      .replace(/\s*\/$/, '')
      .replace(/([A-Z]+)([A-Z][a-z])/g, '$1 $2')
      .replace(/([a-z0-9])([A-Z])/g, '$1 $2')
      .replace(/\b(?:Ai|Otp|Kpi|Dach)\b/g, (word) => word.toUpperCase())
      .replace(/\bFanout Grid\b/g, 'Fan-out Grid')
      .trim() || name
  );
}

const sourceCache = new Map<string, { modified: number; source: ts.SourceFile }>();

/** Resolve imported demo functions as well as declarations in a catalog file. */
function demoSource(file: string, name: string): string | undefined {
  const modified = fs.statSync(path.join(repoRoot, file)).mtimeMs;
  let cached = sourceCache.get(file);
  if (!cached || cached.modified !== modified) {
    cached = {
      modified,
      source: ts.createSourceFile(
        file,
        read(file),
        ts.ScriptTarget.Latest,
        true,
        ts.ScriptKind.TSX,
      ),
    };
    sourceCache.set(file, cached);
  }
  const source = cached.source;
  for (const node of source.statements) {
    if (ts.isFunctionDeclaration(node) && node.name?.text === name)
      return node.getText(source);
    if (
      ts.isVariableStatement(node) &&
      node.declarationList.declarations.some(
        (declaration) => ts.isIdentifier(declaration.name) && declaration.name.text === name,
      )
    )
      return node.getText(source);
  }
  return undefined;
}

function frontmatter(source: string) {
  const match = /^---\n([\s\S]*?)\n---\n/.exec(source);
  if (!match) return { data: {} as Record<string, string>, content: source };
  const data: Record<string, string> = {};
  for (const line of match[1].split('\n')) {
    const index = line.indexOf(':');
    if (index > 0) data[line.slice(0, index).trim()] = line.slice(index + 1).trim();
  }
  return { data, content: source.slice(match[0].length) };
}

function stripTitle(markdown: string) {
  const match = /^\s*#\s+(.+)\n/.exec(markdown);
  return match
    ? { title: match[1].trim(), body: markdown.slice(match[0].length).replace(/^\n+/, '') }
    : { title: '', body: markdown };
}

/** Rewrites repo-relative links outside fenced code: known docs become site links, the rest GitHub. */
function rewriteLinks(markdown: string, sourceFile: string, fileToSlug: Map<string, string>) {
  let fenced = false;
  return markdown
    .split('\n')
    .map((line) => {
      if (/^\s*(```|~~~)/.test(line)) {
        fenced = !fenced;
        return line;
      }
      if (fenced) return line;
      return line
        .replace(/https?:\/\/(?:127\.0\.0\.1|localhost):600[67]\/?/g, '{{STORYBOOK_URL}}/')
        .replace(
          /(!?)\[([^\]]*)\]\(([^)\s]+)((?:\s+"[^"]*")?)\)/g,
          (all, bang: string, text: string, href: string, title: string) => {
            if (/^(?:[a-z]+:|#|\/|\{\{)/i.test(href)) return all;
            const [target, hash = ''] = href.split('#');
            const resolved = path.posix.normalize(
              path.posix.join(path.posix.dirname(sourceFile), decodeURI(target)),
            );
            const slug = fileToSlug.get(resolved);
            const anchor = hash ? `#${hash}` : '';
            if (slug && !bang) return `[${text}](/docs/${slug}${anchor}${title})`;
            const url = bang
              ? `https://raw.githubusercontent.com/ringkits/ui/main/${resolved}`
              : `${repository}/blob/main/${resolved}${anchor}`;
            return `${bang}[${text}](${url}${title})`;
          },
        );
    })
    .join('\n');
}

function componentBody(component: DocComponent, guide: string | undefined) {
  const story = component.storyId
    ? `{{STORYBOOK_URL}}/?path=/story/${encodeURIComponent(component.storyId)}`
    : undefined;
  const lines = [
    `> ${component.description}`,
    '',
    '| 项 | 内容 |',
    '| --- | --- |',
    `| 名称 | ${component.name} |`,
    `| 层 | ${component.layerName} |`,
    `| 导入入口 | \`${component.importPath}\` |`,
    `| Storybook | ${story ? `[参数调试](${story})（${component.stories} 个 story）` : '—'} |`,
    `| 示例源码 | [${component.sourceFile}](${repository}/blob/main/${component.sourceFile}) |`,
    '',
    '本页预览直接运行共享组件示例。使用右上角主题菜单检查配色和密度；下方提供用法与检查记录。',
    '',
  ];
  lines.push(
    '## 示例',
    '',
    ...component.examples.examples.map((example) =>
      `- [${example.title}](${repository}/blob/main/${example.sourceFile ?? component.examples.file}#L${example.line})`,
    ),
    '',
  );
  if (guide) lines.push('## 使用指南', '', guide.trim(), '');
  const escapeCell = (value: string) => value.replace(/\r?\n/g, ' ').replaceAll('|', '\\|');
  lines.push('## API', '');
  for (const member of component.api.components) {
    lines.push(`### ${member.name}`, '');
    for (const [label, slot] of [['属性', false], ['插槽', true]] as const) {
      const rows = member.props.filter((prop) => Boolean(prop.slot) === slot);
      if (!rows.length) continue;
      lines.push(
        `| ${label} | 类型 | 默认值 | 必填 |`,
        '| --- | --- | --- | --- |',
        ...rows.map((row) => {
          const required = row.required ? '是' : (row.requiredIn?.join('、') ?? '—');
          return `| \`${row.name}\` | \`${escapeCell(row.type)}\` | ${escapeCell(row.defaultValue ?? '—')} | ${required} |`;
        }),
        '',
      );
    }
  }
  for (const member of component.api.functions) {
    lines.push(`### ${member.name}`, '', '```ts', member.signature, '```', '');
  }
  return lines.join('\n');
}

export function loadDocs(): DocsData {
  const examples = JSON.parse(fs.readFileSync(exampleIndexPath, 'utf8')) as Record<string, DocExamples>;
  const componentApi = createComponentApi(repoRoot);
  const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8')) as {
    collections: DocCollection[];
    entries: Array<{
      layer: keyof typeof layerInfo;
      collection: string;
      category: string;
      id: string;
      name: string;
      description: string;
      storyId?: string;
      demoFile: string;
      demoExport: string;
      stories: number;
    }>;
  };
  const fileToSlug = new Map<string, string>();
  for (const spec of [...authored, ...guides, ...recipes, ...design]) fileToSlug.set(spec.file, spec.slug);
  for (const [legacyFile, slug] of Object.entries(legacyGuideAliases)) fileToSlug.set(legacyFile, slug);
  for (const entry of manifest.entries) {
    fileToSlug.set(
      guideAliases[entry.id] ?? `docs/components/${entry.id}.md`,
      `components/${entry.id}`,
    );
  }
  const pages: DocPage[] = [];
  const sections: DocSection[] = [];
  const section = (title: string, slugs: string[]) => sections.push({ title, slugs });

  const startSlugs: string[] = [];
  for (const spec of authored) {
    const { data, content } = frontmatter(read(spec.file));
    const { title, body } = stripTitle(content);
    pages.push({
      slug: spec.slug,
      title: data.title || title,
      description: data.description || '',
      section: '开始',
      source: spec.file,
      body: rewriteLinks(body, spec.file, fileToSlug),
    });
    startSlugs.push(spec.slug);
  }
  section('开始', startSlugs);

  for (const [name, specs] of [
    ['指南', guides],
    ['配方', recipes],
    [designSystemSection, design],
  ] as const) {
    for (const spec of specs) {
      const { body } = stripTitle(read(spec.file));
      pages.push({
        slug: spec.slug,
        title: spec.title,
        description: spec.description,
        section: name,
        source: spec.file,
        body: rewriteLinks(body, spec.file, fileToSlug),
      });
    }
    section(
      name,
      specs.map((spec) => spec.slug),
    );
  }

  for (const layer of Object.keys(layerInfo) as Array<keyof typeof layerInfo>) {
    for (const entry of manifest.entries.filter((item) => item.layer === layer)) {
      const collection = manifest.collections.find((item) => item.id === entry.collection)!;
      const category = collection.categories.find((item) => item.id === entry.category)!;
      const curated = curatedExampleManifest[entry.id];
      const storyGroup = examples[entry.id];
      const selection = publishedStoryExamples[entry.id];
      const storyList = selection
        ? selection.map((name) => {
            const story = storyGroup.examples.find((item) => item.name === name);
            if (!story) throw new Error(`${entry.id}: unknown public example ${name}`);
            return story;
          })
        : storyGroup.examples.filter((item) => {
            if (storyGroup.examples.length <= 1 || item.name !== 'Overview') return true;
            const code = demoSource(storyGroup.file, item.name) ?? '';
            return !new RegExp(`<${entry.demoExport}(?:\\s|/|>)`).test(code);
          });
      const publicStories = storyList.length ? storyList : storyGroup.examples;
      const rawDemo = curated ? read(curated.primary.file) : demoSource(entry.demoFile, entry.demoExport);
      const componentExamples = curated
        ? {
            file: curated.primary.file,
            curated: true,
            examples: curated.examples.map((item) => ({
              name: item.name,
              title: item.title,
              line: 1,
              sourceFile: item.file,
              code: read(item.file),
              curated: true,
            })),
          }
        : {
            file: storyGroup.file,
            examples: publicStories.map((item) => ({
              ...item,
              sourceFile: storyGroup.file,
              code: demoSource(storyGroup.file, item.name),
            })),
          };
      const component: DocComponent = {
        id: entry.id,
        layer,
        layerName: layerInfo[layer].name,
        collection: collection.id,
        collectionName: collection.label,
        category: category.id,
        categoryName: category.label,
        importPath: layerInfo[layer].importPath,
        name: entry.name,
        description: entry.description,
        storyId: entry.storyId,
        stories: entry.stories,
        examples: componentExamples,
        api: componentApi(entry.id, entry.name, layer),
        sourceFile: curated ? curated.primary.file : entry.demoFile,
        demoCode: rawDemo ?? '',
      };
      const guideFile = guideAliases[entry.id] ?? `docs/components/${entry.id}.md`;
      const authoredGuide = fs.existsSync(path.join(repoRoot, guideFile))
        ? frontmatter(read(guideFile))
        : undefined;
      const guide = authoredGuide
        ? rewriteLinks(stripTitle(authoredGuide.content).body, guideFile, fileToSlug)
        : undefined;
      component.guide = guide;
      const slug = `components/${entry.id}`;
      pages.push({
        slug,
        title: componentTitle(entry.name),
        description: authoredGuide?.data.description || entry.description,
        section: category.label,
        source: guide ? guideFile : component.sourceFile,
        body: componentBody(component, guide),
        component,
      });
    }
  }
  const titleBySlug = new Map(pages.map((page) => [page.slug, page.title]));
  for (const collection of manifest.collections) {
    for (const category of collection.categories) {
      const slugs = category.components
        .map((id) => `components/${id}`)
        .sort((a, b) => (titleBySlug.get(a) ?? a).localeCompare(titleBySlug.get(b) ?? b, 'en'));
      sections.push({
        title: category.label,
        collection: collection.id,
        category: category.id,
        slugs,
      });
    }
  }
  return { pages, sections, collections: manifest.collections };
}

export function watchedFiles(data: DocsData) {
  return [
    ...data.pages.flatMap((page) =>
      page.component ? [path.join(repoRoot, page.component.sourceFile)] : [],
    ),
    manifestPath,
    exampleIndexPath,
    ...fs.readdirSync(path.join(repoRoot, 'apps/lab/src/examples'), { recursive: true, withFileTypes: true })
      .filter((file) => file.isFile() && /\.tsx?$/.test(file.name))
      .map((file) => path.join(file.parentPath, file.name)),
    ...fs.readdirSync(path.join(repoRoot, 'packages/ui/src'), { recursive: true, withFileTypes: true })
      .filter((file) => file.isFile() && /\.tsx?$/.test(file.name))
      .map((file) => path.join(file.parentPath, file.name)),
    ...fs
      .readdirSync(contentDir, { recursive: true, withFileTypes: true })
      .filter((file) => file.isFile() && /\.md$/i.test(file.name))
      .map((file) => path.join(file.parentPath, file.name)),
    ...[...guides, ...recipes, ...design].map((spec) => path.join(repoRoot, spec.file)),
    ...fs
      .readdirSync(path.join(repoRoot, 'docs/components'))
      .map((file) => path.join(repoRoot, 'docs/components', file)),
  ];
}

export interface OutputUrls {
  site: string;
  storybook: string;
}

/** Absolute links for agent-facing Markdown; doc links point at their `.md` mirrors. */
export function toMarkdown(page: DocPage, urls: OutputUrls) {
  const header = [
    `# ${page.title}`,
    '',
    page.description ? `${page.description}\n` : '',
    `网页：${urls.site}/docs/${page.slug} · Markdown：${urls.site}/docs/${page.slug}.md`,
    '',
  ].join('\n');
  return resolve(`${header}\n${page.body.trim()}\n`, urls);
}

function resolve(markdown: string, urls: OutputUrls) {
  return markdown
    .replaceAll('{{SITE_URL}}', urls.site)
    .replaceAll('{{STORYBOOK_URL}}', urls.storybook)
    .replace(
      /\]\(\/docs\/([^)#\s]+)(#[^)\s]*)?/g,
      (_all, slug: string, hash = '') => `](${urls.site}/docs/${slug}.md${hash}`,
    )
    .replace(/\]\(\/(?!\/)/g, `](${urls.site}/`);
}

export function llmsIndex(data: DocsData, urls: OutputUrls) {
  const bySlug = new Map(data.pages.map((page) => [page.slug, page]));
  const lines = [
    '# Ring UI',
    '',
    '> 面向桌面工具的 React 组件库。包含基础、复杂和内容展示三个入口，使用 Base UI 和语义 tokens。',
    '',
    '- 安装：`npm install @ringkits/ui @ringkits/tokens`，入口依次引入 `@ringkits/tokens/css` 与 `@ringkits/ui/styles.css`，用 `<RingThemeProvider root>` 包住应用。',
    '- 普通页面只使用公开组件与语义 token，不写应用 CSS、间距或排版 utility；带侧栏的应用使用工作台布局。',
    `- 每个链接都是 Markdown；整站全文见 ${urls.site}/llms-full.txt。`,
    '',
  ];
  for (const section of data.sections) {
    lines.push(`## ${section.title}`, '');
    for (const slug of section.slugs) {
      const page = bySlug.get(slug)!;
      lines.push(
        `- [${page.title}](${urls.site}/docs/${slug}.md)${page.description ? `: ${page.description}` : ''}`,
      );
    }
    lines.push('');
  }
  lines.push(
    '## Optional',
    '',
    `- [全文](${urls.site}/llms-full.txt): 所有文档与组件页合并为一个文件`,
    `- [组件](${urls.site}/docs/components): 组件目录与实时预览`,
    `- [Storybook](${urls.storybook}/): 参数调试与变体`,
    `- [源码](${repository}): GitHub 仓库`,
    '',
  );
  return lines.join('\n');
}

export function llmsFull(data: DocsData, urls: OutputUrls) {
  return [
    '# Ring UI — 完整文档',
    '',
    `> 由 ${urls.site}/llms.txt 索引的全部页面。每页以分隔线开始，并标注网页与 Markdown 地址。`,
    '',
    ...data.pages.map((page) => `---\n\n${toMarkdown(page, urls)}`),
  ].join('\n');
}
