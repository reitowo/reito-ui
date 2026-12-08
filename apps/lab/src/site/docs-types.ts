
export interface DocExample {
  name: string;
  title: string;
  line: number;
  code?: string;
  sourceFile?: string;
  curated?: boolean;
}

export interface DocExamples {
  file: string;
  curated?: boolean;
  examples: DocExample[];
}

export interface DocApiProp {
  name: string;
  type: string;
  required: boolean;
  requiredIn?: string[];
  defaultValue?: string;
  description?: string;
  slot?: boolean;
}

export interface DocApiExport {
  name: string;
  file: string;
  line: number;
}

export interface DocApi {
  components: (DocApiExport & { props: DocApiProp[] })[];
  functions: (DocApiExport & { signature: string })[];
}

export interface DocComponent {
  id: string;
  layer: 'basic' | 'complex' | 'content';
  layerName: string;
  collection: string;
  collectionName: string;
  category: string;
  categoryName: string;
  importPath: string;
  name: string;
  description: string;
  storyId?: string;
  stories: number;
  examples: DocExamples;
  api: DocApi;
  sourceFile: string;
  demoCode: string;
  guide?: string;
}

export interface DocPage {
  /** Route under `/docs/`, e.g. `installation` or `components/button`. */
  slug: string;
  title: string;
  description: string;
  section: string;
  /** Repository path of the main source file. */
  source: string;
  /** Markdown without the page title. Links are site-relative (`/docs/...`). */
  body: string;
  component?: DocComponent;
}

export interface DocSection {
  title: string;
  slugs: string[];
  collection?: string;
  category?: string;
}

export interface DocCollection {
  id: string;
  label: string;
  description: string;
  count: number;
  categories: Array<{
    id: string;
    label: string;
    description: string;
    count: number;
    components: string[];
  }>;
}

export interface DocsData {
  pages: DocPage[];
  sections: DocSection[];
  collections: DocCollection[];
}

export type DocSummary = Omit<DocPage, 'body' | 'component'> & {
  component?: Omit<DocComponent, 'guide' | 'demoCode' | 'examples' | 'api'>;
};
export type DocsIndex = Omit<DocsData, 'pages'> & { pages: DocSummary[] };
export interface DocContent {
  markdown: string;
  demoCode?: string;
  examples?: DocExamples;
  api?: DocApi;
}
