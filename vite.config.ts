import { VitePWA } from 'vite-plugin-pwa'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.svg', 'icons/*.png'],
      manifest: {
        name: 'نظام إدارة العيادة',
        short_name: 'العيادة',
        description: 'نظام إدارة العيادة - الدكتور والمساعدة',
        theme_color: '#1f6a6c',
        background_color: '#f6f7f9',
        display: 'standalone',
        orientation: 'portrait',
        scope: '/',
        start_url: '/',
        dir: 'rtl',
        lang: 'ar',
        icons: [
          { src: '/icons/icon-192.svg', sizes: '192x192', type: 'image/png' },
          { src: '/icons/icon-512.svg', sizes: '512x512', type: 'image/png' },
          { src: '/icons/icon-512.svg', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,ico,png,svg,woff2}'],
        navigateFallback: '/index.html',
      },
      devOptions: { enabled: true },
    }),
  ],
})