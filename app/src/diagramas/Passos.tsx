import type { ReactNode } from 'react'
import { cn } from 'cn'
import { laje } from './iso'
import { Iso } from './pecas'

/** Uma sequência em que a ordem importa: cada passo com o seu desenho e uma linha que liga um ao outro. */
export const Passos = ({ children, className }: { children: ReactNode; className?: string }) => <ol className={cn('mt-3 grid gap-x-5 gap-y-5', className)}>{children}</ol>

export const Passo = ({ desenho, titulo, children, deitado, H = 'h3' }: { H?: 'h2' | 'h3'; desenho: () => string; titulo: ReactNode; children: ReactNode; /** desenho ao lado do texto também na tela larga */ deitado?: boolean }) => (
  <li className={cn('group/passo grid grid-cols-[5.5rem_1fr] items-center gap-x-3', !deitado && 'md:block')}>
    <div className="relative">
      <span aria-hidden="true" className={cn('absolute top-1/2 left-1/2 h-[calc(100%+1.25rem)] w-0.5 bg-border group-last/passo:hidden', !deitado && 'md:top-[58%] md:left-24 md:h-0.5 md:w-[calc(100%-5.5rem)]')} />
      <Iso svg={() => laje(40, 40, 4) + desenho()} caixa="-37 -30 74 80" className={cn('sobe relative w-full', !deitado && 'md:w-28')} />
    </div>
    <div className="min-w-0">
      <H className="leading-tight font-extrabold">{titulo}</H>
      <div className="text-[0.9375rem] leading-snug">{children}</div>
    </div>
  </li>
)
