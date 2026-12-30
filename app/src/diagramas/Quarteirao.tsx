import { useMemo, useState, type CSSProperties, type ReactNode } from 'react'
import { cn } from 'cn'
import { Fonte } from '@/componentes/basico'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import type { Fonte as TipoFonte } from '@/lib/tipos'
import { C, caixa, laje, lin, pol } from './iso'
import './diagramas.css'

/** Um lugar do quarteirão: um prédio, uma praça... ou um terreno vazio, quando aquilo não existe ali. */
export type Lote = { id: string; nome: string; titulo: string; lugar: readonly [number, number]; desenho?(): string; jeito?: 'outro' | 'vazio'; selo?: string; corpo: ReactNode; fontes?: TipoFonte[] }

const RUA = 12
const PASSO = 40 + RUA
const VISTA = { x: -37, y: -34, w: 74, h: 82 }

const chao = (n: number) => {
  const lado = n * PASSO - RUA
  let s = caixa(-6, -6, -11, lado + 12, lado + 12, 7, C.laje) + pol([[-4, -4, -4], [lado + 4, -4, -4], [lado + 4, lado + 4, -4], [-4, lado + 4, -4]], C.grafite[0])
  for (let i = 1; i < n; i++) for (let k = 2; k < lado; k += 9) {
    const r = i * PASSO - RUA / 2
    s += lin([[r, k, -4], [r, k + 4, -4]], '#fff', 0.8) + lin([[k, r, -4], [k + 4, r, -4]], '#fff', 0.8)
  }
  return s
}
const terreno = () => '<path d="M0 0L34.640 20 0 40-34.640 20z" fill="#fff" fill-opacity=".1" stroke="#fff" stroke-width="1.400" stroke-dasharray="4 3"/>'

/** n × n lotes com ruas no meio. Cada lote é um botão que se levanta e explica o que é. */
export function Quarteirao({ n, lotes, rotulo, className }: { n: 2 | 3; lotes: Lote[]; rotulo: string; className?: string }) {
  const [aberto, abre] = useState('')
  const base = useMemo(() => ({ __html: chao(n) }), [n])
  const meia = Math.ceil((n * PASSO - RUA + 12) * 0.866) + 1
  const cx = { x: -meia, y: n === 3 ? -22 : -30, w: meia * 2, h: n === 3 ? 180 : 136 }
  const canto = ([a, b]: Lote['lugar']) => [(a - b) * PASSO * 0.866 - cx.x, ((a + b) * PASSO) / 2 - cx.y]
  return (
    <ul aria-label={rotulo} className={cn('relative w-full', className)} style={{ aspectRatio: `${cx.w} / ${cx.h}` }}>
      <li aria-hidden="true" className="absolute inset-0"><svg viewBox={`${cx.x} ${cx.y} ${cx.w} ${cx.h}`} className="size-full overflow-visible" dangerouslySetInnerHTML={base} /></li>
      {lotes.map((p, i) => {
        const [x, y] = canto(p.lugar)
        const onde: CSSProperties = { left: `${((x + VISTA.x) / cx.w) * 100}%`, top: `${((y + VISTA.y) / cx.h) * 100}%`, width: `${(VISTA.w / cx.w) * 100}%`, aspectRatio: `${VISTA.w} / ${VISTA.h}`, animationDelay: `${i * 45}ms` }
        return <Bloco key={p.id} p={p} onde={onde} aberto={aberto === p.id} abre={(v) => abre(v ? p.id : '')} />
      })}
      {/* os nomes ficam por cima de tudo: o prédio da frente não pode esconder o nome do de trás */}
      <li aria-hidden="true" className="pointer-events-none absolute inset-0">
        {lotes.map((p) => {
          const [x, y] = canto(p.lugar)
          return (
            <span
              key={p.id} onClick={() => abre(p.id)} style={{ left: `${(x / cx.w) * 100}%`, top: `${((y + 45) / cx.h) * 100}%` }}
              className={cn('bloco-nome pointer-events-auto absolute -translate-x-1/2 -translate-y-full cursor-pointer rounded-md px-1.5 py-0.5 text-center text-xs leading-tight font-bold whitespace-nowrap md:text-sm', aberto === p.id && 'bloco-nome-aberto')}
            >
              {p.nome}
            </span>
          )
        })}
      </li>
    </ul>
  )
}

function Bloco({ p, onde, aberto, abre }: { p: Lote; onde: CSSProperties; aberto: boolean; abre(v: boolean): void }) {
  const { desenho, jeito } = p
  const html = useMemo(() => ({ __html: jeito === 'vazio' ? terreno() : laje(40, 40, 4) + (desenho?.() ?? '') }), [desenho, jeito])
  return (
    <li className="sobe pointer-events-none absolute" style={onde}>
      <Popover open={aberto} onOpenChange={abre}>
        <PopoverTrigger aria-label={p.titulo.replace(/:$/, '')} className={cn('bloco bloco-solto absolute inset-0 outline-none', jeito === 'outro' && 'bloco-outro')}>
          <svg aria-hidden="true" viewBox={`${VISTA.x} ${VISTA.y} ${VISTA.w} ${VISTA.h}`} className="absolute inset-0 size-full overflow-visible">
            <g className="bloco-peca" dangerouslySetInnerHTML={html} />
            <polygon points={jeito === 'vazio' ? '-34,20 0,44 34,20 0,0' : '-34,20 0,44 34,20 24,-6 0,-22 -24,-6'} className="pointer-events-auto cursor-pointer fill-transparent" />
          </svg>
        </PopoverTrigger>
        <PopoverContent collisionPadding={12} sideOffset={6} aria-label={p.titulo} className="block w-80 max-w-[calc(100vw-1.5rem)] p-4 text-[0.9375rem] leading-snug">
          <p className="text-base leading-tight font-extrabold">{p.titulo}</p>
          {p.selo && <p className="mt-1.5"><span className="rounded bg-muted px-1.5 py-0.5 text-sm font-bold">{p.selo}</span></p>}
          <div className="mt-2 space-y-2">{p.corpo}</div>
          {p.fontes && <Fonte de={p.fontes} className="mt-2 block" />}
        </PopoverContent>
      </Popover>
    </li>
  )
}
