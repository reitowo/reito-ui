export const panelSurfaceClassName = [
  'rui-material-panel',
  'border border-[var(--rui-surface-edge)] bg-card text-card-foreground',
  'shadow-[var(--rui-surface-elevation)]',
].join(' ');

export const surfaceTransitionClassName = [
  'transition-[background-color,border-color,box-shadow,color]',
  'duration-[var(--rui-motion-duration)]',
  'ease-[var(--rui-motion-easing-emphasized)]',
  'motion-reduce:transition-none',
].join(' ');
