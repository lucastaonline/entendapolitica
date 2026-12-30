import { useLayoutEffect, useRef } from 'react'
import { useLocation, useNavigationType } from 'react-router'

const CHAVE = 'ep-rolagem'
const lidas = () => {
  try {
    return JSON.parse(sessionStorage.getItem(CHAVE) ?? '{}') as Record<string, number>
  } catch {
    return {}
  }
}
const pagina = (caminho: string, busca: string) => {
  const q = new URLSearchParams(busca)
  return [caminho, q.get('id'), q.get('ibge'), caminho === '/estado.html' && q.get('uf')].join()
}

/** Página nova começa no alto; voltar devolve o lugar onde a pessoa estava; filtro, gaveta e aba não mexem na rolagem. */
export function Rolagem() {
  const loc = useLocation()
  const tipo = useNavigationType()
  const onde = useRef<Record<string, number>>(null)
  const antes = useRef('')
  const chave = useRef(loc.key)
  onde.current ??= lidas()

  useLayoutEffect(() => {
    history.scrollRestoration = 'manual'
    const marca = () => {
      onde.current![chave.current] = scrollY
    }
    const salva = () => {
      try {
        sessionStorage.setItem(CHAVE, JSON.stringify(onde.current))
      } catch {
        /* sem espaço ou navegação privada: só não lembra */
      }
    }
    addEventListener('scroll', marca, { passive: true })
    addEventListener('pagehide', salva)
    return () => {
      removeEventListener('scroll', marca)
      removeEventListener('pagehide', salva)
    }
  }, [])

  useLayoutEffect(() => {
    chave.current = loc.key
    const esta = pagina(loc.pathname, loc.search)
    const mudou = antes.current !== esta
    antes.current = esta
    if (tipo === 'POP') {
      const y = onde.current![loc.key]
      if (y === undefined) return
      // a página pode ainda estar sendo montada: espera ela ter altura, por no máximo um segundo
      let id = 0
      const fim = performance.now() + 1000
      const vai = () => {
        scrollTo(0, y)
        if (Math.abs(scrollY - y) > 2 && performance.now() < fim) id = requestAnimationFrame(vai)
      }
      vai()
      const para = () => cancelAnimationFrame(id)
      addEventListener('wheel', para, { once: true, passive: true })
      addEventListener('touchstart', para, { once: true, passive: true })
      return () => {
        para()
        removeEventListener('wheel', para)
        removeEventListener('touchstart', para)
      }
    }
    if (!mudou && !(loc.state as { topo?: boolean } | null)?.topo) return
    const alvo = loc.hash && document.getElementById(loc.hash.slice(1))
    if (alvo) alvo.scrollIntoView()
    else scrollTo(0, 0)
  }, [loc, tipo])
  return null
}
