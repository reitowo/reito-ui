import { Component, useEffect, useRef, useState, type ComponentType, type ReactNode } from 'react';
import { Skeleton, Theme, useRingTheme } from '@ringkits/ui/basic';
import { loadComponentDemo, type DemoProps } from './demo-loader';
import {
  previewPresentation,
  type PreviewCanvas,
  type PreviewLayout,
} from './preview-presentation';
import { observeThumbnail } from './thumbnail-reveal';
import './thumbnail.css';

class ThumbnailBoundary extends Component<
  { children: ReactNode; onError: () => void },
  { failed: boolean }
> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch() {
    this.props.onError();
  }

  render() {
    return this.state.failed ? null : this.props.children;
  }
}

function ThumbnailContent({
  id,
  canvas,
  layout,
  children,
}: {
  id: string;
  canvas: PreviewCanvas;
  layout: PreviewLayout;
  children: ReactNode;
}) {
  const theme = useRingTheme();
  const font = theme?.tokens.semantic?.['scale-font'] ?? theme?.scale.font ?? 1;
  const size = theme?.tokens.semantic?.['scale-size'] ?? theme?.scale.size ?? 1;

  return (
    <Theme
      tokens={{
        semantic: {
          'scale-font': 'calc(' + font + ' * var(--gallery-font-scale))',
          'scale-size': 'calc(' + size + ' * var(--gallery-control-scale))',
        },
      }}
    >
      <div className="thumbnail-viewport">
        <div
          className="thumbnail-content"
          data-thumbnail-id={id}
          data-canvas={canvas}
          data-layout={layout}
        >
          {children}
        </div>
      </div>
    </Theme>
  );
}

/** Directory samples share the app's module graph and are inert in the page. */
export function ComponentThumbnail({ id }: { id: string }) {
  const { canvas, layout } = previewPresentation(id);
  const root = useRef<HTMLDivElement>(null);
  const [Demo, setDemo] = useState<ComponentType<DemoProps>>();
  const [state, setState] = useState<'loading' | 'ready' | 'error'>('loading');

  useEffect(() => {
    if (!root.current) return;
    let cancelLoad: (() => void) | undefined;
    const preview = root.current;
    const stop = observeThumbnail(preview, {
      activate(complete) {
        let canceled = false;
        cancelLoad = () => {
          canceled = true;
        };
        const load = loadComponentDemo(id);
        if (!load) {
          complete('error');
          return;
        }
        void load.then(
          ({ default: demo }) => {
            if (canceled) return;
            setDemo(() => demo);
            complete('ready');
          },
          () => {
            if (!canceled) complete('error');
          },
        );
      },
      reveal: setState,
      deactivate() {
        cancelLoad?.();
        // Keep the card's scroll position when a distant sample is released.
        if (preview.dataset.state === 'ready') {
          preview.style.setProperty('--thumbnail-reserved-height', `${preview.offsetHeight}px`);
        }
        setDemo(undefined);
        setState('loading');
      },
    });
    return () => {
      cancelLoad?.();
      stop();
    };
  }, [id]);

  return (
    <div
      className="component-thumbnail"
      ref={root}
      data-canvas={canvas}
      data-state={state}
      aria-hidden="true"
      inert
    >
      {state === 'ready' && Demo && (
        <ThumbnailBoundary onError={() => setState('error')}>
          <ThumbnailContent id={id} canvas={canvas} layout={layout}>
            <Demo thumbnail />
          </ThumbnailContent>
        </ThumbnailBoundary>
      )}
      {state === 'loading' && <Skeleton className="thumbnail-placeholder" />}
      {state === 'error' && <span className="component-thumbnail-error">示例加载失败</span>}
    </div>
  );
}
