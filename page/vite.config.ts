import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import path from 'node:path'

export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss(), {
    // The live site drops the prototype's preview note; the description and share tags are in index.html.
    name: 'live-meta',
    transformIndexHtml: (html) => process.env.VITE_LIVE === '1'
      ? html.replace(/\s*<meta name="claude:search"[^>]*>/, '')
      : html,
  }],
  resolve: { alias: { '@': path.resolve(__dirname, './src') } },
  build: { assetsInlineLimit: 0 },
})
