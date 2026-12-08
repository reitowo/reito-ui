import { useEffect, useState } from 'react';
import { sitePath } from '../routes';
import type { DocContent } from './docs-types';

export function useDocContent(slug?: string) {
  const [result, setResult] = useState<{ slug: string; content?: DocContent }>();
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    if (!slug) return;
    const abort = new AbortController();
    async function load(route: string) {
      try {
        const response = await fetch(sitePath(`docs/${route}/content.json`), {
          signal: abort.signal,
        });
        if (!response.ok) throw new Error(String(response.status));
        const content: DocContent = await response.json();
        if (!abort.signal.aborted) setResult({ slug: route, content });
      } catch {
        if (!abort.signal.aborted) setResult({ slug: route });
      }
    }
    void load(slug);
    return () => abort.abort();
  }, [slug, attempt]);

  const current = slug && result?.slug === slug ? result : undefined;
  function retry() {
    setResult(undefined);
    setAttempt((value) => value + 1);
  }
  return { content: current?.content, failed: Boolean(current && !current.content), retry };
}
