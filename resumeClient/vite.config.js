import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

const BACKEND = process.env.VITE_BACKEND_URL || 'http://localhost:8080'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    // Forward API calls to the Spring Boot backend (resumeApp) during development,
    // so the browser sees one origin and no CORS setup is needed.
    proxy: {
      '/api': { target: BACKEND, changeOrigin: true },
      '/auth/user': { target: BACKEND, changeOrigin: true },
      '/s3': { target: BACKEND, changeOrigin: true },
      // Exactly /chat and /chat/…, so the app's own /chats/:id pages are not proxied.
      '^/chat([/?]|$)': { target: BACKEND, changeOrigin: true },
    },
  },
})
