import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { site } from './src/config/site';

// `base: './'` keeps every asset URL relative, so the same build works on
// username.github.io, username.github.io/olympiadforge/, or a custom domain.
export default defineConfig({
  base: './',
  plugins: [
    react(),
    {
      name: 'site-brand-html',
      transformIndexHtml(html) {
        return html
          .replaceAll('%SITE_NAME%', site.name)
          .replaceAll('%SITE_DESCRIPTION%', site.description);
      },
    },
  ],
  build: {
    outDir: 'dist',
    assetsDir: 'assets',
    sourcemap: false,
  },
});
