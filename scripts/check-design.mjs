import { readFile, readdir } from 'node:fs/promises';
import ts from 'typescript';
import { contrastRatio, tokenColor } from './token-contrast.mjs';

async function files(dir) { return (await Promise.all((await readdir(dir, {withFileTypes:true})).map(async entry => entry.isDirectory() ? files(`${dir}/${entry.name}`) : `${dir}/${entry.name}`))).flat(); }
const css = await readFile('packages/tokens/dist/tokens.css', 'utf8');
const defined = new Set([...css.matchAll(/(--rui-[\w-]+)\s*:/g)].map(match => match[1]));
const styles = (await Promise.all(['packages/ui/src','apps/lab/src','apps/workbench/src','apps/storybook/stories'].map(files))).flat().filter(file=>file.endsWith('.css'));
const problems = [];
const browserControls = new Set(['button', 'input', 'textarea', 'select', 'option', 'optgroup', 'datalist', 'dialog', 'progress', 'meter', 'details', 'summary']);
// Exact DOM implementation boundaries, not feature-level escape hatches.
const controlImplementations = new Map([
  ['packages/ui/src/primitives/textarea.tsx', new Set(['textarea'])],
  ['packages/ui/src/primitives/form-input.tsx', new Set(['input'])],
]);
for (const file of (await Promise.all(['packages/ui/src','apps/lab/src','apps/workbench/src','apps/storybook/stories'].map(files))).flat().filter(file => /\.[jt]sx?$/.test(file))) {
  const content = await readFile(file, 'utf8');
  const source = ts.createSourceFile(file, content, ts.ScriptTarget.Latest, true, file.endsWith('.tsx') ? ts.ScriptKind.TSX : ts.ScriptKind.TS);
  function inspectControl(node) {
    if (ts.isJsxOpeningElement(node) || ts.isJsxSelfClosingElement(node)) {
      const tag = node.tagName.getText(source);
      if (browserControls.has(tag) && !controlImplementations.get(file)?.has(tag)) {
        const line = source.getLineAndCharacterOfPosition(node.getStart(source)).line + 1;
        problems.push(`${file}:${line}: use shared Ring UI / Base UI controls instead of <${tag}>`);
      }
    }
    ts.forEachChild(node, inspectControl);
  }
  inspectControl(source);
  // A justified flex row must say how its children align vertically; the default stretch
  // top-aligns text of different sizes, so a muted caption sits higher than its label.
  for (const [index, line] of content.split('\n').entries()) {
    for (const [, classes] of line.matchAll(/className=["'`{]+([^"'`}]*)/g)) {
      const tokens = classes.split(/\s+/).map((token) => token.replace(/^[\w-]+:/, ''));
      const row = tokens.includes('flex') || tokens.includes('inline-flex');
      const justified = tokens.some((token) => /^justify-(between|end|center|around|evenly)$/.test(token));
      const aligned = tokens.some((token) => /^(items-|flex-col|self-)/.test(token));
      if (row && justified && !aligned) problems.push(`${file}:${index + 1}: justified flex row needs items-center or items-baseline`);
    }
  }
  if (/\b(?:NativeSelect|NativeSelectOption|NativeSelectOptGroup)\b|<select\b|from\s+['"][^'"]*\/(?:native|native-select)(?:\.js)?['"]/.test(content)) {
    problems.push(`${file}: use SelectInput or Select; browser picker compatibility components are not part of this library`);
  }
}
const featureSources = (await Promise.all(['packages/ui/src/basic','packages/ui/src/complex','packages/ui/src/content','apps/lab/src','apps/workbench/src'].map(files))).flat().filter(file => /\.[jt]sx?$/.test(file));
for (const file of featureSources) {
  const content = await readFile(file, 'utf8');
  if (/\b(?:bg|text|border|ring|fill|stroke)-(?:slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose)-\d+\b/.test(content)) problems.push(`${file}: raw Tailwind palette; use a semantic role`);
}
for (const file of (await Promise.all(['packages/ui/src/primitives','packages/ui/src/basic'].map(files))).flat().filter(file => /\.[jt]sx?$/.test(file))) {
  if (/from\s+['"][^'"]*\/(?:complex|content|affect)\//.test(await readFile(file,'utf8'))) problems.push(`${file}: foundation must not depend on application layers`);
}
for (const file of styles) for (const [,name] of (await readFile(file, 'utf8')).matchAll(/(--rui-[\w-]+)\s*:/g)) defined.add(name);
for (const file of styles) {
  const content = await readFile(file, 'utf8');
  for (const [index, line] of content.split('\n').entries()) {
    if (/display:\s*(inline-)?flex\b/.test(line) && /justify-content:\s*(space-between|flex-end|end|center|space-around|space-evenly)/.test(line) && !/align-items|flex-direction:\s*column/.test(line)) {
      problems.push(`${file}:${index + 1}: justified flex row needs align-items`);
    }
  }
  for (const [,name] of content.matchAll(/var\((--rui-[\w-]+)/g)) if (!defined.has(name)) problems.push(`${file}: undefined token ${name}`);
  if (/(?:#[\da-f]{3,8}\b|\brgba?\(\s*\d|\bhsla?\(\s*\d)/i.test(content)) problems.push(`${file}: raw palette color; use semantic tokens`);
}
const data = JSON.parse(await readFile('packages/tokens/src/tokens.json', 'utf8'));
const lookup = path => path.split('.').reduce((value,key)=>value[key],data);
let contrastChecks = 0;
for (const [theme,values] of Object.entries(data.themes)) {
  const pairs = ['text','text-secondary','text-muted'].flatMap(fg=>['bg','surface','elevated','hover','active','sunken'].map(bg=>[fg,bg,4.5]));
  const syntaxRoles = ['comment','keyword','string','number','function','type','property','operator','punctuation'];
  // All CodeBlock variants now use their code surface; embedded code inherits a work surface.
  // Resolve the actual surface-style slots in the current scheme.
  const codeSurfaces = ['bg','surface','elevated','components.code-block.surface', ...Object.keys(data.surfaceStyles).map(style => `surfaceStyles.${style}.surface-fill`)];
  pairs.push(...syntaxRoles.flatMap(role=>codeSurfaces.map(bg=>[`syntax-${role}`,bg,4.5])));
  pairs.push(['on-primary','primary',4.5], ['on-primary','primary-hover',4.5], ['on-action-accent','action-accent-hover',4.5], ['on-action-accent','action-accent',4.5], ...['accent','success','warning','danger'].map(name=>[name,`${name}-soft`,4.5]), ...['bg','surface','elevated'].map(bg=>['border-strong',bg,3]), ...['success','danger'].map(fg=>[fg,'sunken',4.5]));
  pairs.push(['on-selection','selection',3]);
  for (const [fg,bg,min,underlay='elevated'] of pairs) {
    contrastChecks++;
    const foreground=tokenColor(data,fg.includes('.')?lookup(fg):values[fg],theme);
    const background=tokenColor(data,bg.includes('.')?lookup(bg):values[bg],theme);
    const actual=contrastRatio(foreground,background,tokenColor(data,values[underlay],theme));
    if(actual<min) problems.push(`${theme}: ${fg} on ${bg} contrast ${actual.toFixed(2)} < ${min}`);
  }
}
if (problems.length) throw new Error(problems.join('\n'));
console.log(`${styles.length} stylesheets use defined semantic tokens; ${featureSources.length} feature sources use semantic palette classes; foundation dependency direction checked; ${contrastChecks} contrast pairs passed their required thresholds.`);
