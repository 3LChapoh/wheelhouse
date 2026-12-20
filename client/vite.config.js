import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

const demoMode = process.env.WHEELHOUSE_DEMO === 'true';

export default defineConfig({
  plugins: [react()],
  define: {
    __WHEELHOUSE_DEMO__: JSON.stringify(demoMode)
  },
  server: {
    host: true,
    port: demoMode ? 5174 : 5173,
    proxy: {
      '/api': demoMode
        ? 'http://localhost:5001'
        : 'http://localhost:5000'
    }
  }
});
