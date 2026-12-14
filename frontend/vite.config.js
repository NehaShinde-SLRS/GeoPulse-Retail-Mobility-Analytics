import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    host: '0.0.0.0',
    allowedHosts: [
      'm-s-usw1b8-3gmqo4d6vo5ks.us-west1-b.c.codatalab-user-runtimes.internal',
      'm-s-usw4c3-2vrvyhknei07p.us-west4-c.c.codatalab-user-runtimes.internal',
      'm-s-usw4a2-2vupaoo00q0kp.us-west4-a.c.codatalab-user-runtimes.internal'
    ],
    proxy: {
      '/api': {
        target: 'http://127.0.0.1:8000',
        changeOrigin: true
      }
    }
  }
})
