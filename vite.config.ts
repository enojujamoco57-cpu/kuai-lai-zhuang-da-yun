import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

// Vite + React 18 + Tailwind v4 配置。
// base: './' 保证打包产物可用相对路径部署（便于后续嵌入抖音小游戏 WebView）。
export default defineConfig({
  plugins: [react(), tailwindcss()],
  base: './',
  server: {
    host: true,
    port: 5173,
  },
  build: {
    target: 'es2020',
    sourcemap: false,
    // v3.0 10 位面全量打包：第三方库 + 像素精灵 + 细分游戏数据各自独立分包，避免单 chunk 超过 500 kB 警告线
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules')) return 'vendor';
          if (id.includes('pixelSprites')) return 'sprites';
          if (id.includes('/src/data/') || id.includes('\\src\\data\\')) {
            if (/[\\/](events|items|enemies)(Palace|Apocalypse|Cyber|Fairy|Campus|Sanguo|Cthulhu)\.ts$/.test(id)) {
              return 'gamedata-worlds';
            }
            return 'gamedata';
          }
        },
      },
    },
  },
});
