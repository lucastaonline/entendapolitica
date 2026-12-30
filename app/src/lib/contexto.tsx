import { createContext, use, useCallback, useEffect, useMemo, type ReactNode } from 'react'
import { useLocation, useNavigate, useSearchParams } from 'react-router'
import { idioma } from './idioma'

type Ctx = { en: boolean; trocaIdioma(en: boolean): void }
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

export const inglesDe = (q: URLSearchParams) => (q.get('lang') ?? lembra('ep-lang')) === 'en'

export function ProvedorContexto({ children }: { children: ReactNode }) {
  const [q] = useSearchParams()
  const loc = useLocation()
  const navega = useNavigate()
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

  const escolhida = q.has('lang')
  useEffect(() => {
    // só guarda o que a pessoa escolheu: sem escolha, o aviso de idioma ainda pode aparecer
    if (escolhida) guarda('ep-lang', en ? 'en' : 'pt')
    document.documentElement.lang = en ? 'en' : 'pt-BR'
  }, [en, escolhida])

  const valor = useMemo<Ctx>(() => ({ en, trocaIdioma: (v) => troca((n) => n.set('lang', v ? 'en' : 'pt')) }), [en, troca])
  return <Contexto value={valor}>{children}</Contexto>
}
export function useSite() {
  const c = use(Contexto)
  if (!c) throw new Error('fora do ProvedorContexto')
  return c
}
