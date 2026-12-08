import type { ComponentProps } from 'react';
import { ChevronRight, FileCode, Folder } from 'lucide-react';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@ringkits/ui/basic';

const files = ['tokens.json', 'theme.css', 'button.tsx'];

export default function CollapsibleFileListExample(props: ComponentProps<typeof Collapsible>) {
  return (
    <Collapsible className="w-full max-w-md" {...props}>
      <CollapsibleTrigger variant="row" className="min-h-8 gap-2 px-2 text-sm text-foreground">
        <ChevronRight data-slot="collapsible-chevron" className="size-3" aria-hidden="true" />
        <Folder className="size-4 text-muted-foreground" aria-hidden="true" />
        <span>变更文件</span>
        <span className="text-xs tabular-nums text-muted-foreground">{files.length}</span>
      </CollapsibleTrigger>
      <CollapsibleContent>
        <ul className="grid gap-1 py-1 ps-7">
          {files.map((file) => (
            <li key={file} className="flex items-center gap-2 py-1 text-sm">
              <FileCode className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
              <span>{file}</span>
            </li>
          ))}
        </ul>
      </CollapsibleContent>
    </Collapsible>
  );
}
