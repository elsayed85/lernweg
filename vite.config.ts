import { defineConfig, type Plugin } from 'vite'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { gzipSync } from 'node:zlib'
import { readFile, writeFile } from 'node:fs/promises'
import { join } from 'node:path'

function precompress(): Plugin {
  return {
    name: 'lernweg-compression',
    apply: 'build',
    async writeBundle(options, bundle) {
      if (!options.dir) return
      const dir = options.dir
      const files = Object.keys(bundle).filter((file) => /\.(m?js|css)$/.test(file))
      await Promise.all(
        files.map(async (file) => {
          const path = join(dir, file)
          await writeFile(path + '.gz', gzipSync(await readFile(path), { level: 9 }))
        }),
      )
    },
  }
}
export default defineConfig({
  root: 'app/client',
  publicDir: false,
  plugins: [react(), tailwindcss(), precompress()],
  build: {
    outDir: '../dist',
    emptyOutDir: true,
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            {
              name: 'react',
              test: /node_modules\/(react|react-dom|react-router|react-router-dom|scheduler)\//,
            },
          ],
        },
      },
    },
  },
  server: {
    host: '127.0.0.1',
    proxy: {
      '^/(content/|api/|covers/)': 'http://127.0.0.1:4173',
    },
  },
})
