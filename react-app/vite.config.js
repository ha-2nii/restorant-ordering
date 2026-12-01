import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { fileURLToPath } from 'url'
import { resolve } from 'path'

// Compatible with Node 18+ (import.meta.dirname requires Node 21.2+)
const __dirname = fileURLToPath(new URL('.', import.meta.url))

const isDevMode = process.env.NODE_ENV !== 'production'

export default defineConfig({
  plugins: [react()],
  // publicDir points to parent so /images/ works in dev; for build we disable it to avoid loop
  publicDir: isDevMode ? resolve(__dirname, '..') : false,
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
