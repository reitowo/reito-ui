import { createElement, type ReactNode } from 'react';
import { SugarHigh, tokenize } from 'sugar-high/core';
import * as javascript from 'sugar-high/lang/javascript';
import * as typescript from 'sugar-high/lang/typescript';
import * as html from 'sugar-high/lang/html';
import * as css from 'sugar-high/lang/css';
import * as c from 'sugar-high/lang/c';
import * as go from 'sugar-high/lang/go';
import * as json from 'sugar-high/lang/json';
import * as markdown from 'sugar-high/lang/markdown';
import * as powershell from 'sugar-high/lang/powershell';
import * as python from 'sugar-high/lang/python';
import * as rust from 'sugar-high/lang/rust';
import * as shell from 'sugar-high/lang/shell';
import * as sql from 'sugar-high/lang/sql';
import * as yaml from 'sugar-high/lang/yaml';

// Import only the maintained language set. No complete registry or runtime downloads.
const languages = new Map<string, (code: string) => Array<[number, string]>>();
for (const [grammar, aliases] of [
  [javascript, ['javascript', 'js', 'jsx']],
  [typescript, ['typescript', 'ts', 'tsx']],
  [html, ['markup', 'html', 'mathml', 'svg', 'xml', 'ssml', 'atom', 'rss']],
  [css, ['css']],
  [c, ['clike']],
  [go, ['go']],
  [json, ['json', 'webmanifest']],
  [markdown, ['markdown', 'md']],
  [powershell, ['powershell', 'ps1']],
  [python, ['python', 'py']],
  [rust, ['rust']],
  [shell, ['bash', 'sh', 'shell']],
  [sql, ['sql']],
  [yaml, ['yaml', 'yml']],
] as const) {
  // Custom lexers accept their own preset; generic presets use the core lexer.
  const lex =
    'tokenize' in grammar
      ? (code: string) => grammar.tokenize(code, grammar)
      : (code: string) => tokenize(code, grammar);
  for (const alias of aliases) languages.set(alias, lex);
}

// Shared classes remain stable; token identity follows the source-oriented lexer.
const classes: Record<string, string> = {
  identifier: 'identifier',
  keyword: 'keyword',
  string: 'string',
  class: 'class-name',
  property: 'property',
  entity: 'tag',
  jsxliterals: 'jsx-text',
  sign: 'punctuation',
  comment: 'comment',
};

/** Exact source is the contract, including CRLF, Unicode, tabs and incomplete streams. */
export function highlightCode(code: string, language: string) {
  const normalized = language.trim().toLowerCase();
  const plain = { content: code as ReactNode, highlighted: false, language: normalized };
  const lex = languages.get(normalized);
  if (!code || code.length > 50_000 || !lex) return plain;
  try {
    const tokens = lex(code);
    // A lexer failure must never silently normalize or remove the original text.
    if (tokens.map(([, value]) => value).join('') !== code) return plain;
    return {
      content: tokens.map(([type, value], index) => {
        const kind = SugarHigh.TokenTypes[type];
        const name =
          kind === 'class' && /^(?:\d|\.\d)/.test(value)
            ? 'number'
            : kind === 'sign' && /^[+*/%=!&|^~-]+$/.test(value)
              ? 'operator'
              : kind === 'identifier' && tokens[index + 1]?.[1] === '('
                ? 'function'
                : classes[kind];
        // Rendering uses React text, never the package's HTML renderer.
        return name
          ? createElement(
              'span',
              { key: index, className: `token ${name}`, 'data-code-token': kind },
              value,
            )
          : value;
      }),
      highlighted: true,
      language: normalized,
    };
  } catch {
    return plain;
  }
}
