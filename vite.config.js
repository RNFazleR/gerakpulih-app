import { defineConfig } from 'vite';
import { resolve } from 'node:path';

// Multi-page: halaman awal, app pasien, dashboard fisioterapis.
export default defineConfig({
  base: './',
  server: { host: true, port: 5173 },
  build: {
    rollupOptions: {
      input: {
        main: resolve(import.meta.dirname, 'index.html'),
        pasien: resolve(import.meta.dirname, 'pasien/index.html'),
        dashboard: resolve(import.meta.dirname, 'dashboard/index.html'),
      },
    },
  },
});
