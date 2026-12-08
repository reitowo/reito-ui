import { lazy, Suspense, type ComponentProps } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@ringkits/ui/basic';
import { version } from '../package.json';

const TokenCatalogBody = lazy(() =>
  import('./TokenCatalogBody').then((m) => ({ default: m.TokenCatalogBody })),
);

async function downloadTokens() {
  const { default: value } = await import('@ringkits/tokens/json');
  const url = URL.createObjectURL(
    new Blob([JSON.stringify(value, null, 2)], { type: 'application/json' }),
  );
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = `ringkits-tokens-${version}.json`;
  anchor.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function TokenReference({
  open,
  onOpenChange,
  finalFocus,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  finalFocus?: ComponentProps<typeof DialogContent>['finalFocus'];
}) {
  return (
    <Suspense fallback={null}>
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent
          finalFocus={finalFocus}
          className="flex h-[var(--rui-inspector-height)] max-h-[85dvh] flex-col gap-0 overflow-hidden p-0 sm:max-w-[var(--rui-container-5xl)]"
        >
          <DialogHeader className="flex h-12 shrink-0 flex-row items-center border-b px-4 pr-10">
            <DialogTitle className="text-sm font-semibold tracking-tight">设计变量</DialogTitle>
            <DialogDescription className="sr-only">
              查看当前主题的变量，选择条目查看取值和来源。
            </DialogDescription>
          </DialogHeader>
          <TokenCatalogBody onExport={downloadTokens} onClose={() => onOpenChange(false)} />
        </DialogContent>
      </Dialog>
    </Suspense>
  );
}
