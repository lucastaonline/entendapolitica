import { useEffect, useRef, useState } from 'react'
import { ArrowRight, Check, RotateCcw, X } from 'lucide-react'
import { cn } from 'cn'
import { Peca } from '@/diagramas/entenda/Bloquinho'
import { andares } from '@/diagramas/entenda/pecasEntenda'
import { laje } from '@/diagramas/iso'
import { prefeitura } from '@/diagramas/modelosCidade'
import { palacioEstado, palacioPlanalto } from '@/diagramas/modelosPoderes'
import { Iso } from '@/diagramas/pecas'
import { t } from '@/lib/idioma'
import type { De } from '../conteudo'
import { Texto } from '../Texto'
import { amarelo, claro } from './botoes'

type Quem = De<'quem-cuida'>['itens'][number]['quem']
const DESENHO: Record<Quem, string> = { pais: laje() + palacioPlanalto(), estado: laje() + palacioEstado(), cidade: laje() + prefeitura(), todos: laje() + andares() }
export default function QuemCuida({ s }: { s: De<'quem-cuida'> }) {
  const nomes: Record<Quem, string> = { pais: t('País', 'Country'), estado: t('Estado', 'State'), cidade: t('Cidade', 'City'), todos: t('Todos juntos', 'All together') }
  const opcoes = (['pais', 'estado', 'cidade', 'todos'] as const).filter((q) => q !== 'todos' || s.itens.some((i) => i.quem === 'todos'))
  const [aqui, setAqui] = useState(0)
  const [dadas, setDadas] = useState<Record<number, Quem>>({})
  const resposta = useRef<HTMLDivElement>(null)
  const topo = useRef<HTMLDivElement>(null)
  const foca = useRef<'resposta' | 'topo'>(null)
  useEffect(() => {
    const alvo = foca.current === 'resposta' ? resposta : foca.current === 'topo' ? topo : null
    foca.current = null
    alvo?.current?.focus({ preventScroll: true })
  }, [aqui, dadas])
  const item = s.itens[aqui]
  const n = s.itens.length
  const deu = dadas[aqui]
  const feitas = Object.keys(dadas).length
  const certas = s.itens.filter((i, k) => dadas[k] === i.quem).length
  const falta = [...s.itens.keys()].map((k) => (aqui + 1 + k) % n).find((k) => !(k in dadas))
  return (
    <>
      <ol className="mb-5 flex flex-wrap gap-1.5">
        {s.itens.map((i, k) => (
          <li key={k}><button type="button" onClick={() => setAqui(k)} aria-current={k === aqui ? 'step' : undefined} aria-label={`${k + 1}. ${i.txt.replace(/[*{}]/g, '')}${k in dadas ? ` (${dadas[k] === i.quem ? t('acertou', 'right') : t('errou', 'wrong')})` : ''}`} className={cn('grid size-11 place-items-center rounded-full border-2 text-sm font-extrabold tabular-nums outline-none focus-visible:ring-3 focus-visible:ring-destaque', k === aqui ? 'border-destaque bg-destaque text-destaque-texto' : k in dadas ? 'border-white/60 bg-palco-2' : 'border-white/25 hover:bg-palco-2')}>{k in dadas ? (dadas[k] === i.quem ? <Check aria-hidden="true" className="size-4" strokeWidth={3} /> : <X aria-hidden="true" className="size-4" strokeWidth={3} />) : k + 1}</button></li>
        ))}
      </ol>
      <div ref={topo} tabIndex={-1} className="flex flex-col items-center gap-x-6 text-center outline-none sm:flex-row sm:text-left">
        <Peca key={aqui} ic={item.ic} i={aqui} className="sobe w-36 sm:w-44" />
        <div className="min-w-0">
          <p className="text-palco-suave">{t(`${aqui + 1} de ${n}`, `${aqui + 1} of ${n}`)}</p>
          <p className="text-2xl leading-tight font-extrabold text-balance md:text-3xl"><Texto de={item.txt} /></p>
          <p className="mt-1 text-lg">{t('Quem cuida disso?', 'Who takes care of this?')}</p>
        </div>
      </div>
      <div role="group" aria-label={t('Quem cuida disso?', 'Who takes care of this?')} className={cn('mt-5 grid grid-cols-2 gap-3', opcoes.length > 3 ? 'md:grid-cols-4' : 'sm:grid-cols-3')}>
        {opcoes.map((q) => {
          const certa = deu && q === item.quem
          const errada = deu === q && !certa
          return (
            <button
              key={q} type="button" disabled={!!deu} data-state={certa ? 'open' : undefined}
              onClick={() => { foca.current = 'resposta'; setDadas({ ...dadas, [aqui]: q }) }}
              className={cn('bloco flex flex-col items-center rounded-2xl border-2 border-transparent bg-palco-2 px-2 pt-3 pb-3 text-center outline-none focus-visible:ring-3 focus-visible:ring-destaque', certa && 'border-destaque', deu && !certa && !errada && 'opacity-55')}
            >
              <Iso svg={DESENHO[q]} caixa="-37 -44 74 92" className="bloco-peca mx-auto w-full max-w-28 md:max-w-36" />
              <span className="mt-1 flex items-center justify-center gap-1.5 text-lg leading-tight font-extrabold">{certa && <Check aria-hidden="true" strokeWidth={3} className="size-5" />}{errada && <X aria-hidden="true" strokeWidth={3} className="size-5" />}{nomes[q]}</span>
              {q === 'pais' && <span className="text-sm text-palco-suave">{t('(União)', '(Union)')}</span>}
            </button>
          )
        })}
      </div>
      <div ref={resposta} tabIndex={-1} role="status" className="mt-5 text-lg leading-snug outline-none empty:mt-0">
        {deu && (
          <>
            <p><b className="text-xl font-extrabold">{deu === item.quem ? t('Isso! ', 'Yes! ') : t('Quase! ', 'Almost! ')}</b>{t('Quem cuida: ', 'Who takes care: ')}<b>{nomes[item.quem]}</b>. <Texto de={item.explica} /></p>
            <p className="mt-2 text-palco-suave">{t(`Você acertou ${certas} de ${feitas}.`, `You got ${certas} of ${feitas} right.`)}{feitas === n && <b className="text-palco-texto"> {certas === n ? t('Perfeito!', 'Perfect!') : t('Muito bem!', 'Well done!')}</b>}</p>
          </>
        )}
      </div>
      <div className="mt-3 empty:hidden">
        {falta !== undefined ? (deu && <button type="button" className={amarelo} onClick={() => { foca.current = 'topo'; setAqui(falta) }}>{t('Próxima', 'Next one')}<ArrowRight aria-hidden="true" /></button>) : <button type="button" className={claro} onClick={() => { foca.current = 'topo'; setDadas({}); setAqui(0) }}><RotateCcw aria-hidden="true" />{t('Jogar de novo', 'Play again')}</button>}
      </div>
    </>
  )
}