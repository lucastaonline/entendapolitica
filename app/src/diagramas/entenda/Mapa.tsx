import { useMemo, useSyncExternalStore, type CSSProperties } from 'react'
import { cn } from 'cn'
import { Link, useNavigate } from 'react-router'
import { Check } from 'lucide-react'
import { t } from '@/lib/idioma'
import { C, caixa, laje, lin, type P3 } from '../iso'
import { congresso, folhaLei, tribunal, votantes } from '../modelosPoderes'
import { andares, arvores, megafone, pulpitos, roda, tresPoderes, urnaBoletim } from './pecasEntenda'
import '../diagramas.css'
import './entenda.css'

const DESENHO = [roda, tresPoderes, () => andares(), pulpitos, congresso, folhaLei, votantes, tribunal, megafone, urnaBoletim]
const VISTA = { x: -37, y: -34, w: 74, h: 82 }
type Plano = { p: number; lugares: readonly (readonly [number, number])[]; margem: { x: number; cima: number; baixo: number } }
// cada lugar é (coluna, fileira) numa grade em losango: vizinhos no caminho dividem um lado
const LARGO: Plano = { p: 72, lugares: [[0, 0], [1, 1], [2, 0], [3, 1], [4, 0], [5, 1], [4, 2], [3, 3], [2, 2], [1, 3]], margem: { x: 66, cima: 66, baixo: 68 } }
const ALTO: Plano = { p: 74, lugares: Array.from({ length: 10 }, (_, i) => [i % 2, i] as const), margem: { x: 46, cima: 44, baixo: 66 } }

const telaLarga = () => matchMedia('(min-width: 720px)')
const useLargo = () => useSyncExternalStore((f) => { const m = telaLarga(); m.addEventListener('change', f); return () => m.removeEventListener('change', f) }, () => telaLarga().matches)

function chao({ p, lugares }: Plano) {
  const centro = lugares.map(([dd, s]) => [((s + dd) / 2) * p, ((s - dd) / 2) * p] as const)
  const ordem = [...centro].sort((a, b) => a[0] + a[1] - b[0] - b[1])
  let s = ordem.map(([x, y]) => caixa(x - p / 2 - 5, y - p / 2 - 5, -20, p + 10, p + 10, 7, C.areia)).join('')
  s += ordem.map(([x, y]) => caixa(x - p / 2, y - p / 2, -13, p, p, 9, C.folha)).join('')
  const linha = centro.map(([x, y]) => [x, y, -4] as P3)
  s += lin(linha, C.grafite[2], 17) + lin(linha, C.grafite[0], 15)
  s += centro.slice(1).map(([x, y], i) => {
    const [a, b] = centro[i]
    const [ux, uy] = [(x - a) / p, (y - b) / p]
    // setinhas amarelas no trecho que aparece entre um lugar e outro
    return [-10, -3.5, 3.5, 10].map((k) => {
      const [mx, my] = [(a + x) / 2 + ux * k, (b + y) / 2 + uy * k]
      return lin([[mx - ux * 2 + uy * 3, my - uy * 2 + ux * 3, -3.9], [mx + ux * 1.4, my + uy * 1.4, -3.9], [mx - ux * 2 - uy * 3, my - uy * 2 - ux * 3, -3.9]], '#ffd84d', 2)
    }).join('')
  }).join('')
  s += ordem.map(([x, y], i) => `<g>${arvores([[x - 27, y - 27, 0.62], ...(i % 2 ? [[x + 27, y - 27, 0.5] as const] : [[x - 27, y + 27, 0.5] as const])].map(([a, b, k]) => [a - 4, b - 4, k] as const))}</g>`).join('')
  return s
}

export type Lugar = { n: number; nome: string; curto: string; para: string; feito: boolean; proximo: boolean; comeca: boolean }
/** O desenho grande: dez lugares que se tocam em qualquer ordem, ligados pela estrada na ordem sugerida. */
export function Mapa({ lugares, className }: { lugares: Lugar[]; className?: string }) {
  const largo = useLargo()
  const plano = largo ? LARGO : ALTO
  const vai = useNavigate()
  const { base, caixaVista, canto } = useMemo(() => {
    const { p, lugares: l, margem: m } = plano
    const xs = l.map(([dd]) => dd * p * 0.866)
    const ys = l.map(([, s]) => (s * p) / 2)
    const v = { x: Math.min(...xs) - m.x, y: Math.min(...ys) - m.cima, w: Math.max(...xs) - Math.min(...xs) + m.x * 2, h: Math.max(...ys) - Math.min(...ys) + m.cima + m.baixo }
    return { base: { __html: chao(plano) }, caixaVista: v, canto: l.map((_, i) => [xs[i] - v.x, ys[i] - 20 - v.y] as const) }
  }, [plano])
  const { w, h } = caixaVista
  const pos = (i: number, dx: number, dy: number): CSSProperties => ({ left: `${((canto[i][0] + dx) / w) * 100}%`, top: `${((canto[i][1] + dy) / h) * 100}%` })
  // quem está mais na frente é desenhado por último, mas a ordem de leitura continua de 1 a 10
  return (
    <div className={cn('relative isolate w-full', className)} style={{ aspectRatio: `${w} / ${h}` }}>
      <svg aria-hidden="true" viewBox={`${caixaVista.x} ${caixaVista.y} ${w} ${h}`} className="absolute inset-0 size-full overflow-visible" dangerouslySetInnerHTML={base} />
      <ol aria-label={t('Mapa com as 10 paradas', 'Map with the 10 stops')} className="absolute inset-0">
        {lugares.map((l, i) => (
          <li key={l.n} className="sobe pointer-events-none absolute" style={{ ...pos(i, VISTA.x, VISTA.y), width: `${(VISTA.w / w) * 100}%`, aspectRatio: `${VISTA.w} / ${VISTA.h}`, animationDelay: `${i * 45}ms`, zIndex: Math.round(canto[i][1]) }}>
            <Link id={`lugar-${l.n}`} to={l.para} state={{ topo: true }} aria-label={frase(l)} className={cn('bloco bloco-solto absolute inset-0 outline-none', l.proximo && 'lugar-proximo')}>
              <Terreno desenho={DESENHO[i]} />
            </Link>
          </li>
        ))}
      </ol>
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-1000">
        {lugares.map((l, i) => (
          <span key={l.n} onClick={() => vai(l.para, { state: { topo: true } })} style={pos(i, 0, 47)} className="pointer-events-auto absolute flex -translate-x-1/2 -translate-y-full cursor-pointer flex-col items-center">
            {l.proximo && <span className="mb-1 rounded-full bg-destaque px-2 py-0.5 text-xs font-extrabold whitespace-nowrap text-destaque-texto shadow-md md:text-sm">{l.comeca ? t('Comece aqui', 'Start here') : t('Continue aqui', 'Continue here')}</span>}
            <span className={cn('bloco-nome flex items-center gap-1.5 rounded-full py-1 pr-2.5 pl-1 text-xs leading-tight font-bold whitespace-nowrap md:text-[0.9375rem]', l.proximo && 'bloco-nome-aberto')}>
              <Bola n={l.n} feito={l.feito} proximo={l.proximo} />
              {l.curto}
            </span>
          </span>
        ))}
      </div>
    </div>
  )
}
const frase = (l: Lugar) => `${t('Parada', 'Stop')} ${l.n}: ${l.nome}.${l.feito ? t(' Você já fez.', ' Already done.') : l.proximo ? t(' Próxima sugestão.', ' Suggested next.') : ''}`

/** O número da parada. Feita: branco com o sinal de certo, nunca só a cor. */
export const Bola = ({ n, feito, proximo, className }: { n: number; feito: boolean; proximo?: boolean; className?: string }) => (
  <span aria-hidden="true" className={cn('grid h-6 min-w-6 shrink-0 grid-flow-col place-items-center rounded-full px-1 text-sm font-extrabold tabular-nums', feito ? 'gap-0.5 bg-[#d9f2dc] px-1.5 text-[#17502a]' : proximo ? 'bg-destaque-texto text-destaque' : 'bg-destaque text-destaque-texto', className)}>
    {n}{feito && <Check className="size-3.5 stroke-[3.5]" />}
  </span>
)
function Terreno({ desenho }: { desenho: () => string }) {
  const html = useMemo(() => ({ __html: laje(40, 40, 4) + desenho() }), [desenho])
  return (
    <svg aria-hidden="true" viewBox={`${VISTA.x} ${VISTA.y} ${VISTA.w} ${VISTA.h}`} className="absolute inset-0 size-full overflow-visible">
      <g className="bloco-peca" dangerouslySetInnerHTML={html} />
      <polygon points="-34,20 0,44 34,20 24,-6 0,-22 -24,-6" className="pointer-events-auto cursor-pointer fill-transparent" />
    </svg>
  )
}