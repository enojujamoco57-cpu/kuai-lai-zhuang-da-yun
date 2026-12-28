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
    // 二期内容量大（90 事件 / 58 物品 / 128 精灵）：第三方库单独分包，避免单 chunk 超过 500 kB 警告线
    rollupOptions: {
      output: {
        manualChunks: {
          vendor: ['react', 'react-dom', 'zustand', 'lucide-react'],
        },
      },
    },
  },
});
