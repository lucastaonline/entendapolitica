import { cn } from 'cn'
import { useSite, type Layout } from '@/lib/contexto'
import { t } from '@/lib/idioma'

/** Só do protótipo: mostra a mesma tela nos dois layouts. Sai quando a escolha for feita. */
export function TrocaLayout() {
  const { versao, trocaLayout } = useSite()
  return (
    <div role="region" aria-label={t('Protótipo: escolher o layout', 'Prototype: choose the layout')} className="fixed right-2 bottom-[calc(4.4rem+env(safe-area-inset-bottom))] z-40 flex rounded-full bg-neutral-900 p-0.5 text-sm text-white shadow-lg ring-1 ring-white/25 md:right-auto md:bottom-9 md:left-1.5">
      <span aria-hidden="true" className="absolute inset-x-0 top-full hidden pt-0.5 text-center text-xs text-muted-foreground md:block [[data-layout='2']_&]:text-palco-suave [[data-layout='3']_&]:text-palco-suave">Layout</span>
      {([3, 4] as Layout[]).map((l) => (
        <button
          key={l}
          type="button"
          aria-pressed={versao === l}
          aria-label={'Layout ' + l}
          onClick={() => trocaLayout(l)}
          className={cn('h-7 min-w-7 rounded-full px-1 font-semibold md:min-w-6 outline-none focus-visible:ring-3 focus-visible:ring-sky-300', versao === l ? 'bg-white text-neutral-900' : 'hover:bg-white/15')}
        >
          {l}
        </button>
      ))}
    </div>
  )
}
