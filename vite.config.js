import { defineConfig } from 'vite';

// base: './' 讓建置後的檔案可以放在 GitHub Pages 的子路徑下執行
export default defineConfig({
  base: './',
  server: { port: 5173, open: false },
  build: { outDir: 'dist', assetsInlineLimit: 0, chunkSizeWarningLimit: 2000 },
});
