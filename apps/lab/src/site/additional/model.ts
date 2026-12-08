export const decisions = ['待讨论', '想要', '只作参考', '暂不纳入'] as const;
export type Decision = (typeof decisions)[number];
export type Library = 'base' | 'affect' | 'nuxt' | 'react' | 'vue';
export type ReviewLibrary = Library | 'ring';
export type Source = { label: string; url: string };
export interface ReviewItem {
  id: string;
  formerIds?: string[];
  category: string;
  name: string;
  purpose: string;
  ring: string;
  candidate?: boolean;
  preview?: string;
  sources: Partial<Record<Library, Source>>;
  variants?: ReviewItem[];
}
export interface ReviewNote {
  id: string;
  variant?: string;
  text: string;
  time: string;
  source?: Library;
  resolved: boolean;
  replies: { id: string; text: string; author: 'user' | 'codex'; time: string }[];
}
export interface ItemState {
  decision: Decision;
  notes: ReviewNote[];
}
export type ReviewState = Record<string, ItemState>;
export type Change =
  | { kind: 'decision'; decision: Decision }
  | { kind: 'note'; text: string; source?: Library }
  | { kind: 'reply'; note: string; text: string }
  | { kind: 'resolve' | 'reopen'; note: string };
export type EventInput = Change & { id: string; component: string };
export const libraries: Record<Library, string> = {
  base: 'Base UI',
  affect: 'AffectUI',
  nuxt: 'Nuxt UI',
  react: 'PrimeReact',
  vue: 'PrimeVue',
};
