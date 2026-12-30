import type { CSSProperties, ReactNode } from 'react'
import { cn } from 'cn'
import { congresso, palacioPlanalto, stf } from '@/diagramas/modelosPoderes'
import { laje } from '@/diagramas/iso'
import { Iso } from '@/diagramas/pecas'
import { t } from '@/lib/idioma'
import type { Item } from './conteudo'
import { Texto } from './Texto'

const DESENHO = { planalto: laje() + palacioPlanalto(), congresso: laje() + congresso(), stf: laje() + stf() }
function Predio({ de, nome, papel }: { de: keyof typeof DESENHO; nome: string; papel: string }) {
  return (
    <div className="text-center">
      <Iso svg={DESENHO[de]} caixa="-37 -44 74 92" className="mx-auto w-full max-w-36 md:max-w-52" />
      <p className="leading-tight font-extrabold">{nome}</p>
      <p className="text-[0.9375rem] leading-tight text-muted-foreground">{papel}</p>
    </div>
  )
}
const predios = () => [
  <Predio key="p" de="planalto" nome={t('Presidente', 'President')} papel={t('Executivo', 'Executive')} />,
  <Predio key="c" de="congresso" nome={t('Congresso', 'Congress')} papel={t('Legislativo', 'Legislative')} />,
  <Predio key="s" de="stf" nome="STF" papel={t('Judiciário', 'Judiciary')} />,
]

const QUEM: [keyof typeof DESENHO, string, string][] = [
  ['planalto', 'Presidente', 'President'],
  ['congresso', 'Congresso', 'Congress'],
  ['stf', 'STF', 'STF'],
  ['planalto', 'Presidente', 'President'],
  ['congresso', 'Senado', 'Senate'],
  ['congresso', 'Câmara e Senado', 'Chamber and Senate'],
]
/** Quem freia quem: uma frase inteira de cada vez, ao lado do prédio de quem age. */
export function Contrapesos({ itens }: { itens: Item[] }) {
  return (
    <ul className="mt-6 grid gap-4 lg:grid-cols-2">
      {itens.map((x, i) => {
        const [de, pt, en] = QUEM[i] ?? QUEM[1]
        return (
          <li key={i} className="flex items-center gap-4 rounded-2xl border bg-card p-4">
            <div className="w-24 shrink-0 text-center sm:w-32">
              <Iso svg={DESENHO[de]} caixa="-37 -44 74 92" className="mx-auto w-full" />
              <p aria-hidden="true" className="leading-tight font-extrabold">{t(pt, en)}</p>
            </div>
            <p className="min-w-0 text-lg leading-snug"><Texto de={x.txt} /></p>
          </li>
        )
      })}
    </ul>
  )
}

/** Os três prédios da praça, lado a lado. */
export function Praca() {
  return <div className="mt-6 grid grid-cols-3 gap-2 md:gap-8">{predios()}</div>
}

const TURMA = [{ sim: 11, nao: 9 }, { sim: 16, nao: 0 }, { sim: 18, nao: 0 }]
/** A turma de 30 do exemplo: um bonequinho para cada aluno. */
export function Turma({ i }: { i: number }) {
  const { sim, nao } = TURMA[i] ?? TURMA[0]
  return (
    <div className="mx-auto mb-4 max-w-64">
      <div aria-hidden="true" className="grid grid-cols-10 gap-x-1 gap-y-1.5">
        {Array.from({ length: 30 }, (_, k) => {
          const cor = k < sim ? 'var(--voto-sim)' : k < sim + nao ? 'var(--voto-nao)' : undefined
          return (
            <svg key={k} viewBox="0 0 20 30" style={{ color: cor }} className={cor ? undefined : 'text-muted-foreground'}>
              <g fill={cor ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth={cor ? 0 : 1.5} strokeDasharray={cor ? undefined : '3 2'}><circle cx="10" cy="7" r="5.6" /><path d="M2.5 28c0-9 2-13.5 7.500-13.5S17.500 19 17.500 28z" /></g>
            </svg>
          )
        })}
      </div>
      <p className="mt-2 flex flex-wrap justify-center gap-x-4 text-[0.9375rem]">
        <Legenda cor="var(--voto-sim)">{sim} {t('“sim”', '“yes”')}</Legenda>
        {nao > 0 && <Legenda cor="var(--voto-nao)">{nao} {t('“não”', '“no”')}</Legenda>}
        <Legenda>{nao ? t(`${30 - sim - nao} faltaram`, `${30 - sim - nao} absent`) : t(`${30 - sim} outros`, `${30 - sim} others`)}</Legenda>
      </p>
    </div>
  )
}
export function Legenda({ cor, children }: { cor?: string; children: ReactNode }) {
  return <span className="flex items-center gap-1.5"><span aria-hidden="true" className={cn('size-3 shrink-0 rounded-full', !cor && 'border-2 border-dashed border-current opacity-70')} style={{ background: cor } as CSSProperties} />{children}</span>
}
