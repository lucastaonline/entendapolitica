// Junta em app/site o que a Vercel publica: o que o Vite montou + os dados, as imagens e as vozes que ficam fora de app/.
// Uso: npm run site (que monta o app antes). O que não vai para o site é o que o .vercelignore da raiz diz.
// Se faltar algo essencial, para com erro: a publicação falha e o site que está no ar continua como está.
import { cpSync, existsSync, readdirSync, readFileSync, rmSync, statSync } from 'node:fs'
import { join, relative } from 'node:path'
import { fileURLToPath } from 'node:url'

const RAIZ = fileURLToPath(new URL('../..', import.meta.url))
const SAIDA = fileURLToPath(new URL('../site', import.meta.url))
const PASTAS = ['dados', 'img', 'audio']
const SOLTOS = ['favicon.ico', 'site.webmanifest', 'robots.txt']
const PAGINAS = ['index', 'entenda', 'brasil', 'estado', 'cidade', 'pessoa', 'votacao', 'votacoes', 'dados', 'imparcialidade', '404']

const regras = readFileSync(join(RAIZ, '.vercelignore'), 'utf8').split(/\r?\n/).map((l) => l.trim()).filter((l) => l && !l.startsWith('#'))
  .map((l) => new RegExp((l.startsWith('/') ? '^' : '(^|/)') + l.replace(/^\/|\/$/g, '').replace(/[.+^${}()|[\]\\]/g, '\\$&').replaceAll('*', '[^/]*') + '$'))
const vai = (caminho) => {
  const r = relative(RAIZ, caminho).replaceAll('\\', '/')
  return !regras.some((x) => x.test(r))
}

rmSync(join(SAIDA, '.vite'), { recursive: true, force: true })

const problemas = []
const exige = (certo, frase) => { if (!certo) problemas.push(frase) }
const quantos = (p) => { try { return readdirSync(join(SAIDA, p), { recursive: true }).length } catch { return 0 } }
const le = (p) => { try { return readFileSync(join(SAIDA, p), 'utf8') } catch { return '' } }

for (const p of PASTAS) if (existsSync(join(RAIZ, p))) cpSync(join(RAIZ, p), join(SAIDA, p), { recursive: true, filter: vai })
for (const a of [...SOLTOS, ...readdirSync(RAIZ).filter((n) => /^sitemap.*\.xml$/.test(n))]) if (existsSync(join(RAIZ, a))) cpSync(join(RAIZ, a), join(SAIDA, a))

for (const p of PAGINAS) {
  const html = le(p + '.html')
  exige(html.includes('<div id="root">') && html.includes('<title>'), `${p}.html não saiu inteira`)
  for (const [, a] of html.matchAll(/(?:src|href)="(\/[^"?#]+)"/g)) exige(existsSync(join(SAIDA, a)), `${p}.html pede ${a}, que não existe`)
}
for (const a of [...SOLTOS, 'sitemap.xml', 'img/compartilhar.jpg']) exige(existsSync(join(SAIDA, a)), `falta ${a}`)
for (const a of ['busca', 'camara', 'senado', 'executivo', 'stf', 'cidades', 'mapa-brasil', 'votacoes/camara', 'votacoes/senado']) {
  try { JSON.parse(le(`dados/${a}.json`)) } catch { problemas.push(`dados/${a}.json falta ou está quebrado`) }
}
for (const [p, n] of [['dados/estados', 27], ['dados/cidades', 5000], ['dados/pessoas', 500], ['img/pessoas', 500]]) exige(quantos(p) >= n, `${p} tem só ${quantos(p)} arquivos`)
exige(!existsSync(join(SAIDA, 'dados/tse')) && !existsSync(join(SAIDA, 'dados/municipios')), 'arquivos de trabalho dos robôs entraram no site')

let n = 0
let peso = 0
const linhas = {}
for (const e of readdirSync(SAIDA, { recursive: true, withFileTypes: true })) {
  if (!e.isFile()) continue
  const caminho = join(e.parentPath, e.name)
  const t = statSync(caminho).size
  const pasta = relative(SAIDA, caminho).split(/[\\/]/).slice(0, -1)[0] ?? '(raiz)'
  linhas[pasta] ??= [0, 0]
  linhas[pasta][0]++
  linhas[pasta][1] += t
  n++
  peso += t
}
const mb = (b) => (b / 1048576).toFixed(1) + ' MB'
for (const [p, [q, t]] of Object.entries(linhas)) console.log(`  ${p}: ${q} arquivos, ${mb(t)}`)
console.log(`Site montado: ${n} arquivos, ${mb(peso)}`)
if (!quantos('audio')) console.warn('Aviso: sem a pasta audio/, as histórias usam a voz do navegador.')
if (problemas.length) {
  console.error('NÃO PUBLICAR:\n- ' + problemas.join('\n- '))
  process.exit(1)
}
