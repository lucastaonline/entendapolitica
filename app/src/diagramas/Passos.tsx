import type { CSSProperties, ReactNode } from 'react'
import { cn } from 'cn'
import { laje } from './iso'
import { Iso } from './pecas'

/**
 * Uma sequência em que a ordem importa: cada passo tem o seu número, o seu desenho e uma frase inteira. A linha só acompanha;
 * quem diz a ordem são os números.
 */
export const Passos = ({ children, className }: { children: ReactNode; className?: string }) => <ol className={cn('mt-4 grid gap-x-5 md:gap-y-1.5 [counter-reset:passo]', className)}>{children}</ol>

/** Chão amarelo. */
export const CHAO = { '--laje-a': '#fbd564', '--laje-b': '#e9b832', '--laje-c': '#c08f16' } as CSSProperties
type PropsPasso = {
  H?: 'h2' | 'h3' | 'h4'; desenho?: () => string; titulo: ReactNode; children?: ReactNode; className?: string
  /** desenho ao lado do texto também na tela larga */ deitado?: boolean
  /** torres de votos ao lado do desenho */ torres?: ReactNode
  /** chão amarelo: há registro oficial de que isto aconteceu */ passou?: boolean
  vazio?: boolean
}
export const Passo = ({ desenho, titulo, children, className, deitado, H = 'h3', torres, passou, vazio }: PropsPasso) => (
  <li className={cn('group/passo relative grid grid-cols-[2.25rem_5rem_minmax(0,1fr)] items-start gap-x-3 pb-6 last:pb-0 [counter-increment:passo]', !deitado && 'md:row-span-3 md:grid-cols-1 md:grid-rows-subgrid md:pb-0', className)}>
    <span aria-hidden="true" className={cn('absolute top-9 bottom-0 left-[1.0625rem] w-0.5 bg-current/20 group-last/passo:hidden', !deitado && 'md:top-[1.0625rem] md:right-[-1.25rem] md:bottom-auto md:left-9 md:h-0.5 md:w-auto')} />
    <span aria-hidden="true" className="grid size-9 place-items-center rounded-full bg-destaque text-lg font-extrabold text-destaque-texto before:content-[counter(passo)]" />
    {desenho && (
      <div className={cn('flex items-end', torres && 'max-md:col-span-2 max-md:mb-1.5', !deitado && 'md:self-end')}>
        <Iso svg={() => laje(40, 40, 4) + desenho()} caixa="-37 -30 74 80" className={cn('sobe w-20! shrink-0', !deitado && 'md:w-28!', vazio && 'opacity-60')} style={passou ? CHAO : undefined} />
        {torres && <div className="ml-2 min-w-0">{torres}</div>}
      </div>
    )}
    <div className={cn('min-w-0', desenho ? torres && 'max-md:col-span-2 max-md:col-start-2' : 'col-span-2', desenho && !torres && 'max-md:self-center', !deitado && (desenho ? 'md:col-span-1 md:col-start-1' : 'md:col-span-1 md:row-span-2'))}>
      <H className="text-lg leading-tight font-extrabold text-balance">{titulo}</H>
      {children && <div className="mt-0.5 text-[0.9375rem] leading-snug">{children}</div>}
    </div>
  </li>
)
