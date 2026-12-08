import { HiddenInput } from '../primitives/form-input.js';
import * as React from 'react';
import { defaultRangeExtractor, useVirtualizer, type Range } from '@tanstack/react-virtual';
import { tokenMetrics } from '@ringkits/tokens/metrics';
import { ScrollArea } from '../primitives/scroll-area.js';
import { AlertCircle, Check, RotateCcw, Search, X } from 'lucide-react';
import { cn } from '../lib/utils.js';
import { fieldElevationClassName, interactiveItemTransitionClassName } from '../recipes/index.js';
import { Button } from '../primitives/button.js';
import { Field, FieldDescription, FieldError, FieldLabel } from '../primitives/field.js';
import { Input } from '../primitives/input.js';
import { Spinner } from '../primitives/spinner.js';

export interface ListboxOption {
  value: string;
  label: string;
  description?: React.ReactNode;
  icon?: React.ReactNode;
  group?: string;
  disabled?: boolean;
  keywords?: readonly string[];
}

export type ListboxSelectionMode = 'single' | 'multiple';
export type ListboxDescriptionLayout = 'inline' | 'stacked';
export type ListboxValue = string | string[] | null;
export interface ListboxRange {
  startIndex: number;
  endIndex: number;
  visibleStartIndex: number;
  visibleEndIndex: number;
}

export interface ListboxProps
  extends Omit<React.ComponentProps<'div'>, 'defaultValue' | 'onChange'> {
  label: string;
  options: readonly ListboxOption[];
  selectionMode?: ListboxSelectionMode;
  /** Short descriptions share the title row; stacked is for deliberate rich detail. */
  descriptionLayout?: ListboxDescriptionLayout;
  value?: ListboxValue;
  defaultValue?: ListboxValue;
  onValueChange?: (value: ListboxValue) => void;
  activeValue?: string | null;
  defaultActiveValue?: string | null;
  onActiveValueChange?: (value: string | null) => void;
  searchable?: boolean;
  query?: string;
  defaultQuery?: string;
  onQueryChange?: (query: string) => void;
  rangeSelection?: boolean;
  bulkSelection?: boolean;
  clearable?: boolean;
  disabled?: boolean;
  readOnly?: boolean;
  required?: boolean;
  name?: string;
  form?: string;
  placeholder?: string;
  emptyMessage?: React.ReactNode;
  virtual?: boolean;
  overscan?: number;
  onRangeChange?: (range: ListboxRange) => void;
  loading?: boolean;
  loadingMessage?: React.ReactNode;
  loadError?: React.ReactNode;
  onRetry?: () => void;
  description?: React.ReactNode;
  error?: React.ReactNode;
  listClassName?: string;
}

function textOf(value: React.ReactNode) {
  return typeof value === 'string' || typeof value === 'number' ? String(value) : '';
}

function normalizeValue(value: ListboxValue | undefined, mode: ListboxSelectionMode) {
  if (mode === 'multiple') return Array.isArray(value) ? value : value ? [value] : [];
  return Array.isArray(value) ? (value[0] ?? null) : (value ?? null);
}

/** Persistent single or multi-select list with grouped rich options and active-descendant focus. */
export function Listbox({
  label,
  options,
  selectionMode = 'single',
  descriptionLayout = 'inline',
  value,
  defaultValue = selectionMode === 'multiple' ? [] : null,
  onValueChange,
  activeValue,
  defaultActiveValue = null,
  onActiveValueChange,
  searchable = false,
  query,
  defaultQuery = '',
  onQueryChange,
  rangeSelection = true,
  bulkSelection = true,
  clearable = false,
  disabled = false,
  readOnly = false,
  required = false,
  name,
  form,
  placeholder = '搜索选项…',
  emptyMessage = '没有可用选项',
  virtual = false,
  overscan = 4,
  onRangeChange,
  loading = false,
  loadingMessage = '正在加载选项…',
  loadError,
  onRetry,
  description,
  error,
  className,
  listClassName,
  id: suppliedId,
  ...props
}: ListboxProps) {
  const generatedId = React.useId();
  const id = suppliedId ?? `listbox-${generatedId}`;
  const descriptionId = `${id}-description`;
  const errorId = `${id}-error`;
  const [internalValue, setInternalValue] = React.useState<ListboxValue>(() =>
    normalizeValue(defaultValue, selectionMode),
  );
  const selectedValue = normalizeValue(value === undefined ? internalValue : value, selectionMode);
  const selected = React.useMemo(
    () =>
      new Set(Array.isArray(selectedValue) ? selectedValue : selectedValue ? [selectedValue] : []),
    [selectedValue],
  );
  const [internalQuery, setInternalQuery] = React.useState(defaultQuery);
  const searchQuery = query ?? internalQuery;
  const [internalActive, setInternalActive] = React.useState<string | null>(defaultActiveValue);
  const currentActive = activeValue === undefined ? internalActive : activeValue;
  const anchor = React.useRef<string | null>(null);
  const typeahead = React.useRef('');
  const typeaheadTimer = React.useRef<number | undefined>(undefined);
  const listRef = React.useRef<HTMLDivElement>(null);
  const viewportRef = React.useRef<HTMLDivElement>(null);
  const probeRef = React.useRef<HTMLDivElement>(null);
  const [estimatedRowHeight, setEstimatedRowHeight] = React.useState(0);

  const visibleOptions = React.useMemo(() => {
    const term = searchQuery.trim().toLocaleLowerCase();
    if (!term) return [...options];
    return options.filter((option) =>
      [option.label, textOf(option.description), ...(option.keywords ?? [])]
        .join(' ')
        .toLocaleLowerCase()
        .includes(term),
    );
  }, [options, searchQuery]);
  const hasOptionIcons = React.useMemo(
    () => options.some((option) => Boolean(option.icon)),
    [options],
  );
  const enabledOptions = React.useMemo(
    () => visibleOptions.filter((option) => !option.disabled),
    [visibleOptions],
  );
  const optionIndex = React.useMemo(
    () => new Map(options.map((option, index) => [option.value, index])),
    [options],
  );
  const optionId = (option: ListboxOption) => `${id}-option-${optionIndex.get(option.value) ?? 0}`;
  const activeIndex = visibleOptions.findIndex((option) => option.value === currentActive);
  const virtualizer = useVirtualizer<HTMLDivElement, HTMLDivElement>({
    count: visibleOptions.length,
    getScrollElement: () => viewportRef.current,
    gap: tokenMetrics['control-inset'],
    estimateSize: React.useCallback(() => estimatedRowHeight || 1, [estimatedRowHeight]),
    getItemKey: React.useCallback(
      (index: number) => visibleOptions[index]?.value ?? index,
      [visibleOptions],
    ),
    overscan: Math.max(0, Math.floor(Number.isFinite(overscan) ? overscan : 0)),
    enabled: virtual && estimatedRowHeight > 0 && !loadError,
    rangeExtractor: React.useCallback(
      (range: Range) => {
        const indexes = defaultRangeExtractor(range);
        return activeIndex >= 0 && !indexes.includes(activeIndex)
          ? [...indexes, activeIndex].sort((a, b) => a - b)
          : indexes;
      },
      [activeIndex],
    ),
  });

  const setActive = React.useCallback(
    (next: string | null) => {
      if (activeValue === undefined) setInternalActive(next);
      onActiveValueChange?.(next);
    },
    [activeValue, onActiveValueChange],
  );
  const emitValue = React.useCallback(
    (next: ListboxValue) => {
      if (value === undefined) setInternalValue(next);
      onValueChange?.(next);
    },
    [onValueChange, value],
  );
  const setSearchQuery = (next: string) => {
    if (query === undefined) setInternalQuery(next);
    onQueryChange?.(next);
  };

  React.useEffect(() => {
    if (currentActive && enabledOptions.some((option) => option.value === currentActive)) return;
    const selectedCandidate = enabledOptions.find((option) => selected.has(option.value));
    setActive(selectedCandidate?.value ?? enabledOptions[0]?.value ?? null);
  }, [currentActive, enabledOptions, selected, setActive]);
  React.useEffect(() => {
    if (!currentActive || listRef.current?.closest('[inert]')) return;
    const frame = requestAnimationFrame(() => {
      if (virtual && activeIndex >= 0) virtualizer.scrollToIndex(activeIndex, { align: 'auto' });
      else {
        const viewport = viewportRef.current;
        const active = document.getElementById(optionId({ value: currentActive, label: '' }));
        if (!viewport || !active) return;
        const bounds = viewport.getBoundingClientRect();
        const row = active.getBoundingClientRect();
        const top = bounds.top + viewport.clientTop;
        const bottom = top + viewport.clientHeight;
        if (row.top < top) viewport.scrollTop += row.top - top;
        else if (row.bottom > bottom) viewport.scrollTop += row.bottom - bottom;
      }
    });
    return () => cancelAnimationFrame(frame);
  }, [activeIndex, currentActive, optionIndex, virtual, virtualizer]);
  React.useLayoutEffect(() => {
    const probe = probeRef.current;
    if (!probe) return;
    const update = () => setEstimatedRowHeight(probe.getBoundingClientRect().height);
    update();
    const observer = new ResizeObserver(update);
    observer.observe(probe);
    return () => observer.disconnect();
  }, []);
  React.useLayoutEffect(() => {
    // Density/layout changes invalidate the cached row estimates as well as the probe.
    if (virtual && estimatedRowHeight > 0) virtualizer.measure();
  }, [virtual, estimatedRowHeight, virtualizer]);
  const virtualItems = virtualizer.getVirtualItems();
  const rangeCallback = React.useRef(onRangeChange);
  rangeCallback.current = onRangeChange;
  const rangeStart = virtualItems[0]?.index ?? -1;
  const rangeEnd = virtualItems.at(-1)?.index ?? -1;
  const visibleStart = virtualizer.range?.startIndex ?? -1;
  const visibleEnd = virtualizer.range?.endIndex ?? -1;
  React.useEffect(() => {
    if (virtual)
      rangeCallback.current?.({
        startIndex: rangeStart,
        endIndex: rangeEnd,
        visibleStartIndex: visibleStart,
        visibleEndIndex: visibleEnd,
      });
  }, [rangeEnd, rangeStart, virtual, visibleEnd, visibleStart]);
  React.useEffect(() => () => window.clearTimeout(typeaheadTimer.current), []);

  const choose = (option: ListboxOption, withRange = false) => {
    if (disabled || readOnly || option.disabled) return;
    if (selectionMode === 'single') {
      emitValue(option.value);
      anchor.current = option.value;
      return;
    }
    const next = new Set(selected);
    if (withRange && rangeSelection && anchor.current) {
      const anchorIndex = enabledOptions.findIndex((item) => item.value === anchor.current);
      const targetIndex = enabledOptions.findIndex((item) => item.value === option.value);
      if (anchorIndex >= 0 && targetIndex >= 0) {
        for (const item of enabledOptions.slice(
          Math.min(anchorIndex, targetIndex),
          Math.max(anchorIndex, targetIndex) + 1,
        ))
          next.add(item.value);
      }
    } else if (next.has(option.value)) next.delete(option.value);
    else next.add(option.value);
    anchor.current = option.value;
    emitValue(options.filter((item) => next.has(item.value)).map((item) => item.value));
  };
  const move = (delta: number, extend = false) => {
    if (!enabledOptions.length) return;
    const index = enabledOptions.findIndex((option) => option.value === currentActive);
    const next =
      enabledOptions[
        Math.max(0, Math.min(enabledOptions.length - 1, (index < 0 ? 0 : index) + delta))
      ];
    if (!next) return;
    setActive(next.value);
    if (extend && selectionMode === 'multiple' && rangeSelection) choose(next, true);
  };
  const clear = () => {
    if (disabled || readOnly) return;
    emitValue(selectionMode === 'multiple' ? [] : null);
    anchor.current = null;
    listRef.current?.focus();
  };
  const keyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (disabled) return;
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      move(event.key === 'ArrowDown' ? 1 : -1, event.shiftKey);
      return;
    }
    if (event.key === 'Home' || event.key === 'End') {
      event.preventDefault();
      setActive((event.key === 'Home' ? enabledOptions[0] : enabledOptions.at(-1))?.value ?? null);
      return;
    }
    if ((event.key === ' ' || event.key === 'Enter') && currentActive) {
      event.preventDefault();
      const option = enabledOptions.find((item) => item.value === currentActive);
      if (option) choose(option, event.shiftKey);
      return;
    }
    if (
      (event.ctrlKey || event.metaKey) &&
      event.key.toLocaleLowerCase() === 'a' &&
      selectionMode === 'multiple' &&
      bulkSelection &&
      !readOnly
    ) {
      event.preventDefault();
      const allSelected = enabledOptions.every((option) => selected.has(option.value));
      emitValue(
        allSelected
          ? []
          : options
              .filter((option) => !option.disabled && visibleOptions.includes(option))
              .map((option) => option.value),
      );
      return;
    }
    if (
      !searchable &&
      event.key.length === 1 &&
      !event.ctrlKey &&
      !event.metaKey &&
      !event.altKey
    ) {
      typeahead.current += event.key.toLocaleLowerCase();
      window.clearTimeout(typeaheadTimer.current);
      typeaheadTimer.current = window.setTimeout(() => {
        typeahead.current = '';
      }, 600);
      const start = Math.max(
        0,
        enabledOptions.findIndex((option) => option.value === currentActive) + 1,
      );
      const ordered = [...enabledOptions.slice(start), ...enabledOptions.slice(0, start)];
      const match = ordered.find((option) =>
        option.label.toLocaleLowerCase().startsWith(typeahead.current),
      );
      if (match) {
        event.preventDefault();
        setActive(match.value);
      }
    }
  };

  const grouped = React.useMemo(() => {
    const result: Array<{ group: string | null; options: ListboxOption[] }> = [];
    for (const option of visibleOptions) {
      const group = option.group ?? null;
      let entry = result.find((item) => item.group === group);
      if (!entry) {
        entry = { group, options: [] };
        result.push(entry);
      }
      entry.options.push(option);
    }
    return result;
  }, [visibleOptions]);
  const describedBy =
    [description && descriptionId, error && errorId].filter(Boolean).join(' ') || undefined;
  const selectedCount = selected.size;
  const renderOption = (
    option: ListboxOption,
    virtualIndex?: number,
    style?: React.CSSProperties,
  ) => {
    const isSelected = selected.has(option.value);
    const isActive = currentActive === option.value;
    return (
      <div
        key={option.value}
        id={optionId(option)}
        role="option"
        aria-selected={isSelected}
        aria-disabled={option.disabled || undefined}
        aria-posinset={virtual ? virtualIndex! + 1 : undefined}
        aria-setsize={virtual ? visibleOptions.length : undefined}
        data-index={virtualIndex}
        data-slot="listbox-option"
        data-active={isActive || undefined}
        data-selected={isSelected || undefined}
        data-disabled={option.disabled || undefined}
        onPointerMove={() => {
          if (!option.disabled) setActive(option.value);
        }}
        onClick={(event) => {
          listRef.current?.focus();
          setActive(option.value);
          choose(option, event.shiftKey);
        }}
        style={style}
        className={cn(
          [
            // Layout
            'flex min-h-[var(--rui-control-height)] min-w-0 cursor-default items-center',
            // Spacing
            'gap-[var(--rui-space-2)]',
            // Surface
            'rounded-[var(--rui-radius-surface-inset)]',
            // Spacing
            'px-[var(--rui-menu-item-padding-x)] py-[var(--rui-cell-padding-y)]',
            // Typography
            'leading-5',
            // Motion
            interactiveItemTransitionClassName,
            // Surface
            'outline-none',
            // Component state
            'data-[active=true]:bg-accent data-[active=true]:text-accent-foreground',
            // Disabled state
            'data-[disabled=true]:pointer-events-none data-[disabled=true]:opacity-[var(--rui-opacity-disabled)]',
            // Component state
            'data-[selected=true]:bg-[var(--rui-active)] data-[selected=true]:font-medium',
            '[&:is([data-active],[data-selected])]:shadow-[var(--rui-menu-item-elevation)]',
          ],
          virtual && 'absolute left-0 top-0 w-full',
        )}
      >
        {hasOptionIcons && (
          <span
            data-slot="listbox-option-icon"
            className="flex size-4 shrink-0 items-center justify-center text-muted-foreground [&_svg]:size-full"
            aria-hidden="true"
          >
            {option.icon}
          </span>
        )}
        <span
          data-slot="listbox-option-content"
          className={cn(
            'min-w-0 flex-1',
            descriptionLayout === 'stacked'
              ? 'grid gap-1'
              : 'flex items-center gap-x-[var(--rui-content-gap)] gap-y-1',
            descriptionLayout === 'inline' && !virtual && 'flex-wrap',
          )}
        >
          <span
            data-slot="listbox-option-label"
            className={cn(
              'min-w-0 leading-5',
              virtual ? 'truncate' : 'max-w-full break-words',
              descriptionLayout === 'inline' && 'shrink-0',
              descriptionLayout === 'inline' &&
                virtual &&
                Boolean(option.description) &&
                'max-w-1/2',
            )}
          >
            {option.label}
          </span>
          {option.description && (
            <span
              data-slot="listbox-option-description"
              className={cn(
                'min-w-0 text-xs font-normal text-muted-foreground',
                descriptionLayout === 'stacked' ? 'leading-4' : 'flex-1 leading-5',
                virtual ? 'truncate' : 'break-words',
                descriptionLayout === 'inline' && !virtual && 'min-w-16',
              )}
            >
              {option.description}
            </span>
          )}
        </span>
        <Check
          aria-hidden="true"
          className={cn('size-3.5 shrink-0 text-primary', !isSelected && 'invisible')}
        />
      </div>
    );
  };

  return (
    <Field
      data-slot="listbox-field"
      data-disabled={disabled || undefined}
      data-invalid={Boolean(error) || undefined}
      className={className}
    >
      <div className="flex min-w-0 items-center justify-between gap-[var(--rui-space-2)]">
        <FieldLabel id={`${id}-label`} htmlFor={id}>
          {label}
        </FieldLabel>
        <div className="flex shrink-0 items-center gap-[var(--rui-space-1)] text-xs text-muted-foreground">
          {selectionMode === 'multiple' && (
            <output aria-live="polite">已选 {selectedCount} 项</output>
          )}
          {clearable && (
            <Button
              type="button"
              variant="ghost"
              size="xs"
              onClick={clear}
              disabled={disabled || readOnly || selectedCount === 0}
            >
              <X aria-hidden="true" />
              清除
            </Button>
          )}
        </div>
      </div>
      {searchable && (
        <div className="relative">
          <Search
            aria-hidden="true"
            className="pointer-events-none absolute left-[var(--rui-space-2)] top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground"
          />
          <Input
            value={searchQuery}
            onChange={(event) => setSearchQuery(event.currentTarget.value)}
            onKeyDown={(event) => {
              if (event.key === 'ArrowDown') {
                event.preventDefault();
                listRef.current?.focus();
                setActive(enabledOptions[0]?.value ?? null);
              }
            }}
            disabled={disabled}
            readOnly={readOnly}
            aria-label={`搜索${label}`}
            placeholder={placeholder}
            className="pl-[calc(var(--rui-space-2)+var(--rui-space-4))]"
          />
        </div>
      )}
      <ScrollArea
        viewportProps={{
          ...{
            'data-slot': 'listbox-viewport',
            'data-description-layout': descriptionLayout,
            'data-disabled': disabled || undefined,
            'data-empty': !visibleOptions.length || undefined,
            'data-virtual': virtual || undefined,
          },
          ref: viewportRef,
          tabIndex: -1,
          className: cn(
            'relative max-h-64 min-w-0 rounded-surface border border-border bg-background p-[var(--rui-space-1)] text-sm focus-within:ring-[length:var(--rui-focus-width)] focus-within:ring-ring',
            'data-has-overflow-y:pe-[calc(var(--rui-component-scroll-area-track-size)+var(--rui-space-2))]',
            fieldElevationClassName,
            virtual && 'h-64',
            listClassName,
          ),
        }}
      >
        <div
          ref={probeRef}
          aria-hidden="true"
          className="pointer-events-none invisible absolute flex min-h-[var(--rui-control-height)] items-center py-[var(--rui-cell-padding-y)]"
        >
          <span
            className={cn(
              descriptionLayout === 'stacked'
                ? 'grid gap-1'
                : 'flex items-center gap-x-[var(--rui-content-gap)]',
            )}
          >
            <span className="leading-5">项目</span>
            <span
              className={cn('text-xs', descriptionLayout === 'stacked' ? 'leading-4' : 'leading-5')}
            >
              说明
            </span>
          </span>
        </div>
        <div
          {...props}
          ref={listRef}
          id={id}
          role="listbox"
          tabIndex={0}
          aria-labelledby={`${id}-label`}
          aria-describedby={describedBy}
          aria-multiselectable={selectionMode === 'multiple' || undefined}
          aria-activedescendant={
            currentActive ? optionId({ value: currentActive, label: '' }) : undefined
          }
          aria-disabled={disabled || undefined}
          aria-readonly={readOnly || undefined}
          aria-required={required || undefined}
          aria-invalid={Boolean(error) || undefined}
          aria-busy={loading || undefined}
          data-slot="listbox"
          data-empty={!visibleOptions.length || undefined}
          onFocus={() => {
            if (!currentActive)
              setActive(
                enabledOptions.find((option) => selected.has(option.value))?.value ??
                  enabledOptions[0]?.value ??
                  null,
              );
          }}
          onKeyDown={keyDown}
          className="grid min-h-[var(--rui-border-width)] min-w-0 gap-[var(--rui-control-inset)] outline-none"
        >
          {visibleOptions.length && virtual ? (
            <div
              role="presentation"
              className="relative min-w-0"
              style={{ height: virtualizer.getTotalSize() }}
            >
              {virtualItems.map((row) => {
                const option = visibleOptions[row.index];
                return option
                  ? renderOption(option, row.index, {
                      height: row.size,
                      transform: `translateY(${row.start}px)`,
                    })
                  : null;
              })}
            </div>
          ) : visibleOptions.length ? (
            grouped.map(({ group, options: groupOptions }, groupIndex) => {
              const groupId = `${id}-group-${groupIndex}`;
              return (
                <div
                  key={group ?? 'ungrouped'}
                  role={group ? 'group' : 'presentation'}
                  aria-labelledby={group ? groupId : undefined}
                  className="grid min-w-0 gap-[var(--rui-control-inset)]"
                >
                  {group && (
                    <div
                      id={groupId}
                      role="presentation"
                      className="px-[var(--rui-menu-item-padding-x)] py-[var(--rui-space-1)] text-xs font-medium text-muted-foreground"
                    >
                      {group}
                    </div>
                  )}
                  {groupOptions.map((option) => renderOption(option))}
                </div>
              );
            })
          ) : null}
        </div>
        {!visibleOptions.length && !loadError && (
          <div
            role="status"
            className="px-[var(--rui-space-2)] py-[var(--rui-content-padding)] text-center text-sm text-muted-foreground"
          >
            {loading ? loadingMessage : emptyMessage}
          </div>
        )}
        {loading && visibleOptions.length > 0 && (
          <div
            role="status"
            className="sticky bottom-0 flex items-center justify-center gap-[var(--rui-space-2)] border-t border-border bg-background/95 px-[var(--rui-space-2)] py-[var(--rui-space-1)] text-xs text-muted-foreground"
          >
            <Spinner aria-hidden="true" />
            {loadingMessage}
          </div>
        )}
        {loadError && (
          <div className="grid gap-[var(--rui-space-2)] p-[var(--rui-content-padding)]">
            <p
              role="alert"
              className="flex items-start gap-[var(--rui-space-2)] text-sm text-destructive"
            >
              <AlertCircle aria-hidden="true" className="mt-0.5 size-3.5 shrink-0" />
              {loadError}
            </p>
            {onRetry && (
              <Button
                type="button"
                variant="outline"
                size="xs"
                className="justify-self-start"
                onClick={onRetry}
              >
                <RotateCcw aria-hidden="true" />
                重试
              </Button>
            )}
          </div>
        )}
      </ScrollArea>
      {name &&
        (selectionMode === 'multiple' ? (
          [...selected].map((item) => (
            <HiddenInput key={item} name={name} form={form} value={item} disabled={disabled} />
          ))
        ) : (
          <HiddenInput
            name={name}
            form={form}
            value={Array.isArray(selectedValue) ? (selectedValue[0] ?? '') : (selectedValue ?? '')}
            disabled={disabled}
          />
        ))}
      {description && <FieldDescription id={descriptionId}>{description}</FieldDescription>}
      {error && <FieldError id={errorId}>{error}</FieldError>}
    </Field>
  );
}
