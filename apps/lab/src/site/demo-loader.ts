import { lazy, type ComponentType } from 'react';
import { demoLoaders } from './demo-loaders.generated';

export type DemoProps = { thumbnail?: boolean };
type Demo = ComponentType<DemoProps>;
const modules = new Map<string, Promise<{ default: Demo }>>();
const lazyDemos = new Map<string, ReturnType<typeof lazy<Demo>>>();

/** The directory and the component detail share the same pending and resolved demo imports. */
export function loadComponentDemo(id: string) {
  const cached = modules.get(id);
  if (cached) return cached;
  const loader = demoLoaders[id as keyof typeof demoLoaders];
  if (!loader) return undefined;
  const pending = loader() as Promise<{ default: Demo }>;
  modules.set(id, pending);
  void pending.catch(() => {
    modules.delete(id);
  });
  return pending;
}

export function componentDemo(id: string) {
  if (!Object.hasOwn(demoLoaders, id)) return undefined;
  const cached = lazyDemos.get(id);
  if (cached) return cached;
  const Demo = lazy(() => loadComponentDemo(id)!);
  lazyDemos.set(id, Demo);
  return Demo;
}
