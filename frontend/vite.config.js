
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    host: '0.0.0.0',
    allowedHosts: [
      'm-s-usw4a2-2vupaoo00q0kp.us-west4-a.c.codatalab-user-runtimes.internal'
    ]
  }
})
