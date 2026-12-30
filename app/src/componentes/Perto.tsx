import { useEffect, useRef, useState, type ReactNode } from 'react'
import { useLocation } from 'react-router'

/** Só monta (e baixa) o conteúdo quando ele está perto da tela, ou na hora se o endereço pede uma das partes dele. */
export function Perto({ partes = [], altura, children }: { partes?: string[]; altura: string; children: ReactNode }) {
  const { hash } = useLocation()
  const [perto, setPerto] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  const pedida = partes.includes(hash.slice(1))
  useEffect(() => {
    if (perto || pedida || !ref.current) return
    const olho = new IntersectionObserver(([e]) => e.isIntersecting && setPerto(true), { rootMargin: '600px' })
    olho.observe(ref.current)
    return () => olho.disconnect()
  }, [perto, pedida])
  return perto || pedida ? children : <div ref={ref} style={{ minHeight: altura }} />
}
