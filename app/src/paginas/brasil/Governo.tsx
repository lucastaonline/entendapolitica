import { useState } from 'react'
import { cn } from 'cn'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Carregando, Falhou, Fonte, Foto, LinkPessoa, Mais, Selo2026 } from '@/componentes/basico'
import { Cena3d } from '@/componentes/Cena3d'
import { CampoTexto } from '@/componentes/Filtro'
import { Folha, Palco } from '@/componentes/Palco'
import { useDados } from '@/lib/dados'
import { dataLonga, norm, partido } from '@/lib/formato'
import { listaFontes, type Brasil } from '@/lib/gente'
import { campo, t } from '@/lib/idioma'
import type { Gente, Ministerio, Ministros } from '@/lib/tipos'
import { Origem, periodo } from './Brasil'

export const depois = (p: Gente, d: Brasil) => (p.desde ? t(`no cargo desde ${dataLonga(p.desde)}`, `in office since ${dataLonga(p.desde)}`) : p.nota || periodo(d))

export function Governo1({ d }: { d: Brasil }) {
  const { lista, erro } = d.governo
  if (erro) return <Falhou erro={erro} />
  if (!lista) return <Carregando linhas={3} />
  return (
    <>
      <ul className="grid gap-x-10 gap-y-5 sm:grid-cols-2">
        {lista.map((p) => (
          <li key={p.nome} className="group relative flex items-center gap-4">
            <Foto p={p} className="size-24 rounded-xl md:size-28" />
            <div className="min-w-0">
              <p className="text-sm text-muted-foreground">{p.cargo}</p>
              <LinkPessoa p={p} className={cn('text-xl font-semibold tracking-tight group-hover:underline group-hover:underline-offset-4', p.id && 'linha-inteira')} />
              <p className="text-sm">{partido(p.partido)}</p>
              <p className="text-sm text-muted-foreground">{depois(p, d)}</p>
              <Selo2026 p={p} className="mt-1" />
            </div>
          </li>
        ))}
      </ul>
      <Origem l={d.governo} className="mt-3" />
      {!d.passado && <Ministerios1 />}
    </>
  )
}

export function useMinisterios() {
  const { dado, erro } = useDados<Ministros>('manual/ministros.json')
  const [q, setQ] = useState('')
  const l = dado?.ministerios.filter((m) => norm(`${m.ministerio} ${m.ministerio_en ?? ''} ${m.nome ?? ''}`).includes(norm(q.trim())))
  return { l, erro, q, setQ, total: dado?.ministerios.length, atualizado: dado?.atualizado }
}
const comoGente = (m: Ministerio): Gente => ({ id: m.id, nome: m.nome || t('Cargo vago', 'Vacant'), partido: m.partido })
export const buscaMin = () => t('Ministério ou nome', 'Ministry or name')

function Ministerios1() {
  const { l, erro, q, setQ, total, atualizado } = useMinisterios()
  if (erro) return <Falhou erro={erro} />
  return (
    <section aria-labelledby="ministros" className="mt-9">
      <div className="mb-2 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 id="ministros" className="text-lg font-semibold tracking-tight [[data-layout='3']_&]:text-xl [[data-layout='3']_&]:font-extrabold">{t('Ministros', 'Ministers')}</h2>
          <p className="text-sm text-muted-foreground">{t(`Quem o presidente escolheu para cuidar de cada assunto${total ? `: ${total} pastas` : ''}.`, `Who the president chose to take care of each subject${total ? `: ${total} offices` : ''}.`)}</p>
        </div>
        <CampoTexto className="sm:w-64" valor={q} muda={setQ} rotulo={buscaMin()} />
      </div>
      <TabelaMinisterios l={l} q={q} atualizado={atualizado} />
    </section>
  )
}
/** Cada ministério numa linha: quem comanda, partido e desde quando. */
export function TabelaMinisterios({ l, q, atualizado }: { l?: Ministerio[]; q: string; atualizado?: string }) {
  const [n, setN] = useState(12)
  return (
    <>
      {!l ? <Carregando /> : (
        <Table aria-label={t('Ministros', 'Ministers')}>
          <TableHeader className="max-sm:sr-only">
            <TableRow><TableHead>{t('Ministério', 'Ministry')}</TableHead><TableHead>{t('Quem comanda', 'Who heads it')}</TableHead><TableHead className="max-sm:hidden">{t('Partido', 'Party')}</TableHead><TableHead className="max-sm:hidden">{t('Desde', 'Since')}</TableHead></TableRow>
          </TableHeader>
          <TableBody>
            {l.slice(0, q ? 99 : n).map((m) => (
              <TableRow key={m.id} className="relative max-sm:grid max-sm:py-2">
                <TableCell className="text-[0.9375rem] whitespace-normal max-sm:order-2 max-sm:py-0 max-sm:text-sm max-sm:text-muted-foreground">{campo(m.ministerio, m.ministerio_en)}</TableCell>
                <TableCell className="py-3 whitespace-normal max-sm:py-0"><LinkPessoa p={comoGente(m)} className="linha-inteira text-[0.9375rem] font-medium" /></TableCell>
                <TableCell className="max-sm:hidden">{m.partido ? partido(m.partido) : <span className="text-muted-foreground">{t('sem partido informado', 'no party on record')}</span>}</TableCell>
                <TableCell className="text-muted-foreground max-sm:hidden">{dataLonga(m.desde)}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}
      {l && !q && <div className="mt-4"><Mais resta={l.length - n} passo={99} mais={() => setN(99)} /></div>}
      {l && <Fonte de={l.flatMap((m) => listaFontes(m.fonte)).slice(0, 12)} atualizado={atualizado} className="mt-4 block" />}
    </>
  )
}

export function Governo2({ d }: { d: Brasil }) {
  const { lista, erro } = d.governo
  if (erro) return <div className="p-6"><Falhou erro={erro} /></div>
  return (
    <>
      <Palco className="pt-2">
        <div className="grid grid-cols-2 items-end gap-4 md:grid-cols-[1fr_1.15fr_1fr] md:gap-6">
          <Cena3d nome="palacio" escala={1.15} className="hidden h-72 md:order-2 md:block" />
          {(lista ?? []).map((p, i) => (
            <div key={p.nome} className={cn('group relative text-center', i ? 'md:order-3' : 'md:order-1')}>
              <Foto p={p} className="mx-auto aspect-[4/5] w-full max-w-60 rounded-[2rem] bg-palco-2 text-palco-texto transition-[scale] duration-200 group-hover:scale-[1.02]" />
              <p className="mt-3 text-sm font-bold text-destaque">{p.cargo}</p>
              <LinkPessoa p={p} className={cn('text-xl leading-tight font-extrabold focus-visible:ring-destaque md:text-3xl', p.id && 'linha-inteira')} />
              <p className="text-palco-suave">{partido(p.partido)}</p>
              <p className="text-sm text-palco-suave">{depois(p, d)}</p>
            </div>
          ))}
          {!lista && <div className="h-96" />}
        </div>
      </Palco>
      <div className="mx-auto max-w-6xl px-4 pt-6 md:px-6">
        <Origem l={d.governo} className="mt-0" />
        {!d.passado && <Ministerios2 />}
      </div>
    </>
  )
}
function Ministerios2() {
  const { l, erro, q, setQ, total, atualizado } = useMinisterios()
  const [tudo, setTudo] = useState(false)
  if (erro) return <Falhou erro={erro} />
  return (
    <section aria-labelledby="ministros" className="mt-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 id="ministros" className="text-2xl font-extrabold">{t(`${total ?? ''} ministros, cada um com um assunto`, `${total ?? ''} ministers, one subject each`)}</h2>
        <CampoTexto className="rounded-full bg-card sm:w-64" valor={q} muda={setQ} rotulo={buscaMin()} />
      </div>
      {!l ? <Carregando /> : (
        <ul className="mt-5 grid gap-x-6 sm:grid-cols-2 lg:grid-cols-3">
          {l.slice(0, q || tudo ? 99 : 12).map((m) => (
            <li key={m.id} className="relative border-t-2 py-3 hover:border-primary">
              <p className="text-lg leading-snug font-extrabold text-balance">{campo(m.ministerio, m.ministerio_en)}</p>
              <p className="mt-0.5"><LinkPessoa p={comoGente(m)} className="linha-inteira" /> <span className="text-muted-foreground">{partido(m.partido)}</span></p>
            </li>
          ))}
        </ul>
      )}
      {l && !q && !tudo && <div className="mt-5"><Mais resta={l.length - 12} passo={99} mais={() => setTudo(true)} /></div>}
      {l && <Fonte de={l.flatMap((m) => listaFontes(m.fonte)).slice(0, 12)} atualizado={atualizado} className="mt-5 block" />}
    </section>
  )
}

/** Layout 3: os dois rostos grandes e o palácio em cima; os ministros na tabela logo embaixo. */
export function Governo3({ d }: { d: Brasil }) {
  const { lista, erro } = d.governo
  if (erro) return <Folha><Falhou erro={erro} /></Folha>
  return (
    <>
      <Palco className="pt-4 pb-5 md:pt-5">
        <div className="grid min-h-72 grid-cols-2 items-center gap-4 md:min-h-60 lg:grid-cols-[1fr_19rem_1fr] lg:gap-6">
          <Cena3d nome="palacio" escala={0.8} className="hidden h-56 lg:order-2 lg:block" />
          {(lista ?? []).map((p, i) => (
            <div key={p.nome} className={cn('group relative flex flex-col gap-x-5 gap-y-2.5 md:flex-row md:items-center', i ? 'lg:order-3' : 'lg:order-1')}>
              <Foto p={p} className="aspect-square w-full rounded-xl bg-palco-2 text-palco-texto transition-[scale] duration-200 group-hover:scale-[1.02] md:aspect-[4/5] md:w-48" />
              <div className="min-w-0">
                <p className="text-sm font-bold text-palco-suave">{p.cargo}</p>
                <LinkPessoa p={p} className={cn('text-xl leading-tight font-extrabold focus-visible:ring-destaque md:text-2xl', p.id && 'linha-inteira')} />
                <p>{partido(p.partido)}</p>
                <p className="text-sm text-palco-suave">{depois(p, d)}</p>
              </div>
            </div>
          ))}
        </div>
      </Palco>
      <Folha className="pt-4 md:pt-4">
        <Origem l={d.governo} className="mt-0 [&+section]:mt-5" />
        {!d.passado && <Ministerios1 />}
      </Folha>
    </>
  )
}
