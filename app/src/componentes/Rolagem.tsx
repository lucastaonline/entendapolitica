import { useLayoutEffect, useRef } from 'react'
import { useLocation, useNavigationType } from 'react-router'
import { volta } from '@/lib/urls'

const CHAVE = 'ep-rolagem'
const lidas = () => {
  try {
    const l = JSON.parse(sessionStorage.getItem(CHAVE) ?? '{}') as Record<string, number>
    // "default" é a chave de toda entrada por endereço: só vale quando a pessoa recarrega ou volta
    if ((performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined)?.type === 'navigate') delete l.default
    return l
  } catch {
    return {}
  }
}
const pagina = (caminho: string, busca: string) => {
  const q = new URLSearchParams(busca)
  return [caminho, q.get('id'), q.get('ibge'), caminho === '/estado.html' && q.get('uf')].join()
}

/** Em que ponto do histórico estava a lista de onde a pessoa abriu o perfil. */
const VOLTA = 'ep-volta'
const lugar = () => (history.state as { idx?: number } | null)?.idx ?? 0
export function passosAteALista() {
  try {
    const de = Number(sessionStorage.getItem(VOLTA) ?? NaN)
    return de < lugar() ? de - lugar() : 0
  } catch {
    return 0
  }
}
/** Quem volta para uma página encontra o foco no link por onde saiu. */
function focaNoLink(href: string) {
  let id = 0
  const fim = performance.now() + 3000
  const para = () => cancelAnimationFrame(id)
  const vai = () => {
    const a = [...document.querySelectorAll<HTMLElement>(`#conteudo a[href="${CSS.escape(href)}"]`)].find((x) => x.checkVisibility())
    if (a) a.focus({ preventScroll: true })
    else if (performance.now() < fim) id = requestAnimationFrame(vai)
  }
  id = requestAnimationFrame(vai)
  for (const e of ['keydown', 'pointerdown', 'wheel', 'touchstart']) addEventListener(e, para, { once: true, passive: true })
  return para
}

/** Página nova começa no alto; voltar devolve o lugar onde a pessoa estava; filtro, gaveta e aba não mexem na rolagem. */
export function Rolagem() {
  const loc = useLocation()
  const tipo = useNavigationType()
  const onde = useRef<Record<string, number>>(null)
  const antes = useRef('')
  const chave = useRef(loc.key)
  const saida = useRef<Record<string, string>>({})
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
    const clica = (e: MouseEvent) => {
      const a = (e.target as Element).closest?.('#conteudo a[href]')
      if (a) saida.current[chave.current] = a.getAttribute('href')!
    }
    addEventListener('scroll', marca, { passive: true })
    addEventListener('click', clica, true)
    addEventListener('pagehide', salva)
    return () => {
      removeEventListener('scroll', marca)
      removeEventListener('click', clica, true)
      removeEventListener('pagehide', salva)
    }
  }, [])

  useLayoutEffect(() => {
    if (chave.current !== loc.key) volta.para = tipo === 'POP' && onde.current![loc.key] !== undefined ? loc.key : ''
    chave.current = loc.key
    const esta = pagina(loc.pathname, loc.search)
    const mudou = antes.current !== esta
    const primeira = !antes.current
    const vinhaDePerfil = antes.current.startsWith('/pessoa.html')
    antes.current = esta
    if (tipo === 'PUSH' && loc.pathname === '/pessoa.html' && mudou && !vinhaDePerfil && !primeira) {
      try {
        sessionStorage.setItem(VOLTA, String(lugar() - 1))
      } catch {
        /* sem guardar, o perfil só não mostra o botão Voltar */
      }
    }
    if (tipo === 'POP') {
      const y = onde.current![loc.key]
      const href = mudou && !primeira && !new URLSearchParams(loc.search).has('ver') && saida.current[loc.key]
      const larga = href ? focaNoLink(href) : undefined
      if (y === undefined) return larga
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
        larga?.()
        para()
        removeEventListener('wheel', para)
        removeEventListener('touchstart', para)
      }
    }
    // página nova: o teclado e o leitor de tela recomeçam do conteúdo
    const topo = (loc.state as { topo?: boolean } | null)?.topo
    if ((mudou || topo) && !primeira && !new URLSearchParams(loc.search).has('ver')) document.getElementById('conteudo')?.focus({ preventScroll: true })
    if (!mudou && !topo) return
    const alvo = loc.hash && document.getElementById(loc.hash.slice(1))
    if (alvo) alvo.scrollIntoView()
    else scrollTo(0, 0)
  }, [loc, tipo])
  return null
}
