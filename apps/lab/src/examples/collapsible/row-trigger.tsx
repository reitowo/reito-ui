import { ChevronRight } from 'lucide-react';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@ringkits/ui/basic';

const source = ['function buildTheme() {', '  return { density: 0.5 };', '}'];

export default function CollapsibleRowTriggerExample() {
  return (
    <Collapsible className="w-full max-w-md rounded-lg border border-border">
      <CollapsibleTrigger variant="row" className="min-h-8 gap-2 rounded-[inherit] px-3">
        <ChevronRight data-slot="collapsible-chevron" className="size-4" aria-hidden="true" />
        <code className="min-w-0 flex-1 truncate font-code text-xs text-foreground">
          {source[0]}
        </code>
        <span className="shrink-0 tabular-nums">{source.length} 行</span>
      </CollapsibleTrigger>
      <CollapsibleContent>
        <pre className="overflow-x-auto border-t border-border py-2 pe-3 ps-9 font-code text-xs">
          {source.join('\n')}
        </pre>
      </CollapsibleContent>
    </Collapsible>
  );
}
