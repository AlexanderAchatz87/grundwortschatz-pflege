import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// base './' – damit die Seite unter beliebigem Pfad läuft (GitHub Pages).
export default defineConfig({
  base: './',
  plugins: [react()],
  server: { port: 5176, strictPort: true },
});
