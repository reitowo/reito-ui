interface MarkdownNode {
  type: string;
  meta?: string | null;
  value?: string;
  children?: MarkdownNode[];
  data?: { hProperties?: Record<string, unknown> };
}

/** Annotates fenced code only; it does not parse HTML or alter the source value. */
export function remarkFenceMetadata() {
  return (root: MarkdownNode) => {
    function visit(node: MarkdownNode) {
      if (node.type === 'code' && node.meta) {
        const filename = /(?:^|\s)title="([^"\r\n]+)"/.exec(node.meta)?.[1];
        const marked = /(?:^|\s)\{([\d,\s-]+)\}(?:\s|$)/.exec(node.meta)?.[1];
        const limit = (node.value ?? '').split('\n').length;
        const lines = new Set<number>();
        for (const piece of marked?.split(',') ?? []) {
          const bounds = /^(\d+)(?:\s*-\s*(\d+))?$/.exec(piece.trim());
          if (!bounds) continue;
          const first = Math.max(1, Number(bounds[1]));
          const last = Math.min(limit, Number(bounds[2] ?? bounds[1]));
          for (let line = first; line <= last; line++) lines.add(line);
        }
        if (filename || lines.size) {
          node.data ??= {};
          node.data.hProperties = {
            ...node.data.hProperties,
            'data-code-filename': filename,
            'data-code-highlight': lines.size ? [...lines].join(',') : undefined,
          };
        }
      }
      node.children?.forEach(visit);
    }
    visit(root);
  };
}
