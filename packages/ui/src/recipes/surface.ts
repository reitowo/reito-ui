export const panelSurfaceClassName = [
  'rui-material-panel',
  'border border-[var(--rui-surface-edge)] bg-card text-card-foreground',
  'shadow-[var(--rui-surface-elevation)]',
].join(' ');

export const panelToolbarClassName = [
  'flex min-h-[var(--rui-toolbar-height)] min-w-0 flex-wrap items-center',
  'gap-x-[var(--rui-content-gap-sm)] gap-y-1 border-b border-border',
  'px-[var(--rui-content-padding)] py-[var(--rui-border-width)]',
].join(' ');

export const surfaceTransitionClassName = [
  'transition-[background-color,border-color,box-shadow,color]',
  'duration-[var(--rui-motion-duration)]',
  'ease-[var(--rui-motion-easing-emphasized)]',
  'motion-reduce:transition-none',
].join(' ');
