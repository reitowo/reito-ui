import * as React from 'react';
import { cn } from '../lib/utils.js';

function Label({ className, ...props }: React.ComponentProps<'label'>) {
  return (
    <label
      data-slot="label"
      className={cn(
        'inline-flex items-center gap-2 text-sm leading-[var(--rui-line-interface)] font-medium text-foreground select-none',
        'group-data-[disabled=true]:pointer-events-none group-data-[disabled=true]:opacity-[var(--rui-opacity-disabled)] peer-disabled:cursor-not-allowed peer-disabled:opacity-[var(--rui-opacity-disabled)]',
        className,
      )}
      {...props}
    />
  );
}

export { Label };
