import { readFileSync, existsSync } from 'node:fs';
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { build } from 'vite';
const archives = new Map();
for (const name of ['tokens', 'ui']) {
  const pkg = JSON.parse(readFileSync(`packages/${name}/package.json`, 'utf8'));
  const archive = `artifacts/ringkits-${name}-${pkg.version}.tgz`;
  if (!existsSync(archive)) throw Error(`Missing ${archive}`);
  const files = new Set(execFileSync('tar', ['-tzf', archive], { encoding: 'utf8' }).trim().split(/\r?\n/));
  for (const file of files) {
    if (!/^package\/(?:dist\/|src\/tokens\.json$|package\.json$|README\.md$|LICENSE$|THIRD_PARTY_NOTICES\.md$)/.test(file)) throw Error(`Unexpected package file: ${file}`);
  }
  for (const file of ['README.md', 'LICENSE', 'package.json', ...(name === 'ui' ? ['THIRD_PARTY_NOTICES.md'] : [])]) {
    if (!files.has(`package/${file}`)) throw Error(`Missing ${file}`);
  }
  const walk = entry => {
    if (typeof entry === 'string' && !files.has(`package/${entry.replace(/^\.\//, '')}`)) throw Error(`Missing export: ${entry}`);
    if (entry && typeof entry === 'object') Object.values(entry).forEach(walk);
  };
  walk(pkg.exports);
  archives.set(name, path.resolve(archive));
  if (pkg.publishConfig?.access !== 'public' || pkg.publishConfig?.registry !== 'https://registry.npmjs.org/') throw Error('Wrong publish destination');
  console.log(`${pkg.name}@${pkg.version}: ${files.size} files, package contract passed`);
}

// Resolve the tarballs as an application would. A published barrel must let the
// consumer discard the editor, scheduler and chart when it uses only Timeline.
// Resolve third-party dependencies from the workspace lockfile, including non-hoisted ones.
const scratch = path.resolve('packages/ui/.dev');
await mkdir(scratch, { recursive: true });
const consumer = await mkdtemp(path.join(scratch, 'packed-consumer-'));
try {
  // Give the app its own package boundary so resolution cannot select the enclosing workspace's self-reference.
  await writeFile(path.join(consumer, 'package.json'), JSON.stringify({ name: 'ring-packed-consumer', private: true, type: 'module' }));
  for (const [name, archive] of archives) {
    const destination = path.join(consumer, 'node_modules', '@ringkits', name);
    await mkdir(destination, { recursive: true });
    execFileSync('tar', ['-xzf', archive, '-C', destination, '--strip-components=1']);
  }
  const entry = path.join(consumer, 'timeline.js');
  await writeFile(entry, 'export { Timeline } from "@ringkits/ui/complex";\n');
  const result = await build({
    root: consumer,
    configFile: false,
    logLevel: 'silent',
    build: {
      write: false,
      lib: { entry, formats: ['es'], fileName: 'timeline' },
      minify: true,
      rolldownOptions: { external: ['react', 'react/jsx-runtime', 'react-dom', 'react-dom/client'] },
    },
  });
  const chunks = [result].flat().flatMap((bundle) => bundle.output).filter((item) => item.type === 'chunk');
  assert.ok(chunks.some((chunk) => chunk.exports.includes('Timeline')));
  const modules = chunks.flatMap((chunk) => Object.keys(chunk.modules));
  const packedDist = path.join(consumer, 'node_modules/@ringkits/ui/dist').replaceAll('\\', '/') + '/';
  assert.ok(modules.some((id) => id.replaceAll('\\', '/').startsWith(packedDist)), 'Expected the packed UI');
  const unrelated = modules.filter((id) => /[\\/](?:@tiptap|@fullcalendar|recharts)[\\/]/.test(id));
  assert.deepEqual(unrelated, [], 'Timeline pulled in an unrelated feature dependency');
  const bytes = chunks.reduce((sum, chunk) => sum + Buffer.byteLength(chunk.code), 0);
  console.log(`Packed Timeline consumer: ${bytes} JS bytes`);
} finally {
  if (path.dirname(consumer) !== scratch) throw new Error('Invalid temporary consumer directory');
  await rm(consumer, { recursive: true, force: true });
}
