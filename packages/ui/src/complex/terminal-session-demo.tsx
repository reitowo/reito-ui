import { useMemo, useRef } from 'react';
import { Terminal, type TerminalChunk, type TerminalConnection } from './terminal.js';

function charColumns(ch: string) {
  const cp = ch.codePointAt(0) ?? 0;
  return cp >= 0x1100 &&
    (cp <= 0x115f ||
      cp === 0x2329 ||
      cp === 0x232a ||
      (cp >= 0x2e80 && cp <= 0x303e) ||
      (cp >= 0x3040 && cp <= 0xa4cf) ||
      (cp >= 0xac00 && cp <= 0xd7a3) ||
      (cp >= 0xf900 && cp <= 0xfaff) ||
      (cp >= 0xfe10 && cp <= 0xfe19) ||
      (cp >= 0xfe30 && cp <= 0xfe6f) ||
      (cp >= 0xff00 && cp <= 0xff60) ||
      (cp >= 0xffe0 && cp <= 0xffe6) ||
      (cp >= 0x1f300 && cp <= 0x1faf8) ||
      (cp >= 0x20000 && cp <= 0x3fffd))
    ? 2
    : 1;
}

export function TerminalSessionDemo() {
  const draft = useRef('');
  const output = useRef<((chunk: TerminalChunk) => void) | null>(null);
  const connection = useMemo<TerminalConnection>(
    () => ({
      subscribe(receive) {
        output.current = receive;
        draft.current = '';
        receive(
          '\x1b[32m✓\x1b[0m 本地构建完成\r\n  组件索引与类型检查已通过。\r\n  输入 help 查看示例命令。\r\n\r\n\x1b[36mring\x1b[0m > ',
        );
        return () => {
          output.current = null;
        };
      },
      send(input) {
        if (input.startsWith('\x1b')) return;
        const chars = [...draft.current];
        for (const character of input) {
          if (character === '\r') {
            const command = chars.join('').trim();
            chars.length = 0;
            draft.current = '';
            output.current?.('\r\n');
            if (command === 'clear') output.current?.('\x1b[2J\x1b[H');
            else if (command === 'help') output.current?.('help  显示帮助\r\nclear 清空屏幕\r\n');
            else if (command) output.current?.(`\x1b[33m未知示例命令\x1b[0m：${command}\r\n`);
            output.current?.('\x1b[36mring\x1b[0m > ');
          } else if ((character === '\x7f' || character === '\b') && chars.length > 0) {
            const removed = chars.pop()!;
            draft.current = chars.join('');
            output.current?.('\b \b'.repeat(charColumns(removed)));
          } else if (!/^[\x00-\x1f\x7f-\x9f]$/.test(character) && chars.length < 80) {
            chars.push(character);
            draft.current = chars.join('');
            output.current?.(character);
          }
        }
      },
    }),
    [],
  );
  return <Terminal connection={connection} label="本地终端示例" />;
}
