import { Children, isValidElement, createElement, type ReactNode } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { expect, test } from '@playwright/test';
import { highlightCode } from '../packages/ui/src/content/code-highlight';

function sourceText(node: ReactNode): string {
  return Children.toArray(node)
    .map((child) =>
      typeof child === 'string' || typeof child === 'number'
        ? String(child)
        : isValidElement<{ children?: ReactNode }>(child)
          ? sourceText(child.props.children)
          : '',
    )
    .join('');
}
const samples = [
  { aliases: ['bash', 'sh', 'shell'], code: '# 中文\nname="value"\nprintf "%s" "$name"\n' },
  { aliases: ['css'], code: '.surface { color: var(--rui-text); display: grid; }' },
  { aliases: ['clike'], code: 'int count = 3; // original helper alias\n' },
  { aliases: ['go'], code: 'package main\nfunc main() { println("hi") }\n' },
  {
    aliases: ['javascript', 'js', 'jsx'],
    code: 'export const View = () => <button disabled={false}>中文</button>;',
  },
  { aliases: ['json', 'webmanifest'], code: '{ "name": "中文", "enabled": true, "count": 3 }' },
  {
    aliases: ['markup', 'html', 'mathml', 'svg', 'xml', 'ssml', 'atom', 'rss'],
    code: '<section title="中文"><script>literal()</script></section>',
  },
  { aliases: ['markdown', 'md'], code: '# Title\n\n**Original** [link](https://example.com)\n' },
  { aliases: ['powershell', 'ps1'], code: '$name = "中文"\r\nWrite-Output $name\r\n' },
  { aliases: ['python', 'py'], code: 'def greet(name):\n    return f"Hello {name}"\n' },
  { aliases: ['rust'], code: 'fn main() { let count: usize = 3; println!("{}", count); }' },
  { aliases: ['sql'], code: "SELECT name, COUNT(*) FROM tasks WHERE state = 'ready';" },
  {
    aliases: ['typescript', 'ts', 'tsx'],
    code: 'export function View({ name }: { name: string }) { return <div>{name}</div>; }',
  },
  { aliases: ['yaml', 'yml'], code: 'workspace:\n  name: "中文"\n  enabled: true\n' },
];
for (const { aliases, code } of samples)
  test(`maintained languages: ${aliases.join('/')}`, () => {
    for (const language of aliases) {
      const result = highlightCode(code, ` ${language.toUpperCase()} `);
      expect(result.highlighted).toBe(true);
      expect(result.language).toBe(language);
      expect(sourceText(result.content)).toBe(code);
      const html = renderToStaticMarkup(createElement('code', null, result.content));
      expect(html).not.toMatch(/<(?:script|section|button|img)\b/);
      expect(html).toContain('class="token ');
    }
  });
test('partial streams, CRLF, Unicode, tabs and lone carriage returns retain exact source', () => {
  for (const code of [
    'const x = "中文🙂',
    '/* multiline\r\ncomment',
    'const x = `value ${count',
    '\tfirst\rsecond\r\nthird\n',
    '<View title="unfinished',
  ]) {
    const result = highlightCode(code, 'tsx');
    expect(result.highlighted).toBe(true);
    expect(sourceText(result.content)).toBe(code);
  }
});
test('unknown/plain languages and oversized input remain literal without syntax nodes', () => {
  for (const language of ['unknown', 'text', 'plain', 'plaintext', 'txt', 'none', 'extend', '']) {
    const code = '<script>alert("literal")</script>';
    const result = highlightCode(code, language);
    expect(result.highlighted).toBe(false);
    expect(result.content).toBe(code);
  }
  const large = 'const value = 1;\n'.repeat(3500);
  expect(highlightCode(large, 'tsx').content).toBe(large);
  expect(highlightCode(large, 'tsx').highlighted).toBe(false);
});
test('reference lexical identities and tunable number/operator/function roles coexist', () => {
  const result = highlightCode(
    'export function View() { const count = 3; return <Button value={getValue()} />; }',
    'tsx',
  );
  const nodes = Children.toArray(result.content).filter(
    isValidElement<{ className: string; children: ReactNode; 'data-code-token': string }>,
  );
  const find = (text: string) => nodes.find((node) => sourceText(node.props.children) === text)!;
  expect(find('View').props['data-code-token']).toBe('class');
  expect(find('Button').props['data-code-token']).toBe('entity');
  expect(find('value').props['data-code-token']).toBe('property');
  expect(find('3').props.className).toContain('number');
  expect(find('=').props.className).toContain('operator');
  expect(find('getValue').props.className).toContain('function');
});
