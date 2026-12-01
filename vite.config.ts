import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, '.', '');
  return {
    plugins: [react()],
    server: {
      port: 5173,
      // В dev-режиме запросы /api/* проксируются на бэкенд — CORS настраивать не нужно
      proxy: {
        '/api': { target: env.BACKEND_URL || 'http://localhost:8080', changeOrigin: true },
      },
    },
  };
});
