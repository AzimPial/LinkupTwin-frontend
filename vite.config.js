import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { writeFileSync } from 'fs'

// Plugin to write _redirects into dist/ for Render SPA routing
const renderRedirects = () => ({
  name: 'render-redirects',
  closeBundle() {
    writeFileSync('dist/_redirects', '/*    /index.html   200\n')
  },
})

export default defineConfig({
  plugins: [react(), tailwindcss(), renderRedirects()],
  server: {
    proxy: {
      '/api': {
        target: process.env.VITE_API_BASE_URL?.replace('/api', '') || 'http://127.0.0.1:8000',
        changeOrigin: true,
      },
      '/ws': {
        target: process.env.VITE_WS_BASE_URL || 'ws://127.0.0.1:8000',
        ws: true,
      },
    },
  },
})

