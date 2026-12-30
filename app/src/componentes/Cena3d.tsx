import { useEffect, useState } from 'react'
import { cn } from 'cn'
import { idioma } from '@/lib/idioma'

type Cena = (o?: Record<string, unknown>) => string
let pronto: Promise<Record<string, Cena>> | null = null
/** As ilustrações continuam as do site atual (js/tres*.js, só CSS 3D), carregadas quando a tela precisa. */
function carregaTres() {
  return (pronto ??= (async () => {
    const w = window as unknown as { EP?: Record<string, unknown>; TRES?: Record<string, Cena> }
    w.EP = { ...w.EP, en: idioma.en }
    await Promise.all([import('../../../css/tres.css'), import('../../../css/tres-politica.css')])
    await import('../../../js/tres.js')
    await import('../../../js/tres-politica.js')
    return w.TRES!
  })())
}

type Nome = 'congresso' | 'niveis' | 'palacio' | 'tribunal' | 'prefeitura' | 'urna' | 'plenario' | 'balanca' | 'tresPoderes'
/** `escala` ajusta o tamanho fixo do desenho; a altura é a da caixa (className). */
export function Cena3d({ nome, opcoes, escala = 1, className }: { nome: Nome; opcoes?: Record<string, unknown>; escala?: number; className?: string }) {
  const [html, setHtml] = useState('')
  const chave = JSON.stringify(opcoes ?? {})
  useEffect(() => {
    let vivo = true
    void carregaTres().then((T) => vivo && setHtml(T[nome](JSON.parse(chave)).replace(/🏛️ /g, '')))
    return () => void (vivo = false)
  }, [nome, chave])
  return (
    <div aria-hidden="true" className={cn('cena relative overflow-visible', className)}>
      <div
        className={cn('absolute top-1/2 left-1/2 w-[460px] transition-opacity duration-300', html ? 'opacity-100' : 'opacity-0')}
        style={{ transform: `translate(-50%, -50%) scale(${escala})` }}
        dangerouslySetInnerHTML={{ __html: html }}
      />
    </div>
  )
}
