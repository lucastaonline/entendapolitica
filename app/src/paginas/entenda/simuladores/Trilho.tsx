import { useEffect, useRef, type ReactNode } from 'react'
import { ChevronRight } from 'lucide-react'
import { cn } from 'cn'
import { Peca } from '@/diagramas/entenda/Bloquinho'
import { C, gente, PELE } from '@/diagramas/iso'
import { Iso } from '@/diagramas/pecas'
import { t } from '@/lib/idioma'
import { Texto } from '../Texto'

const PEAO = gente(0, 0, 0, C.ouro, PELE[1], 2)
export type Casa = { ic?: string; titulo: string }
/** Casas em fila, como num jogo de tabuleiro; o peão amarelo mostra onde estamos. */
export function Casas({ casas, comeco = 0, aqui, escolhe, colunas, curto }: { casas: Casa[]; comeco?: number; aqui: number; escolhe(i: number): void; colunas: string; curto?: boolean }) {
  return (
    <ol start={comeco + 1} className={cn('grid grid-cols-3 gap-x-1 gap-y-4 sm:grid-cols-4', curto && 'max-sm:grid-cols-4', colunas)}>
      {casas.map((c, k) => {
        const i = comeco + k
        return (
          <li key={i} className="relative">
            <button type="button" onClick={() => escolhe(i)} aria-current={i === aqui ? 'step' : undefined} className="bloco group relative block w-full rounded-xl pb-1 text-center outline-none focus-visible:ring-3 focus-visible:ring-destaque" data-state={i === aqui ? 'open' : undefined}>
              <span className={cn('bloco-peca relative mx-auto block max-w-28 transition-opacity', i > aqui && 'opacity-60')}>
                <Peca ic={c.ic} i={i} className="w-full" />
                {i === aqui && <Iso svg={PEAO} caixa="-15 -45 30 53" className="sobe absolute bottom-[8%] left-[2%] w-[30%]" />}
              </span>
              <span className={cn('mx-auto mt-1 block w-fit max-w-full rounded-md px-1.5 py-0.5 text-[0.8125rem] leading-tight font-bold text-balance', i === aqui && 'bg-destaque text-destaque-texto')}><span className="tabular-nums">{i + 1}<span className={cn(curto && 'max-sm:sr-only')}>. </span></span><span className={cn(curto && 'max-sm:sr-only')}><Texto de={c.titulo} /></span></span>
            </button>
            {k < casas.length - 1 && <ChevronRight aria-hidden="true" strokeWidth={3} className={cn('absolute top-[22%] -right-3 z-10 size-5', i < aqui ? 'text-destaque' : 'text-white/50')} />}
          </li>
        )
      })}
    </ol>
  )
}

/** O texto da casa atual, sempre no mesmo lugar. O leitor de tela avisa quando muda. */
export function Placa({ ic, i, sobre, titulo, children }: { ic?: string; i: number; sobre: string; titulo: string; children: ReactNode }) {
  return (
    <div role="status" className="mt-6 flex min-h-44 items-start gap-4 rounded-2xl bg-palco-2 p-4 md:gap-6 md:p-6">
      <Peca key={i} ic={ic} i={i} className="sobe w-28 max-sm:hidden md:w-36" />
      <div className="min-w-0">
        <p className="text-palco-suave">{sobre}</p>
        <p className="mt-0.5 text-xl leading-tight font-extrabold md:text-2xl"><Texto de={titulo} /></p>
        {children}
      </div>
    </div>
  )
}

/** Um botão que se desliga no fim leva o foco para outro, senão o teclado se perde. */
export function useNaoPerdeFoco(desligou: boolean) {
  const botao = useRef<HTMLButtonElement>(null)
  const outro = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    if (desligou && (document.activeElement === botao.current || document.activeElement === document.body)) outro.current?.focus({ preventScroll: true })
  }, [desligou])
  return { botao, outro }
}
export const deN = (k: number, n: number) => t(`${k} de ${n}`, `${k} of ${n}`)