import { Fonte } from '@/componentes/basico'
import { h2de3 } from '@/componentes/Palco'
import { dataLonga } from '@/lib/formato'
import type { Mudanca } from '@/lib/gente'
import { campo, t } from '@/lib/idioma'
import { casaSenado, palacioPlanalto } from './modelosPoderes'
import { Passo, Passos } from './Passos'

/** O que mudou durante um mandato que já acabou: um passo para cada data. */
export default function Mudancas4({ l }: { l: Mudanca[] }) {
  return (
    <section aria-labelledby="o-que-mudou" className="mb-10">
      <h2 id="o-que-mudou" className={h2de3}>{t('O que mudou durante o mandato', 'What changed during the term')}</h2>
      <Passos className="md:grid-cols-2 md:gap-x-10">
        {l.map((x) => (
          <Passo key={x.data} desenho={/tomou posse/.test(x.txt) ? palacioPlanalto : casaSenado} titulo={dataLonga(x.data)}>
            <p>{campo(x.txt, x.txt_en)}</p><Fonte de={x.fontes} className="mt-1 block" />
          </Passo>
        ))}
      </Passos>
    </section>
  )
}
