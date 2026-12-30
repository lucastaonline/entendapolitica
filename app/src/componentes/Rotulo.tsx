import type { ReactNode } from 'react'
import { cn } from 'cn'

/** Texto clicável ao lado de um Switch. */
export const Rotulo = ({ children }: { children: ReactNode }) => (
  <label className="inline-flex min-h-9 cursor-pointer items-center gap-2 text-sm pointer-coarse:min-h-11">{children}</label>
)

/** Botão de filtro que liga e desliga, com a contagem ao lado. */
export function Pilula({ ligada, clica, children }: { ligada: boolean; clica(): void; children: ReactNode }) {
  return (
    <button
      type="button"
      aria-pressed={ligada}
      onClick={clica}
      className={cn(
        'inline-flex h-9 items-center gap-1.5 rounded-full border border-input px-3 text-sm outline-none transition-colors focus-visible:ring-3 focus-visible:ring-ring/50 pointer-coarse:h-11',
        ligada ? 'border-primary bg-primary text-primary-foreground' : 'hover:bg-muted',
      )}
    >
      {children}
    </button>
  )
}
