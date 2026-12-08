import { useState } from 'react';
import { CodeBlock } from '@ringkits/ui/content';
import { Theme, Tabs, TabsList, TabsTrigger } from '@ringkits/ui/basic';

const managers = ['npm', 'pnpm', 'yarn', 'bun'] as const;
type Manager = (typeof managers)[number];
const prefix: Record<Manager, string> = {
  npm: 'npm install',
  pnpm: 'pnpm add',
  yarn: 'yarn add',
  bun: 'bun add',
};
const documentTokens = {
  semantic: { 'syntax-comment': 'var(--docs-code-comment)' },
  components: {
    'code-block': {
      'font-family': 'var(--docs-code-font-family)',
    },
  },
};

/** Shared documentation renderer; package manager selection only changes displayed/copied text. */
export function DocCodeBlock({ code, language }: { code: string; language?: string }) {
  const [manager, setManager] = useState<Manager>('npm');
  const install =
    ['bash', 'sh', 'shell'].includes(language ?? '') && /^npm install [^\n]+$/.test(code.trim());
  if (install) {
    const command = `${prefix[manager]} ${code.trim().slice('npm install '.length)}`;
    return (
      <Theme
        className="rui-markdown-code-block"
        style={{ display: 'block' }}
        tokens={documentTokens}
      >
        <CodeBlock
          variant="command"
          language="text"
          filename="安装命令"
          code={command}
          maxHeight="none"
          header={
            <Tabs value={manager} onValueChange={(value) => setManager(value as Manager)}>
              <TabsList aria-label="包管理器">
                {managers.map((value) => (
                  <TabsTrigger key={value} value={value}>
                    {value}
                  </TabsTrigger>
                ))}
              </TabsList>
            </Tabs>
          }
        />
      </Theme>
    );
  }
  const extensions: Record<string, string> = {
    tsx: 'tsx',
    typescript: 'ts',
    ts: 'ts',
    jsx: 'jsx',
    javascript: 'js',
    js: 'js',
    json: 'json',
    css: 'css',
    html: 'html',
  };
  return (
    <Theme className="rui-markdown-code-block" style={{ display: 'block' }} tokens={documentTokens}>
      <CodeBlock
        code={code}
        language={language}
        lineNumbers
        filename={language && extensions[language] ? `example.${extensions[language]}` : undefined}
        maxHeight="none"
      />
    </Theme>
  );
}
