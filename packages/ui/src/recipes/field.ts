import { controlPressClassName, controlTransitionClassName } from './control.js';

export const fieldTransitionClassName = [
  'transition-[background-color,border-color,box-shadow]',
  'duration-[var(--rui-motion-duration)]',
  'ease-[var(--rui-motion-easing-emphasized)]',
  'motion-reduce:transition-none',
].join(' ');

/** Resting field edge. Every bordered input-like control uses this one color. */
export const fieldBorderClassName = 'border-[var(--rui-component-input-border-rest)]';

export const fieldElevationClassName = 'rui-material-field shadow-[var(--rui-field-elevation)]';

/** Shared field fill and border states. Read-only stays opaque; disabled uses shared opacity. */
export const fieldStateClassName = [
  fieldBorderClassName,
  'bg-[var(--rui-component-input-bg-rest)]',
  fieldElevationClassName,
  'hover:bg-[var(--rui-component-input-bg-hover)]',
  'disabled:bg-[var(--rui-component-input-bg-disabled)]',
  'enabled:read-only:border-[var(--rui-component-input-border-readonly)]',
  'enabled:read-only:bg-[var(--rui-component-input-bg-readonly)]',
  'aria-invalid:border-[var(--rui-component-input-border-invalid)]',
  fieldTransitionClassName,
].join(' ');

/** Small checkbox, radio and similar selection marks. */
export const selectionMarkClassName = [
  'border border-[var(--rui-border-strong)]',
  fieldElevationClassName,
  'outline-none',
  controlTransitionClassName,
  controlPressClassName,
  'group-has-[:focus-visible]/field-label:ring-0',
  'group-has-[:focus-visible]/field-label:not-data-checked:not-data-indeterminate:border-[var(--rui-border-strong)]',
].join(' ');
