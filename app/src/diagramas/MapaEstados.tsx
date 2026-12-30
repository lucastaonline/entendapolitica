import { useRef, useState, type KeyboardEvent } from 'react'
import { Link } from 'react-router'
import { cn } from 'cn'
import { useDados } from '@/lib/dados'
import { REGIOES } from '@/lib/estado'
import { nomeUf } from '@/lib/formato'
import { t } from '@/lib/idioma'
import type { Fonte } from '@/lib/tipos'
import { url, useMonta } from '@/lib/urls'

export type Malha = { fonte: Fonte; largura: number; altura: number; ufs: Record<string, { d: string; x: number; y: number; selo?: { x: number; y: number } }> }
export const TOM: Record<string, string> = { n: 'var(--uf-1)', ne: 'var(--uf-2)', co: 'var(--uf-3)', se: 'var(--uf-1)', s: 'var(--uf-2)' }
const LADO: Record<string, [number, number]> = { ArrowRight: [1, 0], ArrowLeft: [-1, 0], ArrowDown: [0, 1], ArrowUp: [0, -1] }
const ORDEM = REGIOES.flatMap((r) => r.ufs.map((uf) => ({ uf, r })))

/** O mapa como peças de um quebra-cabeça: cada estado é um link, sobe quando apontado, e as setas do teclado andam entre os vizinhos. */
export function MapaEstados({ className }: { className?: string }) {
  const { dado: m } = useDados<Malha>('mapa-brasil.json')
  const [em, setEm] = useState('')
  const monta = useMonta()
  const svg = useRef<SVGSVGElement>(null)
  const vai = (uf: string) => svg.current?.querySelector<SVGAElement>(`[data-uf="${uf}"]`)?.focus()
  const anda = (ev: KeyboardEvent, uf: string) => {
    if (!m) return
    if (ev.key === 'Home' || ev.key === 'End') {
      ev.preventDefault()
      return vai(ev.key === 'Home' ? ORDEM[0].uf : ORDEM.at(-1)!.uf)
    }
    const lado = LADO[ev.key]
    if (!lado) return
    ev.preventDefault()
    const [dx, dy] = lado
    const de = m.ufs[uf]
    let melhor = ''
    let custo = Infinity
    for (const [k, v] of Object.entries(m.ufs)) {
      const [vx, vy] = [v.x - de.x, v.y - de.y]
      const frente = vx * dx + vy * dy
      const c = frente + Math.abs(vx * dy - vy * dx) * 2.2
      if (k !== uf && frente > 0 && c < custo) [melhor, custo] = [k, c]
    }
    if (melhor) vai(melhor)
  }
  const atual = ORDEM.find((x) => x.uf === em)
  return (
    <div className={className}>
      <svg ref={svg} viewBox="0 0 1000 928" role="group" aria-label={t('Mapa do Brasil: escolha um estado', 'Map of Brazil: choose a state')} className="mapa-ufs block aspect-[1000/928] h-auto w-full overflow-visible">
        {m && <g aria-hidden="true">{ORDEM.map(({ uf }) => <path key={uf} d={m.ufs[uf].d} transform="translate(0 16)" fill="var(--uf-lado)" stroke="var(--uf-lado)" />)}</g>}
        {m && ORDEM.map(({ uf, r }) => (
          <Link
            key={uf} to={monta(url.estado(uf))} data-uf={uf} data-em={em === uf || undefined} aria-label={`${nomeUf(uf)}, ${uf}, ${t('região', 'region')} ${r.nome()}`}
            onKeyDown={(ev: KeyboardEvent) => anda(ev, uf)} onFocus={() => setEm(uf)} onBlur={() => setEm('')} onPointerEnter={() => setEm(uf)} onPointerLeave={() => setEm('')}
          >
            <path d={m.ufs[uf].d} fill={TOM[r.id]} className="uf-peca" />
          </Link>
        ))}
        {/* o apontado, por cima dos vizinhos */}
        {m && em && (
          <g aria-hidden="true" className="uf-alto">
            <path d={m.ufs[em].d} fill="var(--uf-lado)" />
            <path d={m.ufs[em].d} fill="var(--destaque)" className="uf-sobe" />
          </g>
        )}
        {m && ORDEM.map(({ uf, r }) => {
          const e = m.ufs[uf]
          const sigla = (x: number, y: number) => <text x={x} y={y} dy=".35em" textAnchor="middle" className={cn('uf-sigla', em === uf && !e.selo && 'uf-sobe')}>{uf}</text>
          if (!e.selo) return <g key={uf} aria-hidden="true" className="pointer-events-none">{sigla(e.x, e.y)}</g>
          return (
            <Link key={uf} to={monta(url.estado(uf))} tabIndex={-1} aria-hidden="true" className="uf-selo" onPointerEnter={() => setEm(uf)} onPointerLeave={() => setEm('')}>
              <path d={`M${e.x} ${e.y}L${e.selo.x} ${e.selo.y}`} />
              <circle cx={e.x} cy={e.y} r="4.5" />
              <rect x={e.selo.x - 36} y={e.selo.y - 18} width="72" height="36" rx="10" fill={em === uf ? 'var(--destaque)' : TOM[r.id]} />
              {sigla(e.selo.x, e.selo.y)}
            </Link>
          )
        })}
      </svg>
      <p aria-hidden="true" className="mt-1 min-h-6 text-center font-bold">
        {atual ? <>{nomeUf(em)} <span className="font-normal text-palco-suave">{t('região', 'region:')} {atual.r.nome()}</span></> : <span className="font-normal text-palco-suave">{t('Toque ou clique no seu estado', 'Tap or click your state')}</span>}
      </p>
    </div>
  )
}
