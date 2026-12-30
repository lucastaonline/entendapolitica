import { semMovimento } from '@/lib/leitura'
import { useEffect, useState } from 'react'
import { ArrowLeft, ArrowRight, Pause, Play, RotateCcw } from 'lucide-react'
import { t } from '@/lib/idioma'
import type { De } from '../conteudo'
import { Texto } from '../Texto'
import { amarelo, claro } from './botoes'
import { Casas, Placa, useNaoPerdeFoco } from './Trilho'

export default function CaminhoVoto({ s }: { s: De<'caminho-voto'> }) {
  const [aqui, setAqui] = useState(0)
  const [anda, setAnda] = useState(false)
  const n = s.etapas.length
  const fim = aqui === n - 1
  const e = s.etapas[aqui]
  const { botao, outro } = useNaoPerdeFoco(fim)
  useEffect(() => {
    if (!anda) return
    if (fim) return setAnda(false)
    const id = setTimeout(() => setAqui((x) => x + 1), semMovimento() ? 4500 : 3200)
    return () => clearTimeout(id)
  }, [anda, aqui, fim])
  const vai = (i: number) => {
    setAnda(false)
    setAqui(i)
  }
  let comeco = 0
  return (
    <>
      <div className="grid gap-x-4 gap-y-6 lg:grid-cols-[repeat(10,minmax(0,1fr))]">
        {s.fases.map((f) => {
          const casas = s.etapas.filter((x) => x.fase === f.id)
          const de = comeco
          comeco += casas.length
          return (
            <section key={f.id} style={{ '--n': casas.length } as React.CSSProperties} className="min-w-0 lg:[grid-column:span_var(--n)]">
              <h3 className="mb-3 border-b border-white/25 pb-1.5 font-extrabold"><Texto de={f.nome} /></h3>
              <Casas curto casas={casas} comeco={de} aqui={aqui} escolhe={vai} colunas="lg:[grid-template-columns:repeat(var(--n),minmax(0,1fr))]" />
            </section>
          )
        })}
      </div>
      <Placa ic={e.ic} i={aqui} sobre={`${s.fases.find((f) => f.id === e.fase)?.nome ?? ''} · ${t(`etapa ${aqui + 1} de ${n}`, `step ${aqui + 1} of ${n}`)}`} titulo={e.titulo}>
        {e.quando && <p className="mt-1"><b>{t('Quando: ', 'When: ')}</b><Texto de={e.quando} /></p>}
        <p className="mt-2 text-lg leading-snug"><Texto de={e.txt} /></p>
        {e.quem && <p className="mt-2 leading-snug"><b>{t('Quem confere: ', 'Who checks: ')}</b><Texto de={e.quem} /></p>}
      </Placa>
      <div className="mt-4 grid grid-cols-2 gap-3 sm:flex sm:flex-wrap">
        <button ref={botao} type="button" className={amarelo} disabled={fim} onClick={() => vai(aqui + 1)}>{fim ? t('Chegou ao fim!', 'You reached the end!') : <>{t('Próxima etapa', 'Next step')}<ArrowRight aria-hidden="true" /></>}</button>
        <button ref={outro} type="button" className={claro} disabled={aqui === 0} onClick={() => vai(aqui - 1)}><ArrowLeft aria-hidden="true" />{t('Etapa anterior', 'Previous step')}</button>
        <button type="button" className={claro} onClick={() => { if (!anda && fim) setAqui(0); setAnda(!anda) }}>{anda ? <><Pause aria-hidden="true" />{t('Pausar', 'Pause')}</> : <><Play aria-hidden="true" />{t('Ver o caminho todo', 'Play the whole path')}</>}</button>
        <button type="button" className={claro} onClick={() => vai(0)}><RotateCcw aria-hidden="true" />{t('Recomeçar', 'Start over')}</button>
      </div>
    </>
  )
}