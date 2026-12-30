import { useMemo, useState } from 'react'
import { cn } from 'cn'
import { Bloquinho } from '@/diagramas/entenda/Bloquinho'
import { plenario } from '@/lib/hemiciclo'
import { t } from '@/lib/idioma'
import type { De } from '../conteudo'
import { Legenda } from '../Especiais'
import { Texto } from '../Texto'

export default function VotosPrecisos({ s }: { s: De<'votos-precisos'> }) {
  const [qual, setQual] = useState<number>()
  const o = qual === undefined ? undefined : s.opcoes[qual]
  return (
    <>
      <p id="vp-rot" className="text-lg font-extrabold">{t('O que está sendo votado?', 'What is being voted on?')}</p>
      <div role="group" aria-labelledby="vp-rot" className="mt-3 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
        {s.opcoes.map((x, i) => (
          <button key={i} type="button" aria-pressed={i === qual} onClick={() => setQual(i)} className={cn('flex items-center gap-3 rounded-2xl p-2.5 text-left leading-tight font-bold outline-none focus-visible:ring-3 focus-visible:ring-destaque focus-visible:ring-offset-2 focus-visible:ring-offset-palco', i === qual ? 'bg-destaque text-destaque-texto' : 'bg-palco-2 hover:brightness-125')}>
            <Bloquinho ic={x.ic} i={i} className="w-12" /><Texto de={x.nome} />
          </button>
        ))}
      </div>
      <p role="status" className="mt-5 min-h-20 max-w-3xl text-lg leading-snug">{o ? <Texto de={o.explica} /> : t('Escolha uma opção acima.', 'Choose an option above.')}</p>
      <div className="mt-3 grid gap-x-10 gap-y-8 md:grid-cols-2">
        {s.casas.map((c, i) => <Casa key={i} c={c} v={o?.casas[i]} />)}
      </div>
      {o && (
        <p className="mt-5 flex flex-wrap gap-x-5 gap-y-1">
          <Legenda cor="var(--voto-sim)">{t('votos “sim” precisos', '“yes” votes needed')}</Legenda>
          {o.casas.some((c) => c.nao) && <Legenda cor="var(--voto-nao)">{t('votos “não”', '“no” votes')}</Legenda>}
          <Legenda>{t('os outros', 'the others')}</Legenda>
        </p>
      )}
    </>
  )
}
function Casa({ c, v }: { c: De<'votos-precisos'>['casas'][number]; v?: { sim: number; nao?: number; rot?: string } }) {
  const p = useMemo(() => plenario(Number(c.total)), [c.total])
  const alto = 100 / p.proporcao
  const sim = Number(v?.sim ?? 0)
  const nao = Number(v?.nao ?? 0)
  return (
    <div>
      <h3 className="text-center text-xl font-extrabold"><Texto de={c.nome} /></h3>
      <div className="relative mt-2">
        <svg aria-hidden="true" viewBox={`0 0 100 ${alto}`} className="block w-full">
          {p.assentos.map((a, k) => <circle key={k} cx={a.x} cy={(a.y * alto) / 100} r={p.tam * 0.42} style={{ transitionDelay: v ? `${(k / c.total) * 500}ms` : undefined }} className={cn('transition-[fill] duration-300', k < sim ? 'fill-(--voto-sim)' : k < sim + nao ? 'fill-(--voto-nao)' : 'fill-white/20')} />)}
        </svg>
        <p className="absolute inset-x-0 bottom-0 text-center"><b className="block text-4xl leading-none font-extrabold tabular-nums md:text-5xl">{v ? sim : c.total}</b></p>
      </div>
      <p className="mx-auto mt-2 min-h-12 max-w-80 text-center leading-snug">{v ? (v.rot ? <Texto de={v.rot} /> : t(`de ${c.total} ${c.quem}`, `out of ${c.total} ${c.quem}`)) : <Texto de={c.quem} />}</p>
    </div>
  )
}