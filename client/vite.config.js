import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          maps: ['leaflet', 'leaflet.heat', 'react-leaflet'],
          charts: ['chart.js', 'react-chartjs-2']
        }
      }
    }
  }
});
