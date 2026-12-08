import { defineConfig, type Plugin, type ResolvedConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { staticSitePaths } from './src/routes.ts';
import { ringDocs } from './site/docs-plugin.ts';
import { localReview } from './site/review-plugin.ts';

/** GitHub Pages has no SPA fallback. Copy the shell to 404.html and known routes. */
function prerenderSite(): Plugin {
  let config: ResolvedConfig;
  return {
    name: 'prerender-lab-routes',
    apply: 'build',
    configResolved(resolved) {
      config = resolved;
    },
    closeBundle() {
      const dist = path.resolve(config.root, config.build.outDir);
      const indexPath = path.join(dist, 'index.html');
      if (!fs.existsSync(indexPath)) return;
      const index = fs.readFileSync(indexPath);
      fs.writeFileSync(path.join(dist, '404.html'), index);
      for (const route of staticSitePaths()) {
        const dir = path.join(dist, route);
        fs.mkdirSync(dir, { recursive: true });
        fs.writeFileSync(path.join(dir, 'index.html'), index);
      }
    },
  };
}

export default defineConfig({
  base: process.env.VITE_BASE_PATH || '/',
  build: {
    rolldownOptions: {
      input: {
        site: fileURLToPath(new URL('./index.html', import.meta.url)),
        componentExample: fileURLToPath(new URL('./example.html', import.meta.url)),
      },
    },
  },
  plugins: [react(), tailwindcss(), prerenderSite(), ringDocs(), localReview()],
  resolve: {
    tsconfigPaths: true,
    alias: [
      {
        find: /^@ringkits\/ui\/styles\.css$/,
        replacement: fileURLToPath(new URL('../../packages/ui/src/styles.css', import.meta.url)),
      },
    ],
  },
});
