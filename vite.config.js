import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    host: true, // permite acessar de fora do container Docker
    port: 5173,
    // Em Docker no Windows/Mac o aviso de mudança de arquivo precisa de "polling"
    watch: { usePolling: process.env.CHOKIDAR_USEPOLLING === 'true' },
  },
})
