import * as React from 'react';
import { Toggle as TogglePrimitive } from '@base-ui/react/toggle';
import { ToggleGroup as ToggleGroupPrimitive } from '@base-ui/react/toggle-group';
import { type VariantProps } from 'class-variance-authority';
import { mergeStateClassName } from '../lib/utils.js';

import { toggleVariants } from './toggle.js';

const ToggleGroupContext = React.createContext<
  VariantProps<typeof toggleVariants> & {
    spacing?: number;
    orientation?: 'horizontal' | 'vertical';
  }
>({
  size: 'default',
  variant: 'default',
  spacing: 2,
  orientation: 'horizontal',
});

function ToggleGroup({
  className,
  variant,
  size,
  ref,
  style,
  multiple = false,
  spacing = 2,
  orientation = 'horizontal',
  children,
  ...props
}: ToggleGroupPrimitive.Props &
  VariantProps<typeof toggleVariants> & {
    spacing?: number;
    orientation?: 'horizontal' | 'vertical';
  }) {
  const root = React.useRef<HTMLDivElement>(null);
  const previous = React.useRef<{ left: number; top: number } | null>(null);
  React.useImperativeHandle(ref, () => root.current!, []);
  React.useLayoutEffect(() => {
    const group = root.current;
    if (!group || multiple) return;
    const selector = '[data-slot="toggle-group-item"]';
    const measure = () => {
      const selected = group.querySelector<HTMLElement>(selector + '[aria-pressed="true"]');
      if (!selected || !selected.offsetWidth) {
        delete group.dataset.indicator;
        delete group.dataset.dir;
        previous.current = null;
        return;
      }
      const left = selected.offsetLeft;
      const top = selected.offsetTop;
      if (previous.current) {
        if (left > previous.current.left) group.dataset.dir = 'right';
        else if (left < previous.current.left) group.dataset.dir = 'left';
        else delete group.dataset.dir;
      }
      previous.current = { left, top };
      group.style.setProperty('--toggle-indicator-x', left + 'px');
      group.style.setProperty('--toggle-indicator-y', top + 'px');
      group.style.setProperty('--toggle-indicator-width', selected.offsetWidth + 'px');
      group.style.setProperty('--toggle-indicator-height', selected.offsetHeight + 'px');
      group.dataset.indicator = 'true';
    };
    const sizes = new ResizeObserver(measure);
    const observeItems = () => {
      sizes.disconnect();
      sizes.observe(group);
      group.querySelectorAll(selector).forEach((item) => sizes.observe(item));
      measure();
    };
    const changes = new MutationObserver((records) => {
      if (records.some((record) => record.type === 'childList')) observeItems();
      else measure();
    });
    observeItems();
    changes.observe(group, {
      subtree: true,
      childList: true,
      attributes: true,
      attributeFilter: ['aria-pressed', 'dir', 'data-orientation'],
    });
    return () => {
      changes.disconnect();
      sizes.disconnect();
      delete group.dataset.indicator;
    };
  }, [multiple, orientation, spacing]);
  return (
    <ToggleGroupPrimitive
      ref={root}
      multiple={multiple}
      data-slot="toggle-group"
      data-variant={variant}
      data-size={size}
      data-spacing={spacing}
      data-orientation={orientation}
      style={(state) =>
        ({
          '--gap': spacing,
          ...(typeof style === 'function' ? style(state) : style),
        }) as React.CSSProperties
      }
      className={mergeStateClassName(className, [
        'rui-toggle-track group/toggle-group relative isolate flex w-fit flex-row items-center',
        'gap-[--spacing(var(--gap))] rounded-control',
        'data-[spacing=0]:data-[variant=outline]:shadow-[var(--rui-control-elevation)]',
        'data-vertical:flex-col data-vertical:items-stretch',
      ])}
      {...props}
    >
      <ToggleGroupContext.Provider value={{ variant, size, spacing, orientation }}>
        {children}
      </ToggleGroupContext.Provider>
    </ToggleGroupPrimitive>
  );
}

function ToggleGroupItem({
  className,
  children,
  variant = 'default',
  size = 'default',
  ...props
}: TogglePrimitive.Props & VariantProps<typeof toggleVariants>) {
  const context = React.useContext(ToggleGroupContext);

  return (
    <TogglePrimitive
      data-slot="toggle-group-item"
      data-variant={context.variant || variant}
      data-size={context.size || size}
      data-spacing={context.spacing}
      className={mergeStateClassName(
        className,
        [
          // Layout
          'shrink-0',
          // Component state
          'group-data-[spacing=0]/toggle-group:rounded-none group-data-[spacing=0]/toggle-group:px-2 group-data-[spacing=0]/toggle-group:shadow-none',
          // Keyboard focus
          'focus:z-10 focus-visible:z-10',
          // Component state
          'group-data-[spacing=0]/toggle-group:has-data-[icon=inline-end]:pr-1.5 group-data-[spacing=0]/toggle-group:has-data-[icon=inline-start]:pl-1.5 group-data-horizontal/toggle-group:data-[spacing=0]:first:rounded-s-control',
          'group-data-vertical/toggle-group:data-[spacing=0]:first:rounded-t-control group-data-horizontal/toggle-group:data-[spacing=0]:last:rounded-e-control group-data-vertical/toggle-group:data-[spacing=0]:last:rounded-b-control',
          'group-data-horizontal/toggle-group:data-[spacing=0]:data-[variant=outline]:border-s-0 group-data-vertical/toggle-group:data-[spacing=0]:data-[variant=outline]:border-t-0',
          'group-data-horizontal/toggle-group:data-[spacing=0]:data-[variant=outline]:first:border-s group-data-vertical/toggle-group:data-[spacing=0]:data-[variant=outline]:first:border-t',
        ],
        toggleVariants({
          variant: context.variant || variant,
          size: context.size || size,
        }),
      )}
      {...props}
    >
      {children}
    </TogglePrimitive>
  );
}

export { ToggleGroup, ToggleGroupItem };
