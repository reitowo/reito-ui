import { readFile, stat } from 'node:fs/promises';
import path from 'node:path';
import type { IncomingMessage, ServerResponse } from 'node:http';
import ts from 'typescript';
import catalog from '../src/site/additional/catalog.json' with { type: 'json' };
import type { ReviewItem } from '../src/site/additional/model.ts';
import { previewDirectory } from '../../../scripts/affect-review/paths.ts';
import type { DocApiProp } from '../src/site/docs-types.ts';

const slugs = new Set(
  (catalog as ReviewItem[])
    .flatMap((item) => [item, ...(item.variants ?? [])])
    .flatMap((item) =>
      item.sources.affect
        ? [new URL(item.sources.affect.url).pathname.split('/').filter(Boolean).at(-1)!]
        : [],
    ),
);
const versionId = /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/;

async function releasePath() {
  const root = previewDirectory();
  const { id } = JSON.parse(await readFile(path.join(root, 'current.json'), 'utf8'));
  if (typeof id !== 'string' || !versionId.test(id))
    throw new Error('Invalid AffectUI preview index');
  return path.join(root, 'versions', id);
}

function declaredProps(source: ts.SourceFile) {
  return source.statements.flatMap((declaration) => {
    if (!ts.isInterfaceDeclaration(declaration) && !ts.isTypeAliasDeclaration(declaration))
      return [];
    if (
      !declaration.name.text.endsWith('Props') ||
      !declaration.modifiers?.some((modifier) => modifier.kind === ts.SyntaxKind.ExportKeyword)
    )
      return [];
    const types = ts.isTypeAliasDeclaration(declaration)
      ? ts.isIntersectionTypeNode(declaration.type)
        ? declaration.type.types
        : [declaration.type]
      : [];
    const members = ts.isInterfaceDeclaration(declaration)
      ? declaration.members
      : types.flatMap((type) => (ts.isTypeLiteralNode(type) ? Array.from(type.members) : []));
    const props: DocApiProp[] = members.flatMap((member) => {
      if (!ts.isPropertySignature(member) || !member.type) return [];
      const name = member.name.getText(source);
      const type = member.type.getText(source);
      const tag = ts.getJSDocTags(member).find((entry) => entry.tagName.text === 'default');
      return [
        {
          name,
          type,
          required: !member.questionToken,
          defaultValue: typeof tag?.comment === 'string' ? tag.comment : undefined,
          slot: name === 'children' || name === 'render' || /React(?:Node|Element)/.test(type),
        },
      ];
    });
    return [{ name: declaration.name.text, props }];
  });
}

export async function affectApi(slug: string) {
  if (!slugs.has(slug)) return [];
  try {
    const release = await releasePath();
    const names = [slug, slug + '-clean'];
    return (
      await Promise.all(
        names.map(async (name) => {
          const code = await readFile(path.join(release, 'sources', name + '.tsx'), 'utf8').catch(
            (error: NodeJS.ErrnoException) => {
              if (error.code === 'ENOENT') return '';
              throw error;
            },
          );
          const source = ts.createSourceFile(
            name + '.tsx',
            code,
            ts.ScriptTarget.Latest,
            true,
            ts.ScriptKind.TSX,
          );
          return { name, parts: declaredProps(source).filter(({ props }) => props.length > 0) };
        }),
      )
    ).filter(({ parts }) => parts.length > 0);
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === 'ENOENT') return [];
    throw error;
  }
}

export async function serveAffectPreview(req: IncomingMessage, res: ServerResponse, slug: string) {
  if (!slugs.has(slug)) {
    res.statusCode = 404;
    res.end();
    return;
  }
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.statusCode = 405;
    res.end();
    return;
  }
  try {
    const filename = path.join(await releasePath(), 'pages', slug + '.html');
    const size = (await stat(filename)).size;
    const page = req.method === 'HEAD' ? undefined : await readFile(filename);
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.setHeader('Content-Length', size);
    res.setHeader(
      'Content-Security-Policy',
      "default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src https: data: blob:; font-src data:; frame-ancestors 'self'; base-uri 'none'; form-action 'none'",
    );
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.end(page);
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== 'ENOENT') throw error;
    res.statusCode = 404;
    res.end();
  }
}
