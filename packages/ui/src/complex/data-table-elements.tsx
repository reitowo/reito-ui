'use client';

import {
  hoverSurfaceSubtleClassName,
  interactiveItemTransitionClassName,
} from '../recipes/index.js';
import * as React from 'react';
import { cn, mergeStateClassName } from '../lib/utils.js';
import { ButtonSizeContext } from '../lib/button-size-context.js';
import { Button } from '../primitives/button.js';
import { ArrowDown, ArrowUp, ArrowUpDown } from 'lucide-react';

function Table({
  className,
  scrollLabel,
  ...props
}: React.ComponentProps<'table'> & { scrollLabel?: string }) {
  return (
    <div
      data-slot="table-container"
      className="rui-scroll-focus relative w-full overflow-x-auto"
      role={scrollLabel ? 'region' : undefined}
      aria-label={scrollLabel}
      tabIndex={scrollLabel ? 0 : undefined}
    >
      <table
        data-slot="table"
        className={cn('w-full caption-bottom text-sm', className)}
        {...props}
      />
    </div>
  );
}

function TableHeader({ className, ...props }: React.ComponentProps<'thead'>) {
  return <thead data-slot="table-header" className={cn('[&_tr]:border-b', className)} {...props} />;
}

function TableBody({ className, ...props }: React.ComponentProps<'tbody'>) {
  return (
    <tbody
      data-slot="table-body"
      className={cn('[&_tr:last-child]:border-0', className)}
      {...props}
    />
  );
}

function TableFooter({ className, ...props }: React.ComponentProps<'tfoot'>) {
  return (
    <tfoot
      data-slot="table-footer"
      className={cn('border-t bg-muted/50 font-medium [&>tr]:last:border-b-0', className)}
      {...props}
    />
  );
}

function TableRow({ className, ...props }: React.ComponentProps<'tr'>) {
  return (
    <tr
      data-slot="table-row"
      className={cn(
        'border-b has-aria-expanded:bg-[var(--rui-active)] data-[state=selected]:bg-[var(--rui-active)]',
        hoverSurfaceSubtleClassName,
        interactiveItemTransitionClassName,
        className,
      )}
      {...props}
    />
  );
}

function TableHead({ className, ...props }: React.ComponentProps<'th'>) {
  return (
    <th
      data-slot="table-head"
      className={cn(
        'h-[var(--rui-table-head-height)] px-[var(--rui-component-table-header-padding-x)] py-[var(--rui-table-head-padding-y)] text-left align-middle font-medium whitespace-nowrap text-foreground dense:text-xs dense:text-muted-foreground [&:has([role=checkbox])]:pr-0',
        className,
      )}
      {...props}
    />
  );
}

type TableSortButtonProps = React.ComponentProps<typeof Button> & {
  direction?: 'ascending' | 'descending' | 'none';
};

/** TableHead owns the cell inset; sorting adds no second horizontal control inset. */
function TableSortButton({
  direction = 'none',
  className,
  children,
  ...props
}: TableSortButtonProps) {
  const SortIcon =
    direction === 'ascending' ? ArrowUp : direction === 'descending' ? ArrowDown : ArrowUpDown;
  return (
    <Button
      variant="ghost"
      size="xs"
      {...props}
      data-slot="table-sort-button"
      data-direction={direction}
      className={mergeStateClassName(className, 'w-full justify-start border-0 px-0')}
    >
      {children}
      <SortIcon
        aria-hidden="true"
        className={direction === 'none' ? 'text-muted-foreground' : undefined}
      />
    </Button>
  );
}

function TableCell({ className, children, ...props }: React.ComponentProps<'td'>) {
  return (
    <td
      data-slot="table-cell"
      className={cn(
        'px-[var(--rui-component-table-cell-padding-x)] py-[var(--rui-component-table-cell-padding-y)] align-middle whitespace-nowrap [&:has([role=checkbox])]:pr-0',
        className,
      )}
      {...props}
    >
      <ButtonSizeContext.Provider value="xs">{children}</ButtonSizeContext.Provider>
    </td>
  );
}

function TableCaption({ className, ...props }: React.ComponentProps<'caption'>) {
  return (
    <caption
      data-slot="table-caption"
      className={cn('mt-[var(--rui-content-gap)] text-sm text-muted-foreground', className)}
      {...props}
    />
  );
}

export {
  Table,
  TableHeader,
  TableBody,
  TableFooter,
  TableHead,
  TableSortButton,
  TableRow,
  TableCell,
  TableCaption,
};
export type { TableSortButtonProps };
