import { createReadStream, statSync } from 'node:fs'
import { extname, resolve, sep } from 'node:path'
import { fileURLToPath, URL } from 'node:url'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig, type Connect, type Plugin } from 'vite'

const SITE = fileURLToPath(new URL('..', import.meta.url))
const TIPOS: Record<string, string> = {
  '.json': 'application/json; charset=utf-8',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
}

// Os robôs escrevem em ../dados e ../img todos os dias: aqui só lemos de lá, sem copiar nada para app/.
function dadosDoSite(): Plugin {
  const serve: Connect.NextHandleFunction = (req, res, next) => {
    let caminho: string
    try {
      caminho = decodeURIComponent((req.url ?? '').split('?')[0])
    } catch {
      return next()
    }
    if (!/^\/(dados|img)\//.test(caminho)) return next()
    const arquivo = resolve(SITE, '.' + caminho)
    const dentro = ['dados', 'img'].some((p) => arquivo.startsWith(resolve(SITE, p) + sep))
    const tipo = TIPOS[extname(arquivo).toLowerCase()]
    try {
      if (!dentro || !tipo || !statSync(arquivo).isFile()) throw new Error('fora')
    } catch {
      res.statusCode = 404
      return res.end()
    }
    res.setHeader('Content-Type', tipo)
    res.setHeader('Cache-Control', 'no-cache')
    createReadStream(arquivo).pipe(res)
  }
  return {
    name: 'dados-do-site',
    configureServer: (s) => void s.middlewares.use(serve),
    configurePreviewServer: (s) => void s.middlewares.use(serve),
  }
}

export default defineConfig({
  plugins: [react(), tailwindcss(), dadosDoSite()],
  resolve: { alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) } },
  server: { host: '127.0.0.1', port: 8791, strictPort: true, fs: { allow: [SITE] } },
  preview: { host: '127.0.0.1', port: 8791, strictPort: true },
  build: { manifest: true },
})