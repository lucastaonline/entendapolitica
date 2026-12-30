import type { ReactNode } from 'react'
import { cn } from 'cn'
import { ChevronDown } from 'lucide-react'
import { Ir } from '@/componentes/basico'
import { Folha, h2de3, Palco } from '@/componentes/Palco'
import { laje } from '@/diagramas/iso'
import { Iso } from '@/diagramas/pecas'
import { t } from '@/lib/idioma'
import { url } from '@/lib/urls'
import { Blocos, nosso, Rico } from './Rico'
import type { Item, Pagina, Secao } from './tipos'

/** O desenho pequeno, com o chão, ao lado do texto que diz a mesma coisa. */
export const Desenho = ({ de, className }: { de: () => string; className?: string }) => <Iso svg={() => laje(40, 40, 4) + de()} caixa="-37 -30 74 80" className={className} />

export function Topo({ p, children, resumo = true }: { p: Pagina; children?: ReactNode; resumo?: boolean }) {
  return (
    <Palco className="pt-3 pb-8">
      <h1 className="text-[1.75rem] leading-[1.1] font-extrabold tracking-tight md:text-4xl">{nosso(p.titulo)}</h1>
      {resumo && p.resumo.map((r) => <p key={r[0]} className="mt-2 max-w-3xl text-palco-suave md:text-lg"><Rico de={r} /></p>)}
      {children}
    </Palco>
  )
}
/** Os atalhos para as partes da página. */
export const NestaPagina = ({ l }: { l: Secao[] }) => (
  <nav aria-label={t('Nesta página', 'On this page')} className="mt-4">
    <ul className="flex flex-wrap gap-2">
      {l.map((s) => <li key={s.id}><a href={'#' + s.id} className="inline-flex min-h-11 items-center rounded-full border border-white/30 px-4 py-1.5 text-sm font-bold outline-none hover:bg-palco-2 focus-visible:ring-3 focus-visible:ring-destaque">{nosso(s.titulo)}</a></li>)}
    </ul>
  </nav>
)
export function Parte({ s, children, className }: { s: Secao; children?: ReactNode; className?: string }) {
  return (
    <section id={s.id} className={cn('mt-12 scroll-mt-4 first:mt-0', className)}>
      <h2 className={h2de3}>{nosso(s.titulo)}</h2>
      {s.intro && <div className="mt-1 max-w-3xl space-y-2 text-muted-foreground"><Blocos de={s.intro} /></div>}
      {children}
      {s.resto && <div className="mt-4 max-w-3xl space-y-3"><Blocos de={s.resto} /></div>}
    </section>
  )
}
/** Uma ideia por linha: o desenho, o nome e o texto. */
export const ComDesenho = ({ i, de, children, Titulo = 'h3' }: { i: Item; de: () => string; children?: ReactNode; Titulo?: 'h3' | 'div' }) => (
  <li className="grid grid-cols-[4.5rem_1fr] gap-x-4 border-t py-4 sm:grid-cols-[6rem_1fr]">
    <Desenho de={de} className="sobe" />
    <div className="min-w-0 space-y-2">
      {i.titulo && <Titulo className="text-lg leading-tight font-extrabold">{nosso(i.titulo)}</Titulo>}
      {children ?? <Blocos de={i.corpo} />}
    </div>
  </li>
)
/** Texto comprido guardado atrás do título. É o <details> do navegador: a busca da página (Ctrl+F) acha o que está dentro. */
export const Abre = ({ titulo, children, className }: { titulo: ReactNode; children: ReactNode; className?: string }) => (
  <details className={cn('group/abre', className)}>
    <summary className="flex min-h-11 cursor-pointer list-none items-center gap-3 rounded-lg py-1.5 font-bold outline-none hover:underline focus-visible:ring-3 focus-visible:ring-ring/60 [&::-webkit-details-marker]:hidden">
      {titulo}
      <ChevronDown aria-hidden="true" className="size-4 shrink-0 transition-transform group-open/abre:rotate-180" />
    </summary>
    {children}
  </details>
)
export function Fim({ outra, nome }: { outra: string; nome: string }) {
  const link = 'inline-flex min-h-11 items-center rounded-lg border px-4 py-2 font-bold outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/60'
  return (
    <div className="mt-12 flex flex-wrap gap-3">
      <Ir para={outra} className={link}>{nome}</Ir>
      <Ir para={url.inicio} className={link}>{t('Voltar para o início', 'Back to the home page')}</Ir>
    </div>
  )
}
export { Folha }
