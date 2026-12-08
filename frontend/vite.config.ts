import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  build: {
    minify: 'esbuild',
    cssMinify: true,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules')) {
            // Heavy libraries: Load only when user visits a page that needs them
            if (id.includes('react-syntax-highlighter')) return 'syntax';
            if (id.includes('react-markdown') || id.includes('remark')) return 'markdown';
            
            // Core React: Load immediately
            if (id.includes('react') || id.includes('react-dom') || id.includes('react-router')) return 'vendor';
            
            // Everything else (like lucide-react) goes into vendor
            return 'vendor';
          }
        },
      },
    },
    chunkSizeWarningLimit: 1000,
  },
});
