import path from 'node:path';

import { defineConfig } from 'vitest/config';

// Terminal yang membawa NODE_ENV=production (mis. Desktop Commander) membuat
// Vite memuat modul mode produksi dan seluruh tes gagal ("No such built-in
// module: node:"). Tes selalu berjalan dengan NODE_ENV=test.
// Tipe Next.js menandai NODE_ENV read-only; tulis lewat Object.assign.
Object.assign(process.env, { NODE_ENV: 'test' });

export default defineConfig({
  test: {
    // Default node (cepat). Test yang butuh DOM menandai diri dengan
    // `// @vitest-environment jsdom` di baris pertama.
    environment: 'node',
    setupFiles: ['./tests/setup.ts'],
    include: ['tests/**/*.test.ts', 'tests/**/*.test.tsx'],
    globals: false,
  },
  resolve: {
    alias: {
      '@': path.resolve(__dirname, '.'),
    },
  },
});
