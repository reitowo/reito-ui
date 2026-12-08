import {
  useLayoutEffect,
  useRef,
  type CSSProperties,
  type PointerEvent,
  type RefObject,
} from 'react';

/** An anchored sibling leaves the native editor, its form ref and its resize grip intact. */
export function TextareaScrollbar({
  editor,
  anchor,
  resizable,
}: {
  editor: RefObject<HTMLTextAreaElement | null>;
  anchor: string;
  resizable: boolean;
}) {
  const rail = useRef<HTMLSpanElement>(null);
  const thumb = useRef<HTMLSpanElement>(null);
  const grabOffset = useRef(0);

  function measure() {
    const field = editor.current,
      track = rail.current,
      handle = thumb.current;
    if (!field || !track || !handle) return;
    const verticalOnly = field.scrollWidth <= field.clientWidth;
    field.toggleAttribute('data-overlay-editor', verticalOnly);
    if (!verticalOnly || !track.clientHeight) return;
    const range = field.scrollHeight - field.clientHeight;
    track.toggleAttribute('data-overflow', range > 0);
    if (range <= 0) return;
    handle.style.height = (field.clientHeight / field.scrollHeight) * 100 + '%';
    const travel = track.clientHeight - handle.offsetHeight;
    handle.style.transform = 'translateY(' + (travel * field.scrollTop) / range + 'px)';
  }
  useLayoutEffect(() => {
    const field = editor.current;
    if (
      !field ||
      field.wrap === 'off' ||
      !CSS.supports('top: anchor(top)') ||
      !CSS.supports('height: anchor-size(height)')
    )
      return;
    const track = rail.current!;
    const sizes = new ResizeObserver(measure);
    sizes.observe(field);
    sizes.observe(track);
    field.addEventListener('scroll', measure, { passive: true });
    field.addEventListener('input', measure);
    // A native form reset updates the value after the reset event has been dispatched.
    let resetFrame = 0;
    const afterReset = (event: Event) => {
      if (event.target !== field.form) return;
      cancelAnimationFrame(resetFrame);
      resetFrame = requestAnimationFrame(measure);
    };
    field.ownerDocument.addEventListener('reset', afterReset, true);
    const onWheel = (event: WheelEvent) => {
      if (event.ctrlKey) return;
      const old = field.scrollTop;
      const unit =
        event.deltaMode === WheelEvent.DOM_DELTA_LINE
          ? parseFloat(getComputedStyle(field).lineHeight) || 1
          : event.deltaMode === WheelEvent.DOM_DELTA_PAGE
            ? field.clientHeight
            : 1;
      field.scrollTop += event.deltaY * unit;
      if (field.scrollTop !== old) event.preventDefault();
    };
    track.addEventListener('wheel', onWheel, { passive: false });
    measure();
    return () => {
      cancelAnimationFrame(resetFrame);
      sizes.disconnect();
      field.removeAttribute('data-overlay-editor');
      field.removeEventListener('scroll', measure);
      field.removeEventListener('input', measure);
      field.ownerDocument.removeEventListener('reset', afterReset, true);
      track.removeEventListener('wheel', onWheel);
    };
  }, [editor, anchor]);
  useLayoutEffect(() => {
    if (CSS.supports('top: anchor(top)') && CSS.supports('height: anchor-size(height)')) measure();
  });

  function scrollAt(event: PointerEvent<HTMLSpanElement>) {
    const field = editor.current,
      handle = thumb.current;
    if (!field || !handle || !event.currentTarget.hasPointerCapture(event.pointerId)) return;
    const track = event.currentTarget;
    const travel = track.clientHeight - handle.offsetHeight;
    if (travel > 0)
      field.scrollTop =
        ((event.clientY - track.getBoundingClientRect().top - grabOffset.current) / travel) *
        (field.scrollHeight - field.clientHeight);
  }
  return (
    <span
      ref={rail}
      aria-hidden="true"
      data-slot="textarea-scrollbar"
      data-resizable={resizable || undefined}
      className="rui-overlay-scrollbar rui-editor-scrollbar"
      data-orientation="vertical"
      style={{ positionAnchor: anchor } as CSSProperties}
      onPointerDown={(event) => {
        const handle = thumb.current;
        if (!handle || event.button !== 0) return;
        event.preventDefault();
        grabOffset.current =
          event.target === handle
            ? event.clientY - handle.getBoundingClientRect().top
            : handle.offsetHeight / 2;
        event.currentTarget.setPointerCapture(event.pointerId);
        scrollAt(event);
      }}
      onPointerMove={scrollAt}
    >
      <span ref={thumb} className="rui-overlay-scrollbar-thumb" />
    </span>
  );
}
