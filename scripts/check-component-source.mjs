import { readFile, readdir } from 'node:fs/promises';
import ts from 'typescript';

async function sourceFiles(directory) {
  const entries = await readdir(directory, { withFileTypes: true });
  return (await Promise.all(entries.map(entry => {
    const file = `${directory}/${entry.name}`;
    return entry.isDirectory() ? sourceFiles(file) : /\.tsx?$/.test(file) ? [file] : [];
  }))).flat();
}

const files = await sourceFiles('packages/ui/src');
const problems = [];
let groups = 0;
const classHelpers = new Set(['cn', 'cx', 'classes', 'cva', 'mergeStateClassName']);

// Legacy shadcn spellings. Interaction states, edges, elevation and motion belong to
// packages/ui/src/recipes; components compose those instead of restating utilities.
const bannedClasses = [
  [/(?:^|:)transition-(?:all|colors)$/, 'use a recipe (controlTransitionClassName, interactiveItemTransitionClassName, fieldTransitionClassName, surfaceTransitionClassName) or an explicit transition-[property] list'],
  [/(?:^|:)shadow-(?:xs|sm|md|lg|xl|2xl)$/, 'use popupSurfaceClassName, overlayElevationClassName, raisedElevationClassName or the control elevation recipes'],
  [/(?:^|:)border-input(?:\/\d+)?$/, 'use fieldBorderClassName or selectionMarkClassName'],
  [/(?:hover|focus|focus-visible|active|group-hover|aria-[\w-]+|data-[^:]+):bg-muted(?:\/\d+)?$/, 'bg-muted is the surface color; use hoverSurfaceClassName, selectedSurfaceClassName or the --rui-hover/--rui-active tokens'],
  [/(?:^|:)hover:bg-muted-foreground\/\d+$/, 'use hoverSurfaceClassName'],
  [/^focus-visible:ring-\[length:var\(--rui-focus-width\)\]$/, 'use focusRingClassName, focusRingBorderlessClassName or focusRingInsetClassName'],
  [/^ring-foreground\/10$/, 'use popupSurfaceClassName so floating surfaces stay coupled to the material layer'],
];
const recipeDirectory = 'packages/ui/src/recipes/';

for (const file of files) {
  const source = await readFile(file, 'utf8');
  const tree = ts.createSourceFile(file, source, ts.ScriptTarget.Latest, true,
    file.endsWith('.tsx') ? ts.ScriptKind.TSX : ts.ScriptKind.TS);
  const report = (node, message) => {
    const line = tree.getLineAndCharacterOfPosition(node.getStart(tree)).line + 1;
    problems.push(`${file}:${line}: ${message}`);
  };

  function checkClassText(node, text) {
    if (file.includes(recipeDirectory)) return;
    for (const token of text.split(/\s+/)) {
      for (const [pattern, advice] of bannedClasses) {
        if (pattern.test(token)) report(node, `legacy class "${token}": ${advice}`);
      }
    }
  }

  function visit(node) {
    if (ts.isStringLiteralLike(node)) checkClassText(node, node.text);
    if (ts.isTemplateHead(node) || ts.isTemplateMiddle(node) || ts.isTemplateTail(node)) {
      checkClassText(node, node.text);
    }
    if (ts.isCallExpression(node) && classHelpers.has(node.expression.getText(tree))) {
      groups += 1;
      const documentElements = new Set();
      const recipeParts = [];
      function inspect(child) {
        if (ts.isStringLiteralLike(child)) {
          recipeParts.push(child.text);
          if (child.text.length > 300) report(child, 'split the class recipe into readable layout/state/size groups (maximum 300 characters per fragment)');
          for (const match of child.text.matchAll(/\[&_(p|h[1-6]|ul|ol|li|blockquote|pre|code|table|th|td|img)(?=[\]:>._\[])/g)) documentElements.add(match[1]);
        } else if (ts.isIdentifier(child)) {
          recipeParts.push(child.text);
        }
        ts.forEachChild(child, inspect);
      }
      node.arguments.forEach(inspect);
      if (documentElements.size >= 6) report(node, 'document-wide descendant typography belongs in scoped component CSS');
      if (!file.includes(recipeDirectory)) {
        const combined = recipeParts.join(' ');
        const tokens = combined.split(/\s+/).filter(Boolean);
        if (tokens.includes('popupSurfaceClassName') && tokens.some(t => t === 'border' || t === 'border-border')) {
          report(node, 'popupSurfaceClassName already draws the floating edge ring; remove redundant border / border-border to avoid a double border');
        }
        if (
          tokens.some(t => /(?:data-\[?active(?:=true)?\]?|data-\[active=true\]):bg-(?:accent|sidebar-accent)$/.test(t)) &&
          !tokens.some(t => t === 'selectedSurfaceClassName' || t === 'rui-material-item' || t.includes('--rui-menu-item-elevation'))
        ) {
          report(node, 'active/selected item fill must pair with rui-material-item and shadow-[var(--rui-menu-item-elevation)] (or selectedSurfaceClassName)');
        }
      }
    }
    if (!file.includes(recipeDirectory) && ts.isTemplateExpression(node)) {
      const exprText = node.getText(tree);
      if (exprText.includes('popupSurfaceClassName') && /(?:^|[\s`'"])border(?:-border)?(?:\s|`)/.test(exprText)) {
        report(node, 'popupSurfaceClassName already draws the floating edge ring; remove redundant border / border-border to avoid a double border');
      }
    }
    if (ts.isJsxAttribute(node) && node.name.getText(tree) === 'className' &&
        node.initializer && ts.isStringLiteral(node.initializer)) {
      if (node.initializer.text.length > 300) {
        report(node, 'split the class recipe into readable groups (maximum 300 characters per fragment)');
      }
      if (!file.includes(recipeDirectory)) {
        const tokens = node.initializer.text.split(/\s+/).filter(Boolean);
        if (
          tokens.some(t => /(?:data-\[?active(?:=true)?\]?|data-\[active=true\]):bg-(?:accent|sidebar-accent)$/.test(t)) &&
          !tokens.some(t => t === 'selectedSurfaceClassName' || t === 'rui-material-item' || t.includes('--rui-menu-item-elevation'))
        ) {
          report(node, 'active/selected item fill must pair with rui-material-item and shadow-[var(--rui-menu-item-elevation)] (or selectedSurfaceClassName)');
        }
      }
    }
    ts.forEachChild(node, visit);
  }
  visit(tree);
}

if (problems.length) throw new Error(problems.join('\n'));
console.log(`Component source: ${files.length} files, ${groups} class recipes; readable fragments and scoped document typography checked.`);
