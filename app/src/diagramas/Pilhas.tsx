import { useMemo } from 'react'
import { cn } from 'cn'
import { num } from '@/lib/formato'
import { t } from '@/lib/idioma'
import { COR, nomeVoto, type Cat } from '@/lib/votos'
import { caixa, lin, pol, type Cor, type P3 } from './iso'
import { Iso } from './pecas'

export type Parte = { cat: Cat; n: number }
/** O mesmo tom nas três faces do cubo: a luz vem sempre do mesmo lado. */
const tons = (cat: Cat): Cor => [`color-mix(in oklab, ${COR[cat]} 72%, white)`, COR[cat], `color-mix(in oklab, ${COR[cat]} 80%, black)`]

const LADO = 30
/** Uma torre em que cada cubo é um voto. A placa amarela marca de quantos cubos ela precisa. */
export function torre(partes: Parte[], a: number, minimo?: number) {
  const u = LADO / a
  const total = partes.reduce((s, p) => s + p.n, 0)
  const ordem = Array.from({ length: a * a }, (_, i) => [i % a, Math.floor(i / a)] as const).sort((p, q) => p[0] + p[1] - q[0] - q[1] || p[1] - q[1])
  const onde = new Map(ordem.map(([x, y], i) => [x + ',' + y, i]))
  const tem = (x: number, y: number, z: number) => x < a && y < a && z * a * a + onde.get(x + ',' + y)! < total
  const fim: number[] = []
  partes.reduce((s, p) => (fim.push(s + p.n), s + p.n), 0)
  const cores = partes.map((p) => tons(p.cat))
  let s = ''
  for (let i = 0; i < total; i++) {
    const [x, y] = ordem[i % (a * a)]
    const z = Math.floor(i / (a * a))
    if (tem(x + 1, y, z) && tem(x, y + 1, z) && tem(x, y, z + 1)) continue
    s += caixa(x * u, y * u, z * u, u - 0.45, u - 0.45, u - 0.45, cores[fim.findIndex((f) => i < f)])
  }
  if (!minimo) return s
  const h = (minimo / (a * a)) * u
  const alto = (total / (a * a)) * u
  const [i, f] = [-4.5, LADO + 4]
  const placa = (l: P3[], op: number) => pol(l, 'var(--linha-votos)', ` fill-opacity="${op}"`)
  const borda = (l: P3[]) => lin(l, 'var(--linha-votos)', 1.5)
  const tras = placa([[i, i, h], [f, i, h], [f, f, h], [i, f, h]], 0.3) + borda([[i, f, h], [i, i, h], [f, i, h]])
  const frente = borda([[i, f, h], [f, f, h], [f, i, h]])
  if (alto <= h) return s + tras + frente
  return tras + s + placa([[i, LADO, h], [LADO, LADO, h], [LADO, i, h], [f, i, h], [f, f, h], [i, f, h]], 0.55) + frente
}
export const alturaTorre = (n: number, a: number) => (Math.ceil(n / (a * a)) * LADO) / a
/** Na Câmara cada andar tem 25 cubos; no Senado, 9: assim as duas torres cheias têm quase a mesma altura. */
export const lado = (total: number) => (total > 120 ? 5 : total > 40 ? 3 : 2)

/** As torres de uma votação, lado a lado e na mesma escala. */
export function Pilhas({ partes, total, minimo, toca, ligado, className, largura = 'w-20 md:w-24' }: { partes: Parte[]; total: number; minimo?: number; toca?(c: Cat): void; ligado?: Cat | ''; className?: string; largura?: string }) {
  const a = lado(total)
  const alto = Math.max(alturaTorre(Math.max(...partes.map((p) => p.n)), a), minimo ? (minimo / (a * a)) * (LADO / a) + 6 : 0)
  return (
    <ul className={cn('flex flex-wrap items-end justify-center gap-x-2 gap-y-3', className)}>
      {partes.map((p, i) => <li key={p.cat} className={cn('min-w-0', largura)}><Torre p={p} a={a} alto={alto} minimo={p.cat === 'Sim' ? minimo : undefined} toca={toca} ligado={ligado} atraso={i * 90} /></li>)}
    </ul>
  )
}
function Torre({ p, a, alto, minimo, toca, ligado, atraso }: { p: Parte; a: number; alto: number; minimo?: number; toca?(c: Cat): void; ligado?: Cat | ''; atraso: number }) {
  const svg = useMemo(() => torre([p], a, minimo), [p, a, minimo])
  const dentro = (
    <>
      <Iso svg={svg} caixa={`-31 ${-alto - 3} 62 ${alto + 38}`} className="bloco-peca sobe" style={{ animationDelay: atraso + 'ms' }} />
      <span className="mt-1 block text-xl leading-none font-extrabold tabular-nums">{num(p.n)}</span>
      <span className={cn('mt-0.5 block text-sm leading-tight max-[22.5rem]:-mx-1.5 max-[22.5rem]:text-[0.8125rem]', toca && 'underline decoration-current/40 underline-offset-3')}>{nomeVoto(p.cat)}</span>
    </>
  )
  if (!toca) return <p className="text-center">{dentro}</p>
  return (
    <button type="button" aria-pressed={ligado === p.cat} onClick={() => toca(p.cat)} className={cn('bloco w-full rounded-lg pb-1 text-center transition-opacity outline-none focus-visible:ring-3 focus-visible:ring-ring/60', ligado && ligado !== p.cat && 'opacity-45')}>
      {dentro}
    </button>
  )
}
export const legendaMinimo = (minimo: number) => (
  <span className="inline-flex items-center gap-1.5"><span aria-hidden="true" className="h-2 w-5 -skew-x-12 rounded-xs border-2 border-(--linha-votos) bg-(--linha-votos)/40" />{t(`A placa marca os ${num(minimo)} votos “Sim” que eram precisos.`, `The plate marks the ${num(minimo)} “Yes” votes that were needed.`)}</span>
)
