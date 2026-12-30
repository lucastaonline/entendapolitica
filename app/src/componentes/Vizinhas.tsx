import { ArrowLeft, ArrowRight } from 'lucide-react'
import { cn } from 'cn'
import { t } from '@/lib/idioma'
import { Ir } from './basico'

export type Vizinha = { nome: string; para: string; n?: number }
/** No fim da página: a parte de antes e a de depois, na ordem do menu. */
export function Vizinhas({ rotulo, antes, depois, className }: { rotulo: string; antes?: Vizinha; depois?: Vizinha; className?: string }) {
  if (!antes && !depois) return null
  const um = (v: Vizinha, vem: boolean) => (
    <Ir para={v.para} className={cn('group flex min-h-14 items-center gap-3 rounded-xl border px-4 py-2 outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/60', vem && 'col-start-2 justify-end text-right')}>
      {!vem && <ArrowLeft aria-hidden="true" className="size-5 shrink-0 text-muted-foreground" />}
      <span className="min-w-0 leading-tight">
        <span className="block text-sm text-muted-foreground">{vem ? t('Próxima parte', 'Next part') : t('Parte anterior', 'Previous part')}</span>
        <span className="block font-extrabold group-hover:underline">{v.n && <span className="tabular-nums">{v.n} </span>}{v.nome}</span>
      </span>
      {vem && <ArrowRight aria-hidden="true" className="size-5 shrink-0 text-muted-foreground" />}
    </Ir>
  )
  return (
    <nav aria-label={rotulo} className={cn('mx-auto mt-10 grid w-full max-w-6xl grid-cols-2 gap-3 px-4 md:px-6', className)}>
      {antes && um(antes, false)}
      {depois && um(depois, true)}
    </nav>
  )
}
