import { readdirSync, readFileSync } from 'node:fs'
import { fileURLToPath, URL } from 'node:url'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  base: './',
  plugins: [
    react(),
    tailwindcss(),
    {
      name: 'bundle-font-licenses',
      apply: 'build',
      buildStart() {
        const fonts = new URL('./assets/fonts/', import.meta.url)
        for (const file of readdirSync(fonts)) {
          if (file.endsWith('-OFL.txt')) {
            const source = readFileSync(new URL(file, fonts))
            this.emitFile({ type: 'asset', fileName: `assets/${file}`, source })
          }
        }
      },
    },
  ],
  resolve: {
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
  },
  server: { port: 5173 },
})
