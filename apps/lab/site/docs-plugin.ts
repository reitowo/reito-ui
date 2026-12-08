import fs from 'node:fs';
import path from 'node:path';
import type { Plugin, ResolvedConfig } from 'vite';
import {
  llmsFull,
  llmsIndex,
  loadDocs,
  toMarkdown,
  watchedFiles,
  type OutputUrls,
} from './docs-pipeline.ts';
import type { DocContent, DocPage, DocSummary } from '../src/site/docs-types.ts';

const virtualId = 'virtual:ring-docs';
const resolvedId = `\0${virtualId}`;
const trim = (value: string) => value.replace(/\/+$/, '');
const escape = (value: string) =>
  value.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

/** Share the navigation index through a virtual module and serve each article's JSON and Markdown by URL. */
export function ringDocs(): Plugin {
  let config: ResolvedConfig;
  const snapshot = () => {
    const data = loadDocs();
    const pages = new Map(data.pages.map((page) => [page.slug, page]));
    const watched = new Set(watchedFiles(data).map((file) => path.resolve(file)));
    return { data, pages, watched };
  };
  let docs = snapshot();

  function summary({ body, component, ...page }: DocPage): DocSummary {
    if (!component) return page;
    const { guide, demoCode, examples, api, ...metadata } = component;
    return { ...page, component: metadata };
  }

  // Render exactly the resource requested. Only the navigation index belongs in the site bundle.
  function resource(key: string, urls: OutputUrls) {
    if (key === 'llms.txt') return { type: 'text/plain', body: llmsIndex(docs.data, urls) };
    if (key === 'llms-full.txt') return { type: 'text/plain', body: llmsFull(docs.data, urls) };
    const match = /^docs\/(.+?)(\.md|\/content\.json)$/.exec(key);
    const page = match && docs.pages.get(match[1]);
    if (!page || !match) return undefined;
    if (match[2] === '.md') return { type: 'text/markdown', body: toMarkdown(page, urls) };
    const content: DocContent = {
      markdown: page.component ? (page.component.guide ?? '') : page.body,
      demoCode: page.component?.demoCode,
      examples: page.component?.examples,
      api: page.component?.api,
    };
    return { type: 'application/json', body: JSON.stringify(content) };
  }

  return {
    name: 'ring-docs',
    configResolved(resolved) {
      config = resolved;
    },
    resolveId(id) {
      return id === virtualId ? resolvedId : undefined;
    },
    load(id) {
      if (id !== resolvedId) return undefined;
      for (const file of docs.watched) this.addWatchFile(file);
      return `export default ${JSON.stringify({ ...docs.data, pages: docs.data.pages.map(summary) })};`;
    },
    handleHotUpdate({ file, server }) {
      if (!docs.watched.has(path.resolve(file))) return undefined;
      docs = snapshot();
      const module = server.moduleGraph.getModuleById(resolvedId);
      if (module) server.moduleGraph.invalidateModule(module);
      server.ws.send({ type: 'full-reload' });
      return [];
    },
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const base = config.base;
        const url = (req.url ?? '').split('?')[0];
        if (!url.startsWith(base)) return next();
        const key = url.slice(base.length);
        const site = trim(`http://${req.headers.host}${base}`);
        const entry = resource(key, {
          site,
          storybook: trim(process.env.VITE_STORYBOOK_URL || 'http://127.0.0.1:6006'),
        });
        if (!entry) return next();
        res.setHeader('Content-Type', entry.type + '; charset=utf-8');
        res.end(entry.body);
      });
    },
    closeBundle() {
      if (config.command !== 'build') return;
      const dist = path.resolve(config.root, config.build.outDir);
      const indexPath = path.join(dist, 'index.html');
      if (!fs.existsSync(indexPath)) return;
      const site = trim(process.env.VITE_SITE_URL || 'https://reitowo.github.io/ring-ui');
      const urls = { site, storybook: trim(process.env.VITE_STORYBOOK_URL || `${site}/storybook`) };
      const resources = [
        'llms.txt',
        'llms-full.txt',
        ...docs.data.pages.flatMap(({ slug }) => [`docs/${slug}.md`, `docs/${slug}/content.json`]),
      ];
      for (const file of resources) {
        const entry = resource(file, urls)!;
        fs.mkdirSync(path.dirname(path.join(dist, file)), { recursive: true });
        fs.writeFileSync(path.join(dist, file), entry.body);
      }
      const shell = fs.readFileSync(indexPath, 'utf8');
      const write = (route: string, title: string, description: string, markdown?: string) => {
        const head = [
          `<title>${escape(title)}</title>`,
          `<meta name="description" content="${escape(description)}"/>`,
          markdown
            ? `<link rel="alternate" type="text/markdown" href="${config.base}${markdown}"/>`
            : '',
        ].join('');
        const html = shell
          .replace(/<title>[\s\S]*?<\/title>/, '')
          .replace(/<meta name="description"[^>]*>/, '')
          .replace('</head>', `${head}</head>`);
        fs.mkdirSync(path.join(dist, route), { recursive: true });
        fs.writeFileSync(path.join(dist, route, 'index.html'), html);
      };
      write(
        'docs',
        '文档 · Ring UI',
        '安装、主题、页面组合与全部组件文档。',
        'docs/introduction.md',
      );
      for (const page of docs.data.pages)
        write(
          `docs/${page.slug}`,
          `${page.title} · Ring UI 文档`,
          page.description,
          `docs/${page.slug}.md`,
        );
    },
  };
}
