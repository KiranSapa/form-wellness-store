import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  // `npm run dev` forwards API calls to the Worker started by `npm run dev:api`.
  server: { proxy: { '/api': 'http://localhost:8787' } },
})
