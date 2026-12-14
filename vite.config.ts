import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ isSsrBuild }) => ({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/api': `http://localhost:${process.env.API_PORT ?? 3001}`,
      // Admin billing app runs on its own Vite server (admin/), see admin/vite.config.js
      '/admin': { target: 'http://localhost:5174', ws: true },
    },
  },
  // react-helmet-async ships CommonJS for Node; bundle it so named imports work when prerendering
  ssr: {
    noExternal: ['react-helmet-async'],
  },
  build: {
    rollupOptions: isSsrBuild
      ? {}
      : {
          output: {
            manualChunks: {
              react: ['react', 'react-dom', 'react-router-dom', 'react-helmet-async'],
            },
          },
        },
  },
}));
