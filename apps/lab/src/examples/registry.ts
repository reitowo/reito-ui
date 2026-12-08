import { lazy, type ComponentType, type LazyExoticComponent } from 'react';

type DemoComponent = LazyExoticComponent<ComponentType>;

const loaders: Record<string, { primary: () => Promise<{ default: ComponentType }>; examples: Record<string, () => Promise<{ default: ComponentType }>> }> = {
  'button-group': {
    primary: () => import('./button-group/basic'),
    examples: {
      Vertical: () => import('./button-group/vertical'),
      Split: () => import('./button-group/split'),
      States: () => import('./button-group/states'),
    },
  },
  collapsible: {
    primary: () => import('./collapsible/file-list'),
    examples: {
      Controlled: () => import('./collapsible/controlled'),
      RowTrigger: () => import('./collapsible/row-trigger'),
    },
  },
  'settings-section': {
    primary: () => import('./settings-section/basic'),
    examples: {
      RowAssociation: () => import('./settings-section/row-association'),
      PlainAndFooter: () => import('./settings-section/plain-and-footer'),
      DialogTrigger: () => import('./settings-section/dialog-trigger'),
    },
  },
  input: {
    primary: () => import('./input/basic'),
    examples: {
      Sizes: () => import('./input/sizes'),
      States: () => import('./input/states'),
      Types: () => import('./input/types'),
    },
  },
};

const primaryCache = new Map<string, DemoComponent>();
const exampleCache = new Map<string, DemoComponent>();

export function curatedPrimaryDemo(id: string): DemoComponent | undefined {
  const loader = loaders[id]?.primary;
  if (!loader) return undefined;
  let cached = primaryCache.get(id);
  if (!cached) {
    cached = lazy(loader);
    primaryCache.set(id, cached);
  }
  return cached;
}

export function curatedExampleDemo(id: string, name: string): DemoComponent | undefined {
  const loader = loaders[id]?.examples[name];
  if (!loader) return undefined;
  const key = `${id}/${name}`;
  let cached = exampleCache.get(key);
  if (!cached) {
    cached = lazy(loader);
    exampleCache.set(key, cached);
  }
  return cached;
}
