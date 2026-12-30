import { lazy, Suspense } from 'react'
import { Fonte, Ir } from '@/componentes/basico'
import { Folha, Palco } from '@/componentes/Palco'
import { nomeUf } from '@/lib/formato'
import { t } from '@/lib/idioma'
import type { Fonte as TipoFonte } from '@/lib/tipos'
import { url } from '@/lib/urls'
import { EscolheCidade, TrocarCidade } from '@/paginas/cidade/partes'
import { CenaCidade, LegendaCidade } from './CenaCidade'
import { ilha, camara } from './modelosCidade'
import { palacioEstado } from './modelosPoderes'
import { Quarteirao } from './Quarteirao'

const Papeis = lazy(() => import('@/paginas/cidade/Eleicao').then((m) => ({ default: m.Papeis })))

/** Ainda sem cidade: a busca primeiro, e a cidade em blocos já mostra do que a página fala. */
export function SemCidade4({ titulo, txt, alerta }: { titulo: string; txt: string; alerta?: boolean }) {
  return (
    <>
    <Palco className="pt-2">
      <div className="grid items-center gap-x-10 gap-y-5 lg:grid-cols-[1fr_1.25fr]">
        <div>
          <h1 className="text-3xl leading-tight font-extrabold md:text-5xl">{titulo}</h1>
          <p className="mt-2 mb-5 text-lg text-palco-suave" role={alerta ? 'alert' : undefined}>{txt}</p>
          <EscolheCidade />
        </div>
        <section aria-labelledby="cuida">
          <h2 id="cuida" className="text-lg font-extrabold md:text-xl">{t('Quem cuida de quê na cidade?', 'Who takes care of what in the city?')}</h2>
          <CenaCidade className="mt-1" />
          <LegendaCidade />
        </section>
      </div>
    </Palco>
    <Folha><Suspense fallback={<div className="h-96" />}><Papeis /></Suspense></Folha>
    </>
  )
}

/** Brasília e Fernando de Noronha: o terreno da prefeitura vazio e, ao lado, quem faz esse trabalho. */
export function SemPrefeito4({ df, nome, uf, txt, fonte }: { df: boolean; nome: string; uf: string; txt: string; fonte: TipoFonte }) {
  return (
    <>
    <Palco className="pt-3 pb-12">
      <div className="grid items-center gap-x-12 gap-y-4 lg:grid-cols-[1.2fr_1fr]">
        <h1 className="text-3xl font-extrabold md:text-5xl lg:col-start-2 lg:self-end">{nome}</h1>
        <Quarteirao
          n={2} rotulo={t(`Quem governa ${nome}`, `Who governs ${nome}`)} className="lg:col-start-1 lg:row-span-2 lg:row-start-1"
          lotes={[
            df
              ? { id: 'leis', lugar: [0, 1], desenho: camara, nome: t('Câmara Legislativa', 'Legislative Chamber'), titulo: t('Câmara Legislativa do DF', 'Legislative Chamber of the Federal District'), corpo: <p>{t('Os deputados distritais fazem as leis do Distrito Federal.', 'District deputies make the laws of the Federal District.')}</p>, fontes: [fonte] }
              : { id: 'ilha', lugar: [0, 1], desenho: ilha, nome: t('A ilha', 'The island'), titulo: nome, corpo: <p>{t('É um distrito do estado de Pernambuco, não um município.', 'It is a district of the state of Pernambuco, not a municipality.')}</p>, fontes: [fonte] },
            { id: 'governo', lugar: [1, 0], desenho: palacioEstado, nome: df ? t('Governo do DF', 'DF government') : t('Governo de Pernambuco', 'Pernambuco government'), titulo: df ? t('Governo do Distrito Federal', 'Government of the Federal District') : t('Governo de Pernambuco', 'Government of Pernambuco'), corpo: <p>{df ? t('Quem governa é o governador do DF.', 'It is governed by the governor of the Federal District.') : t('Quem cuida da ilha é o governo de Pernambuco.', 'The island is run by the government of Pernambuco.')}</p>, fontes: [fonte] },
            { id: 'nada', lugar: [1, 1], jeito: 'vazio', nome: t('Sem prefeitura', 'No city hall'), titulo: t('Aqui não tem prefeito nem vereadores', 'There is no mayor and no city council here'), corpo: <p>{df ? t('O Distrito Federal não pode ser dividido em municípios.', 'The Federal District cannot be divided into municipalities.') : t('A ilha não é um município.', 'The island is not a municipality.')}</p>, fontes: [fonte] },
          ]}
        />
        <div className="lg:self-start">
          <p className="text-lg text-pretty">{txt}</p>
          <p className="mt-2 text-sm"><Fonte de={fonte} />, <span className="text-xs text-palco-suave">{fonte.titulo}</span></p>
          <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3">
            <Ir para={url.estado(uf)} className="font-medium underline underline-offset-3">{t(`Ver quem governa: ${nomeUf(uf)}`, `See who governs: ${nomeUf(uf)}`)}</Ir>
            <TrocarCidade className="rounded-full border-white/30 bg-palco-2 text-palco-texto hover:bg-assento-2/60 hover:text-palco-texto aria-expanded:bg-assento-2/60 aria-expanded:text-palco-texto dark:bg-palco-2" />
          </div>
        </div>
      </div>
    </Palco>
    <Folha><Suspense fallback={<div className="h-96" />}><Papeis /></Suspense></Folha>
    </>
  )
}
