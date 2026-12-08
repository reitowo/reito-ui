export const interactiveItemTransitionClassName = [
  'transition-colors',
  'duration-[var(--rui-duration-fast)]',
  'ease-[var(--rui-motion-easing-standard)]',
  'motion-reduce:transition-none',
].join(' ');

/** Highlight and disabled menu rows. Geometry stays on the menu component tokens. */
export const menuItemStateClassName = [
  'rui-material-item',
  interactiveItemTransitionClassName,
  'bg-[var(--rui-component-menu-item-bg-rest)]',
  'focus:bg-[var(--rui-component-menu-item-bg-highlighted)]',
  'focus:text-[var(--rui-component-menu-item-fg-highlighted)]',
  'data-highlighted:bg-[var(--rui-component-menu-item-bg-highlighted)]',
  'data-highlighted:text-[var(--rui-component-menu-item-fg-highlighted)]',
  'data-open:bg-[var(--rui-component-menu-item-bg-highlighted)]',
  'data-open:text-[var(--rui-component-menu-item-fg-highlighted)]',
  'data-popup-open:bg-[var(--rui-component-menu-item-bg-highlighted)]',
  'data-popup-open:text-[var(--rui-component-menu-item-fg-highlighted)]',
  '[&:is(:focus,[data-highlighted],[data-open],[data-popup-open])]:shadow-[var(--rui-menu-item-elevation)]',
  'not-data-[variant=destructive]:focus:**:text-[var(--rui-component-menu-item-fg-highlighted)]',
  'not-data-[variant=destructive]:data-highlighted:**:text-[var(--rui-component-menu-item-fg-highlighted)]',
  'data-[variant=destructive]:text-[var(--rui-component-menu-item-fg-destructive)]',
  'data-[variant=destructive]:focus:bg-[var(--rui-component-menu-item-bg-highlighted-destructive)]',
  'data-[variant=destructive]:focus:text-[var(--rui-component-menu-item-fg-destructive)]',
  'data-[variant=destructive]:data-highlighted:bg-[var(--rui-component-menu-item-bg-highlighted-destructive)]',
  'data-[variant=destructive]:data-highlighted:text-[var(--rui-component-menu-item-fg-destructive)]',
  'data-[variant=destructive]:data-open:bg-[var(--rui-component-menu-item-bg-highlighted-destructive)]',
  'data-[variant=destructive]:data-open:text-[var(--rui-component-menu-item-fg-destructive)]',
  'data-[variant=destructive]:*:[svg]:text-[var(--rui-component-menu-item-fg-destructive)]',
  'data-disabled:opacity-[var(--rui-component-menu-item-opacity-disabled)]',
].join(' ');
