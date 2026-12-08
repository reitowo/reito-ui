import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { panelSurfaceClassName } from '../recipes/index.js';
import { cn } from '../lib/utils.js';

const alertVariants = cva(
  [
    // Layout
    'group/alert relative grid w-full',
    // Spacing
    'gap-[var(--rui-compact-surface-gap)]',
    // Surface
    'rounded-surface border',
    // Spacing
    'px-[var(--rui-compact-surface-padding-x)] py-[var(--rui-compact-surface-padding-y)]',
    // Typography
    'text-left text-sm',
    // Child and composition rules
    'has-data-[slot=alert-action]:relative has-data-[slot=alert-action]:pr-18 has-[>svg]:grid-cols-[auto_1fr] has-[>svg]:gap-x-2 *:[svg]:row-span-2 *:[svg]:translate-y-0.5 *:[svg]:text-current',
    'not-has-data-[slot=alert-description]:items-center has-[>svg]:not-has-data-[slot=alert-description]:*:[svg]:row-span-1 has-[>svg]:not-has-data-[slot=alert-description]:*:[svg]:translate-y-0',
    "*:[svg:not([class*='size-'])]:size-4",
  ],
  {
    variants: {
      variant: {
        default: panelSurfaceClassName,
        info: 'border-[var(--rui-accent)]/25 bg-[var(--rui-accent-soft)] text-[var(--rui-accent)] *:data-[slot=alert-description]:text-[var(--rui-accent)]/90',
        success:
          'border-[var(--rui-success)]/25 bg-[var(--rui-success-soft)] text-[var(--rui-success)] *:data-[slot=alert-description]:text-[var(--rui-success)]/90',
        warning:
          'border-[var(--rui-warning)]/25 bg-[var(--rui-warning-soft)] text-[var(--rui-warning)] *:data-[slot=alert-description]:text-[var(--rui-warning)]/90',
        destructive:
          'border-[var(--rui-danger)]/25 bg-[var(--rui-danger-soft)] text-destructive *:data-[slot=alert-description]:text-destructive/90 *:[svg]:text-current',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  },
);

function Alert({
  className,
  variant,
  ...props
}: React.ComponentProps<'div'> & VariantProps<typeof alertVariants>) {
  return (
    <div
      data-slot="alert"
      role="alert"
      className={cn(alertVariants({ variant }), className)}
      {...props}
    />
  );
}

function AlertTitle({ className, ...props }: React.ComponentProps<'div'>) {
  return (
    <div
      data-slot="alert-title"
      className={cn(
        'font-semibold leading-snug tracking-tight group-has-[>svg]/alert:col-start-2 [&_a]:underline [&_a]:underline-offset-3 [&_a]:hover:text-foreground',
        className,
      )}
      {...props}
    />
  );
}

function AlertDescription({ className, ...props }: React.ComponentProps<'div'>) {
  return (
    <div
      data-slot="alert-description"
      className={cn(
        'text-sm text-balance text-muted-foreground md:text-pretty [&_a]:underline [&_a]:underline-offset-3 [&_a]:hover:text-foreground [&_p:not(:last-child)]:mb-4',
        className,
      )}
      {...props}
    />
  );
}

function AlertAction({ className, ...props }: React.ComponentProps<'div'>) {
  return (
    <div
      data-slot="alert-action"
      className={cn(
        'absolute top-[var(--rui-compact-surface-padding-y)] right-[var(--rui-compact-surface-padding-x)]',
        className,
      )}
      {...props}
    />
  );
}

export { Alert, AlertTitle, AlertDescription, AlertAction };
