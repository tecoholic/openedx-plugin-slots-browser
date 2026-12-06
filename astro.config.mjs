import { defineConfig } from 'astro/config';
import { copyFileSync, mkdirSync } from 'fs';
import { dirname } from 'path';

import react from '@astrojs/react';

// Copy plugin-slots.json and filters.json to dist for client-side access
function copyDataFiles() {
  return {
    name: 'copy-data-files',
    hooks: {
      'astro:build:done': ({ dir }) => {
        mkdirSync(dir, { recursive: true });
        copyFileSync('src/data/plugin-slots.json', `${dir.pathname}plugin-slots.json`);
        copyFileSync('src/data/filters.json', `${dir.pathname}filters.json`);
      }
    }
  };
}

// https://astro.build/config
export default defineConfig({
  site: 'https://tecoholic.github.io/openedx-plugin-slots-browser/',
  base: '/openedx-plugin-slots-browser',
  integrations: [copyDataFiles(), react()],
  vite: {
    // Some Paragon dependencies reference Node's `global` in browser code.
    define: {
      global: 'globalThis',
    },
    ssr: {
      // These packages ship ESM with extensionless/directory imports that Node can't
      // resolve, so Vite has to bundle them for SSR. Everything else stays external.
      noExternal: ['@openedx/paragon', 'react-bootstrap', 'dom-helpers', 'react-transition-group', '@restart/hooks', 'react-overlays'],
      external: ['fuse.js'],
      // In dev, pre-bundle Paragon with esbuild so its CommonJS dependencies get proper interop.
      optimizeDeps: {
        include: ['@openedx/paragon', '@openedx/paragon/icons'],
        // Share the app's single React (and i18n context) instead of bundling a copy.
        exclude: ['react', 'react-dom', 'react-intl'],
      },
    }
  }
});
