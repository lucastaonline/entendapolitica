import { useState } from 'react'
import { cn } from 'cn'
import { num, partido } from '@/lib/formato'
import { t } from '@/lib/idioma'
import type { Gente } from '@/lib/tipos'
import { CampoTexto, Contagem, EscolhaUf, type Filtro } from './Filtro'
import { linhaPessoa } from './Hemiciclo'
import { Foto, LinkPessoa, Mais, Selo2026 } from './basico'

/** Partidos em ordem alfabética: tocar acende as cadeiras dele no plenário. */
export function Fichas({ f, className }: { f: Filtro; className?: string }) {
  return (
    <div role="group" aria-label={t('Partidos, de A a Z', 'Parties, A to Z')} className={cn('sem-barra flex gap-1.5 max-md:-mx-4 max-md:overflow-x-auto max-md:px-4 max-md:py-1 md:flex-wrap md:justify-center', className)}>
      {f.partidos.map((x) => {
        const on = f.partido === x.partido
        return (
          <button
            key={x.partido}
            type="button"
            aria-pressed={on}
            onClick={() => f.escolhe({ partido: on ? '' : x.partido })}
            className={cn('flex h-9 shrink-0 items-center gap-1.5 rounded-full px-3 text-sm font-bold outline-none transition-colors focus-visible:ring-3 focus-visible:ring-destaque pointer-coarse:h-11', on ? 'bg-destaque text-destaque-texto' : 'bg-palco-2 text-palco-texto hover:bg-assento-2/60')}
          >
            {partido(x.partido)} <span className={cn('font-normal tabular-nums', !on && 'text-palco-suave')}>{num(x.n)}</span>
          </button>
        )
      })}
    </div>
  )
}

/** Layout 2: a mesma lista em rostos grandes. É também a versão acessível do plenário. */
export function GradeRostos({ f, buscaRotulo, passo = 28, mostraUf = true }: { f: Filtro; buscaRotulo: string; passo?: number; mostraUf?: boolean }) {
  const [n, setN] = useState(passo)
  return (
    <div>
      <div className="flex flex-wrap items-center gap-2">
        <CampoTexto className="w-full rounded-full bg-card sm:w-72" valor={f.q} muda={f.setQ} rotulo={buscaRotulo} />
        <EscolhaUf f={f} className="[&_select]:rounded-full [&_select]:bg-card [&_select]:pl-4" />
        <Contagem f={f} className="sm:ml-2" />
      </div>
      {f.achadas.length === 0 && <p className="py-10 text-muted-foreground">{t('Ninguém com esses filtros.', 'No one matches these filters.')}</p>}
      <ul className="mt-4 grid grid-cols-3 gap-x-3 gap-y-6 sm:grid-cols-4 md:gap-x-4 lg:grid-cols-6 xl:grid-cols-7">
        {f.achadas.slice(0, n).map((p, i) => <Rosto key={p.id ?? p.nome + i} p={p} mostraUf={mostraUf} />)}
      </ul>
      <div className="mt-6"><Mais resta={f.achadas.length - n} passo={passo} mais={() => setN(n + passo)} todos={() => setN(1e4)} /></div>
    </div>
  )
}
function Rosto({ p, mostraUf }: { p: Gente; mostraUf: boolean }) {
  return (
    <li className="group relative min-w-0">
      <Foto p={p} className="aspect-[5/6] w-full rounded-2xl transition-[scale] duration-200 group-hover:scale-[1.03]" />
      <LinkPessoa p={p} className={cn('mt-2 block text-[0.9375rem] leading-tight font-bold break-words', p.id && 'linha-inteira')} />
      <p className="mt-0.5 text-sm text-muted-foreground">{linhaPessoa(p, mostraUf)}</p>
      {p.nota && <p className="text-sm text-muted-foreground">{p.nota}</p>}
      <Selo2026 p={p} className="mt-1 h-auto max-w-full whitespace-normal" />
    </li>
  )
}
