import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";
import { VitePWA } from "vite-plugin-pwa";


// https://vitejs.dev/config/
export default defineConfig(({ mode }) => ({
  server: {
    host: "::",
    port: 3000,
    hmr: {
      overlay: false,
    },
  },
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.ico', 'robots.txt', 'pwa-192x192.png', 'pwa-512x512.png'],
      workbox: {
        // الصفحة نفسها تتجاب من الشبكة الأول دايمًا، فلو نزل بناء جديد المتصفح يفتح الجديد
        // ومش يفضل معلق على نسخة قديمة متخزنة في الكاش.
        cleanupOutdatedCaches: true,
        skipWaiting: true,
        clientsClaim: true,
        // مش بنخزّن index.html نفسه: لو اتخزن، التاب بيفضل يفتح نسخة قديمة
        // بعد كل نشر لحد ما الـ service worker يقرر يتحدّث لوحده.
        // كده كل فتحة صفحة بتيجي من الشبكة الأول (NetworkFirst تحت).
        globPatterns: ['**/*.{js,css,png,svg,ico,jpeg,jpg,webp,woff,woff2}'],
        navigateFallback: null,
        runtimeCaching: [
          {
            urlPattern: ({ request }: { request: Request }) => request.mode === 'navigate',
            handler: 'NetworkFirst' as const,
            options: {
              cacheName: 'elmona-pages',
              networkTimeoutSeconds: 4,
              expiration: { maxEntries: 10, maxAgeSeconds: 60 * 60 * 24 },
            },
          },
        ],
      },
      manifest: {
        name: 'ELMona Shipping',
        short_name: 'ELMona',
        description: 'نظام إدارة الشحن المونى - المنصة المتكاملة لإدارة الشحنات والمناديب',
        theme_color: '#0f172a',
        background_color: '#0f172a',
        display: 'standalone',
        orientation: 'portrait',
        scope: '/',
        start_url: '/',
        icons: [
          {
            src: 'pwa-192x192.png',
            sizes: '192x192',
            type: 'image/png'
          },
          {
            src: 'pwa-512x512.png',
            sizes: '512x512',
            type: 'image/png'
          },
          {
            src: 'pwa-512x512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'any maskable'
          }
        ]
      }
    })
  ],

  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
    dedupe: ["react", "react-dom", "react/jsx-runtime", "react/jsx-dev-runtime", "@tanstack/react-query", "@tanstack/query-core"],
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          vendor: ["react", "react-dom", "react-router-dom"],
          ui: ["lucide-react", "framer-motion", "tailwind-merge", "clsx"],
          charts: ["recharts"],
          pdf: ["jspdf", "jspdf-autotable", "html2canvas"],
        },
      },
    },
  },
}));
