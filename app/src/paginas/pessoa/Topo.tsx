import { lazy, Suspense, type ComponentType, type ReactNode } from 'react'
import { cn } from 'cn'
import { TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Externo, Foto, Veiculo } from '@/componentes/basico'
import { aba3, abas3, Palco } from '@/componentes/Palco'
import { texto2026 } from '@/lib/gente'
import { cargo, idioma, t } from '@/lib/idioma'
import { data, nomeUf, partido } from '@/lib/formato'
import type { Fonte, Perfil } from '@/lib/tipos'
const Tempo4 = lazy(() => import('@/diagramas/Tempo4'))

export type AbaDoPerfil = { id: string; nome: string; Icone: ComponentType<{ className?: string }> }

export function lugarDe(p: Perfil) {
  const m = p.municipio
  if (m) return `${typeof m === 'string' ? m : m.nome}${p.uf ? ` (${p.uf})` : ''}`
  return nomeUf(p.uf)
}

/** Rosto, nome, cargo e linha do tempo na faixa azul, com as abas na borda. */
export function Topo({ p, sub, chips = [], tempo = true, abas, children }: { p: Perfil; sub?: string; chips?: (string | false | undefined)[]; tempo?: boolean; abas?: AbaDoPerfil[]; children?: ReactNode }) {
  const marcas = [texto2026(p.eleicao2026, p.genero), ...chips].filter(Boolean)
  return (
    <Palco className={cn('pt-1 md:pt-2', abas ? 'pb-0' : 'pb-5')}>
      <div className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-x-4 gap-y-4 md:gap-x-7">
        <Foto p={p} className={cn('size-24 rounded-xl bg-palco-2 text-palco-texto md:h-48 md:w-40', tempo && 'md:row-span-2')} />
        <div className={cn('min-w-0', tempo && 'md:self-end')}>
          <h1 lang="pt-BR" className="text-2xl leading-[1.1] font-extrabold md:text-4xl">{p.nome}</h1>
          <p className="mt-1 text-palco-suave md:text-lg">{sub ?? [cargo(p.cargo), partido(p.partido), lugarDe(p)].filter(Boolean).join(' · ')}</p>
          {marcas.map((x) => <p key={x as string} className="text-sm md:text-base">{x}</p>)}
          {children}
        </div>
        {tempo && <div className="min-h-24 max-md:col-span-2 md:self-start md:pr-2"><Suspense><Tempo4 p={p} /></Suspense></div>}
      </div>
      {abas && (
        <TabsList variant="line" className={cn(abas3, 'mt-3 h-14! w-auto items-stretch justify-start gap-0 overflow-y-hidden rounded-none p-0 px-1 md:mt-4 md:h-12! md:gap-2 md:px-0')}>
          {abas.map((x) => (
            <TabsTrigger key={x.id} value={x.id} className={cn(aba3, 'h-14 flex-[1_0_auto] flex-col gap-0.5! rounded-none border-0 px-1.5 text-[0.8125rem] font-bold md:h-12 md:flex-none md:flex-row md:gap-2! after:inset-x-1! after:bottom-0! after:h-[3px]! data-[state=active]:text-palco-texto! md:px-4 md:text-base md:first:pl-0 md:first:after:left-0!')}>
              <x.Icone aria-hidden="true" className="size-5" />
              {x.nome}
            </TabsTrigger>
          ))}
        </TabsList>
      )}
    </Palco>
  )
}

/** Todas as fontes da página, uma por linha. */
export function TodasAsFontes({ l, titulo, children }: { l: Fonte[]; titulo?: string; children?: ReactNode }) {
  if (!l.length && !children) return null
  return (
    <section id="fontes" className="mt-10 max-w-3xl scroll-mt-20">
      <h2 className="text-xl font-extrabold tracking-tight">{titulo ?? t('Todas as fontes desta página', 'All the sources on this page')}</h2>
      <ListaFontes l={l} />
      {children}
    </section>
  )
}
export function ListaFontes({ l }: { l: Fonte[] }) {
  return (
    <>
      {idioma.en && !!l.length && <p className="mt-1 text-sm text-muted-foreground">Most sources are in Portuguese.</p>}
      <ul className="mt-1 divide-y">
        {l.map((f) => (
          <li key={f.url + f.titulo} className="py-2.5 text-sm">
            {f.url ? <Externo href={f.url} className="font-semibold"><Veiculo n={f.veiculo ?? new URL(f.url).hostname} /></Externo> : <b><Veiculo n={f.veiculo} /></b>}
            <span lang={(f as { lang?: string }).lang === 'en' ? undefined : 'pt-BR'} className="block text-muted-foreground">{f.titulo}{f.data && /^\d{4}-\d{2}-\d{2}/.test(f.data) && ` · ${data(f.data)}`}</span>
          </li>
        ))}
      </ul>
    </>
  )
}
