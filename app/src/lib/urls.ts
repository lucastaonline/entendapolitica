import { useCallback, useEffect } from 'react'
import { useLocation, useNavigate, useSearchParams } from 'react-router'
import { useSite } from './contexto'

/**
 * Todos os endereços do site saem daqui. São os mesmos do site atual (indexados e compartilhados):
 * brasil.html, cidade.html?ibge=, pessoa.html?id=, ?ver=, ?mandato=, ?lang=.
 */
export const url = {
  inicio: '/',
  brasil: (secao?: string) => '/brasil.html' + (secao ? '#' + secao : ''),
  cidade: (ibge?: string) => '/cidade.html' + (ibge ? '?ibge=' + ibge : ''),
  pessoa: (id: string) => '/pessoa.html?id=' + encodeURIComponent(id),
  entenda: '/entenda.html',
  estado: (uf?: string) => '/estado.html' + (uf ? '?uf=' + uf : ''),
  votacoes: '/votacoes.html',
  imparcialidade: '/imparcialidade.html',
  dados: '/dados.html',
}

/** Mantém o idioma ao navegar (e o ?teste= das paradas de teste da Entenda). */
export function useMonta() {
  const { en } = useSite()
  return useCallback(
    (caminho: string) => {
      const u = new URL(caminho, 'http://x')
      if (en) u.searchParams.set('lang', 'en')
      const teste = new URLSearchParams(location.search).get('teste')
      if (teste && !u.searchParams.has('teste')) u.searchParams.set('teste', teste)
      return u.pathname + u.search + u.hash
    },
    [en],
  )
}

/** Os filtros de "Quem votou o quê" são da votação aberta: não passam para a próxima nem ficam na página ao fechar. */
export const FILTROS_QUEM = ['quem-voto', 'quem-partido', 'quem-uf', 'quem-nome'] as const
const semFiltros = (caminho: string, q: URLSearchParams) => {
  if (caminho !== '/votacao.html') FILTROS_QUEM.forEach((k) => q.delete(k))
}

/** ?ver= abre uma pessoa (gaveta) ou uma votação (janela: vot:<casa>:<id> no Congresso, vl:<id> na Assembleia e na Câmara Municipal). Voltar fecha. */
let origem: HTMLElement | null = null
export function useVer() {
  const [q] = useSearchParams()
  const loc = useLocation()
  const navega = useNavigate()
  // p:, stf: e min: são os endereços que o site antigo já compartilhou
  const ver = q.get('ver')?.replace(/^(p|stf|min):/, '') ?? null
  const abre = useCallback(
    (v: string) => {
      const nova = new URLSearchParams(loc.search)
      if (!nova.get('ver')) origem = document.activeElement as HTMLElement | null
      if (nova.get('ver') === v) return
      nova.set('ver', v)
      semFiltros(loc.pathname, nova)
      navega({ pathname: loc.pathname, search: '?' + nova, hash: loc.hash }, { preventScrollReset: true, state: { aberto: true } })
    },
    [loc, navega],
  )
  const fecha = useCallback(() => {
    if ((loc.state as { aberto?: boolean } | null)?.aberto) return navega(-1)
    const nova = new URLSearchParams(loc.search)
    nova.delete('ver')
    semFiltros(loc.pathname, nova)
    navega({ pathname: loc.pathname, search: '?' + nova, hash: loc.hash }, { replace: true, preventScrollReset: true })
  }, [loc, navega])
  return { ver, abre, fecha }
}
/** Devolve o foco a quem abriu a primeira janela da pilha. */
export function devolveFoco(e: Event) {
  e.preventDefault()
  if (new URLSearchParams(location.search).get('ver')) return
  if (origem?.isConnected) origem.focus({ preventScroll: true })
  else document.getElementById('conteudo')?.focus({ preventScroll: true })
}

/** Filtros guardados no endereço (somem quando vazios). */
export function useTrocaParams() {
  const loc = useLocation()
  const navega = useNavigate()
  return useCallback(
    (novos: Record<string, string>) => {
      // lê do navegador: duas trocas seguidas podem chegar antes de a tela ser redesenhada
      const nova = new URLSearchParams(location.search)
      for (const [k, v] of Object.entries(novos)) {
        if (v) nova.set(k, v)
        else nova.delete(k)
      }
      navega({ pathname: loc.pathname, search: '?' + nova, hash: loc.hash }, { replace: true, preventScrollReset: true, state: loc.state })
    },
    [loc, navega],
  )
}

/** #quem-assume, #qa-… e #proximos-… são os endereços antigos de "Quem assume em 2027": viram ?mandato=2027 e a aba de hoje. */
export function doHashAntigo(hash: string, q: URLSearchParams, abas: Record<string, string>) {
  if (!/^#(quem-assume|qa-[\w-]+|proximos-(brasil|estado))$/.test(hash)) return null
  const n = new URLSearchParams(q)
  if (!n.get('mandato')) n.set('mandato', '2027')
  return { search: '?' + n, hash: '#' + (abas[hash.slice(1)] ?? Object.values(abas)[0]) }
}
/** A visita à qual se voltou com o botão Voltar: nela vale o ponto em que a pessoa estava, não o #… do endereço. */
export const volta = { para: '' }
/** Desce até a parte do endereço (#stf-turmas) quando ela já está na tela. */
export function useDesce(pronto: boolean) {
  const { hash, key } = useLocation()
  useEffect(() => {
    if (pronto && hash && volta.para !== key) document.getElementById(hash.slice(1))?.scrollIntoView({ block: 'start' })
  }, [pronto, hash, key])
}
/**
 * O mesmo, quando a parte pode ainda não ter chegado: espera por ela e segue o lugar dela enquanto a tela se acomoda.
 * `aCadaVisita` falso é para telas com filtros e janelas no endereço: mexer neles não puxa a página de volta para o #….
 */
export function useRolaAte(alvo?: string, aCadaVisita = true) {
  const { key } = useLocation()
  const visita = aCadaVisita ? key : ''
  useEffect(() => {
    if (!alvo || volta.para === key) return
    const [pausa, sinais] = [120, ['wheel', 'touchstart', 'keydown', 'pointerdown']]
    let [achou, espera] = [0, 0]
    const rola = () => {
      const e = document.getElementById(alvo)
      e?.scrollIntoView()
      if (e ? ++achou > 12 : ++espera * pausa > 10_000) para()
    }
    const i = setInterval(rola, pausa)
    const para = () => { clearInterval(i); for (const e of sinais) removeEventListener(e, para) }
    for (const e of sinais) addEventListener(e, para, { passive: true })
    return para
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [alvo, visita])
}
