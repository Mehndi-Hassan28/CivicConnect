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
        // Manual code-splitting for heavy vendor libraries
        manualChunks: {
          'vendor-react': ['react', 'react-dom', 'react-router-dom'],
          'vendor-firebase': ['firebase/app', 'firebase/auth', 'firebase/firestore', 'firebase/storage'],
          'vendor-maps': ['leaflet', 'react-leaflet'],
          'vendor-charts': ['recharts'],
          'vendor-icons': ['react-icons'],
        },
      },
    },

    // Generate source maps for production error monitoring (optional — remove if privacy required)
    sourcemap: false,

    // Minify with esbuild (default, fastest)
    minify: 'esbuild',
  },

  // Optimise dev startup by pre-bundling heavy deps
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