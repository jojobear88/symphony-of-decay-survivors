import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// base './' để bản build chạy được khi đặt trong thư mục con (itch.io, WebView Android)
export default defineConfig({ base: './', plugins: [react()], server: { port: 5199 }, preview: { port: 5198 } })
