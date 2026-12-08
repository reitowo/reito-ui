import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { fileURLToPath } from 'node:url';

// Public built package exports only. No Tailwind plugin, source alias or application stylesheet.
export default defineConfig({
  root: fileURLToPath(new URL('.', import.meta.url)),
  plugins: [react()],
  resolve: { dedupe: ['react', 'react-dom'] },
  build: {
    outDir: '../../.dev/consumer-dist',
    emptyOutDir: true,
    rolldownOptions: {
      input: {
        composition: fileURLToPath(new URL('./index.html', import.meta.url)),
      },
    },
  },
});
