import path from 'node:path';
import ts from 'typescript';
import type { DocApi, DocApiExport, DocApiProp } from '../src/site/docs-types.ts';

const layers = {
  basic: 'basic.ts',
  complex: 'complex/index.ts',
  content: 'content/index.ts',
} as const;

const siblingParts: Record<string, string[]> = {
  field: ['label'],
  select: ['select-input'],
};

const primaryHostProps = new Set(['children', 'className', 'id', 'ref', 'style']);
const importantProps = new Map(
  ['mode', 'inline', 'variant', 'size', 'value', 'defaultValue', 'onValueChange'].map(
    (name, index) => [name, index],
  ),
);
const normalize = (value: string) => value.replace(/[^a-z0-9]/gi, '').toLowerCase();
const flags =
  ts.TypeFormatFlags.NoTruncation | ts.TypeFormatFlags.UseAliasDefinedOutsideCurrentScope;

function declarationLocation(
  root: string,
  declaration: ts.Declaration,
  name: string,
): DocApiExport {
  const source = declaration.getSourceFile();
  return {
    name,
    file: path.relative(root, source.fileName).replaceAll('\\', '/'),
    line: source.getLineAndCharacterOfPosition(declaration.getStart(source)).line + 1,
  };
}

function literalValue(node: ts.Expression | undefined) {
  if (!node) return undefined;
  if (
    ts.isLiteralExpression(node) ||
    node.kind === ts.SyntaxKind.TrueKeyword ||
    node.kind === ts.SyntaxKind.FalseKeyword ||
    node.kind === ts.SyntaxKind.NullKeyword ||
    (ts.isArrayLiteralExpression(node) && !node.elements.length) ||
    (ts.isObjectLiteralExpression(node) && !node.properties.length) ||
    (ts.isPrefixUnaryExpression(node) && ts.isNumericLiteral(node.operand))
  )
    return node.getText();
  return undefined;
}

function readDefaults(declarations: readonly ts.Declaration[]) {
  const defaults = new Map<string, string>();
  for (const declaration of declarations) {
    const method = ts.isFunctionLike(declaration)
      ? declaration
      : ts.isVariableDeclaration(declaration) &&
          declaration.initializer &&
          ts.isFunctionLike(declaration.initializer)
        ? declaration.initializer
        : undefined;
    const binding = method?.parameters[0]?.name;
    if (!binding || !ts.isObjectBindingPattern(binding)) continue;
    for (const item of binding.elements) {
      const value = literalValue(item.initializer);
      const name = item.propertyName ?? item.name;
      if (value !== undefined && (ts.isIdentifier(name) || ts.isStringLiteral(name))) {
        defaults.set(name.text, value);
      }
    }
  }
  return defaults;
}

/** Read package exports rather than the props of the catalog's demo wrappers. */
export function createComponentApi(root: string) {
  const packageRoot = path.join(root, 'packages/ui');
  const sourceRoot = path.join(packageRoot, 'src');
  const entries = Object.fromEntries(
    Object.entries(layers).map(([name, file]) => [name, path.join(sourceRoot, file)]),
  ) as Record<keyof typeof layers, string>;
  const config = path.join(packageRoot, 'tsconfig.json');
  const { config: json, error } = ts.readConfigFile(config, ts.sys.readFile);
  if (error) throw new Error(ts.flattenDiagnosticMessageText(error.messageText, '\n'));
  const { options } = ts.parseJsonConfigFileContent(json, ts.sys, packageRoot);
  const program = ts.createProgram(Object.values(entries), options);
  const checker = program.getTypeChecker();

  function parts(layer: keyof typeof layers) {
    const source = program.getSourceFile(entries[layer])!;
    const module = checker.getSymbolAtLocation(source)!;
    return checker.getExportsOfModule(module).flatMap((exported) => {
      const symbol =
        exported.flags & ts.SymbolFlags.Alias ? checker.getAliasedSymbol(exported) : exported;
      const decl = symbol.valueDeclaration;
      if (!decl || decl.getSourceFile().isDeclarationFile) return [];
      const relative = path.relative(sourceRoot, decl.getSourceFile().fileName);
      if (relative.startsWith('..') || path.isAbsolute(relative)) return [];
      const type = checker.getTypeOfSymbolAtLocation(symbol, decl);
      const signatures = type.getCallSignatures();
      if (!signatures.length) return [];
      return [
        {
          ...declarationLocation(root, decl, exported.name),
          symbol,
          type,
          signatures,
          stem: path.basename(decl.getSourceFile().fileName).replace(/\.[^.]+$/, ''),
        },
      ];
    });
  }

  const exports = { basic: parts('basic'), complex: parts('complex'), content: parts('content') };

  function formatTypeMembers(
  checker: ts.TypeChecker,
  propName: string,
  type: ts.Type,
  declaration: ts.Declaration,
): string[] {
  const nonUndefined = type.isUnion()
    ? type.types.filter((value) => !(value.flags & (ts.TypeFlags.Undefined | ts.TypeFlags.Never)))
    : !(type.flags & (ts.TypeFlags.Undefined | ts.TypeFlags.Never))
      ? [type]
      : [];
  if (!nonUndefined.length) return [];

  const nonNull = checker.getNonNullableType(type);
  const fullText = checker.typeToString(nonNull, declaration, flags);

  if (
    nonNull.aliasSymbol?.name === 'ReactNode' ||
    (fullText.includes('ReactPortal') && fullText.includes('Iterable<ReactNode>'))
  ) {
    return ['ReactNode'];
  }

  if (propName === 'ref') {
    const matches = [...fullText.matchAll(/(?:RefObject|Ref)<([^|<>]+?)(?:\s*\|\s*null)?>|\(instance:\s*([^|)]+?)\s*\|\s*null\)/g)];
    const targets = [...new Set(matches.map((m) => (m[1] || m[2]).trim()).filter(Boolean))];
    if (targets.length) {
      return [`Ref<${targets.join(' | ')}>`];
    }
    return [fullText.replace(/\s*\|\s*DO_NOT_USE_OR_YOU_WILL_BE_FIRED_[^|)&\s]+/g, '')];
  }

  if (nonNull.aliasSymbol) {
    const isPureLiteralUnion =
      nonNull.isUnion() &&
      nonNull.types.every(
        (member) =>
          member.isStringLiteral() ||
          member.isNumberLiteral() ||
          (member.flags & (ts.TypeFlags.BooleanLiteral | ts.TypeFlags.Null)) !== 0,
      );
    if (!isPureLiteralUnion) {
      return [checker.typeToString(nonNull, declaration, flags)];
    }
  }

  return nonUndefined.map((value) => checker.typeToString(value, declaration, flags));
}

function describeProps(symbol: ts.Symbol, signatures: readonly ts.Signature[]): DocApiProp[] {
    const defaults = readDefaults([
      ...(symbol.declarations ?? []),
      ...signatures.flatMap((signature) => signature.getDeclaration() ?? []),
    ]);
    const shapes = signatures.flatMap((signature) => {
      const first = signature.parameters[0];
      const declaration = first?.valueDeclaration ?? signature.getDeclaration();
      if (!first || !declaration) return [];
      const params = checker.getTypeOfSymbolAtLocation(first, declaration);
      return params.isUnion() ? params.types : [params];
    });
    type Prop = {
      types: Set<string>;
      required: string[];
      description?: string;
      defaultValue?: string;
    };
    const grouped = new Map<string, Prop>();
    for (const shape of shapes) {
      const mode = shape.getProperty('mode');
      const modeDecl = mode?.valueDeclaration ?? mode?.declarations?.[0];
      const modeType = mode && modeDecl && checker.getTypeOfSymbolAtLocation(mode, modeDecl);
      const branch = modeType && modeType.isStringLiteral() ? `mode="${modeType.value}"` : '';
      for (const property of checker.getPropertiesOfType(shape)) {
        const name = property.name;
        const declaration = property.valueDeclaration ?? property.declarations?.[0];
        if (!declaration || name.startsWith('__@')) continue;
        const fromReact = declaration
          .getSourceFile()
          .fileName.replaceAll('\\', '/')
          .includes('/@types/react/');
        if (fromReact && !primaryHostProps.has(name)) continue;
        const type = checker.getTypeOfSymbolAtLocation(property, declaration);
        const formattedTypes = formatTypeMembers(checker, name, type, declaration);
        if (!formattedTypes.length) continue;
        const entry: Prop = grouped.get(name) ?? { types: new Set<string>(), required: [] };
        formattedTypes.forEach((formatted) => entry.types.add(formatted));
        if (!(property.flags & ts.SymbolFlags.Optional)) entry.required.push(branch);
        if (!fromReact) {
          entry.description ||=
            ts
              .displayPartsToString(property.getDocumentationComment(checker))
              .replace(
                /\{@link(?:code|plain)?\s+([^\s|}]+)(?:[\s|]+([^}]+))?\}/g,
                (_link, name, label) => label || name,
              ) || undefined;
        }
        const docDefault = property
          .getJsDocTags(checker)
          .find((tag) => tag.name === 'default' || tag.name === 'defaultValue');
        entry.defaultValue ??=
          defaults.get(name) ?? (docDefault?.text && ts.displayPartsToString(docDefault.text));
        grouped.set(name, entry);
      }
    }

    return [...grouped]
      .map(([name, prop]) => {
        const values = [...prop.types];
        const trueIndex = values.indexOf('true');
        if (trueIndex !== -1 && values.includes('false')) {
          values.splice(trueIndex, 1, 'boolean');
          values.splice(values.indexOf('false'), 1);
        }
        const multipleFunctions =
          values.length > 1 && values.every((value) => value.includes('=>'));
        const type = values
          .map((value) => (values.length > 1 && value.includes('=>') ? `(${value})` : value))
          .join(multipleFunctions ? '\n| ' : ' | ');
        const required = prop.required.length === shapes.length;
        const requiredIn = name !== 'mode' &&
          !required && [...new Set(prop.required.filter(Boolean))];
        return {
          name,
          type,
          required,
          ...(requiredIn && requiredIn.length ? { requiredIn } : {}),
          defaultValue: prop.defaultValue,
          description: prop.description,
          slot:
            name === 'children' ||
            name === 'render' ||
            /React(?:Node|Element)|JSX\.Element/.test(type),
        };
      })
      .sort((a, b) => {
        const rank = (name: string) => importantProps.get(name) ?? importantProps.size;
        return (
          Number(primaryHostProps.has(a.name)) - Number(primaryHostProps.has(b.name)) ||
          rank(a.name) - rank(b.name) ||
          Number(b.required) - Number(a.required) ||
          a.name.localeCompare(b.name, 'en')
        );
      });
  }

  function forComponent(id: string, name: string, layer: keyof typeof layers): DocApi {
    const direct = exports[layer].filter(
      (part) => part.stem === id || siblingParts[id]?.includes(part.stem),
    );
    const preferred = normalize(name.match(/^[\w -]+/)?.[0] ?? name);
    const primary = exports[layer].find((part) => normalize(part.name) === preferred);
    const related = new Set([
      ...direct,
      ...(primary ? exports[layer].filter((part) => part.file === primary.file) : []),
    ]);
    const members = [...related].sort(
      (a, b) => Number(b === primary) - Number(a === primary) || a.name.localeCompare(b.name, 'en'),
    );
    const api: DocApi = { components: [], functions: [] };
    for (const { name, file, line, symbol, type, signatures } of members) {
      if (!/^[A-Z]/.test(name)) {
        api.functions.push({
          name,
          file,
          line,
          signature: signatures
            .map((signature) => checker.signatureToString(signature, undefined, flags))
            .join('\n'),
        });
        continue;
      }
      api.components.push({ name, file, line, props: describeProps(symbol, signatures) });
      for (const slot of checker.getPropertiesOfType(type)) {
        const decl = slot.valueDeclaration ?? slot.declarations?.[0];
        if (!decl || !/^[A-Z]/.test(slot.name)) continue;
        const signatures = checker.getTypeOfSymbolAtLocation(slot, decl).getCallSignatures();
        if (signatures.length)
          api.components.push({
            ...declarationLocation(root, decl, `${name}.${slot.name}`),
            props: describeProps(slot, signatures),
          });
      }
    }
    if (!api.components.length) throw new Error(`No public component API found for ${layer}/${id}`);
    return api;
  }

  return forComponent;
}
