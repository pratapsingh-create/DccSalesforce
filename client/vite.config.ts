import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    host: true, 
    proxy: {
      '/api': {
        target: 'http://10.160.5.101:4000',
        changeOrigin: true,
      },
    },
  },
})