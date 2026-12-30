import { cloneElement, lazy, Suspense, useMemo, useState, type CSSProperties, type ReactElement, type ReactNode } from 'react'
import { cn } from 'cn'
import { useSearchParams } from 'react-router'
import { idioma, t } from '@/lib/idioma'
import type { Fonte as TipoFonte } from '@/lib/tipos'
import { useTrocaParams } from '@/lib/urls'
import './diagramas.css'

/** Um desenho isométrico pronto (texto SVG de modelos.ts). Sempre ao lado de um texto que diz a mesma coisa. */
export function Iso({ svg, caixa, className, style }: { svg: string | (() => string); caixa: string; className?: string; style?: CSSProperties }) {
  const html = useMemo(() => ({ __html: typeof svg === 'string' ? svg : svg() }), [svg])
  return <svg aria-hidden="true" viewBox={caixa} className={cn('pointer-events-none block h-auto w-full overflow-visible', className)} style={style} dangerouslySetInnerHTML={html} />
}

const CF = 'https://www.planalto.gov.br/ccivil_03/constituicao/constituicao.htm'
export const constituicao = (art: string, pt: string, en: string): TipoFonte => ({
  veiculo: t('Constituição, ', 'Constitution, ') + art,
  titulo: idioma.en ? `Federal Constitution, ${art}: ${en} (in Portuguese)` : `Constituição Federal, ${art}: ${pt}`,
  url: CF + '#' + art.replace(/\W/g, '').toLowerCase(),
})

const carregaBalao = () => import('./Balao')
const Balao = lazy(carregaBalao)
export type Explicacao = {
  gatilho: ReactNode; titulo?: string; children: ReactNode; fontes?: TipoFonte[]; className?: string; lado?: 'top' | 'bottom' | 'left' | 'right'
  /** Só quando quem chama precisa mandar no balão (abrir por outro caminho, abrir um de cada vez). */
  aberto?: boolean; troca?(v: boolean): void
}
/** Uma parte do diagrama que se explica quando alguém toca: uma frase e a fonte. O balão só é baixado quando alguém chega perto. */
export function Explica(p: Explicacao) {
  const [meu, setMeu] = useState(false)
  const aberto = p.aberto ?? meu
  const [usado, setUsado] = useState(false)
  if (aberto && !usado) setUsado(true)
  const troca = p.troca ?? setMeu
  const simples = cloneElement(p.gatilho as ReactElement<Record<string, unknown>>, {
    'aria-haspopup': 'dialog', 'aria-expanded': false, onPointerEnter: carregaBalao, onFocus: carregaBalao, onClick: () => troca(true),
  })
  if (!usado) return simples
  return <Suspense fallback={simples}><Balao {...p} aberto={aberto} troca={troca} /></Suspense>
}

/** Seta larga com o verbo escrito nela: "escolhe", "manda para". Tocar explica a regra. */
export function Seta({ verbo, para = 'direita', titulo, children, fontes, className }: { verbo: string; para?: 'direita' | 'baixo' | 'cima' | 'dois' | 'dois-baixo'; titulo: string; children: ReactNode; fontes?: TipoFonte[]; className?: string }) {
  return (
    <Explica
      titulo={titulo}
      fontes={fontes}
      gatilho={
        <button type="button" className={cn('seta group', /baixo|cima/.test(para) && 'seta-baixo', para === 'cima' && 'seta-cima', className)}>
          <span className="seta-verbo">{verbo}</span>
          <svg aria-hidden="true" viewBox="0 0 64 22" className="seta-ponta"><path d={para.startsWith('dois') ? 'M2 11L18 1v6h28V1l16 10-16 10v-6H18v6z' : 'M2 7h42V1l18 10-18 10v-6H2z'} /></svg>
        </button>
      }
    >
      {children}
    </Explica>
  )
}

export type Modo = 'desenho' | 'lista'
export function useModo() {
  const [q] = useSearchParams()
  const troca = useTrocaParams()
  return [q.get('modo') === 'lista' ? 'lista' : 'desenho', (m: Modo) => troca({ modo: m === 'lista' ? m : '' })] as const
}
const Alternador = lazy(() => import('./DesenhoOuLista'))
/** O diagrama vem primeiro; a lista, com busca, fica a um toque. */
export function DesenhoOuLista(p: { modo: Modo; muda(m: Modo): void; className?: string }) {
  return <Suspense fallback={<span className={cn('inline-block h-9 w-48 pointer-coarse:h-11', p.className)} />}><Alternador {...p} /></Suspense>
}
