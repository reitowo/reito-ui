import { tokenMetrics } from '@ringkits/tokens/metrics';

type Result = 'ready' | 'error';
type Complete = (result: Result) => void;
type ActivePreview = {
  complete: Complete;
  cancel: () => void;
  reveal: Complete;
};
type Preview = {
  activate: (complete: Complete) => void;
  reveal: Complete;
  deactivate: () => void;
  active?: ActivePreview;
  releaseTimer?: number;
};

const entries = new Map<Element, Preview>();
let observer: IntersectionObserver | undefined;
const preloadDistance = tokenMetrics['space-16'] * 3;

function activateBatch(previews: Preview[]) {
  const batch = new Map<ActivePreview, Result | undefined>();

  function reveal() {
    clearTimeout(deadline);
    for (const [preview, result] of batch) preview.reveal(result ?? 'error');
    batch.clear();
  }

  function revealWhenReady() {
    if ([...batch.values()].every((result) => result !== undefined)) reveal();
  }

  // A stalled module must not hold the rest of its batch indefinitely.
  const deadline = window.setTimeout(reveal, 12_000);
  for (const preview of previews) {
    const active: ActivePreview = {
      complete(result) {
        if (!batch.has(active) || batch.get(active) !== undefined) return;
        batch.set(active, result);
        revealWhenReady();
      },
      cancel() {
        if (batch.delete(active)) revealWhenReady();
      },
      reveal: preview.reveal,
    };
    preview.active = active;
    batch.set(active, undefined);
  }
  for (const preview of previews) preview.activate(preview.active!.complete);
}

export function observeThumbnail(element: Element, preview: Preview) {
  observer ??= new IntersectionObserver(
    (changes) => {
      const entering: Preview[] = [];
      for (const { target, isIntersecting } of changes) {
        const item = entries.get(target);
        if (!item) continue;
        if (isIntersecting) {
          window.clearTimeout(item.releaseTimer);
          item.releaseTimer = undefined;
          if (!item.active) entering.push(item);
        } else if (item.active && item.releaseTimer === undefined) {
          // Ignore brief exits when a neighboring preview expands or the user scrolls past.
          item.releaseTimer = window.setTimeout(() => {
            item.releaseTimer = undefined;
            item.active?.cancel();
            item.active = undefined;
            item.deactivate();
          }, tokenMetrics['motion-duration-lg']);
        }
      }
      if (entering.length) activateBatch(entering);
    },
    { rootMargin: String(preloadDistance) + 'px 0px' },
  );
  entries.set(element, preview);
  observer.observe(element);
  return () => {
    entries.delete(element);
    observer?.unobserve(element);
    window.clearTimeout(preview.releaseTimer);
    preview.active?.cancel();
    if (!entries.size) {
      observer?.disconnect();
      observer = undefined;
    }
  };
}
