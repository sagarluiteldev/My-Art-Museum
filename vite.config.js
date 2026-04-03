import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  build: {
    chunkSizeWarningLimit: 550,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('/node_modules/react/') || id.includes('/node_modules/react-dom/')) {
            return 'react';
          }

          if (
            id.includes('/node_modules/gsap/') ||
            id.includes('/node_modules/@gsap/') ||
            id.includes('/node_modules/lenis/')
          ) {
            return 'motion';
          }

          if (id.includes('/node_modules/three/')) {
            return 'three';
          }

          return undefined;
        },
      },
    },
  },
});
