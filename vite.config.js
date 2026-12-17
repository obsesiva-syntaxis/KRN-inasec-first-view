import { defineConfig } from 'vite';

export default defineConfig({
  build: {
    // three.js pesa ~500 kB; se sube el umbral para evitar el aviso.
    chunkSizeWarningLimit: 700,
  },
});
