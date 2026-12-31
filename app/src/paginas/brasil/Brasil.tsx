import { Vizinhas } from '@/componentes/Vizinhas'
import { destinos } from '@/componentes/Moldura'
import { lazy, Suspense, useEffect } from 'react'
import { Link, Navigate, useLocation, useSearchParams } from 'react-router'
import { cn } from 'cn'
import { Externo, Fonte, Elo } from '@/componentes/basico'
import { abreBusca } from '@/componentes/Moldura'
import { SeletorMandato } from '@/componentes/SeletorMandato'
import { aba3, Folha, Palco, seletorNoPalco } from '@/componentes/Palco'
import { IconeCamara, IconePlanalto, IconeSenado, IconeStf, IconeVoto } from '@/componentes/Icones'
import { Faixa } from '@/componentes/Termo'
import { constituicao } from '@/diagramas/pecas'
import { useBrasilEleito } from '@/lib/eleitos'
import { useCabeca } from '@/lib/cabeca'
import { faltaPosse, rotulo, useBrasil, type Brasil as Dados } from '@/lib/gente'
import { data } from '@/lib/formato'
import { idioma, t } from '@/lib/idioma'
import type { Fonte as TipoFonte } from '@/lib/tipos'
import { doHashAntigo } from '@/lib/urls'
import { cabeca } from './cabeca'

// o código de cada diagrama só é baixado na tela dele
const Governo4 = lazy(() => import('@/diagramas/Governo4'))
const Votos4 = lazy(() => import('@/diagramas/Votos4'))
const Stf4 = lazy(() => import('@/diagramas/Stf4'))
const RegrasStf = lazy(() => import('./StfPartes').then((m) => ({ default: m.RegrasStf })))
const Casa4 = lazy(() => import('@/diagramas/Casa4'))

export type Secao = 'executivo' | 'senado' | 'camara' | 'judiciario' | 'votacoes'
const secoes = () => [
  { id: 'executivo' as Secao, nome: t('Governo', 'Executive'), Icone: IconePlanalto },
  { id: 'senado' as Secao, nome: t('Senado', 'Senate'), Icone: IconeSenado },
  { id: 'camara' as Secao, nome: t('Câmara', 'Chamber'), Icone: IconeCamara },
  { id: 'judiciario' as Secao, nome: 'STF', Icone: IconeStf },
  { id: 'votacoes' as Secao, nome: t('Votações', 'Votes'), Icone: IconeVoto },
]

const DE_ANTES = { 'qa-presidente': 'executivo', 'qa-senado': 'senado', 'qa-casa-sen': 'senado', 'qa-camara': 'camara', 'qa-casa-cam': 'camara' }
// os endereços de partes da página que o site já compartilhou
const DE_HASH = (hash: string): Secao | undefined => (hash.startsWith('#stf') ? 'judiciario' : secoes().find((x) => '#' + x.id === hash)?.id)

export default function Brasil() {
  const { hash, key } = useLocation()
  const [q] = useSearchParams()
  const secao = DE_HASH(hash) ?? 'executivo'
  const d = useBrasilEleito(useBrasil(q.get('mandato') ?? '', { senado: secao === 'senado', camara: secao === 'camara' }))
  const r = d.termo && rotulo(d.termo)
  const passado = d.quando === 'passado'
  useCabeca(
    passado ? t(`A política do Brasil de ${r}: presidente, ministros, senadores e deputados federais`, `Brazil’s politics, ${r}: the President, ministers, senators and federal deputies`) : (d.quando === 'futuro' ? t('Quem assume em 2027 · ', 'Who takes office in 2027 · ') : '') + cabeca.titulo[+idioma.en],
    passado ? t(`Quem governou o Brasil no mandato de ${r}: o presidente e o vice eleitos, os ministros de cada pasta, os senadores e os deputados federais eleitos. Com fonte.`, `Who governed Brazil in the ${r} term: the elected President and Vice President, the ministers of each office, and the elected senators and federal deputies. With sources.`) : cabeca.descricao[+idioma.en],
    '/brasil.html' + (d.termo && d.quando !== 'agora' ? '?mandato=' + d.termo.id : ''),
  )
  // "Procurar um político": abre a busca do site, que hoje fica no alto de todas as páginas
  useEffect(() => {
    if (hash === '#procurar') abreBusca()
  }, [hash, key])
  const antes = doHashAntigo(hash, q, DE_ANTES)
  if (antes) return <Navigate replace to={antes} />
  if (d.acabou) {
    const n = new URLSearchParams(q)
    n.delete('mandato')
    return <Navigate replace to={{ search: '?' + n, hash }} />
  }
  return <Partes d={d} secao={secao} />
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

/** O que a Constituição fixa sobre cada parte. */
function regra(s: Secao, d: Dados): { txt: string; fontes: TipoFonte[] } | null {
  const ano = d.termo?.eleicao ?? 2022
  if (s === 'executivo') return {
    txt: t(`O presidente e o vice são eleitos para 4 anos. Este mandato é o da eleição de ${ano}.`, `The president and the vice president are elected for 4 years. This is the term of the ${ano} election.`),
    fontes: [constituicao('art. 82', 'o mandato do presidente é de 4 anos', 'the president’s term is 4 years')],
  }
  if (s === 'senado') return {
    txt: t('São 81 senadores: 3 por estado e 3 pelo Distrito Federal, eleitos para 8 anos.', 'There are 81 senators: 3 per state and 3 for the Federal District, elected for 8 years.'),
    fontes: [constituicao('art. 46', '3 senadores por estado e pelo DF, com mandato de 8 anos', '3 senators per state and the Federal District, with 8-year terms')],
  }
  return {
    txt: t('São 513 deputados federais, eleitos para 4 anos. Cada estado tem de 8 a 70, conforme a população.', 'There are 513 federal deputies, elected for 4 years. Each state has from 8 to 70, depending on its population.'),
    fontes: [constituicao('arts. 44 e 45', 'a Câmara, os 4 anos e o número de deputados por estado', 'the Chamber, the 4 years and the number of deputies per state'), lc78()],
  }
}

/** De onde vêm os dados e, noutro mandato, que a lista é de quem foi eleito. */
export function Origem({ d, de, className }: { d: Dados; de: 'executivo' | 'senado' | 'camara'; className?: string }) {
  const l = de === 'executivo' ? d.governo : d[de]
  const r = regra(de, d)
  return (
    <div className={cn('mt-8 max-w-3xl space-y-2 text-sm text-muted-foreground', className)}>
      {r && <p>{r.txt} {l.conta && de !== 'executivo' && t('O partido é o da eleição de 2026, segundo o TSE, e o de hoje para quem continua.', 'The party is the one from the 2026 election, according to the TSE, and today’s party for those who stay.')}</p>}
      {l.aviso && <p>{l.aviso}</p>}
      <Fonte de={[...l.fontes, ...(r?.fontes ?? [])]} atualizado={l.atualizado} />
    </div>
  )
}
export const lc78 = (): TipoFonte => ({ veiculo: 'Lei Complementar 78', titulo: t('Lei Complementar 78, de 1993: número de deputados por estado', 'Complementary Law 78, of 1993: number of deputies per state (in Portuguese)'), url: 'https://www.planalto.gov.br/ccivil_03/leis/lcp/lcp78.htm' })
export const periodo = (d: Dados) => (d.passado && d.termo ? t(`De ${data(d.termo.inicio)} a ${data(d.termo.fim)}`, `From ${data(d.termo.inicio)} to ${data(d.termo.fim)}`) : '')

function Partes({ d, secao }: { d: Dados; secao: Secao }) {
  const para = useParaSecao()
  const [q] = useSearchParams()
  const nesta = (mandato: string) => {
    const n = new URLSearchParams(q)
    for (const k of ['ver', 'partido', 'uf']) n.delete(k)
    if (mandato) n.set('mandato', mandato)
    else n.delete('mandato')
    return `/brasil.html?${n}#${secao}`
  }
  const e = d.eleitos
  // a ordem do menu: Entenda, as partes do Brasil e depois o Estado
  const [entenda, , estado] = destinos().map((x, i) => ({ nome: x.nome, para: x.para, n: i + 1 }))
  const ordem = [entenda, ...secoes().map((x) => ({ nome: x.nome, para: '/brasil.html' + para(x.id).search.replace(/^\?$/, '') + '#' + x.id })), estado]
  const aqui = 1 + secoes().findIndex((x) => x.id === secao)
  const vem = d.quando === 'agora' && secao !== 'judiciario' && secao !== 'votacoes' && d.termos.find((x) => faltaPosse(x) && (secao !== 'executivo' || x !== d.termo))
  return (
    <>
      <Palco className="pb-0">
        <div className="flex items-center justify-between gap-x-4 gap-y-2 letrona:flex-wrap">
          <h1 className="text-2xl font-extrabold md:text-3xl">{t('Brasil', 'Brazil')}</h1>
          <SeletorMandato termos={d.termos} termo={d.termo} modo={d.quando} className={cn('min-w-0', seletorNoPalco)} />
        </div>
        <Faixa
          quando={d.quando} termo={d.termo} hoje={nesta('')} soTermo={secao === 'judiciario' || secao === 'votacoes'}
          posses={secao === 'senado' ? [[e?.senado?.posse, t('os 54 senadores eleitos em 2026', 'the 54 senators elected in 2026')]] : secao === 'camara' ? [[e?.camara?.posse, t('os deputados', 'the deputies')]] : secao === 'executivo' ? [[e?.presidencia?.posse, t('o presidente e o vice', 'the president and the vice president')]] : []}
        />
        <nav aria-label={t('Partes do governo do Brasil', 'Parts of Brazil’s government')} className="-mx-4 mt-2 grid grid-cols-5 border-b border-white/15 px-1 letrona:flex letrona:flex-wrap md:mx-0 md:mt-1 md:flex md:gap-2 md:px-0">
          {secoes().map((x) => (
            <Link key={x.id} to={para(x.id)} preventScrollReset aria-current={x.id === secao ? 'true' : undefined} className={cn(aba3, 'h-14 flex-col gap-0.5! text-[0.8125rem] font-bold md:h-12 md:flex-row md:gap-2! md:px-3 md:text-base md:first:pl-0 md:first:after:left-0 letrona:max-w-full letrona:flex-row letrona:gap-2! letrona:px-3!')}>
              <x.Icone className="h-5 md:h-6" />
              {x.nome}
            </Link>
          ))}
        </nav>
      </Palco>
      <Suspense fallback={<Palco className="espera h-96"><span /></Palco>}>
        {secao === 'executivo' ? <Governo4 d={d} hoje={nesta('')} />
          : secao === 'judiciario' ? (d.passado ? <RegrasStf hoje={nesta('')} /> : <Stf4 />)
          : secao === 'votacoes' ? (d.passado ? <OutrasVotacoes futuro={d.quando === 'futuro'} hoje={nesta('')} /> : <Votos4 />)
          : <Casa4 key={secao} casa={secao} d={d} hoje={nesta('')} />}
      </Suspense>
      <Folha className="pt-0 empty:hidden">
        {vem && <p className="border-t pt-4"><Elo para={nesta(vem.id)}>{t(`Veja quem assume em ${vem.id}`, `See who takes office in ${vem.id}`)}</Elo></p>}
      </Folha>
      <Vizinhas rotulo={t('Antes e depois', 'Before and after')} antes={ordem[aqui - 1]} depois={ordem[aqui + 1]} />
    </>
  )
}

/** O site só guarda as votações do Congresso de hoje: noutro mandato, diz isso e onde ver as outras. */
function OutrasVotacoes({ futuro, hoje }: { futuro: boolean; hoje: string }) {
  return (
    <Folha>
      <div className="max-w-prose space-y-3">
        <p>
          {futuro
            ? t('O Congresso eleito em 2026 toma posse em 1º de fevereiro de 2027. As votações deste site são as do Congresso de hoje, desde fevereiro de 2023.', 'The Congress elected in 2026 takes office on February 1, 2027. The votes on this site are those of today’s Congress, since February 2023.')
            : t('O site guarda as votações do Congresso só do mandato de hoje, desde fevereiro de 2023. As votações deste mandato estão nos sites oficiais do Senado e da Câmara.', 'This site keeps only the votes of the current term’s Congress, since February 2023. The votes of this term are on the official websites of the Senate and the Chamber.')}
        </p>
        {!futuro && (
          <ul className="space-y-1">
            <li><Externo href="https://www25.senado.leg.br/web/atividade/votacoes-nominais">{t('Votações nominais no site do Senado', 'Roll-call votes on the Senate website')}</Externo></li>
            <li><Externo href="https://dadosabertos.camara.leg.br/swagger/api.html#staticfile">{t('Dados abertos da Câmara: arquivos de votações de cada ano', 'Chamber open data: vote files for each year')}</Externo></li>
          </ul>
        )}
        <p><Elo para={hoje}>{t('Ver as votações do Congresso de hoje', 'See today’s Congress votes')}</Elo></p>
      </div>
    </Folha>
  )
}
