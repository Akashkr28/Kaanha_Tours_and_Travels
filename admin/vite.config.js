import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

// Admin billing app, served by the website server at /admin.
// In development it runs on port 5174; the website dev server (5173) proxies /admin to it.
export default defineConfig({
  plugins: [react(), tailwindcss()],
  base: '/admin/',
  // Tailwind v4 runs through its Vite plugin; don't pick up the website's PostCSS (Tailwind v3) config
  css: { postcss: {} },
  build: {
    outDir: '../dist/admin',
    emptyOutDir: true,
  },
  server: {
    port: 5174,
    strictPort: true,
    proxy: {
      '/api': `http://localhost:${process.env.API_PORT ?? 3001}`,
    },
  },
});
