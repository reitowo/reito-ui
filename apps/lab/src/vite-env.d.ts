/// <reference types="vite/client" />

declare module 'virtual:ring-docs' {
  const data: import('./site/docs-types').DocsIndex;
  export default data;
}
