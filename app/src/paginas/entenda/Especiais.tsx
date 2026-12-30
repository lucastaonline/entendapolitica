import type { CSSProperties, ReactNode } from 'react'
import { cn } from 'cn'
import { congresso, palacioPlanalto, stf } from '@/diagramas/modelosPoderes'
import { laje } from '@/diagramas/iso'
import { Iso, Seta } from '@/diagramas/pecas'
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

/** Quem freia quem: cada seta é uma das frases da lista que vem depois. */
export function Contrapesos({ itens }: { itens: Item[] }) {
  const seta = (i: number, verbo: string, ida: boolean) =>
    itens[i] && (
      <span key={i} className="contents">
        <Seta verbo={verbo} para={ida ? 'baixo' : 'cima'} titulo={verbo} className="md:hidden"><p><Texto de={itens[i].txt} /></p></Seta>
        <Seta verbo={verbo} titulo={verbo} className={cn('max-md:hidden', !ida && '[&_.seta-ponta]:-scale-x-100')}><p><Texto de={itens[i].txt} /></p></Seta>
      </span>
    )
  const [planalto, congressoN, supremo] = predios()
  const grupo = 'flex flex-wrap justify-center gap-1 md:flex-col md:items-center md:gap-3'
  return (
    <div className="mt-6">
      <p className="mb-2 text-muted-foreground">{t('Toque numa seta para ver o que ela quer dizer.', 'Tap an arrow to see what it means.')}</p>
      <div className="grid grid-cols-1 items-center gap-x-4 gap-y-3 md:grid-cols-[1fr_auto_1fr_auto_1fr]">
        {planalto}
        <div className={grupo}>{seta(0, t('veta', 'vetoes'), true)}{seta(1, t('derruba o veto', 'overrides the veto'), false)}{seta(5, t('tira do cargo', 'removes'), false)}</div>
        {congressoN}
        <div className={grupo}>{seta(4, t('julga', 'judges'), true)}{seta(2, t('anula leis', 'strikes down laws'), false)}</div>
        {supremo}
      </div>
      {itens[3] && (
        <div className="mt-4 flex items-center justify-center gap-2 text-center leading-tight font-extrabold">
          <span>{t('Presidente', 'President')}</span>
          <Seta verbo={t('escolhe', 'chooses')} titulo={t('escolhe', 'chooses')}><p><Texto de={itens[3].txt} /></p></Seta>
          <span>{t('ministros do STF', 'STF justices')}</span>
        </div>
      )}
    </div>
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
