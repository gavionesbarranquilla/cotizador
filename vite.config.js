import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  base: './',
  plugins: [react()],
  server: {
    host: true,
    port: 5173
  },
  build: {
    target: 'es2020',
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (!id.includes('node_modules')) return undefined;
          if (id.includes('html2canvas')) return 'vendor-html2canvas';
          if (id.includes('jspdf') || id.includes('fflate') || id.includes('fast-png')) {
            return 'vendor-jspdf';
          }
          if (id.includes('dexie')) return 'vendor-dexie';
          if (id.includes('lucide-react')) return 'vendor-icons';
          if (id.includes('react-dom') || id.includes('react/') || id.includes('scheduler')) {
            return 'vendor-react';
          }
          return undefined;
        }
      }
    }
  }
});
