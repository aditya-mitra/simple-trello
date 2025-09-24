import { defineConfig } from 'vite'

export default defineConfig({
  root: 'src',
  base: './',  // Enable file:// protocol support
  server: {
    port: 3000,
    open: true,
    host: true
  },
  build: {
    outDir: '../dist',
    target: ['chrome107', 'edge107', 'firefox104', 'safari16'],
    minify: 'esbuild',
    rollupOptions: {
      input: {
        main: 'src/index.html'
      }
    }
  }
})