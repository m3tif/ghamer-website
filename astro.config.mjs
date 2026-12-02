import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://ghameragency.com',
  trailingSlash: 'always',
  build: { inlineStylesheets: 'auto', assets: 'assets' },
  compressHTML: true,
  prefetch: { prefetchAll: true, defaultStrategy: 'hover' },
});
