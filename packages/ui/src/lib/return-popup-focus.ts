/** Base UI chooses the first tabbable child of a returned container. A panel
 * fallback must be focused explicitly so it doesn't select an unrelated item. */
export function returnPopupFocus(trigger: HTMLElement | undefined, fallback: HTMLElement | null) {
  if (trigger?.isConnected) return trigger;
  fallback?.focus({ preventScroll: true });
  return false as const;
}
