import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  // GitHub Pages 는 /pwa-checker/ 아래에서 서빙되므로 상대 경로로 빌드한다
  base: './',
  plugins: [react()],
})
