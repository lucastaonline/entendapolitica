import { useState } from 'react'
import { Armchair, ArrowRight, Circle, Diamond, RotateCcw, Square, Triangle, Users } from 'lucide-react'
import { cn } from 'cn'
import { idioma, t } from '@/lib/idioma'
import type { De } from '../conteudo'
import { Texto } from '../Texto'
import { amarelo, claro } from './botoes'
import { useNaoPerdeFoco } from './Trilho'

/** A conta do Código Eleitoral: cadeiras pelo quociente e, depois, as sobras pela maior média. */
function divide(partidos: { nome: string; votos: number }[], vagas: number) {
  const total = partidos.reduce((a, p) => a + p.votos, 0)
  const bruto = total / vagas
  const qe = bruto % 1 > 0.5 ? Math.ceil(bruto) : Math.floor(bruto)
  const lista = partidos.map((p) => ({ ...p, qp: Math.floor(p.votos / qe), sobra: 0 }))
  const pelaConta = lista.reduce((a, p) => a + p.qp, 0)
  const podem = lista.filter((p) => p.votos >= 0.8 * qe)
  const briga = podem.length ? podem : lista
  for (let r = vagas - pelaConta; r > 0; r--) {
    const media = (p: (typeof lista)[number]) => p.votos / (p.qp + p.sobra + 1)
    briga.reduce((a, b) => (media(b) > media(a) || (media(b) === media(a) && b.votos > a.votos) ? b : a)).sobra++
  }
  return { total, qe, lista, pelaConta, restam: vagas - pelaConta }
}

const FORMAS = [[/c[ií]rc/i, Circle], [/quadr|squar/i, Square], [/tri/i, Triangle], [/losan|diamond|rhomb/i, Diamond]] as const
const f = (n: number) => n.toLocaleString(idioma.en ? 'en-US' : 'pt-BR')
export default function Quociente({ s }: { s: De<'quociente'> }) {
  const [fase, setFase] = useState(0)
  const vagas = Number(s.cadeiras)
  const { total, qe, lista, pelaConta, restam } = divide(s.partidos.map((p) => ({ nome: p.nome, votos: Number(p.votos) })), vagas)
  const maior = Math.max(...lista.map((p) => p.votos))
  const { botao, outro } = useNaoPerdeFoco(fase === 3)
  const botoes = [t('Calcular o quociente', 'Work out the quota'), t('Distribuir as cadeiras', 'Share out the seats'), t('Distribuir as sobras', 'Share out the leftovers'), t('Pronto!', 'Done!')]
  const postas = fase < 2 ? 0 : fase === 2 ? pelaConta : vagas
  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-2">
        <p className="text-lg font-extrabold">{t(`${vagas} cadeiras para dividir`, `${vagas} seats to share`)}</p>
        <p aria-hidden="true" className="flex flex-wrap gap-1">{Array.from({ length: vagas }, (_, i) => <Armchair key={i} className={cn('size-7 transition-opacity duration-500', i < postas ? 'opacity-20' : 'text-destaque')} />)}</p>
      </div>
      <ul className="mt-4 space-y-4">
        {lista.map((p) => {
          const Forma = FORMAS.find(([r]) => r.test(p.nome))?.[1] ?? Users
          const n = p.qp + (fase === 3 ? p.sobra : 0)
          return (
            <li key={p.nome} className="grid gap-x-5 gap-y-1.5 md:grid-cols-[13rem_minmax(0,1fr)_15rem] md:items-center">
              <p className="flex items-center gap-2.5 text-lg leading-tight font-bold"><Forma aria-hidden="true" className="size-6 shrink-0" strokeWidth={2.5} /><Texto de={p.nome} /></p>
              <div>
                <div aria-hidden="true" className="relative h-9 overflow-hidden rounded-md bg-[#8fb3ea]" style={{ width: `${(p.votos / maior) * 100}%` }}>
                  {fase >= 1 && Array.from({ length: p.qp }, (_, i) => (
                    <span key={i} className={cn('absolute inset-y-0 grid place-items-center border-r-3 border-palco text-[#16305c]', fase >= 2 && 'bg-destaque')} style={{ left: `${(i * qe * 100) / p.votos}%`, width: `${(qe * 100) / p.votos}%` }}>{fase >= 2 && <Armchair className="sobe size-6" />}</span>
                  ))}
                </div>
                <p className="mt-1 text-palco-suave tabular-nums">{t(`${f(p.votos)} votos`, `${f(p.votos)} votes`)}{fase >= 2 && <> · {f(p.votos)} ÷ {f(qe)} = {p.qp} {p.qp === 1 ? t('cadeira', 'seat') : t('cadeiras', 'seats')}</>}</p>
              </div>
              <div className="flex min-h-9 flex-wrap items-center gap-1">
                {fase >= 2 && (
                  <>
                    <span aria-hidden="true" className="flex flex-wrap gap-0.5">{Array.from({ length: n }, (_, i) => <Armchair key={i} className={cn('sobe size-6', i >= p.qp && 'rounded bg-destaque text-destaque-texto')} />)}</span>
                    <b className="ml-1 text-lg">{n} {n === 1 ? t('cadeira', 'seat') : t('cadeiras', 'seats')}{fase === 3 && p.sobra > 0 && t(` (${p.sobra} da sobra)`, ` (${p.sobra} from leftovers)`)}</b>
                  </>
                )}
              </div>
            </li>
          )
        })}
      </ul>
      <div role="status" className="mt-5 max-w-3xl space-y-2 text-lg leading-snug">
        {fase === 0 && <p>{t(`Toque no botão para começar a conta. São ${f(total)} votos válidos e ${vagas} cadeiras.`, `Tap the button to start counting. There are ${f(total)} valid votes and ${vagas} seats.`)}</p>}
        {fase === 1 && <p>{t(`Quociente eleitoral = ${f(total)} votos ÷ ${vagas} cadeiras = ${f(qe)} votos. É o “preço” de uma cadeira.`, `Electoral quota = ${f(total)} votes ÷ ${vagas} seats = ${f(qe)} votes. That is the “price” of one seat.`)}</p>}
        {fase === 2 && <p>{t(`Cada partido ganha uma cadeira para cada ${f(qe)} votos. Foram ${pelaConta} cadeiras. Sobraram ${restam}.`, `Each party gets one seat for every ${f(qe)} votes. That makes ${pelaConta} seats. ${restam} left over.`)}</p>}
        {fase === 3 && <p>{t('As cadeiras que sobraram vão para os partidos com as maiores médias de votos por cadeira.', 'The leftover seats go to the parties with the highest averages of votes per seat.')}</p>}
        {fase > 0 && fase < 3 && s.passos?.[fase - 1] && <p className="text-palco-suave"><Texto de={s.passos[fase - 1]} /></p>}
      </div>
      <div className="mt-4 flex flex-wrap gap-3">
        <button ref={botao} type="button" className={amarelo} disabled={fase === 3} onClick={() => setFase(fase + 1)}>{botoes[fase]}{fase < 3 && <ArrowRight aria-hidden="true" />}</button>
        <button ref={outro} type="button" className={claro} onClick={() => setFase(0)}><RotateCcw aria-hidden="true" />{t('Recomeçar', 'Start over')}</button>
      </div>
      {fase === 3 && !!s.passos?.length && (
        <div className="mt-6 border-t border-white/20 pt-5">
          <h3 className="text-lg font-extrabold">{t('A conta completa, passo a passo', 'The full sum, step by step')}</h3>
          <ol className="mt-2 grid list-decimal gap-x-10 gap-y-2 pl-6 leading-snug lg:grid-cols-2">{s.passos.map((x, i) => <li key={i}><Texto de={x} /></li>)}</ol>
        </div>
      )}
    </>
  )
}