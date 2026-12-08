import { useId, type ReactNode } from 'react';
import { NumberField as NumberFieldPrimitive } from '@base-ui/react/number-field';
import { Minus, Plus } from 'lucide-react';
import { Button } from '../primitives/button.js';
import { Label } from '../primitives/label.js';
import { cn } from '../lib/utils.js';
import {
  fieldBorderClassName,
  fieldElevationClassName,
  fieldTransitionClassName,
} from '../recipes/index.js';

export interface NumberFieldProps
  extends Omit<NumberFieldPrimitive.Root.Props, 'children' | 'className'> {
  label: string;
  description?: ReactNode;
  error?: string;
  inputPlaceholder?: string;
  incrementLabel?: string;
  decrementLabel?: string;
  className?: string;
}

/** Base UI manages locale parsing, nullable input, stepping, clamping and commit events. */
export function NumberField({
  label,
  description,
  error,
  inputPlaceholder,
  incrementLabel = `增加${label}`,
  decrementLabel = `减少${label}`,
  id: suppliedId,
  className,
  ...props
}: NumberFieldProps) {
  const generatedId = useId();
  const id = suppliedId ?? generatedId;
  const describedBy =
    [description ? `${id}-description` : '', error ? `${id}-error` : '', props['aria-describedby']]
      .filter(Boolean)
      .join(' ') || undefined;
  return (
    <NumberFieldPrimitive.Root
      id={id}
      data-slot="number-field"
      className={cn('grid min-w-0 gap-1 text-sm', className)}
      {...props}
    >
      <Label htmlFor={id}>{label}</Label>
      <NumberFieldPrimitive.Group
        data-slot="number-field-group"
        className={cn([
          // Layout
          'relative flex h-[var(--rui-control-height)] w-full min-w-0 items-center gap-1 px-1',
          // Surface
          'rounded-[var(--rui-component-input-radius)] border bg-[var(--rui-component-input-bg-rest)]',
          fieldBorderClassName,
          fieldElevationClassName,
          // Motion
          fieldTransitionClassName,
          // Surface
          'outline-none',
          // Keyboard focus
          'focus-within:border-ring focus-within:ring-[length:var(--rui-focus-width)] focus-within:ring-ring/50',
          // Disabled state
          'data-disabled:opacity-[var(--rui-opacity-disabled)]',
          // Validation state
          'rui-validation',
          // Dark theme
        ])}
      >
        <NumberFieldPrimitive.Input
          data-slot="input-group-control"
          placeholder={inputPlaceholder}
          aria-invalid={Boolean(error) || props['aria-invalid']}
          aria-describedby={describedBy}
          className="h-full min-w-0 flex-1 bg-transparent px-2.5 text-start text-sm tabular-nums outline-none disabled:cursor-not-allowed"
        />
        <NumberFieldPrimitive.Decrement
          aria-label={decrementLabel}
          render={
            <Button
              size="icon"
              variant="ghost"
              className="size-[var(--rui-control-height-xs)] rounded-sm"
            />
          }
        >
          <Minus aria-hidden="true" />
        </NumberFieldPrimitive.Decrement>
        <NumberFieldPrimitive.Increment
          aria-label={incrementLabel}
          render={
            <Button
              size="icon"
              variant="ghost"
              className="size-[var(--rui-control-height-xs)] rounded-sm"
            />
          }
        >
          <Plus aria-hidden="true" />
        </NumberFieldPrimitive.Increment>
      </NumberFieldPrimitive.Group>
      {description && (
        <p id={`${id}-description`} className="text-xs leading-relaxed text-muted-foreground">
          {description}
        </p>
      )}
      {error && (
        <p id={`${id}-error`} role="alert" className="text-xs text-destructive">
          {error}
        </p>
      )}
    </NumberFieldPrimitive.Root>
  );
}

export { NumberField as InputNumber };
export type { NumberFieldProps as InputNumberProps };
