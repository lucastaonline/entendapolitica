import type { ReactNode } from 'react'
import { Fonte, Elo } from '@/componentes/basico'
import { h2de3 } from '@/componentes/Palco'
import { junta } from '@/componentes/Termo'
import { dataLonga, doEstado } from '@/lib/formato'
import type { Brasil } from '@/lib/gente'
import { t } from '@/lib/idioma'
import { Passo, Passos } from './Passos'
import { congresso, palacioEstado, palacioPlanalto } from './modelosPoderes'
import { constituicao } from './pecas'

/** Próximo mandato: os dias em que cada um toma posse, em ordem, e por que ainda não há ministros. */
export default function Posses4({ d, hoje }: { d: Brasil; hoje: string }) {
  const e = d.eleitos
  const p = e?.posses
  if (!e || !p) return null
  const as = p.assembleias
  const dias: [string | undefined, () => string, ReactNode][] = [
    [p.presidente, palacioPlanalto, t('O presidente e o vice tomam posse.', 'The president and the vice president take office.')],
    [p.governador, palacioEstado, t('Os governadores e os vices tomam posse.', 'The governors and vice governors take office.')],
    [p.congresso, congresso, as?.padrao === p.congresso
      ? t('Os senadores, os deputados federais e os deputados estaduais tomam posse.', 'The senators, the federal deputies and the state deputies take office.')
      : t('Os senadores e os deputados federais tomam posse.', 'The senators and the federal deputies take office.')],
  ]
  const fora = Object.entries(as?.excecoes ?? {}).sort((a, b) => a[1].localeCompare(b[1])).map(([uf, dia]) => t(
    `${uf === 'DF' ? 'os deputados distritais do Distrito Federal' : 'os deputados estaduais ' + doEstado(uf)}, em ${dataLonga(dia)}`,
    `the ${uf === 'DF' ? 'district deputies of the Federal District' : 'state deputies ' + doEstado(uf)}, on ${dataLonga(dia)}`,
  ))
  return (
    <div className="space-y-9">
      <section aria-labelledby="posses">
        <h2 id="posses" className={h2de3}>{t('Quando cada um toma posse?', 'When does each one take office?')}</h2>
        <Passos className="md:grid-cols-3">
          {dias.filter((x) => x[0]).sort((a, b) => a[0]!.localeCompare(b[0]!)).map(([dia, svg, quem]) => (
            <Passo key={dia} desenho={svg} titulo={dataLonga(dia)}>{quem}</Passo>
          ))}
        </Passos>
        {fora.length > 0 && <p className="mt-3 max-w-3xl text-[0.9375rem]">{t('Em outro dia: ', 'On another day: ')}{junta(fora)}.</p>}
        <p className="mt-1 max-w-3xl text-[0.9375rem]">{t('Até a posse, quem está no cargo hoje continua.', 'Until then, the people in office today stay.')} <Fonte de={e.fontes.posse} /></p>
      </section>
      <section id="os-ministros" className="max-w-3xl space-y-2">
        <h2 className={h2de3}>{t('E os ministros?', 'What about the ministers?')}</h2>
        <p>
          {t(`Ministro não é eleito. Quem escolhe é o presidente, depois de tomar posse${p.presidente ? `, em ${dataLonga(p.presidente)}` : ''}. Por isso, os ministros do próximo mandato ainda não aparecem aqui.`, `Ministers are not elected. The president chooses them after taking office${p.presidente ? `, on ${dataLonga(p.presidente)}` : ''}. That is why the next term’s ministers are not shown here yet.`)}{' '}
          <Fonte de={[constituicao('art. 84, I', 'o presidente nomeia e exonera os ministros de Estado', 'the president appoints and dismisses the ministers')]} />
        </p>
        <p><Elo para={hoje.replace(/#.*$/, '') + '#os-ministros'}>{t('Ver os ministros de hoje', 'See today’s ministers')}</Elo></p>
      </section>
    </div>
  )
}
