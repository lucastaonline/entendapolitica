import { useMemo, useRef, useState, type KeyboardEvent, type PointerEvent, type ReactNode } from 'react'
import { cn } from 'cn'
import { nomeUf, norm, partido } from '@/lib/formato'
import { plenario } from '@/lib/hemiciclo'
import { t } from '@/lib/idioma'
import { useSite } from '@/lib/contexto'
import { useVer } from '@/lib/urls'
import type { Gente } from '@/lib/tipos'
import { Foto, LinkPessoa } from './basico'

type Cadeira = { p?: Gente; tom: number; cor?: string }
export const linhaPessoa = (p: Gente, uf = true) => [partido(p.partido), uf && nomeUf(p.uf)].filter(Boolean).join(' · ')

/**
 * Layout 2: cada cadeira é uma pessoa. O lugar não é onde ela senta nem quer dizer esquerda ou direita: os partidos vão em
 * ordem alfabética, em dois tons que só separam um do outro. Amarelo = o que está escolhido.
 */
export function Hemiciclo({ pessoas, vagas = 0, acesos, cor, rostos, centro, rotulo, linhas, dentro, mostraUf = true, comeca, enxuto, className }: {
  pessoas: Gente[]; vagas?: number; acesos?: Set<Gente> | null; cor?: (p: Gente) => string; rostos?: boolean; centro: ReactNode; rotulo: string
  linhas?: number; dentro?: number; mostraUf?: boolean; comeca?: number; className?: string
  /** Só o nome no centro, sem o rosto grande: para plenários pequenos, em que ele não cabe. */
  enxuto?: boolean
}) {
  const cadeiras = useMemo<Cadeira[]>(() => {
    const l = cor
      ? pessoas
      : pessoas.slice().sort((a, b) => norm(a.partido).localeCompare(norm(b.partido)) || norm(a.nome).localeCompare(norm(b.nome)))
    let tom = 0
    return [
      ...l.map((p, i) => {
        if (i && p.partido !== l[i - 1].partido) tom = 1 - tom
        return { p, tom, cor: cor?.(p) }
      }),
      ...Array.from({ length: vagas }, () => ({ tom: 0 })),
    ]
  }, [pessoas, vagas, cor])
  const desenho = useMemo(() => plenario(cadeiras.length, { linhas, dentro }), [cadeiras.length, linhas, dentro])
  const { abre } = useVer()
  const deitado = useSite().layout === 3 && linhas !== 1
  const caixa = useRef<HTMLDivElement>(null)
  const [sel, setSel] = useState<number | null>(comeca ?? null)
  const [mexeu, setMexeu] = useState(false)
  const atual = sel !== null ? cadeiras[sel] : undefined
  const pessoa = atual?.p && (mexeu || !acesos) ? atual.p : undefined

  const perto = (e: PointerEvent) => {
    const r = caixa.current!.getBoundingClientRect()
    const x = ((e.clientX - r.left) / r.width) * 100
    const y = ((e.clientY - r.top) / r.height) * 100
    let melhor = -1
    let d = (desenho.tam * 1.4) ** 2
    desenho.assentos.forEach((a, i) => {
      const k = (a.x - x) ** 2 + ((a.y - y) / desenho.proporcao) ** 2
      if (k < d) {
        d = k
        melhor = i
      }
    })
    return melhor
  }
  const vai = (i: number) => {
    setMexeu(true)
    setSel(i)
  }
  const aponta = (e: PointerEvent) => {
    const i = perto(e)
    if (i >= 0 && i !== sel) vai(i)
    else if (i >= 0) setMexeu(true)
    return i
  }
  const tecla = (e: KeyboardEvent) => {
    const ultimo = cadeiras.length - 1
    const i = sel ?? -1
    const novo = { ArrowRight: i + 1, ArrowUp: i + 1, ArrowLeft: i - 1, ArrowDown: i - 1, PageUp: i + 10, PageDown: i - 10, Home: 0, End: ultimo }[e.key]
    if (novo !== undefined) {
      e.preventDefault()
      vai(Math.max(0, Math.min(ultimo, novo)))
    } else if (e.key === 'Enter' && atual?.p?.id) {
      e.preventDefault()
      abre(atual.p.id)
    }
  }
  return (
    <div className={cn('relative', className)}>
      <div
        ref={caixa}
        role="slider"
        tabIndex={0}
        aria-label={`${rotulo}. ${t('Use as setas para passar de pessoa em pessoa e Enter para abrir.', 'Use the arrow keys to move from person to person and Enter to open.')}`}
        aria-valuemin={1}
        aria-valuemax={cadeiras.length}
        aria-valuenow={(sel ?? 0) + 1}
        aria-valuetext={atual?.p ? `${atual.p.nome}, ${linhaPessoa(atual.p, mostraUf)}` : t('Cadeira vazia', 'Vacant seat')}
        onKeyDown={tecla}
        onPointerMove={(e) => (e.pointerType === 'mouse' || e.buttons) && aponta(e)}
        onPointerDown={(e) => {
          const i = aponta(e)
          e.currentTarget.dataset.toque = e.pointerType
          if (i < 0) e.currentTarget.dataset.toque = 'fora'
        }}
        onClick={(e) => {
          const id = e.currentTarget.dataset.toque === 'mouse' && sel !== null && cadeiras[sel].p?.id
          e.currentTarget.focus()
          if (id) abre(id)
        }}
        className="relative w-full cursor-pointer touch-pan-y rounded-t-[50%] outline-none focus-visible:ring-3 focus-visible:ring-destaque"
        style={{ aspectRatio: desenho.proporcao }}
      >
        {cadeiras.map((c, i) => {
          const a = desenho.assentos[i]
          const aceso = !!c.p && !!acesos?.has(c.p)
          const aqui = i === sel && mexeu
          return (
            <span
              key={i}
              className={cn(
                'absolute aspect-square -translate-1/2 rounded-full transition-[opacity,background-color,scale] duration-200',
                !c.p && 'border-2 border-dashed border-palco-suave',
                c.p && !c.cor && (aceso ? 'bg-destaque' : c.tom ? 'bg-assento-2' : 'bg-assento'),
                acesos && !aceso && 'opacity-30',
                aqui && 'z-10 scale-135 opacity-100 outline-2 outline-offset-1 outline-palco-texto',
              )}
              style={{ left: `${a.x}%`, top: `${a.y}%`, width: `${desenho.tam * 0.84}%`, background: c.cor }}
            >
              {rostos && c.p && <Foto p={c.p} className={cn('size-full rounded-full bg-palco-2 text-palco-texto', aceso && 'outline-3 outline-destaque')} />}
            </span>
          )
        })}
      </div>
      <div className={cn('grid place-items-center text-center', enxuto ? 'w-[42%]! pb-1' : deitado ? 'min-h-16 sm:min-h-28' : 'min-h-28', enxuto || linhas === 1 ? 'absolute bottom-0 left-1/2 w-[58%] -translate-x-1/2 sm:w-[34%]' : 'mx-auto mt-3 max-w-[19rem] sm:absolute sm:bottom-0 sm:left-1/2 sm:mt-0 sm:w-[34%] sm:-translate-x-1/2')}>
        {pessoa ? (
          <div className={cn('grid justify-items-center gap-1', deitado && !enxuto && 'max-sm:grid-cols-[auto_auto] max-sm:justify-items-start max-sm:gap-x-3 max-sm:gap-y-0 max-sm:text-left')}>
            {!enxuto && <Foto p={pessoa} className={cn('bg-palco-2 text-palco-texto', deitado ? 'size-14 rounded-xl max-sm:row-span-3' : cn('rounded-3xl', rostos ? 'size-16 lg:size-20' : 'size-20 lg:size-24'), deitado && !rostos && 'lg:size-16')} />}
            <LinkPessoa p={pessoa} className="mt-1 text-lg leading-tight font-extrabold underline decoration-current/30 underline-offset-4 focus-visible:ring-destaque lg:text-xl" />
            <p className="text-sm text-palco-suave">{linhaPessoa(pessoa, mostraUf)}</p>
            {!mexeu && comeca !== undefined && <p className="text-xs text-palco-suave">{t('sorteio: mexa nos pontos para ver outras', 'random pick: move over the dots to see others')}</p>}
          </div>
        ) : mexeu && atual && !atual.p ? (
          <p className="text-lg font-extrabold">{t('Cadeira vazia', 'Vacant seat')}</p>
        ) : (
          centro
        )}
      </div>
    </div>
  )
}
