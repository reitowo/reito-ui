import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { fileURLToPath } from 'node:url';

const src = (file: string) => fileURLToPath(new URL('./src/' + file, import.meta.url));

export default defineConfig({
  plugins: [react(), tailwindcss()],
  build: {
    lib: {
      entry: {
        index: src('index.ts'),
        basic: src('basic.ts'),
        complex: src('complex/index.ts'),
        content: src('content/index.ts'),
        eslint: src('eslint.ts'),
      },
      formats: ['es'],
      fileName: (_format, name) => `${name}.js`,
      cssFileName: 'styles',
    },
    rolldownOptions: {
      external: (id) => !id.startsWith('.') && !id.startsWith('/') && !id.includes(':'),
      output: { preserveModules: true, preserveModulesRoot: src('.') },
    },
  },
});
