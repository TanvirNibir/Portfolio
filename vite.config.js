import { fileURLToPath } from 'node:url'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'
import pageMeta from './config/page-meta.js'

export default defineConfig({
  plugins: [react(), pageMeta()],
  resolve: {
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
  },
  build: {
    // three.js is one large package. It is loaded on demand, so it doesn't slow down the first view.
    chunkSizeWarningLimit: 700,
  },
  test: {
    include: ['tests/unit/**/*.test.js'],
  },
})
