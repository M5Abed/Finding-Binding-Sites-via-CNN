import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  // IMPORTANT: For GitHub Pages, `base` MUST match your repository name exactly. 
  // If your repo is NOT called `cnn-dna-visualizer`, change this value below!
  base: '/cnn-dna-visualizer/', 
})
