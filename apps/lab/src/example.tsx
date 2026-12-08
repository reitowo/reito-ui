import { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { RingThemeProvider, TooltipProvider } from '@ringkits/ui/basic';
import type { ThemeConfig } from '@ringkits/ui/basic';
import { PreviewBoundary } from './PreviewBoundary';
import { loadPortableStory, PortableExample, type PortableStory } from './site/portable-example';
import '@ringkits/tokens/css';
import '@ringkits/ui/styles.css';

const params = new URLSearchParams(location.search);
const name = params.get('example') ?? '';
const root = document.getElementById('root')!;

function Frame({ Story, id }: { Story?: PortableStory; id: string }) {
  const [theme, setTheme] = useState<ThemeConfig | undefined>(
    window.parent === window ? {} : undefined,
  );
  useEffect(() => {
    function receive(event: MessageEvent<{ type: string; theme: ThemeConfig }>) {
      if (
        event.source === window.parent &&
        event.origin === location.origin &&
        event.data?.type === 'ring-doc-example-theme'
      )
        setTheme(event.data.theme);
    }
    window.addEventListener('message', receive);
    window.parent.postMessage({ type: 'ring-doc-example-ready' }, location.origin);
    return () => window.removeEventListener('message', receive);
  }, []);

  useEffect(() => {
    if (!theme) return;
    let frame = 0;
    function reportSize() {
      frame = 0;
      const overlays = document.querySelectorAll<HTMLElement>(
        '[data-open]:is([role="dialog"],[role="alertdialog"],[role="menu"],[role="listbox"],[role="tree"])',
      );
      const extra = Math.max(
        0,
        ...Array.from(overlays, (popup) => (root.contains(popup) ? 0 : popup.scrollHeight)),
      );
      window.parent.postMessage(
        {
          type: 'ring-doc-example-height',
          height: root.scrollHeight + extra,
        },
        location.origin,
      );
    }
    function scheduleMeasure() {
      if (!frame) frame = requestAnimationFrame(reportSize);
    }
    const resize = new ResizeObserver(scheduleMeasure);
    resize.observe(root);
    const mutations = new MutationObserver(scheduleMeasure);
    mutations.observe(document.body, {
      subtree: true,
      childList: true,
      attributes: true,
      attributeFilter: ['data-open'],
    });
    scheduleMeasure();
    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
      mutations.disconnect();
    };
  }, [theme]);

  if (!theme) return null;
  return (
    <RingThemeProvider root theme={theme}>
      <TooltipProvider>
        <main className="min-w-0 p-[var(--rui-preview-padding)]" data-example={id}>
          <PreviewBoundary>
            {Story ? <PortableExample Story={Story} /> : <p role="alert">示例加载失败。</p>}
          </PreviewBoundary>
        </main>
      </TooltipProvider>
    </RingThemeProvider>
  );
}

async function load() {
  const renderer = createRoot(root);
  try {
    const Story = await loadPortableStory(params.get('component') ?? '', name, 'embedded');
    renderer.render(<Frame Story={Story} id={name} />);
  } catch (error) {
    console.error(error);
    renderer.render(<Frame id={name} />);
  }
}

void load();
