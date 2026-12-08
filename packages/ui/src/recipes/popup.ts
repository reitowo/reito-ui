/** Popup enter/exit. Base UI sets data-starting-style and data-ending-style. */
export const popupMotionClassName = [
  'scale-100',
  'transition-[scale,opacity,translate]',
  'duration-[var(--rui-motion-duration)]',
  'ease-[var(--rui-motion-easing-emphasized)]',
  'data-starting-style:scale-[var(--rui-motion-popup-scale)]',
  'data-starting-style:opacity-0',
  'data-[side=bottom]:data-starting-style:-translate-y-[var(--rui-motion-shift)]',
  'data-[side=top]:data-starting-style:translate-y-[var(--rui-motion-shift)]',
  'data-[side=right]:data-starting-style:-translate-x-[var(--rui-motion-shift)]',
  'data-[side=left]:data-starting-style:translate-x-[var(--rui-motion-shift)]',
  'data-ending-style:scale-[var(--rui-motion-popup-scale)]',
  'data-ending-style:opacity-0',
  'data-[side=bottom]:data-ending-style:-translate-y-[var(--rui-motion-shift)]',
  'data-[side=top]:data-ending-style:translate-y-[var(--rui-motion-shift)]',
  'data-[side=right]:data-ending-style:-translate-x-[var(--rui-motion-shift)]',
  'data-[side=left]:data-ending-style:translate-x-[var(--rui-motion-shift)]',
  'data-instant:transition-none motion-reduce:transition-none',
].join(' ');

/** Shared edge and elevation for floating surfaces. */
export const popupSurfaceClassName = [
  'rui-material-floating',
  'shadow-[var(--rui-floating-elevation)]',
  'ring-1 ring-[color:var(--rui-surface-floating-edge)]',
].join(' ');

/** Elevation for modal sheets and dialogs. */
export const overlayElevationClassName = 'shadow-[var(--rui-shadow-dialog)]';

/** Small raised chips and handles that sit on content, such as thumbs and labels. */
export const raisedElevationClassName = 'shadow-[var(--rui-surface-elevation)]';
