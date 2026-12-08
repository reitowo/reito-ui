import { mkdir, readFile } from 'node:fs/promises';
import { spawnSync } from 'node:child_process';

if (!process.env.npm_execpath) throw new Error('Run with npm run pack:library.');
await mkdir('artifacts', { recursive: true });

function exportTargets(entry) {
  return typeof entry === 'string' ? [entry] : Object.values(entry).flatMap(exportTargets);
}

for (const folder of ['tokens', 'ui']) {
  const manifest = JSON.parse(await readFile(new URL(`../packages/${folder}/package.json`, import.meta.url), 'utf8'));
  const result = spawnSync(process.execPath, [
    process.env.npm_execpath, 'pack', '--workspace', manifest.name, '--pack-destination', 'artifacts', '--json',
  ], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'inherit'] });
  if (result.error) throw result.error;
  if (result.status !== 0) process.exit(result.status || 1);
  const [archive] = JSON.parse(result.stdout);
  const files = new Set(archive.files.map(file => file.path.replaceAll('\\', '/')));
  for (const [name, entry] of Object.entries(manifest.exports)) {
    for (const target of exportTargets(entry)) {
      if (!files.has(target.replace(/^\.\//, ''))) {
        throw new Error(`${archive.filename}: missing target ${target} for ${name}`);
      }
    }
  }
  if (folder === 'ui') {
    if (!manifest.exports['./content'] || manifest.exports['./ai']) {
      throw new Error('The UI archive must publish the content entry point.');
    }
    const oldAI = [...files].find(file => /^dist\/ai(?:[./]|$)/.test(file));
    if (oldAI) throw new Error(`${archive.filename} includes a retired AI module: ${oldAI}`);
  }
  console.log(`${archive.filename}: verified ${files.size} files and all public export targets`);
}
