import fs from 'node:fs';
import path from 'node:path';
import ts from 'typescript';

/**
 * Build a copyable module from an actual demo and its same-file declarations.
 * Explicit public import mappings keep private implementation paths out of the result.
 * Families opt in only after the resulting module has compiled as a package consumer.
 */
export function demoModule(
  root: string,
  file: string,
  name: string,
  publicImports: Record<string, string>,
): string {
  const text = fs.readFileSync(path.join(root, file), 'utf8');
  const source = ts.createSourceFile(file, text, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  const declarations = new Map<string, ts.Statement>();
  const imports = new Map<string, { node: ts.ImportDeclaration; binding: ts.ImportSpecifier }>();
  for (const node of source.statements) {
    if (ts.isImportDeclaration(node)) {
      const bindings = node.importClause?.namedBindings;
      if (bindings && ts.isNamedImports(bindings))
        for (const binding of bindings.elements) imports.set(binding.name.text, { node, binding });
    } else if (ts.isVariableStatement(node)) {
      for (const item of node.declarationList.declarations)
        if (ts.isIdentifier(item.name)) declarations.set(item.name.text, node);
    } else if ('name' in node && node.name && ts.isIdentifier(node.name as ts.Node)) {
      declarations.set((node.name as ts.Identifier).text, node);
    }
  }
  const selected = new Set<ts.Statement>();
  const usedImports = new Set<string>();
  function include(symbol: string) {
    const declaration = declarations.get(symbol);
    if (!declaration) {
      if (imports.has(symbol)) usedImports.add(symbol);
      return;
    }
    if (selected.has(declaration)) return;
    selected.add(declaration);
    function visit(node: ts.Node) {
      if (ts.isIdentifier(node)) include(node.text);
      ts.forEachChild(node, visit);
    }
    visit(declaration);
  }
  if (!declarations.has(name)) throw new Error(`Missing demo declaration ${file}:${name}`);
  include(name);
  const grouped = new Map<string, Set<string>>();
  for (const symbol of usedImports) {
    const { node, binding } = imports.get(symbol)!;
    const original = (node.moduleSpecifier as ts.StringLiteral).text;
    const target = publicImports[original] ?? original;
    if (target.startsWith('.'))
      throw new Error(`Unmapped private demo import: ${file}:${original}`);
    const bindings = grouped.get(target) ?? new Set<string>();
    bindings.add(
      `${node.importClause?.isTypeOnly || binding.isTypeOnly ? 'type ' : ''}${binding.propertyName ? `${binding.propertyName.text} as ` : ''}${symbol}`,
    );
    grouped.set(target, bindings);
  }
  return [
    ...[...grouped].map(
      ([target, bindings]) => `import { ${[...bindings].join(', ')} } from '${target}';`,
    ),
    '',
    ...source.statements.filter((node) => selected.has(node)).map((node) => node.getText(source)),
    '',
  ].join('\n');
}
