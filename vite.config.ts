import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  // GitHub Pages에서 저장소 이름이 harmonies-score-sheet이면:
  // base: '/harmonies-score-sheet/'
  base: "/harmonies-score/",
})
