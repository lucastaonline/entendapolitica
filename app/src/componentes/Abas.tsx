import { useRef, type KeyboardEvent, type ReactNode } from 'react'
import { cn } from 'cn'

/** Abas simples: setas trocam, Tab entra no conteúdo. Mais leves que as da biblioteca, com os mesmos papéis de acessibilidade. */
export function Abas<T extends string>({ itens, atual, muda, rotulo, ids, children, className }: {
  itens: readonly (readonly [T, string])[]; atual: T; muda(a: T): void; rotulo: string; ids: Record<T, string>; children: ReactNode; className?: string
}) {
  const lista = useRef<HTMLDivElement>(null)
  const tecla = (e: KeyboardEvent) => {
    const i = itens.findIndex(([k]) => k === atual)
    const n = itens.length
    const vai = { ArrowRight: (i + 1) % n, ArrowLeft: (i + n - 1) % n, Home: 0, End: n - 1 }[e.key]
    if (vai === undefined) return
    e.preventDefault()
    muda(itens[vai][0])
    lista.current?.querySelectorAll<HTMLElement>('[role=tab]')[vai]?.focus()
  }
  return (
    <div className={className}>
      <div ref={lista} role="tablist" aria-label={rotulo} onKeyDown={tecla} className="flex border-b letrona:flex-wrap">
        {itens.map(([k, nome]) => (
          <button
            key={k}
            type="button"
            role="tab"
            id={ids[k] + '-aba'}
            aria-selected={k === atual}
            aria-controls={k === atual ? ids[k] : undefined}
            tabIndex={k === atual ? 0 : -1}
            onClick={() => muda(k)}
            className={cn(
              'relative h-11 letrona:h-auto letrona:min-h-11 rounded-sm px-3 text-[0.9375rem] font-medium text-muted-foreground outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 max-md:h-13 after:absolute after:inset-x-0 after:-bottom-px after:h-0.5',
              k === atual && 'text-foreground after:bg-foreground',
            )}
          >
            {nome}
          </button>
        ))}
      </div>
      <div role="tabpanel" id={ids[atual]} aria-labelledby={ids[atual] + '-aba'} className="scroll-mt-20">{children}</div>
    </div>
  )
}