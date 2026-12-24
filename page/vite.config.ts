import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import path from 'node:path'

export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss(), {
    // The live site gets a plain description for search engines and link previews in place of the prototype's note.
    name: 'live-meta',
    transformIndexHtml: (html) => process.env.VITE_LIVE === '1'
      ? html.replace(/<meta name="claude:search"[^>]*>/, '<meta name="description" content="The latest Malaysian headlines on one page, with ringgit rates, fuel prices, weather and prayer times. Headline and link only." />')
      : html,
  }],
  resolve: { alias: { '@': path.resolve(__dirname, './src') } },
  build: { assetsInlineLimit: 0 },
})
