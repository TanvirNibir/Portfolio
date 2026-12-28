import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'
import pageMeta from './page-meta.js'
import { fileURLToPath } from 'url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react(), pageMeta()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
})

