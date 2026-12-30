import { useState } from 'react'
import { ArrowRight, RotateCcw } from 'lucide-react'
import { t } from '@/lib/idioma'
import type { De } from '../conteudo'
import { Texto } from '../Texto'
import { amarelo, claro } from './botoes'
import { Casas, Placa, useNaoPerdeFoco } from './Trilho'

export default function CaminhoLei({ s }: { s: De<'caminho-lei'> }) {
  const [aqui, setAqui] = useState(0)
  const n = s.passos.length
  const fim = aqui === n - 1
  const p = s.passos[aqui]
  const { botao, outro } = useNaoPerdeFoco(fim)
  return (
    <>
      <Casas casas={s.passos} aqui={aqui} escolhe={setAqui} colunas="lg:grid-cols-8" />
      <Placa ic={p.ic} i={aqui} sobre={t(`Casa ${aqui + 1} de ${n}`, `Step ${aqui + 1} of ${n}`)} titulo={p.titulo}><p className="mt-2 text-lg leading-snug"><Texto de={p.txt} /></p></Placa>
      <div className="mt-4 flex flex-wrap gap-3">
        <button ref={botao} type="button" className={amarelo} disabled={fim} onClick={() => setAqui(aqui + 1)}>{fim ? t('Chegou ao fim!', 'You made it to the end!') : <>{t('Andar uma casa', 'Move one step')}<ArrowRight aria-hidden="true" /></>}</button>
        <button ref={outro} type="button" className={claro} onClick={() => setAqui(0)}><RotateCcw aria-hidden="true" />{t('Recomeçar', 'Start over')}</button>
      </div>
    </>
  )
}