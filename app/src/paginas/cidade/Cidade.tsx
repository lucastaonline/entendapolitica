import { lazy, Suspense, useEffect, useMemo } from 'react'
import { useLocation, useSearchParams } from 'react-router'
import { Aviso, Carregando, Externo, Falhou, Elo, Fonte } from '@/componentes/basico'
import { useFiltro } from '@/componentes/Filtro'
import { Palco } from '@/componentes/Palco'
import { useCabeca, useCabecaFixa } from '@/lib/cabeca'
import { guarda } from '@/lib/contexto'
import { data, dataLonga, hoje, nomeUf, quantos } from '@/lib/formato'
import { cargoPrefeito, cargoVereador, listaFontes, rotulo, useCidade, type LugarCidade } from '@/lib/gente'
import { campo, frase, idioma, t } from '@/lib/idioma'
import type { Cidade as TCidade, Fonte as TFonte, Gente, Prefeitura } from '@/lib/tipos'
import { useTrilha } from '@/lib/trilha'
import { url } from '@/lib/urls'
import { cabeca } from './cabeca'
import { BRASILIA,  NORONHA } from './partes'

const Cidade4 = lazy(() => import('@/diagramas/Cidade4'))
const SemCidade4 = lazy(() => import('@/diagramas/SemCidade4').then((m) => ({ default: m.SemCidade4 })))
const SemPrefeito4 = lazy(() => import('@/diagramas/SemCidade4').then((m) => ({ default: m.SemPrefeito4 })))

export default function Cidade() {
  const [q] = useSearchParams()
  const ibge = (q.get('ibge') ?? '').replace(/\D/g, '')
  if (!ibge) return <SemCidade />
  if (ibge === BRASILIA || ibge === NORONHA) return <SemPrefeito df={ibge === BRASILIA} />
  return <Uma key={ibge} ibge={ibge} mandato={q.get('mandato') ?? ''} />
}

function Uma({ ibge, mandato }: { ibge: string; mandato: string }) {
  const { hash } = useLocation()
  const d = useCidade(ibge, mandato)
  const c = d.cidade
  const onde = c && `${c.nome} (${c.uf})`
  const r = d.termo && rotulo(d.termo)
  useCabeca(
    !onde ? cabeca.titulo[+idioma.en] : d.passado ? t(`A política de ${onde} de ${r}: prefeito, vice e vereadores eleitos`, `Politics in ${onde}, ${r}: the elected mayor, vice mayor and city councilors`) : t(`A política de ${onde}: prefeito, vice e vereadores`, `Politics in ${onde}: mayor, vice mayor and city councilors`),
    !onde ? cabeca.descricao[+idioma.en] : d.passado ? t(`Quem foi eleito em ${onde} para o mandato de ${r}: prefeito, vice e vereadores. Segundo o TSE, com fonte.`, `Who was elected in ${onde}, Brazil, for the ${r} term: mayor, vice mayor and city councilors. According to the TSE, with sources.`) : t(`Quem governa ${onde} e quem faz as leis da cidade: prefeito, vice e vereadores. Tudo com fonte.`, `Who governs ${onde}, Brazil, and who makes the city’s laws: the mayor, the vice mayor and the city councilors. Everything with sources.`),
    d.erro ? null : `/cidade.html?ibge=${ibge}` + (d.passado && d.termo ? '&mandato=' + d.termo.id : ''),
  )
  useTrilha(c ? [{ nome: nomeUf(c.uf), para: url.estado(c.uf), porta: 'estado' }] : [], c?.nome ?? '')
  useEffect(() => {
    if (c) guarda('ep-cidade', c.ibge)
  }, [c])
  const pronta = !!c && !!d.termo
  useEffect(() => {
    if (pronta && hash) document.getElementById(hash.slice(1))?.scrollIntoView({ block: 'start' })
  }, [pronta, hash])
  if (d.erro?.message === '404') return <SemCidade naoAchou />
  if (d.erro) return <div className="mx-auto max-w-6xl px-4 pt-8 md:px-6"><Falhou erro={d.erro} /></div>
  if (!c || !d.termo) return <div className="mx-auto max-w-6xl px-4 pt-8 md:px-6"><Carregando /></div>
  return <Suspense fallback={<div className="mx-auto max-w-6xl px-4 pt-8 md:px-6"><Carregando /></div>}><Cidade4 d={d} c={c} /></Suspense>
}

export type Quem = { p?: Gente | null; pref?: Prefeitura | null; vice: boolean; vago: boolean; naoConferido: boolean; cargo: string; detalhe: string; como: string; fontes: TFonte[]; txt: string }
/** Prefeito e vice, de hoje ou eleitos noutro mandato, com os casos especiais: interino, cargo vago e não conferido. */
export function quem(d: LugarCidade, c: TCidade, vice: boolean): Quem {
  const pref = d.passado ? null : vice ? c.vice : c.prefeito
  const p = d.passado ? (vice ? d.antes?.vice : d.antes?.prefeito) : pref?.nome ? pref : null
  const interino = !!pref?.interino && !vice
  const votos = pref?.votos != null && !vice ? quantos(pref.votos, 'voto em 2024', 'votos em 2024', 'vote in 2024', 'votes in 2024') : ''
  return {
    p, pref, vice, vago: !!pref?.vago, naoConferido: !!pref && !pref.nome && !pref.vago && !!pref.deixou,
    cargo: pref && !pref.genero ? (vice ? t('Vice-prefeito(a)', 'Vice Mayor') : t('Prefeito(a)', 'Mayor')) : cargoPrefeito((pref ?? p)?.genero, vice, interino),
    detalhe: d.passado ? (p as Gente | undefined)?.nota ?? '' : pref?.desde ? t(`no cargo desde ${dataLonga(pref.desde)}`, `in office since ${dataLonga(pref.desde)}`) : votos || frase('situacao', pref?.situacao),
    como: campo(pref?.comoAssumiu, pref?.comoAssumiu_en),
    txt: campo(pref?.txt, pref?.txt_en) || campo(pref?.deixou?.txt, pref?.deixou?.txt_en),
    fontes: [...listaFontes(pref?.fontes), ...listaFontes(pref?.deixou?.fontes)],
  }
}
export const nomeDe = (x: Quem) => (x.vago ? t('Cargo vago', 'Vacant') : x.naoConferido ? t('Quem governa hoje: não conferido', 'Current mayor: not checked') : t('Sem informação do TSE', 'No information from the TSE'))

export function useVereadores(d: LugarCidade, c: TCidade) {
  const lista = useMemo(
    () => (d.passado ? d.antes?.vereadores : c.vereadores.membros.map((x): Gente => ({ ...x, cargo: cargoVereador(x.genero), nota: x.exercicio && campo(x.exercicio, x.exercicio_en) }))),
    [d.passado, d.antes?.vereadores, c],
  )
  return useFiltro(lista)
}

export function OrigemCamara({ d, c }: { d: LugarCidade; c: TCidade }) {
  const v = c.vereadores
  const dia = (v.oficial && v.infoCasa?.conferido) || c.atualizado
  const velho = (Date.parse(hoje()) - Date.parse(dia)) / 864e5 > 8
  if (d.passado) return <p className="mt-6"><Fonte de={d.antes?.fontes} /></p>
  return (
    <div className="mt-6 max-w-3xl space-y-1 text-sm text-muted-foreground">
      {v.aviso && <p>{campo(v.aviso, v.aviso_en)}</p>}
      <p>
        {t(`Dados da Câmara Municipal atualizados em ${data(dia)}`, `City Council data updated on ${data(dia)}`)}
        {velho && ` ${t('(podem ter mudado desde então)', '(they may have changed since then)')}`}. <Fonte de={v.fonte} />
      </p>
    </div>
  )
}

/** Cidade que ainda não existia (ou sem dado do TSE) no mandato escolhido. */
export function SemDado({ d, c }: { d: LugarCidade; c: TCidade }) {
  const x = d.termo!
  const a = d.antes!
  return (
    <Aviso>
      <p>
        {a.primeira
          ? t(
              `No mandato de ${rotulo(x)}, ${c.nome} ainda não era um município. Segundo o TSE, a primeira eleição de prefeito e vereadores da cidade foi em ${a.primeira}.`,
              `In the ${rotulo(x)} term, ${c.nome} was not a municipality yet. According to the TSE, the city’s first election for mayor and city councilors was in ${a.primeira}.`,
            )
          : t(`O TSE não tem dados de ${c.nome} na eleição de ${x.eleicao}.`, `The TSE has no data on ${c.nome} in the ${x.eleicao} election.`)}
      </p>
      <Fonte de={a.fontes} />
    </Aviso>
  )
}
export const Conferindo = ({ c }: { c: TCidade }) =>
  c.prefeito?.aConfirmar || c.vice?.aConfirmar ? (
    <Aviso><p>{t('Estamos conferindo se quem aparece aqui ainda está no cargo.', 'We are checking whether the people shown here are still in office.')}</p></Aviso>
  ) : null
export function VotosAntes({ c }: { c: TCidade }) {
  const site = c.onde?.camara?.site ?? c.vereadores.infoCasa?.site
  return (
    <p className="max-w-prose">
      {t(
        'O site guarda as votações só do mandato de hoje, e só das Câmaras que publicam o voto de cada vereador. As votações deste mandato estão no site oficial da Câmara.',
        'The site keeps votes only for today’s term, and only from the councils that publish each councilor’s vote. The votes of this term are on the City Council’s official website.',
      )}{' '}
      {site && <Externo href={site}>{t('Site da Câmara', 'Council’s website')}</Externo>}
    </p>
  )
}
export function Rumo({ c }: { c: TCidade }) {
  return (
    <p><Elo para={url.estado(c.uf)}>{t(`Ver a política do estado: ${nomeUf(c.uf)}`, `See the state’s politics: ${nomeUf(c.uf)}`)}</Elo></p>
  )
}
export const avisoTermo = (d: LugarCidade) => (d.passado ? d.antes?.aviso : '')
export const camaraDe = (c: TCidade) => campo(c.vereadores.infoCasa?.casa ?? `Câmara Municipal de ${c.nome}`, c.vereadores.infoCasa?.casa_en ?? `${c.nome} City Council`)

/** Sem cidade escolhida: a única coisa na tela é a busca. */
function SemCidade({ naoAchou }: { naoAchou?: boolean }) {
  useCabecaFixa(cabeca, naoAchou ? null : '/cidade.html')
  const titulo = t('Qual é a sua cidade?', 'Which city is yours?')
  const txt = naoAchou ? t('Não encontramos essa cidade. Procure pelo nome.', 'We could not find that city. Search for it by name.') : t('Veja quem é o prefeito e quem são os vereadores.', 'See who the mayor and the city councilors are.')
  return <Suspense fallback={<Palco className="espera min-h-[70dvh]">{null}</Palco>}><SemCidade4 titulo={titulo} txt={txt} alerta={naoAchou} /></Suspense>
}

/** Brasília e Fernando de Noronha não têm prefeito nem vereadores: a página explica por quê. */
function SemPrefeito({ df }: { df: boolean }) {
  const nome = df ? 'Brasília' : 'Fernando de Noronha'
  const uf = df ? 'DF' : 'PE'
  useTrilha([{ nome: nomeUf(uf), para: url.estado(uf), porta: 'estado' }], nome)
  useCabeca(t(`${nome}: por que não tem prefeito`, `${nome}: why there is no mayor`), cabeca.descricao[+idioma.en], '/cidade.html?ibge=' + (df ? BRASILIA : NORONHA))
  const fonte: TFonte = {
    veiculo: 'Planalto', data: '1988-10-05', url: 'https://www.planalto.gov.br/ccivil_03/constituicao/constituicao.htm',
    titulo: df ? t('Constituição Federal, art. 32', 'Federal Constitution, art. 32') : t('Constituição Federal, ADCT, art. 15', 'Federal Constitution, ADCT, art. 15'),
  }
  const txt = df
    ? t(
        'Brasília é a capital do Brasil e fica no Distrito Federal. O Distrito Federal não pode ser dividido em municípios: por isso, lá não tem prefeito nem vereadores. Quem governa é o governador do DF, e as leis são feitas pelos deputados distritais, na Câmara Legislativa.',
        'Brasília is Brazil’s capital and is in the Federal District. The Federal District cannot be divided into municipalities, so it has no mayor and no city councilors. It is governed by the governor of the Federal District, and its laws are made by district deputies in the Legislative Chamber.',
      )
    : t(
        'Fernando de Noronha é um arquipélago que pertence a Pernambuco. Ele não é um município: é um distrito do estado. Por isso, não tem prefeito nem vereadores; quem cuida da ilha é o governo de Pernambuco.',
        'Fernando de Noronha is an archipelago that belongs to the state of Pernambuco. It is not a municipality: it is a district of the state. That is why it has no mayor and no city councilors; the island is run by the government of Pernambuco.',
      )
  return <Suspense fallback={<Palco className="espera min-h-[70dvh]">{null}</Palco>}><SemPrefeito4 df={df} nome={nome} uf={uf} txt={txt} fonte={fonte} /></Suspense>
}

