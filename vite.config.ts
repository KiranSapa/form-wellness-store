import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  // `npm run dev` forwards API calls to the Worker started by `npm run dev:api`.
  // changeOrigin stays off so the Worker's same-origin check sees the address the browser used.
  server: { proxy: { '/api': { target: 'http://localhost:8787', changeOrigin: false } } },
})
