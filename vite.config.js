import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

export default defineConfig({
  plugins: [vue()],
  base: './',
  build: {
    outDir: 'cake', // 默认是 dist，改成 cake
  },
  server: {
    host: true,
    port: 5174,
  },
})
