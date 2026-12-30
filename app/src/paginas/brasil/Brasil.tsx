import { lazy, Suspense } from 'react'
import { Link, useLocation } from 'react-router'
import { cn } from 'cn'
import { Aviso, Fonte } from '@/componentes/basico'
import { SeletorMandato } from '@/componentes/SeletorMandato'
import { aba3, Folha, Palco, seletorNoPalco } from '@/componentes/Palco'
import { IconeCamara, IconePlanalto, IconeSenado, IconeStf, IconeVoto } from '@/componentes/Icones'
import { useSite } from '@/lib/contexto'
import { useBrasil, type Brasil as Dados, type Lado } from '@/lib/gente'
import { data } from '@/lib/formato'
import { t } from '@/lib/idioma'
import { url, useTitulo } from '@/lib/urls'
import { useSearchParams } from 'react-router'
import { Governo1, Governo2, Governo3 } from './Governo'
import { Casa1, Casa2, Casa3 } from './Casa'
import { Stf1, Stf2, Stf3 } from './Stf'
import { Votos1, Votos2, Votos3 } from './Votos'
import { NoSiteAtual } from '@/componentes/basico'

// Layout 4: o código de cada diagrama só é baixado na tela dele
const Governo4 = lazy(() => import('@/diagramas/Governo4'))
const Votos4 = lazy(() => import('@/diagramas/Votos4'))
const Stf4 = lazy(() => import('@/diagramas/Stf4'))
const Casa4 = lazy(() => import('@/diagramas/Casa4'))

export type Secao = 'executivo' | 'senado' | 'camara' | 'judiciario' | 'votacoes'
const secoes = () => [
  { id: 'executivo' as Secao, nome: t('Governo', 'Executive'), Icone: IconePlanalto },
  { id: 'senado' as Secao, nome: t('Senado', 'Senate'), Icone: IconeSenado },
  { id: 'camara' as Secao, nome: t('Câmara', 'Chamber'), Icone: IconeCamara },
  { id: 'judiciario' as Secao, nome: 'STF', Icone: IconeStf },
  { id: 'votacoes' as Secao, nome: t('Votações', 'Votes'), Icone: IconeVoto },
]

export default function Brasil() {
  const { layout } = useSite()
  const { hash } = useLocation()
  const [q] = useSearchParams()
  const l = secoes()
  const secao = (l.find((x) => '#' + x.id === hash) ?? l[0]).id
  const d = useBrasil(q.get('mandato') ?? '', { senado: secao === 'senado', camara: secao === 'camara' })
  useTitulo(`${t('Brasil', 'Brazil')}: ${l.find((x) => x.id === secao)!.nome}`)
  const P = { d, secao }
  return layout === 1 ? <Brasil1 {...P} /> : layout === 2 ? <Brasil2 {...P} /> : <Brasil3 {...P} />
}

/** Trocar de parte limpa o filtro da anterior e guarda a parte no endereço (#senado), como no site atual. */
function useParaSecao() {
  const loc = useLocation()
  return (s: Secao) => {
    const q = new URLSearchParams(loc.search)
    for (const k of ['partido', 'uf', 'ver', 'modo', 'por']) q.delete(k)
    return { pathname: loc.pathname, search: '?' + q, hash: '#' + s }
  }
}

export const semHistorico = (d: Dados, s: Secao) => d.passado && (s === 'judiciario' || s === 'votacoes')
export function SoNoSiteAtual({ d }: { d: Dados }) {
  return (
    <Aviso className="max-w-2xl">
      <p>{t('Neste protótipo, esta parte só mostra os dados de agora. A dos outros mandatos está no site atual.', 'In this prototype, this part only shows today’s data. Other terms are on the current site.')}</p>
      <NoSiteAtual caminho={url.brasil() + '?mandato=' + d.termo?.id} className="mt-1 inline-flex items-center gap-1.5 underline underline-offset-3">{t('Ver este mandato', 'See this term')}</NoSiteAtual>
    </Aviso>
  )
}

/** De onde vêm os dados e, noutro mandato, que a lista é de quem foi eleito. */
export function Origem({ l, className }: { l: Lado; className?: string }) {
  return (
    <div className={cn('mt-8 max-w-3xl space-y-2', className)}>
      {l.aviso && <p className="text-sm text-muted-foreground">{l.aviso}</p>}
      <Fonte de={l.fontes} atualizado={l.atualizado} />
    </div>
  )
}
export const periodo = (d: Dados) => (d.passado && d.termo ? t(`De ${data(d.termo.inicio)} a ${data(d.termo.fim)}`, `From ${data(d.termo.inicio)} to ${data(d.termo.fim)}`) : '')

function Brasil1({ d, secao }: { d: Dados; secao: Secao }) {
  const para = useParaSecao()
  return (
    <div className="mx-auto max-w-6xl px-4 pt-5 md:px-6 md:pt-8">
      <div className="flex items-center justify-between gap-4">
        <h1 className="text-2xl font-semibold tracking-tight md:text-3xl">{t('Brasil', 'Brazil')}</h1>
        <SeletorMandato termos={d.termos} termo={d.termo} className="min-w-0" />
      </div>
      <nav aria-label={t('Partes do governo do Brasil', 'Parts of Brazil’s government')} className="sem-barra -mx-4 mt-3 flex overflow-x-auto border-b px-4 md:mx-0 md:px-0">
        {secoes().map((x) => (
          <Link
            key={x.id} to={para(x.id)} preventScrollReset aria-current={x.id === secao ? 'true' : undefined}
            className="relative flex h-11 shrink-0 items-center px-3 text-[0.9375rem] font-medium text-muted-foreground outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-inset focus-visible:ring-ring/50 after:absolute after:inset-x-3 after:bottom-0 after:h-0.5 after:rounded-full aria-[current]:text-foreground aria-[current]:after:bg-primary first:pl-0 first:after:left-0"
          >
            {x.nome}
          </Link>
        ))}
      </nav>
      <div className="pt-5">
        {semHistorico(d, secao) ? <SoNoSiteAtual d={d} /> : secao === 'executivo' ? <Governo1 d={d} /> : secao === 'judiciario' ? <Stf1 /> : secao === 'votacoes' ? <Votos1 /> : <Casa1 key={secao} casa={secao} d={d} />}
      </div>
    </div>
  )
}

function Brasil2({ d, secao }: { d: Dados; secao: Secao }) {
  const para = useParaSecao()
  return (
    <>
      <Palco className="pb-4">
        <div className="flex items-center justify-between gap-4 pt-1">
          <h1 className="text-3xl font-extrabold md:text-4xl">{t('Brasil', 'Brazil')}</h1>
          <SeletorMandato termos={d.termos} termo={d.termo} className={cn('min-w-0', seletorNoPalco)} />
        </div>
        <nav aria-label={t('Partes do governo do Brasil', 'Parts of Brazil’s government')} className="mt-4 grid grid-cols-5 gap-1.5 md:gap-3">
          {secoes().map((x) => (
            <Link
              key={x.id} to={para(x.id)} preventScrollReset aria-current={x.id === secao ? 'true' : undefined}
              className="flex flex-col items-center gap-1 rounded-2xl bg-palco-2 px-1 py-2 text-[0.8125rem] font-bold outline-none transition-colors hover:bg-assento-2/70 focus-visible:ring-3 focus-visible:ring-destaque aria-[current]:bg-destaque aria-[current]:text-destaque-texto md:flex-row md:justify-center md:gap-3 md:py-3 md:text-lg"
            >
              <x.Icone className="h-7 md:h-8" />
              {x.nome}
            </Link>
          ))}
        </nav>
      </Palco>
      {semHistorico(d, secao) ? <div className="mx-auto max-w-6xl p-6"><SoNoSiteAtual d={d} /></div> : secao === 'executivo' ? <Governo2 d={d} /> : secao === 'judiciario' ? <Stf2 /> : secao === 'votacoes' ? <Votos2 /> : <Casa2 key={secao} casa={secao} d={d} />}
    </>
  )
}

function Brasil3({ d, secao }: { d: Dados; secao: Secao }) {
  const { quatro } = useSite()
  const para = useParaSecao()
  return (
    <>
      <Palco className="pb-0">
        <div className="flex items-center justify-between gap-4">
          <h1 className="text-2xl font-extrabold md:text-3xl">{t('Brasil', 'Brazil')}</h1>
          <SeletorMandato termos={d.termos} termo={d.termo} className={cn('min-w-0', seletorNoPalco)} />
        </div>
        <nav aria-label={t('Partes do governo do Brasil', 'Parts of Brazil’s government')} className="-mx-4 mt-2 grid grid-cols-5 border-b border-white/15 px-1 md:mx-0 md:mt-1 md:flex md:gap-2 md:px-0">
          {secoes().map((x) => (
            <Link key={x.id} to={para(x.id)} preventScrollReset aria-current={x.id === secao ? 'true' : undefined} className={cn(aba3, 'h-14 flex-col gap-0.5! text-[0.8125rem] font-bold md:h-12 md:flex-row md:gap-2! md:px-3 md:text-base md:first:pl-0 md:first:after:left-0')}>
              <x.Icone className="h-5 md:h-6" />
              {x.nome}
            </Link>
          ))}
        </nav>
      </Palco>
      {semHistorico(d, secao) ? <Folha><SoNoSiteAtual d={d} /></Folha> : secao === 'executivo' ? (quatro ? <Suspense fallback={<Palco className="h-72"><span /></Palco>}><Governo4 d={d} /></Suspense> : <Governo3 d={d} />) : secao === 'judiciario' ? (quatro ? <Suspense fallback={<Palco className="h-96"><span /></Palco>}><Stf4 /></Suspense> : <Stf3 />) : secao === 'votacoes' ? (quatro ? <Suspense fallback={<Palco className="h-96"><span /></Palco>}><Votos4 /></Suspense> : <Votos3 />) : quatro ? <Suspense fallback={<Palco className="h-96"><span /></Palco>}><Casa4 key={secao} casa={secao} d={d} /></Suspense> : <Casa3 key={secao} casa={secao} d={d} />}
    </>
  )
}
