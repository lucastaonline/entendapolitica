import type { ReactNode } from 'react'
import { cn } from 'cn'

/** Layout 2: a faixa azul-marinho onde ficam as pessoas. */
export const Palco = ({ children, className }: { children: ReactNode; className?: string }) => (
  <section className="palco overflow-x-clip bg-palco text-palco-texto">
    <div className={cn('mx-auto max-w-6xl px-4 pb-10 md:px-6', className)}>{children}</div>
  </section>
)
export const seletorNoPalco = '[&_select]:rounded-full [&_select]:border-white/30 [&_select]:bg-palco-2 [&_select]:pl-4 [&_select]:font-bold [&_select]:text-palco-texto [&_select]:focus-visible:ring-destaque [&_svg]:text-palco-texto'

/* Layout 3: as abas finas do 1, com os ícones do 2, dentro da faixa azul. Amarelo só na que está aberta. */
export const abas3 = 'sem-barra -mx-4 flex overflow-x-auto px-4 md:mx-0 md:px-0'
export const aba3 =
  'relative flex shrink-0 items-center justify-center gap-2 text-palco-suave outline-none transition-colors hover:text-palco-texto focus-visible:ring-3 focus-visible:ring-inset focus-visible:ring-destaque after:absolute after:inset-x-1 after:bottom-0 after:h-[3px] after:rounded-t-full aria-[current]:text-palco-texto aria-[current]:after:bg-destaque data-[state=active]:text-palco-texto data-[state=active]:after:bg-destaque'
/** O conteúdo branco embaixo da faixa. */
export const Folha = ({ children, className }: { children: ReactNode; className?: string }) => <div className={cn('mx-auto max-w-6xl px-4 pt-5 md:px-6 md:pt-6', className)}>{children}</div>
export const h2de3 = 'text-xl font-extrabold tracking-tight'
