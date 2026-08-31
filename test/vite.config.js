import { fileURLToPath, URL } from 'node:url'

import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import vueDevTools from 'vite-plugin-vue-devtools'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    vue(),
    vueDevTools(),
  ],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  // 开发服务器配置
  server: {
    // 代理配置，解决跨域
    proxy: {
      '/api': {
        target: 'http://127.0.0.1:3000',  // 后端服务器地址
        changeOrigin: true,                   // 允许跨域
        // rewrite: (path) => path.replace(/^\/api/, '')  // 可选：重写路径
      }
    }
  }
})