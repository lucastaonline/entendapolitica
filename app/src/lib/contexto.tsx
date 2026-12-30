import { createContext, use, useCallback, useEffect, useMemo, type ReactNode } from 'react'
import { useLocation, useNavigate, useSearchParams } from 'react-router'
import { idioma } from './idioma'

export type Layout = 1 | 2 | 3 | 4
/** `layout` é a base (o 4 usa a navegação, as cores e o cabeçalho do 3); `quatro` diz se o conteúdo vira diagrama. */
type Ctx = { layout: 1 | 2 | 3; versao: Layout; quatro: boolean; en: boolean; trocaLayout(l: Layout): void; trocaIdioma(en: boolean): void }
const Contexto = createContext<Ctx | null>(null)

export const guarda = (k: string, v: string) => {
  try {
    localStorage.setItem(k, v)
  } catch {
    /* navegação privada: segue sem guardar */
  }
}
export const lembra = (k: string) => {
  try {
    return localStorage.getItem(k)
  } catch {
    return null
  }
}

/** O 4 é o padrão. A chave muda de nome a cada versão, para quem já tinha escolhido outra começar pela nova. */
export const layoutDe = (q: URLSearchParams): Layout => {
  const v = q.get('layout') ?? lembra('ep-layout4')
  return v === '1' ? 1 : v === '2' ? 2 : v === '3' ? 3 : 4
}
export const inglesDe = (q: URLSearchParams) => (q.get('lang') ?? lembra('ep-lang')) === 'en'

export function ProvedorContexto({ children }: { children: ReactNode }) {
  const [q] = useSearchParams()
  const loc = useLocation()
  const navega = useNavigate()
  const versao = layoutDe(q)
  const layout = versao === 4 ? 3 : versao
  const en = inglesDe(q)
  idioma.en = en

  const troca = useCallback(
    (muda: (q: URLSearchParams) => void) => {
      const nova = new URLSearchParams(loc.search)
      muda(nova)
      navega({ pathname: loc.pathname, search: '?' + nova, hash: loc.hash }, { replace: true, preventScrollReset: true, state: loc.state })
    },
    [loc, navega],
  )

  useEffect(() => {
    guarda('ep-layout4', String(versao))
    document.documentElement.dataset.layout = String(layout)
  }, [layout, versao])
  useEffect(() => {
    guarda('ep-lang', en ? 'en' : 'pt')
    document.documentElement.lang = en ? 'en' : 'pt-BR'
  }, [en])
  // o layout fica sempre no endereço: assim o link copiado abre a mesma versão
  useEffect(() => {
    if (!q.get('layout')) troca((n) => n.set('layout', String(versao)))
  }, [q, versao, troca])

  const valor = useMemo<Ctx>(
    () => ({
      layout,
      versao,
      quatro: versao === 4,
      en,
      trocaLayout: (l) => troca((n) => n.set('layout', String(l))),
      trocaIdioma: (v) => troca((n) => (v ? n.set('lang', 'en') : n.set('lang', 'pt'))),
    }),
    [layout, versao, en, troca],
  )
  return <Contexto value={valor}>{children}</Contexto>
}
export function useSite() {
  const c = use(Contexto)
  if (!c) throw new Error('fora do ProvedorContexto')
  return c
}
