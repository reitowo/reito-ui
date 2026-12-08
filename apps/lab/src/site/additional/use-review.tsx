import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { sitePath } from '../../routes';
import type { EventInput, ReviewState } from './model';

const endpoint = sitePath('__component-review');

export type ReviewStoreValue = {
  state: ReviewState;
  ready: boolean;
  error: string;
  refresh: () => Promise<void>;
  save: (event: EventInput) => Promise<void>;
};

const ReviewStateContext = createContext<ReviewStoreValue | null>(null);

export function useReview(): ReviewStoreValue {
  const [state, setState] = useState<ReviewState>({});
  const [ready, setReady] = useState(false);
  const [error, setError] = useState('');
  const generation = useRef(0);
  const refresh = useCallback(async () => {
    const ticket = ++generation.current;
    try {
      const response = await fetch(endpoint, { cache: 'no-store' });
      if (!response.ok) throw new Error();
      const next: ReviewState = await response.json();
      if (ticket === generation.current) {
        setState(next);
        setReady(true);
        setError('');
      }
    } catch {
      if (ticket === generation.current) setError('无法读取本机评审记录。');
    }
  }, []);
  useEffect(() => {
    void refresh();
    const visible = () => {
      if (!document.hidden) void refresh();
    };
    const timer = window.setInterval(visible, 4000);
    document.addEventListener('visibilitychange', visible);
    window.addEventListener('focus', visible);
    return () => {
      ++generation.current;
      window.clearInterval(timer);
      document.removeEventListener('visibilitychange', visible);
      window.removeEventListener('focus', visible);
    };
  }, [refresh]);
  async function save(event: EventInput) {
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(event),
    });
    if (!response.ok) {
      const details = await response.json().catch(() => ({}));
      throw new Error(details.error || '保存失败，请重试。');
    }
    await refresh();
  }
  return { state, ready, error, refresh, save };
}

export function ReviewStateProvider({ children }: { children: ReactNode }) {
  const value = useReview();
  return <ReviewStateContext.Provider value={value}>{children}</ReviewStateContext.Provider>;
}

export function useSharedReview(): ReviewStoreValue {
  const shared = useContext(ReviewStateContext);
  const standalone = useReviewFallback(Boolean(shared));
  return shared ?? standalone;
}

function useReviewFallback(disabled: boolean): ReviewStoreValue {
  const [state, setState] = useState<ReviewState>({});
  const [ready, setReady] = useState(false);
  const [error, setError] = useState('');
  const generation = useRef(0);
  const refresh = useCallback(async () => {
    if (disabled) return;
    const ticket = ++generation.current;
    try {
      const response = await fetch(endpoint, { cache: 'no-store' });
      if (!response.ok) throw new Error();
      const next: ReviewState = await response.json();
      if (ticket === generation.current) {
        setState(next);
        setReady(true);
        setError('');
      }
    } catch {
      if (ticket === generation.current) setError('无法读取本机评审记录。');
    }
  }, [disabled]);
  useEffect(() => {
    if (disabled) return;
    void refresh();
    const visible = () => {
      if (!document.hidden) void refresh();
    };
    const timer = window.setInterval(visible, 4000);
    document.addEventListener('visibilitychange', visible);
    window.addEventListener('focus', visible);
    return () => {
      ++generation.current;
      window.clearInterval(timer);
      document.removeEventListener('visibilitychange', visible);
      window.removeEventListener('focus', visible);
    };
  }, [disabled, refresh]);
  const save = useCallback(
    async (event: EventInput) => {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(event),
      });
      if (!response.ok) {
        const details = await response.json().catch(() => ({}));
        throw new Error(details.error || '保存失败，请重试。');
      }
      await refresh();
    },
    [refresh],
  );
  return { state, ready, error, refresh, save };
}
