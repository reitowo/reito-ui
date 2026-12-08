import { execFile } from 'node:child_process';
import { access, mkdir, readFile, rename, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';
import { build } from 'esbuild';
import ts from 'typescript';
import { previewDirectory } from './paths.ts';

const project = fileURLToPath(new URL('../../', import.meta.url));
const example = fileURLToPath(new URL('./example.jsx', import.meta.url));
const npmDependencies = { '@hugeicons/core-free-icons': '4.4.0', '@hugeicons/react': '1.1.10' };

async function referenceDependencies() {
  const runtime = path.join(previewDirectory(), 'runtime');
  const modules = path.join(runtime, 'node_modules');
  const installed = await Promise.all(
    Object.entries(npmDependencies).map(async ([name, version]) => {
      try {
        return (
          JSON.parse(await readFile(path.join(modules, name, 'package.json'), 'utf8')).version ===
          version
        );
      } catch {
        return false;
      }
    }),
  );
  if (!installed.every(Boolean)) {
    await mkdir(runtime, { recursive: true });
    await writeFile(
      path.join(runtime, 'package.json'),
      JSON.stringify({
        name: 'ring-private-preview',
        private: true,
        dependencies: npmDependencies,
      }),
    );
    const npm = process.env.npm_execpath;
    if (!npm)
      throw new Error('Use npm run review:affect to install the private preview dependencies.');
    const env = { ...process.env };
    delete env.AFFECTUI_TOKEN;
    await promisify(execFile)(
      process.execPath,
      [
        npm,
        'install',
        '--ignore-scripts',
        '--no-audit',
        '--no-fund',
        '--legacy-peer-deps',
        '--package-lock=false',
      ],
      { cwd: runtime, env },
    );
  }
  return modules;
}

function exportName(slug, text) {
  if (slug === 'resizable') return 'ResizablePanelGroup';
  const ast = ts.createSourceFile(
    slug + '.tsx',
    text,
    ts.ScriptTarget.Latest,
    true,
    ts.ScriptKind.TSX,
  );
  const names = ast.statements.flatMap((n) => {
    if (!n.modifiers?.some((m) => m.kind === ts.SyntaxKind.ExportKeyword)) return [];
    if (ts.isFunctionDeclaration(n) && n.name) return [n.name.text];
    if (ts.isVariableStatement(n))
      return n.declarationList.declarations.map((d) => d.name.getText(ast));
    return [];
  });
  const expected = slug.replaceAll('-', '');
  const found =
    names.find((n) => n.toLowerCase() === expected) ||
    names.find((n) => n.toLowerCase() === expected + 'screen');
  if (!found) throw new Error('Select the documented React export for ' + slug);
  return found;
}

const pageCss = `
  :root{color-scheme:light dark;font-family:system-ui,sans-serif}
  body{margin:0;color:CanvasText;background:Canvas}
  #preview{box-sizing:border-box;display:grid;align-items:center;min-height:9rem;padding:clamp(.75rem,3vw,2rem)}
  #preview[data-layout=overlay]{min-height:23rem}
  #preview[data-layout=wide]{padding:.5rem;align-items:start}
  #example{min-width:0;max-width:48rem;width:100%;margin:auto}
  #preview[data-layout=wide] #example{max-width:none}
  .example-row{display:flex;align-items:center;justify-content:center;flex-wrap:wrap;gap:.75rem}
  .example-stack{display:grid;gap:.75rem}
  output{font-size:.875rem;font-variant-numeric:tabular-nums}
`;

export async function buildRelease(directory, release) {
  const modules = await referenceDependencies();
  const sources = path.join(directory, 'sources');
  const entries = path.join(directory, 'entries');
  const pages = path.join(directory, 'pages');
  await Promise.all([mkdir(entries, { recursive: true }), mkdir(pages, { recursive: true })]);
  const entryPoints = await Promise.all(
    release.targets.map(async (slug) => {
      const name = exportName(slug, await readFile(path.join(sources, slug + '.tsx'), 'utf8'));
      const entry = path.join(entries, slug + '.jsx');
      await writeFile(
        entry,
        [
          'import * as parts from ' + JSON.stringify('@/components/ui/' + slug) + ';',
          'import { mount } from ' + JSON.stringify(example) + ';',
          'mount(' + JSON.stringify(slug) + ',parts.' + name + ',parts);',
        ].join('\n'),
      );
      return entry;
    }),
  );
  const bundled = await build({
    absWorkingDir: project,
    entryPoints,
    outdir: pages,
    entryNames: '[name]',
    bundle: true,
    write: false,
    format: 'iife',
    target: 'es2022',
    jsx: 'automatic',
    minify: true,
    sourcemap: false,
    legalComments: 'inline',
    logLevel: 'silent',
    nodePaths: [path.join(project, 'node_modules'), modules],
    define: { 'process.env.NODE_ENV': '"production"' },
    plugins: [
      {
        name: 'private-affect-registry',
        setup(builder) {
          builder.onResolve({ filter: /^@\/components\/ui\/[a-z0-9-]+$/ }, (args) => ({
            path: path.join(sources, args.path.split('/').at(-1) + '.tsx'),
          }));
        },
      },
    ],
  });
  for (const output of bundled.outputFiles) {
    const slug = path.basename(output.path, '.js');
    const javascript = output.text.replace(/<\/script/gi, '<\\/script');
    const html =
      '<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>AffectUI · ' +
      slug +
      '</title><style>' +
      pageCss +
      '</style></head><body><main id="preview"></main><script>' +
      javascript +
      '</script></body></html>';
    await writeFile(path.join(pages, slug + '.html'), html);
  }
  await Promise.all(release.targets.map((slug) => access(path.join(pages, slug + '.html'))));
}

export async function activateRelease(release) {
  const root = previewDirectory();
  const temporary = path.join(root, release.id + '.tmp');
  await writeFile(
    temporary,
    JSON.stringify({ id: release.id, fetchedAt: release.fetchedAt }) + '\n',
  );
  await rename(temporary, path.join(root, 'current.json'));
}
