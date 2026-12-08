/**
 * Shared interaction-state recipes. Components must compose these instead of
 * spelling focus, hover, selection or disabled utilities themselves; the
 * source check rejects the legacy shadcn spellings they replace.
 */

/** Keyboard focus on a bordered control: border and ring follow the neutral focus token. */
export const focusRingClassName = [
  'focus-visible:border-ring',
  'focus-visible:ring-[length:var(--rui-focus-width)]',
  'focus-visible:ring-ring/50',
].join(' ');

/** Keyboard focus for controls without a border (sliders, resize handles, list scrollers). */
export const focusRingBorderlessClassName = [
  'focus-visible:ring-[length:var(--rui-focus-width)]',
  'focus-visible:ring-ring',
  'focus-visible:outline-hidden',
].join(' ');

/** Keyboard focus drawn inside the box, for rows and cells that must not overflow. */
export const focusRingInsetClassName = [
  'focus-visible:ring-inset',
  'focus-visible:ring-[length:var(--rui-focus-width)]',
  'focus-visible:ring-ring',
].join(' ');

export const disabledClassName =
  'disabled:pointer-events-none disabled:opacity-[var(--rui-opacity-disabled)]';

/** Pointer hover on a row or action that rests on the page surface. */
export const hoverSurfaceClassName = 'hover:bg-[var(--rui-hover)]';

/** Quieter hover for dense rows, such as data tables and trees. */
export const hoverSurfaceSubtleClassName = 'hover:bg-[var(--rui-hover)]/50';

/** Hover that follows a hovered ancestor marked with `group`. */
export const groupHoverSurfaceClassName = 'group-hover:bg-[var(--rui-hover)]';

/** Selected row fill and tactile highlight elevation. */
export const selectedSurfaceClassName =
  'rui-material-item data-selected:bg-[var(--rui-active)] data-selected:shadow-[var(--rui-menu-item-elevation)]';

/** Pressed or expanded trigger fill. */
export const activeSurfaceClassName = 'aria-expanded:bg-[var(--rui-hover)]';
