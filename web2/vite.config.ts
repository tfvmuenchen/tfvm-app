import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

const cmsOrigin = process.env.VITE_CMS_ORIGIN ?? 'http://localhost:8080'

export default defineConfig({
  base: '/',
  plugins: [react()],
  server: {
    port: 5173,
    watch: {
      usePolling: true,
    },
    proxy: {
      '/api': { target: cmsOrigin, changeOrigin: true },
      '/adm': { target: cmsOrigin, changeOrigin: true },
      '/dynamic': { target: cmsOrigin, changeOrigin: true },
      '/public': { target: cmsOrigin, changeOrigin: true },
      '/storage': { target: cmsOrigin, changeOrigin: true },
    },
  },
})
