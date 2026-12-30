import { useDeferredValue, useId, useMemo, useState, type ReactNode } from 'react'
import { useSearchParams } from 'react-router'
import { Search, SlidersHorizontal, X } from 'lucide-react'
import { cn } from 'cn'
import { Button } from '@/components/ui/button'
import { InputGroup, InputGroupAddon, InputGroupInput } from '@/components/ui/input-group'
import { NativeSelect, NativeSelectOption } from '@/components/ui/native-select'
import { alfabetica, nomeUf, norm, num, quantos, partido as nomePartido } from '@/lib/formato'
import { t } from '@/lib/idioma'
import { useTrocaParams } from '@/lib/urls'
import type { Gente } from '@/lib/tipos'

export type Filtro = {
  q: string; setQ(v: string): void
  partido: string; uf: string
  escolhe(x: { partido?: string; uf?: string }): void
  limpa(): void
  ativo: boolean
  todas: Gente[]; achadas: Gente[]
  partidos: { partido: string; n: number }[]
  ufs: string[]
}
/** Busca por nome, partido e estado. Partido e estado ficam no endereço, para poder copiar o link. */
export function useFiltro(lista: Gente[] | undefined, { semUf }: { semUf?: boolean } = {}): Filtro {
  const [p] = useSearchParams()
  const troca = useTrocaParams()
  const [q, setQ] = useState('')
  const lenta = useDeferredValue(q)
  const partido = p.get('partido') ?? ''
  const uf = semUf ? '' : (p.get('uf') ?? '')
  const todas = useMemo(() => alfabetica(lista ?? []), [lista])
  const { partidos, ufs } = useMemo(() => {
    const m = new Map<string, number>()
    const u = new Set<string>()
    for (const x of todas) {
      if (x.partido) m.set(x.partido, (m.get(x.partido) ?? 0) + 1)
      if (x.uf) u.add(x.uf)
    }
    return {
      partidos: [...m].map(([k, n]) => ({ partido: k, n })).sort((a, b) => norm(a.partido).localeCompare(norm(b.partido))),
      ufs: [...u].sort((a, b) => norm(nomeUf(a)).localeCompare(norm(nomeUf(b)))),
    }
  }, [todas])
  const achadas = useMemo(() => {
    const ps = norm(lenta).split(/\s+/).filter(Boolean)
    return todas.filter((x) => (!partido || x.partido === partido) && (!uf || x.uf === uf) && ps.every((k) => norm(x.nome + ' ' + (x.nomeCivil ?? '')).includes(k)))
  }, [todas, lenta, partido, uf])
  return {
    q, setQ, partido, uf, todas, achadas, partidos, ufs,
    ativo: !!(lenta.trim() || partido || uf),
    escolhe: troca,
    limpa: () => {
      setQ('')
      troca({ partido: '', ...(semUf ? {} : { uf: '' }) })
    },
  }
}

export function CampoTexto({ valor, muda, rotulo, className }: { valor: string; muda(v: string): void; rotulo: string; className?: string }) {
  return (
    <InputGroup className={className}>
      <InputGroupAddon><Search aria-hidden="true" /></InputGroupAddon>
      <InputGroupInput type="search" autoComplete="off" value={valor} onChange={(e) => muda(e.target.value)} placeholder={rotulo} aria-label={rotulo} />
    </InputGroup>
  )
}

export function EscolhaPartido({ f, className }: { f: Filtro; className?: string }) {
  return (
    <NativeSelect className={className} aria-label={t('Partido', 'Party')} value={f.partido} onChange={(e) => f.escolhe({ partido: e.target.value })}>
      <NativeSelectOption value="">{t('Todos os partidos', 'All parties')}</NativeSelectOption>
      {f.partidos.map((x) => <NativeSelectOption key={x.partido} value={x.partido}>{nomePartido(x.partido)} ({x.n})</NativeSelectOption>)}
    </NativeSelect>
  )
}
export function EscolhaUf({ f, className }: { f: Filtro; className?: string }) {
  if (f.ufs.length < 2) return null
  return (
    <NativeSelect className={className} aria-label={t('Estado', 'State')} value={f.uf} onChange={(e) => f.escolhe({ uf: e.target.value })}>
      <NativeSelectOption value="">{t('Todos os estados', 'All states')}</NativeSelectOption>
      {f.ufs.map((x) => <NativeSelectOption key={x} value={x}>{nomeUf(x)}</NativeSelectOption>)}
    </NativeSelect>
  )
}

export function Contagem({ f, className }: { f: Filtro; className?: string }) {
  return (
    <div className={cn('flex min-h-9 items-center gap-2 text-sm text-muted-foreground', className)}>
      <p role="status">
        {f.ativo ? t(`${num(f.achadas.length)} de ${num(f.todas.length)}`, `${num(f.achadas.length)} of ${num(f.todas.length)}`) : quantos(f.todas.length, 'pessoa', 'pessoas', 'person', 'people') + (f.todas.length > 1 ? t(', em ordem alfabética', ', in alphabetical order') : '')}
      </p>
      {f.ativo && <Button variant="ghost" size="sm" onClick={f.limpa}><X aria-hidden="true" />{t('Limpar', 'Clear')}</Button>}
    </div>
  )
}

/** Os filtros que quase ninguém usa ficam atrás de um botão. Se o endereço já vem com algum, abre sozinho. */
export function Filtrar({ ativos, sempre, className, children }: { /** quantos estão valendo */ ativos: number; /** também no computador */ sempre?: boolean; className?: string; children: ReactNode }) {
  const id = useId()
  const [aberto, setAberto] = useState(ativos > 0)
  return (
    <>
      <Button type="button" variant="outline" aria-expanded={aberto} aria-controls={id} onClick={() => setAberto(!aberto)} className={cn('h-10 gap-2 px-4 font-semibold pointer-coarse:h-11', !sempre && 'md:hidden')}>
        <SlidersHorizontal aria-hidden="true" />{t('Filtrar', 'Filter')}{ativos > 0 && <span className="rounded-full bg-destaque px-2 text-sm text-destaque-texto">{ativos}<span className="sr-only"> {t(ativos === 1 ? 'filtro ligado' : 'filtros ligados', ativos === 1 ? 'filter on' : 'filters on')}</span></span>}
      </Button>
      <div id={id} className={cn(className, !aberto && (sempre ? 'hidden' : 'max-md:hidden'))}>{children}</div>
    </>
  )
}
