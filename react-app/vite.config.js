import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { resolve } from 'path'

const isDevMode = process.env.NODE_ENV !== 'production'

export default defineConfig({
  plugins: [react()],
  // publicDir points to parent so /images/ works in dev; for build we disable it to avoid loop
  publicDir: isDevMode ? resolve(import.meta.dirname, '..') : false,
  base: '/',
  build: {
    outDir: 'dist',
    emptyOutDir: true,
  },
  server: {
    proxy: {
      '/api': {
        target: 'http://localhost',
        changeOrigin: true,
      },
    },
  },
})
