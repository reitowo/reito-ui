import { useEffect, useLayoutEffect, useRef, useState, type RefObject } from 'react';

function parseCssMs(raw: string): number {
  const trimmed = raw.trim();
  if (!trimmed) return 0;
  const parsed = parseFloat(trimmed);
  if (!Number.isFinite(parsed) || parsed <= 0) return 0;
  return trimmed.endsWith('ms') ? parsed : trimmed.endsWith('s') ? parsed * 1000 : parsed;
}

export function useMounted(): boolean {
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    setMounted(true);
  }, []);
  return mounted;
}

function readWidth(element: HTMLElement): number {
  return Number.parseFloat(getComputedStyle(element).width);
}

/** Smoothly morphs element width via WAAPI when content changes, driven by motion tokens. */
export function useWidthMorph(ref: RefObject<HTMLElement | null>, contentKey: string) {
  const previous = useRef<{ element: HTMLElement; key: string; width: number }>(null);
  const activeAnimation = useRef<Animation | null>(null);

  useLayoutEffect(() => () => activeAnimation.current?.cancel(), []);

  useLayoutEffect(() => {
    const element = ref.current;
    if (!element) return;
    const last = previous.current;
    const animation = activeAnimation.current;
    const animating = animation?.playState === 'running' || animation?.playState === 'paused';
    const sameElement = last?.element === element;

    if (sameElement && last.key === contentKey && animating) return;
    // Read the visible width first so a second click continues from the current frame.
    const start = sameElement && animating ? readWidth(element) : last?.width;
    animation?.cancel();
    activeAnimation.current = null;
    const width = readWidth(element);
    previous.current = { element, key: contentKey, width };
    if (
      !sameElement ||
      last.key === contentKey ||
      !start ||
      !width ||
      Math.abs(start - width) < 0.5
    )
      return;
    if (typeof element.animate !== 'function') return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const styles = getComputedStyle(element);
    const timeMs = parseCssMs(styles.getPropertyValue('--button-width-morph-duration'));
    if (timeMs <= 0) return;
    const curve = styles.getPropertyValue('--rui-motion-easing-emphasized').trim() || 'ease-out';
    activeAnimation.current = element.animate([{ width: `${start}px` }, { width: `${width}px` }], {
      duration: timeMs,
      easing: curve,
    });
  });
}
