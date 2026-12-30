import type { Plugin } from 'vite'
import type { Cabeca } from './src/lib/tipoCabeca.ts'
import { cabeca as brasil } from './src/paginas/brasil/cabeca.ts'
import { cabeca as cidade } from './src/paginas/cidade/cabeca.ts'
import { cabeca as entenda } from './src/paginas/entenda/cabeca.ts'
import { cabeca as estado } from './src/paginas/estado/cabeca.ts'
import { cabeca as naoAchou } from './src/paginas/info/cabeca404.ts'
import { cabeca as dados } from './src/paginas/info/cabecaDados.ts'
import { cabeca as regras } from './src/paginas/info/cabecaRegras.ts'
import { cabeca as inicio } from './src/paginas/inicio/cabeca.ts'
import { cabeca as pessoa } from './src/paginas/pessoa/cabeca.ts'
import { cabeca as votacao } from './src/paginas/votacao/cabeca.ts'
import { cabeca as votacoes } from './src/paginas/votacoes/cabeca.ts'

const SITE = 'https://entendapolitica.vercel.app'
/** Um HTML por tipo de página. Só muda o <head>: quem não roda JavaScript (WhatsApp, Facebook) lê o título certo. */
const PAGINAS: Record<string, Cabeca> = {
  'index.html': inicio, 'entenda.html': entenda, 'brasil.html': brasil, 'estado.html': estado, 'cidade.html': cidade, 'pessoa.html': pessoa,
  'votacao.html': votacao, 'votacoes.html': votacoes, 'dados.html': dados, 'imparcialidade.html': regras, '404.html': naoAchou,
}
// o endereço oficial destas depende do que vem depois do "?": quem põe é a própria página (src/lib/cabeca.ts)
const PELO_ENDERECO = ['estado.html', 'cidade.html', 'pessoa.html', 'votacao.html']
const arquivo = (url = '/') => {
  const caminho = url.split(/[?#]/)[0].slice(1)
  return caminho || 'index.html'
}
/** Um endereço de página (sem extensão ou .html) que não existe. */
const ePerdida = (url = '/') => !(arquivo(url) in PAGINAS) && /^(@\w.*|.*\.(?!html$)\w+)$/.test(arquivo(url)) === false
const esc = (s: string) => s.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;')

function tags(nome: string) {
  const c = PAGINAS[nome] ?? naoAchou
  const titulo = c.titulo[0].includes('Entenda Política') ? c.titulo[0] : c.titulo[0] + ' | Entenda Política'
  const meta = (k: string, v: string, tipo = 'property') => `<meta ${tipo}="${k}" content="${esc(v)}" />`
  const l = [`<title>${esc(titulo)}</title>`, meta('description', c.descricao[0], 'name')]
  if (c === naoAchou) l.push(meta('robots', 'noindex', 'name'))
  else {
    if (!PELO_ENDERECO.includes(nome)) {
      const pt = SITE + '/' + (nome === 'index.html' ? '' : nome)
      l.push(`<link rel="canonical" href="${pt}" />`, meta('og:url', pt))
      for (const [lingua, href] of [['pt-BR', pt], ['en', pt + '?lang=en'], ['x-default', pt]]) l.push(`<link rel="alternate" hreflang="${lingua}" href="${href}" />`)
    }
    l.push(
      meta('og:type', c.tipo ?? 'website'), meta('og:locale', 'pt_BR'), meta('og:locale:alternate', 'en_US'), meta('og:site_name', 'Entenda Política'),
      meta('og:title', c.og?.[0] ?? titulo), meta('og:description', c.og?.[1] ?? c.descricao[0]),
      meta('og:image', SITE + '/img/compartilhar.jpg'), meta('og:image:type', 'image/jpeg'), meta('og:image:width', '1200'), meta('og:image:height', '630'),
      meta('og:image:alt', 'Desenho do Congresso Nacional em 3D com o texto: A política do Brasil, explicada de um jeito simples'),
      meta('twitter:card', 'summary_large_image', 'name'),
    )
  }
  if (nome === 'index.html') l.push(`<script type="application/ld+json">${JSON.stringify({
    '@context': 'https://schema.org', '@type': 'WebSite', name: 'Entenda Política', alternateName: 'Understand Politics', url: SITE + '/', inLanguage: ['pt-BR', 'en'],
    description: 'A política brasileira explicada de um jeito fácil, com quem está no poder hoje e o que cada político propôs. Tudo com fonte.',
  })}</script>`)
  return '<!--cabeca-->\n    ' + l.join('\n    ') + '\n    <!--/cabeca-->'
}
const poe = (html: string, nome: string) => html.replace(/<!--cabeca-->[\s\S]*<!--\/cabeca-->/, () => tags(nome))

export function cabecas(): Plugin {
  return {
    name: 'cabecas',
    transformIndexHtml: { order: 'pre', handler: (html, ctx) => poe(html, arquivo(ctx.originalUrl)) },
    generateBundle: {
      order: 'post',
      handler(_, pacote) {
        const base = pacote['index.html']
        if (base?.type !== 'asset') return
        for (const nome of Object.keys(PAGINAS)) if (nome !== 'index.html') this.emitFile({ type: 'asset', fileName: nome, source: poe(String(base.source), nome) })
      },
    },
    // no computador de quem desenvolve, um endereço que não existe também responde 404, como na Vercel
    configureServer: (s) => void s.middlewares.use((req, res, next) => {
      if (req.headers.accept?.includes('text/html') && ePerdida(req.url)) Object.defineProperty(res, 'statusCode', { get: () => 404, set() {} })
      next()
    }),
    configurePreviewServer: (s) => void s.middlewares.use((req, _res, next) => {
      if (req.headers.accept?.includes('text/html') && ePerdida(req.url)) {
        req.url = '/404.html'
        Object.defineProperty(_res, 'statusCode', { get: () => 404, set() {} })
      }
      next()
    }),
  }
}
