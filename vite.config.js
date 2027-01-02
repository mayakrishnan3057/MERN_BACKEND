import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const API_PORT = process.env.API_PORT || 5011;
const API_TARGET = `http://127.0.0.1:${API_PORT}`;

export default defineConfig({
  plugins: [react()],
  build: {
    rollupOptions: {
      input: {
        main: path.resolve(__dirname, 'index.html'),
        sandbox: path.resolve(__dirname, 'sandbox.html'),
      },
    },
  },
  server: {
    host: '127.0.0.1',
    port: 5185,
    strictPort: false,
    proxy: {
      '/api': {
        target: API_TARGET,
        changeOrigin: true,
      },
      '/source': {
        target: API_TARGET,
        changeOrigin: true,
      },
    },
  },
  preview: {
    host: '127.0.0.1',
    port: 5185,
    proxy: {
      '/api': {
        target: API_TARGET,
        changeOrigin: true,
      },
      '/source': {
        target: API_TARGET,
        changeOrigin: true,
      },
    },
  },
});
