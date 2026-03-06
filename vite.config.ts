import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  server: {
    proxy: {
      // 标准 API 代理
      '/api/dashscope': {
        target: 'https://dashscope.aliyuncs.com/api/v1',
        changeOrigin: true,
        secure: false,
        rewrite: (path) => {
          const newPath = path.replace(/^\/api\/dashscope/, '')
          console.log('Proxy rewrite:', path, '->', newPath)
          return newPath
        },
      },
      // multimodal API 代理 (用于 wan2.6-image)
      '/api/multimodal': {
        target: 'https://dashscope.aliyuncs.com/api/v1/services/aigc/multimodal-generation',
        changeOrigin: true,
        secure: false,
        rewrite: (path) => {
          const newPath = path.replace(/^\/api\/multimodal/, '')
          console.log('Multimodal proxy:', path, '->', newPath)
          return newPath
        },
      },
    },
  },
})
