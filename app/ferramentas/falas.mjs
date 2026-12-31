// Lista tudo o que o botão "Ouvir" fala nas histórias do Entenda, para gravar as vozes.
//   node ferramentas/falas.mjs falas.json
// As frases saem do próprio código do site: o que está aqui é, letra por letra, o que o botão procura.
import { writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { createServer } from 'vite'

const [saida] = process.argv.slice(2)
if (!saida) {
  console.error('Uso: node ferramentas/falas.mjs falas.json')
  process.exit(1)
}
globalThis.window ??= globalThis
const vite = await createServer({
  configFile: false, root: fileURLToPath(new URL('..', import.meta.url)), cacheDir: 'node_modules/.vite-falas', appType: 'custom', logLevel: 'error',
  resolve: { alias: { '@': fileURLToPath(new URL('../src', import.meta.url)) } },
  server: { middlewareMode: true, ws: false, watch: null }, optimizeDeps: { noDiscovery: true, include: [] },
})
try {
  const de = (x) => vite.ssrLoadModule('/src/' + x)
  const { idioma } = await de('lib/idioma.ts')
  const { PARADAS, carregaHistoria, carregaParte, temAvancado, trilhaDe } = await de('paginas/entenda/conteudo.ts')
  const { falasDe } = await de('paginas/entenda/Historinha.tsx')
  const { falasDoJogo } = await de('paginas/entenda/falasDoJogo.ts')
  const tudo = { pt: [], en: [] }
  for (const lingua of ['pt', 'en']) {
    const en = (idioma.en = lingua === 'en')
    const sem = []
    for (const n of PARADAS) {
      const { parte, traduzida } = await carregaParte(n, en, false)
      if (!traduzida) throw new Error(`parte ${n} sem tradução`)
      for (const avancado of temAvancado(parte) ? [false, true] : [false]) {
        const nome = avancado ? `${n}a` : n
        const historia = await carregaHistoria(parte, avancado)
        if (!historia) {
          sem.push(nome)
          continue
        }
        const { passos } = trilhaDe(parte, avancado)
        falasDe(historia, { parte, total: passos.length + 1, avancado }, passos, en).forEach((falas, i) => {
          const s = passos[i]
          const jogo = s?.tipo === 'simulador' && s.id === 'quem-cuida' && !historia.passos[i].linhas.length ? falasDoJogo(s) : []
          tudo[lingua].push({ parte: nome, passo: i + 1, frases: [...new Set([...falas, ...jogo])] })
        })
      }
    }
    const frases = tudo[lingua].flatMap((p) => p.frases)
    console.log(`${lingua}: ${tudo[lingua].length} passos, ${new Set(frases).size} frases diferentes, ${frases.join('').length} letras${sem.length ? `; ainda sem história: ${sem.join(', ')}` : ''}`)
  }
  writeFileSync(saida, JSON.stringify(tudo, null, 1) + '\n')
} finally {
  await vite.close()
}
