import { useLayoutEffect, useRef, useState, type RefObject } from 'react';
export type MetricSpec = {
  variable: string;
  type: 'length' | 'duration' | 'number';
  fallback: number;
};

/** Resolve CSS expressions through native properties, including local token and scale overrides. */
export function useElementMetrics<T extends Record<string, MetricSpec>>(
  element: RefObject<HTMLElement | null>,
  spec: T,
) {
  const defaults = Object.fromEntries(
    Object.entries(spec).map(([key, value]) => [key, value.fallback]),
  ) as Record<keyof T, number>;
  const [state, setState] = useState({ width: 0, values: defaults });
  const latest = useRef(spec);
  latest.current = spec;
  useLayoutEffect(() => {
    const host = element.current;
    if (!host) return;
    const probe = document.createElement('span');
    probe.setAttribute('aria-hidden', 'true');
    probe.className = 'rui-theme-metric-probe';
    // Measuring successive widths must never start CSS transitions between them.
    probe.style.transitionProperty = 'none';
    probe.style.animationName = 'none';
    host.append(probe);
    let frame = 0;
    const read = () => {
      const values = {} as Record<keyof T, number>;
      for (const [key, metric] of Object.entries(latest.current)) {
        const property =
          metric.type === 'length'
            ? 'width'
            : metric.type === 'duration'
              ? 'animationDelay'
              : 'flexGrow';
        probe.style[property] = `var(${metric.variable})`;
        const raw = getComputedStyle(probe)[property];
        let value = parseFloat(raw);
        if (metric.type === 'duration' && !raw.endsWith('ms')) value *= 1000;
        values[key as keyof T] = Number.isFinite(value) ? value : metric.fallback;
      }
      const width = host.clientWidth;
      setState((previous) =>
        previous.width === width &&
        Object.keys(values).every((key) => previous.values[key] === values[key])
          ? previous
          : { width, values },
      );
    };
    const schedule = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(read);
    };
    const resize = new ResizeObserver(schedule);
    resize.observe(host);
    const mutation = new MutationObserver(schedule);
    for (let parent: HTMLElement | null = host; parent; parent = parent.parentElement)
      mutation.observe(parent, {
        attributes: true,
        attributeFilter: ['style', 'class', 'data-theme', 'data-density', 'data-surface-style'],
      });
    read();
    schedule();
    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
      mutation.disconnect();
      probe.remove();
    };
  }, [element]);
  return state;
}
