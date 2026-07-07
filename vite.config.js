import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  build: {
    // Inline the bundled Inter woff2 (~48 KB) into the CSS so the built app
    // has no separate asset requests and can ship as a single file.
    assetsInlineLimit: 200000,
  },
})
