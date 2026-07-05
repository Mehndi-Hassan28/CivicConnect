import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import path from 'path';

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
  ],

  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },

  build: {
    // Target modern browsers only — smaller, faster bundles
    target: 'es2020',

    // Warn at 600 KB, hard limit 1000 KB per chunk
    chunkSizeWarningLimit: 600,

    rollupOptions: {
      output: {
        // Manual code-splitting handled via function for Vite 8, Rollup 4, and Vercel compatibility
        manualChunks(id) {
          if (id.includes('node_modules')) {
            if (id.includes('react') || id.includes('react-dom') || id.includes('react-router-dom')) {
              return 'vendor-react';
            }
            if (id.includes('firebase')) {
              return 'vendor-firebase';
            }
            if (id.includes('leaflet') || id.includes('react-leaflet')) {
              return 'vendor-maps';
            }
            if (id.includes('recharts')) {
              return 'vendor-charts';
            }
            if (id.includes('react-icons')) {
              return 'vendor-icons';
            }
          }
        },
      },
    },

    // Generate source maps for production error monitoring (optional — remove if privacy required)
    sourcemap: false,

    // Minify with esbuild (default, fastest)
    minify: 'esbuild',
  },

  // Optimize dev startup by pre-bundling heavy deps
  optimizeDeps: {
    include: [
      'react',
      'react-dom',
      'react-router-dom',
      'firebase/app',
      'firebase/auth',
      'firebase/firestore',
      'firebase/storage',
      'leaflet',
      'react-leaflet',
      'recharts',
      'react-icons/fa',
    ],
  },
});