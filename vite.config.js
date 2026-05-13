import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// 개발 중에는 프론트(5173)에서 /api/... 호출 시
// http://localhost:3000 (백엔드) 으로 그대로 전달합니다.
// → 프론트 코드는 도메인을 신경 쓰지 않고 fetch('/api/tasks')만 쓰면 됩니다.
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://localhost:3000',
        changeOrigin: true,
      },
    },
  },
});
