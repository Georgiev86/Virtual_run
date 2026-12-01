import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

function siteMedia(): Plugin {
  const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../media')
  const types: Record<string, string> = {
    '.mp4': 'video/mp4',
    '.jpg': 'image/jpeg',
    '.jpeg': 'image/jpeg',
    '.png': 'image/png',
    '.webp': 'image/webp',
  }
  return {
    name: 'site-media',
    configureServer(server) {
      server.middlewares.use('/media', (req, res) => {
        const raw = decodeURIComponent((req.url ?? '/').split('?')[0] ?? '/')
        const rel = raw.replace(/^\/+/, '')
        if (!rel || rel.includes('..') || rel.includes('\\')) {
          res.statusCode = 404
          res.end('Липсва файл.')
          return
        }
        const file = path.resolve(root, rel)
        if (!file.startsWith(root + path.sep) || !fs.existsSync(file) || !fs.statSync(file).isFile()) {
          res.statusCode = 404
          res.end('Липсва файл.')
          return
        }
        const ext = path.extname(file).toLowerCase()
        res.setHeader('Content-Type', types[ext] ?? 'application/octet-stream')
        res.setHeader('Cache-Control', 'public, max-age=86400')
        if (req.method === 'HEAD') {
          res.end()
          return
        }
        fs.createReadStream(file).pipe(res)
      })
    },
  }
}

export default defineConfig({
  plugins: [react(), siteMedia()],
  server: {
    host: '127.0.0.1',
    port: 5280,
    strictPort: true,
    proxy: {
      '/api': 'http://127.0.0.1:8080',
    },
  },
})
