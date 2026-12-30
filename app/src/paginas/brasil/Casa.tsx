import { useMemo } from 'react'
import { Carregando, Falhou } from '@/componentes/basico'
import { useFiltro } from '@/componentes/Filtro'
import { Hemiciclo } from '@/componentes/Hemiciclo'
import { Folha, Palco } from '@/componentes/Palco'
import { Fichas, GradeRostos } from '@/componentes/Rostos'
import { TabelaPessoas } from '@/componentes/Tabela'
import { nomeUf, num, partido } from '@/lib/formato'
import type { Brasil } from '@/lib/gente'
import { t } from '@/lib/idioma'
import type { Casa } from '@/lib/votos'
import { Origem } from './Brasil'

const textos = (casa: Casa) =>
  casa === 'senado'
    ? { titulo: t('Senadores', 'Senators'), busca: t('Nome do senador', 'Senator’s name'), gente: t('senadores', 'senators'), oque: t('Cada estado tem 3 senadores.', 'Each state has 3 senators.') }
    : { titulo: t('Deputados federais', 'Federal deputies'), busca: t('Nome do deputado', 'Deputy’s name'), gente: t('deputados', 'deputies'), oque: t('Quanto mais gente mora no estado, mais deputados ele tem.', 'The more people live in a state, the more deputies it has.') }

export function Casa1({ casa, d }: { casa: Casa; d: Brasil }) {
  const l = d[casa]
  const f = useFiltro(l.lista)
  const x = textos(casa)
  if (l.erro) return <Falhou erro={l.erro} />
  if (!l.lista) return <Carregando linhas={10} />
  return (
    <>
      <h2 className="sr-only">{x.titulo}</h2>
      <TabelaPessoas f={f} titulo={x.titulo} buscaRotulo={x.busca} />
      <Origem l={l} />
    </>
  )
}

export function Casa2({ casa, d }: { casa: Casa; d: Brasil }) {
  const l = d[casa]
  const f = useFiltro(l.lista)
  const x = textos(casa)
  const acesos = useMemo(() => (f.ativo ? new Set(f.achadas) : null), [f.ativo, f.achadas])
  const sorteio = useMemo(() => (l.lista ? Math.floor(Math.random() * l.lista.length) : undefined), [l.lista])
  if (l.erro) return <div className="p-6"><Falhou erro={l.erro} /></div>
  return (
    <>
      <Palco className="pt-1 pb-6">
        {!l.lista ? <div className="aspect-[1.9] w-full" /> : (
          <>
            <Hemiciclo
              key={casa + d.termo?.id}
              className="mx-auto max-w-[min(56rem,calc((100dvh-17rem)*1.9))] min-w-[min(100%,34rem)]"
              pessoas={l.lista}
              vagas={Math.max(0, (l.total ?? 0) - l.lista.length)}
              acesos={acesos}
              rostos={casa === 'senado' && l.lista.some((p) => p.foto)}
              comeca={sorteio}
              rotulo={x.titulo}
              centro={
                <div>
                  <p className="text-5xl leading-none font-extrabold tabular-nums">{num(acesos ? acesos.size : l.lista.length)}</p>
                  <p className="mt-1 font-bold">{acesos ? [f.partido && partido(f.partido), f.uf && nomeUf(f.uf)].filter(Boolean).join(' · ') || x.gente : x.gente}</p>
                </div>
              }
            />
            <Fichas f={f} className="mt-5" />
          </>
        )}
      </Palco>
      <div className="mx-auto max-w-6xl px-4 pt-6 md:px-6">
        <h2 className="text-2xl font-extrabold">{x.titulo}</h2>
        <p className="mt-0.5 mb-4 text-muted-foreground">{x.oque} {t('Os partidos vão de A a Z: o lugar no desenho não quer dizer nada.', 'Parties go from A to Z: the position in the drawing means nothing.')}</p>
        {l.lista ? <GradeRostos f={f} buscaRotulo={x.busca} /> : <Carregando />}
        <Origem l={l} />
      </div>
    </>
  )
}

/** Layout 3: em cima, todo mundo no desenho; embaixo, a tabela. O filtro é um só: o que ele acha acende no desenho. */
export function Casa3({ casa, d }: { casa: Casa; d: Brasil }) {
  const l = d[casa]
  const f = useFiltro(l.lista)
  const x = textos(casa)
  const acesos = useMemo(() => (f.ativo ? new Set(f.achadas) : null), [f.ativo, f.achadas])
  const sorteio = useMemo(() => (l.lista ? Math.floor(Math.random() * l.lista.length) : undefined), [l.lista])
  if (l.erro) return <Folha><Falhou erro={l.erro} /></Folha>
  return (
    <>
      <Palco className="pt-3 pb-3 md:pt-4 md:pb-5">
        <div className="grid items-center gap-x-8 gap-y-2 lg:grid-cols-[15rem_minmax(0,1fr)]">
          <div className="max-sm:sr-only">
            <h2 className="text-2xl leading-tight font-extrabold lg:text-3xl">{l.lista && num(l.lista.length)} {x.titulo.toLowerCase()}</h2>
            <p className="mt-1.5 text-palco-suave">{x.oque} <span className="lg:mt-3 lg:block">{ordem()}</span></p>
          </div>
          {!l.lista ? <div className="mx-auto aspect-[1.9] w-full max-w-[min(44rem,calc((100dvh-27rem)*1.9))]" /> : (
            <Hemiciclo
              key={casa + d.termo?.id}
              className="mx-auto w-full max-w-[min(44rem,calc((100dvh-27rem)*1.9))] min-w-[min(100%,30rem)]"
              pessoas={l.lista}
              vagas={Math.max(0, (l.total ?? 0) - l.lista.length)}
              acesos={acesos}
              rostos={casa === 'senado' && l.lista.some((p) => p.foto)}
              dentro={casa === 'senado' ? 0.47 : undefined}
              comeca={sorteio}
              rotulo={x.titulo}
              centro={
                <div>
                  <p className="text-4xl leading-none font-extrabold tabular-nums lg:text-5xl">{num(acesos ? acesos.size : l.lista.length)}</p>
                  <p className="mt-1 font-bold">{acesos ? [f.partido && partido(f.partido), f.uf && nomeUf(f.uf)].filter(Boolean).join(' · ') || x.gente : x.gente}</p>
                </div>
              }
            />
          )}
        </div>
      </Palco>
      <Folha className="pt-4 md:pt-5">
        {l.lista ? <TabelaPessoas f={f} titulo={x.titulo} buscaRotulo={x.busca} /> : <Carregando />}
        <p className="mt-6 text-sm text-muted-foreground sm:hidden">{x.oque} {ordem()}</p>
        <Origem l={l} className="max-sm:mt-3" />
      </Folha>
    </>
  )
}
const ordem = () => t('No desenho, os partidos vão de A a Z: o lugar não quer dizer nada.', 'In the drawing, parties go from A to Z: the position means nothing.')
