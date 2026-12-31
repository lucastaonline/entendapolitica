// Serve app/site como a Vercel serve: páginas .html, 404.html com status 404, cabeçalhos do vercel.json e texto compactado.
// Uso: node ferramentas/serve-site.mjs [porta] [pasta]
import { createReadStream, readFileSync, statSync } from 'node:fs'
import { createServer } from 'node:http'
import { extname, join, resolve, sep } from 'node:path'
import { fileURLToPath } from 'node:url'
import { brotliCompressSync, constants, gzipSync } from 'node:zlib'

const porta = Number(process.argv[2] ?? 8797)
const PASTA = resolve(process.argv[3] ?? fileURLToPath(new URL('../site', import.meta.url)))
const config = JSON.parse(readFileSync(fileURLToPath(new URL('../../vercel.json', import.meta.url)), 'utf8'))
const regras = (config.headers ?? []).map((h) => [new RegExp('^' + h.source.split('(.*)').map((s) => s.replace(/[.+?^${}|[\]\\]/g, '\\$&')).join('(.*)') + '$'), h.headers])
const TIPOS = {
  '.html': 'text/html; charset=utf-8', '.js': 'application/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json; charset=utf-8',
  '.jpg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.ico': 'image/x-icon', '.woff2': 'font/woff2', '.mp3': 'audio/mpeg',
  '.webmanifest': 'application/manifest+json; charset=utf-8', '.txt': 'text/plain; charset=utf-8', '.xml': 'application/xml; charset=utf-8',
}
const TEXTO = /^(text|application)\/|svg/
const prontos = new Map()
const acha = (c) => { try { const a = join(PASTA, c); return a.startsWith(PASTA + sep) && statSync(a).isFile() ? a : null } catch { return null } }

createServer((req, res) => {
  let c
  try { c = decodeURIComponent(req.url.split(/[?#]/)[0]) } catch { c = '/404' }
  const achou = acha(c.endsWith('/') ? c + 'index.html' : c)
  const arquivo = achou ?? acha('/404.html')
  if (!arquivo) return res.writeHead(404).end()
  const tipo = TIPOS[extname(arquivo)] ?? 'application/octet-stream'
  res.statusCode = achou ? 200 : 404
  res.setHeader('Content-Type', tipo)
  res.setHeader('Cache-Control', 'public, max-age=0, must-revalidate')
  for (const [r, hs] of regras) if (r.test(c)) for (const h of hs) res.setHeader(h.key, h.value)
  const s = statSync(arquivo)
  const etag = `"${s.size.toString(16)}-${Math.round(s.mtimeMs).toString(16)}"`
  res.setHeader('ETag', etag)
  if (achou && req.headers['if-none-match'] === etag) return res.writeHead(304).end()
  const aceita = req.headers['accept-encoding'] ?? ''
  const como = !TEXTO.test(tipo) || s.size > 3e6 ? '' : /\bbr\b/.test(aceita) ? 'br' : /\bgzip\b/.test(aceita) ? 'gzip' : ''
  if (como) {
    const chave = como + etag + arquivo
    if (!prontos.has(chave)) {
      const cru = readFileSync(arquivo)
      prontos.set(chave, como === 'br' ? brotliCompressSync(cru, { params: { [constants.BROTLI_PARAM_QUALITY]: 5 } }) : gzipSync(cru))
    }
    const corpo = prontos.get(chave)
    res.setHeader('Content-Encoding', como)
    res.setHeader('Vary', 'Accept-Encoding')
    res.setHeader('Content-Length', corpo.length)
    return res.end(req.method === 'HEAD' ? undefined : corpo)
  }
  res.setHeader('Accept-Ranges', 'bytes')
  const parte = achou && /^bytes=(\d+)-(\d*)$/.exec(req.headers.range ?? '')
  if (parte && Number(parte[1]) < s.size) {
    const de = Number(parte[1])
    const ate = Math.min(parte[2] ? Number(parte[2]) : s.size - 1, s.size - 1)
    res.writeHead(206, { 'Content-Range': `bytes ${de}-${ate}/${s.size}`, 'Content-Length': ate - de + 1 })
    return createReadStream(arquivo, { start: de, end: ate }).pipe(res)
  }
  res.setHeader('Content-Length', s.size)
  if (req.method === 'HEAD') return res.end()
  createReadStream(arquivo).pipe(res)
}).listen(porta, '127.0.0.1', () => console.log(`http://127.0.0.1:${porta}  (${PASTA})`))
