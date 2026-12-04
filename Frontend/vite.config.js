import { defineConfig, transformWithEsbuild } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [
    // Legacy .js files under src contain JSX; TypeScript files use Vite's default pipeline.
    {
      name: 'treat-js-files-as-jsx',
      enforce: 'pre',
      async transform(code, id) {
        if (!/\/src\/.*\.js$/.test(id)) return null;
        return transformWithEsbuild(code, id, { loader: 'jsx', jsx: 'automatic' });
      },
    },
    react(),
  ],
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./src/__test__/setup.js'],
    exclude: ['e2e/**', 'node_modules/**'],
  },
  server: {
    port: 3000,
    host: '0.0.0.0',
    proxy: {
      '/api': {
        target: 'http://backend:8080',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api/, ''),
      },
    },
    allowedHosts: ['pf-digitalbooking.indhub.co'],
  },
  // Absolute base: with './' a direct visit to /productos/1 requested /productos/assets/… and got index.html back (blank page).
  base: '/',
  build: {
    outDir: 'build',
  },
});
