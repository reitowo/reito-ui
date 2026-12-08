import { cloneElement, isValidElement, type ReactNode } from 'react';

interface CodeLine {
  content: ReactNode[];
  ending: string;
}

/** Split rendered tokens at the original source's line boundaries, even inside a token. */
export function codeLines(source: string, content: ReactNode): CodeLine[] {
  const runs = (Array.isArray(content) ? content : [content]).map((node: ReactNode) => ({
    node,
    text: isValidElement<{ children: string }>(node) ? node.props.children : String(node ?? ''),
  }));
  let runIndex = 0;
  let offset = 0;
  function consume(length: number, into?: ReactNode[]) {
    while (length > 0 && runIndex < runs.length) {
      const { node, text } = runs[runIndex]!;
      const size = Math.min(length, text.length - offset);
      if (into && size > 0) {
        const piece = text.slice(offset, offset + size);
        into.push(isValidElement(node) ? cloneElement(node, { key: runIndex }, piece) : piece);
      }
      offset += size;
      length -= size;
      if (offset === text.length) {
        runIndex++;
        offset = 0;
      }
    }
  }
  const fragments = source.split(/(\r\n|\r|\n)/);
  const lines: CodeLine[] = [];
  for (let index = 0; index < fragments.length; index += 2) {
    const line = fragments[index]!;
    const ending = fragments[index + 1] ?? '';
    if (index > 0 && !line && !ending) break;
    const parts: ReactNode[] = [];
    consume(line.length, parts);
    consume(ending.length);
    lines.push({ content: parts, ending });
  }
  return lines;
}
