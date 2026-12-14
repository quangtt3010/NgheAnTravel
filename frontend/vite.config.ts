import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Dev: Vite ở cổng 5173, proxy /api sang backend cổng 3000.
// Production: `npm run build` ra thư mục dist/ — backend (server.js) phục vụ dist/ trên cổng 3000.
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/api': 'http://127.0.0.1:3000',
    },
  },
  preview: {
    port: 5173,
    proxy: {
      '/api': 'http://127.0.0.1:3000',
    },
  },
});
