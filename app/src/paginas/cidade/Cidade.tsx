import { lazy, Suspense, useEffect, useMemo } from 'react'
import { useLocation, useSearchParams } from 'react-router'
import { cn } from 'cn'
import { Aviso, Carregando, Externo, Falhou, Fonte, Foto, LinkPessoa, NoSiteAtual, Selo2026 } from '@/componentes/basico'
import { Cena3d } from '@/componentes/Cena3d'
import { useFiltro } from '@/componentes/Filtro'
import { Hemiciclo } from '@/componentes/Hemiciclo'
import { Folha, h2de3, Palco, seletorNoPalco } from '@/componentes/Palco'
import { Fichas, GradeRostos } from '@/componentes/Rostos'
import { SeletorMandato } from '@/componentes/SeletorMandato'
import { TabelaPessoas } from '@/componentes/Tabela'
import { guarda, useSite } from '@/lib/contexto'
import { data, dataLonga, hoje, nomeUf, num, partido } from '@/lib/formato'
import { cargoPrefeito, cargoVereador, listaFontes, rotulo, useCidade, type LugarCidade } from '@/lib/gente'
import { campo, frase, t } from '@/lib/idioma'
import type { Cidade as TCidade, Fonte as TFonte, Gente, Prefeitura } from '@/lib/tipos'
import { url, useTitulo } from '@/lib/urls'
import { LeisAssinadas } from '../pessoa/Propostas'
import { avisoCidade, BRASILIA, Eleicao2024, EscolheCidade, NORONHA, OndeConferir, TrocarCidade, VotosDaCamara } from './partes'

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
  const { layout, quatro } = useSite()
  const { hash } = useLocation()
  const d = useCidade(ibge, mandato)
  const c = d.cidade
  useTitulo(c ? `${c.nome} (${c.uf})` : t('Cidade', 'City'))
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
  if (quatro) return <Suspense fallback={<div className="mx-auto max-w-6xl px-4 pt-8 md:px-6"><Carregando /></div>}><Cidade4 d={d} c={c} /></Suspense>
  return layout === 1 ? <Cidade1 d={d} c={c} /> : layout === 2 ? <Cidade2 d={d} c={c} /> : <Cidade3 d={d} c={c} />
}

export type Quem = { p?: Gente | null; pref?: Prefeitura | null; vice: boolean; vago: boolean; naoConferido: boolean; cargo: string; detalhe: string; como: string; fontes: TFonte[]; txt: string }
/** Prefeito e vice, de hoje ou eleitos noutro mandato, com os casos especiais: interino, cargo vago e não conferido. */
export function quem(d: LugarCidade, c: TCidade, vice: boolean): Quem {
  const pref = d.passado ? null : vice ? c.vice : c.prefeito
  const p = d.passado ? (vice ? d.antes?.vice : d.antes?.prefeito) : pref?.nome ? pref : null
  const interino = !!pref?.interino && !vice
  const votos = pref?.votos != null && !vice ? t(`${num(pref.votos)} votos em 2024`, `${num(pref.votos)} votes in 2024`) : ''
  return {
    p, pref, vice, vago: !!pref?.vago, naoConferido: !!pref && !pref.nome && !pref.vago && !!pref.deixou,
    cargo: pref && !pref.genero ? (vice ? t('Vice-prefeito(a)', 'Vice Mayor') : t('Prefeito(a)', 'Mayor')) : cargoPrefeito((pref ?? p)?.genero, vice, interino),
    detalhe: d.passado ? '' : pref?.desde ? t(`no cargo desde ${dataLonga(pref.desde)}`, `in office since ${dataLonga(pref.desde)}`) : votos || frase('situacao', pref?.situacao),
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
    <p className="flex flex-wrap gap-x-6 gap-y-2 text-[0.9375rem]">
      <NoSiteAtual caminho={url.estado(c.uf)} className="inline-flex items-center gap-1.5 underline decoration-current/30 underline-offset-3 hover:decoration-current">{t(`Ver a política do estado: ${nomeUf(c.uf)}`, `See the state’s politics: ${nomeUf(c.uf)}`)}</NoSiteAtual>
      <NoSiteAtual caminho={url.cidade(c.ibge) + '#proxima-eleicao'} className="inline-flex items-center gap-1.5 underline decoration-current/30 underline-offset-3 hover:decoration-current">{t('A próxima eleição e quem faz o quê', 'The next election and who does what')}</NoSiteAtual>
    </p>
  )
}
export const avisoTermo = (d: LugarCidade) => (d.passado ? d.antes?.aviso : '')
const oQueFaz = () => ({
  prefeitura: t('O prefeito e o vice comandam a prefeitura, o governo da cidade.', 'The mayor and the vice mayor lead the city government.'),
  camara: t('Os vereadores fazem as leis da cidade e fiscalizam o prefeito.', 'City councilors make the city’s laws and oversee the mayor.'),
})
export const camaraDe = (c: TCidade) => campo(c.vereadores.infoCasa?.casa ?? `Câmara Municipal de ${c.nome}`, c.vereadores.infoCasa?.casa_en ?? `${c.nome} City Council`)

/** Layout 1: tudo numa página, em linhas. */
function Cidade1({ d, c }: { d: LugarCidade; c: TCidade }) {
  const f = useVereadores(d, c)
  const h2 = 'text-xl font-semibold tracking-tight'
  const carregando = d.passado && !d.antes
  return (
    <div className="mx-auto max-w-6xl px-4 pt-5 md:px-6 md:pt-8">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-3">
        <h1 className="mr-auto text-2xl leading-tight font-semibold tracking-tight max-sm:w-full md:text-3xl">
          <span lang="pt-BR">{c.nome}</span> <span className="font-normal text-muted-foreground">{nomeUf(c.uf)}</span>
        </h1>
        <TrocarCidade className="h-10 max-sm:flex-1" />
        <SeletorMandato termos={d.termos} termo={d.termo} className="shrink-0" />
      </div>
      {carregando ? <Carregando className="mt-6" /> : d.antes?.semDado ? <div className="mt-6 max-w-2xl"><SemDado d={d} c={c} /></div> : (
        <>
          <section id="governo-cidade" aria-label={t('Quem governa a cidade', 'Who governs the city')} className="mt-5 scroll-mt-20 border-t pt-5">
            <ul className="grid gap-x-12 gap-y-5 md:grid-cols-2">
              {[quem(d, c, false), quem(d, c, true)].map((x) => (
                <li key={x.cargo + x.vice} className="group relative flex items-start gap-4">
                  <Foto p={x.p ?? { nome: '' }} vago={x.vago} className="size-24 rounded-xl md:size-28" />
                  <div className="min-w-0 pt-1">
                    <p className="text-sm text-muted-foreground">{x.cargo}</p>
                    {x.p ? <LinkPessoa p={x.p} className={cn('text-xl font-semibold tracking-tight group-hover:underline group-hover:underline-offset-4', x.p.id && 'linha-inteira')} /> : <p className="text-xl font-semibold tracking-tight">{nomeDe(x)}</p>}
                    {x.p && <p className="text-sm">{partido(x.p.partido)}{x.detalhe && <span className="text-muted-foreground"> · {x.detalhe}</span>}</p>}
                    {x.p && <Selo2026 p={x.p} className="mt-1" />}
                    {(x.como || x.txt) && <p className="mt-1.5 text-sm text-pretty text-muted-foreground">{x.como || x.txt}</p>}
                    <Fonte de={x.fontes} className="relative z-10 mt-1 block" />
                  </div>
                </li>
              ))}
            </ul>
            <div className="mt-5 max-w-3xl space-y-3 empty:hidden">
              {!d.passado && <Eleicao2024 c={c} />}
              {!d.passado && <Conferindo c={c} />}
            </div>
            <p className="mt-4 max-w-3xl text-sm text-muted-foreground">{avisoTermo(d) || (!d.passado && avisoCidade(c))}</p>
          </section>
          <section id="camara-mun" className="mt-9 scroll-mt-20">
            <h2 className={h2}>{t('Vereadores', 'City councilors')}</h2>
            <p className="mb-4 text-muted-foreground">{oQueFaz().camara}</p>
            <TabelaPessoas
              f={f} titulo={t('Vereadores', 'City councilors')} buscaRotulo={t('Nome do vereador', 'Councilor’s name')} passo={12}
              coluna={d.passado ? undefined : { nome: t('Votos em 2024', 'Votes in 2024'), valor: (p) => (p.votos != null ? <span className="tabular-nums">{num(p.votos)}</span> : '') }}
            />
            <OrigemCamara d={d} c={c} />
          </section>
          <section id="votacoes" className="mt-11 scroll-mt-20 text-[0.9375rem]">
            <h2 className={cn(h2, 'mb-3')}>{t('Como votaram na Câmara Municipal', 'How the City Council voted')}</h2>
            {d.passado ? <VotosAntes c={c} /> : <VotosDaCamara c={c} />}
          </section>
          {!d.passado && c.prefeito?.executivo && (
            <section className="mt-11 text-[0.9375rem]">
              <h2 className={cn(h2, 'mb-3')}>{t('Leis que a prefeitura assinou', 'Laws the mayor signed')}</h2>
              <LeisAssinadas e={c.prefeito.executivo} casa={t('A Câmara Municipal', 'The City Council')} />
            </section>
          )}
        </>
      )}
      <div className="mt-11"><OndeConferir c={c} titulo={h2} /></div>
      <div className="mt-8"><Rumo c={c} /></div>
    </div>
  )
}

/** Layout 2: a prefeitura e quem governa no palco; embaixo, a Câmara como um plenário em que cada cadeira é uma pessoa. */
function Cidade2({ d, c }: { d: LugarCidade; c: TCidade }) {
  const f = useVereadores(d, c)
  const acesos = useMemo(() => (f.ativo ? new Set(f.achadas) : null), [f.ativo, f.achadas])
  const h2 = 'text-2xl font-extrabold md:text-3xl'
  const carregando = d.passado && !d.antes
  const x2 = [quem(d, c, false), quem(d, c, true)]
  const n = f.todas.length
  return (
    <>
      <Palco className="pt-1">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-3">
          <h1 className="mr-auto text-3xl leading-tight font-extrabold max-sm:w-full md:text-5xl">
            <span lang="pt-BR">{c.nome}</span> <span className="font-semibold text-palco-suave">{c.uf}</span>
          </h1>
          <TrocarCidade className="h-10 rounded-full border-white/30 bg-palco-2 font-bold text-palco-texto hover:bg-assento-2/60 hover:text-palco-texto max-sm:flex-1 dark:bg-palco-2" />
          <SeletorMandato termos={d.termos} termo={d.termo} className={cn('shrink-0', seletorNoPalco)} />
        </div>
        {carregando ? <div className="h-96" /> : d.antes?.semDado ? <div className="mt-6 max-w-2xl"><SemDado d={d} c={c} /></div> : (
          <section id="governo-cidade" aria-label={t('Quem governa a cidade', 'Who governs the city')} className="mt-5 scroll-mt-6">
            <div className="grid grid-cols-2 items-start gap-4 md:grid-cols-[1fr_1.15fr_1fr] md:gap-6">
              <Cena3d nome="prefeitura" escala={1.05} className="hidden h-80 md:order-2 md:block" />
              {x2.map((x) => (
                <div key={x.cargo + x.vice} className={cn('group relative text-center', x.vice ? 'md:order-3' : 'md:order-1')}>
                  <Foto p={x.p ?? { nome: '' }} vago={x.vago} className={cn('mx-auto aspect-[4/5] w-full rounded-[2rem] bg-palco-2 text-palco-texto', x.p?.foto ? 'max-w-60' : 'max-w-40', x.p && 'transition-[scale] duration-200 group-hover:scale-[1.02]')} />
                  <p className="mt-3 text-sm font-bold text-destaque">{x.cargo}</p>
                  {x.p ? <LinkPessoa p={x.p} className={cn('text-xl leading-tight font-extrabold focus-visible:ring-destaque md:text-3xl', x.p.id && 'linha-inteira')} /> : <p className="text-xl leading-tight font-extrabold md:text-2xl">{nomeDe(x)}</p>}
                  {x.p && <p className="text-palco-suave">{partido(x.p.partido)}</p>}
                  {x.p && x.detalhe && <p className="text-sm text-palco-suave">{x.detalhe}</p>}
                </div>
              ))}
            </div>
            <div className="mx-auto mt-6 grid max-w-4xl gap-3 md:has-[>:nth-child(2)]:grid-cols-2">
              {x2.filter((x) => x.como || x.txt).map((x) => (
                <Aviso key={x.cargo} titulo={x.cargo} className="rounded-2xl"><p>{x.como || x.txt}</p><Fonte de={x.fontes} className="mt-2 block" /></Aviso>
              ))}
              {!d.passado && c.maisVotado2024 && <div className="md:col-span-2 md:[&:only-child]:col-span-1"><Eleicao2024 c={c} className="rounded-2xl text-sm" /></div>}
              {!d.passado && (c.prefeito?.aConfirmar || c.vice?.aConfirmar) && <Conferindo c={c} />}
            </div>
            <p className="mx-auto mt-4 max-w-3xl text-center text-sm text-pretty text-palco-suave">
              {avisoTermo(d) || (!d.passado && avisoCidade(c))}{' '}
              <Fonte de={d.passado ? d.antes?.fontes : x2.flatMap((x) => x.fontes)} className="inline-block" />
            </p>
          </section>
        )}
      </Palco>
      <div className="mx-auto max-w-6xl space-y-14 px-4 pt-9 md:px-6">
        {!carregando && !d.antes?.semDado && (
          <>
            <section id="camara-mun" className="scroll-mt-6">
              <div className="palco overflow-hidden rounded-[2rem] bg-palco px-4 pt-6 pb-5 text-palco-texto md:px-8">
                <div className="text-center">
                  <h2 className={h2}>{camaraDe(c)}</h2>
                  <p className="text-palco-suave">{oQueFaz().camara}</p>
                </div>
                {n > 0 && (
                  <Hemiciclo
                    key={d.termo!.id}
                    className="mx-auto mt-5 max-w-[42rem]"
                    pessoas={f.todas} acesos={acesos} rostos={f.todas.some((p) => p.foto)} mostraUf={false} rotulo={t('Vereadores', 'City councilors')}
                    linhas={n <= 13 ? 1 : n <= 27 ? 2 : 3} dentro={n <= 13 ? 0.72 : undefined}
                    centro={
                      <div>
                        <p className="text-5xl leading-none font-extrabold tabular-nums">{num(acesos ? acesos.size : n)}</p>
                        <p className="mt-1 font-bold">{acesos && f.partido ? partido(f.partido) : t('vereadores', 'councilors')}</p>
                      </div>
                    }
                  />
                )}
                <Fichas f={f} className="mt-5" />
              </div>
              <div className="mt-6"><GradeRostos f={f} buscaRotulo={t('Nome do vereador', 'Councilor’s name')} passo={14} mostraUf={false} /></div>
              <OrigemCamara d={d} c={c} />
            </section>
            <section id="votacoes" className="scroll-mt-6">
              <h2 className={cn(h2, 'mb-4')}>{t('Como votaram na Câmara Municipal', 'How the City Council voted')}</h2>
              {d.passado ? <VotosAntes c={c} /> : <VotosDaCamara c={c} cartao />}
            </section>
            {!d.passado && c.prefeito?.executivo && (
              <section>
                <h2 className={cn(h2, 'mb-4')}>{t('Leis que a prefeitura assinou', 'Laws the mayor signed')}</h2>
                <LeisAssinadas e={c.prefeito.executivo} casa={t('A Câmara Municipal', 'The City Council')} />
              </section>
            )}
          </>
        )}
        <OndeConferir c={c} titulo={h2} />
        <Rumo c={c} />
      </div>
    </>
  )
}

/**
 * Layout 3: uma faixa só com a cidade inteira: à esquerda quem governa, à direita a Câmara. Os avisos vêm logo depois,
 * em texto calmo com as fontes, e a tabela de vereadores começa em seguida.
 */
function Cidade3({ d, c }: { d: LugarCidade; c: TCidade }) {
  const f = useVereadores(d, c)
  const acesos = useMemo(() => (f.ativo ? new Set(f.achadas) : null), [f.ativo, f.achadas])
  const carregando = d.passado && !d.antes
  const x2 = [quem(d, c, false), quem(d, c, true)]
  const n = f.todas.length
  const contam = x2.filter((x) => x.como || x.txt)
  const conferindo = !d.passado && !!(c.prefeito?.aConfirmar || c.vice?.aConfirmar)
  const quadros = !d.passado && (contam.length > 0 || !!c.maisVotado2024 || conferindo)
  return (
    <>
      <Palco className="pb-5">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2.5">
          <h1 className="mr-auto text-2xl leading-tight font-extrabold max-sm:w-full md:text-3xl">
            <span lang="pt-BR">{c.nome}</span> <span className="font-semibold text-palco-suave">{nomeUf(c.uf)}</span>
          </h1>
          <TrocarCidade className="h-9 rounded-full border-white/30 bg-palco-2 font-bold text-palco-texto hover:bg-assento-2/60 hover:text-palco-texto max-sm:flex-1 dark:bg-palco-2" />
          <SeletorMandato termos={d.termos} termo={d.termo} className={cn('shrink-0', seletorNoPalco)} />
        </div>
        {carregando ? <div className="h-96" /> : d.antes?.semDado ? <div className="mt-5 max-w-2xl"><SemDado d={d} c={c} /></div> : (
          <div className="mt-4 grid items-center gap-x-6 gap-y-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,27rem)] lg:gap-x-10">
            <section id="governo-cidade" aria-label={t('Quem governa a cidade', 'Who governs the city')} className="grid scroll-mt-6 grid-cols-2 gap-x-4 sm:grid-cols-[1fr_1fr_1.1fr] sm:gap-x-6">
              {x2.map((x) => (
                <div key={x.cargo + x.vice} className="group relative">
                  <Foto p={x.p ?? { nome: '' }} vago={x.vago} className={cn('aspect-[6/5] w-full rounded-xl bg-palco-2 text-palco-texto sm:aspect-[6/7]', x.p && 'transition-[scale] duration-200 group-hover:scale-[1.02]')} />
                  <p className="mt-2 text-sm font-bold text-palco-suave">{x.cargo}</p>
                  {x.p ? <LinkPessoa p={x.p} className={cn('text-lg leading-tight font-extrabold focus-visible:ring-destaque lg:text-xl', x.p.id && 'linha-inteira')} /> : <p className="text-lg leading-tight font-extrabold">{nomeDe(x)}</p>}
                  {x.p && <p className="leading-snug">{partido(x.p.partido)}</p>}
                  {x.p && x.detalhe && <p className="text-sm text-palco-suave">{x.detalhe}</p>}
                </div>
              ))}
              <Cena3d nome="prefeitura" escala={0.62} className="hidden h-60 self-center sm:block" />
            </section>
            {n > 0 && (
              <Hemiciclo
                key={d.termo!.id}
                className="mx-auto w-full max-w-[27rem]"
                pessoas={f.todas} acesos={acesos} rostos={f.todas.some((p) => p.foto)} mostraUf={false} rotulo={t('Vereadores', 'City councilors')}
                linhas={n <= 13 ? 1 : n <= 27 ? 2 : 3} dentro={n <= 13 ? 0.72 : 0.52} enxuto={n > 13}
                centro={
                  <div>
                    <p className="text-4xl leading-none font-extrabold tabular-nums">{num(acesos ? acesos.size : n)}</p>
                    <p className="font-bold">{acesos && f.partido ? partido(f.partido) : t('vereadores', 'councilors')}</p>
                  </div>
                }
              />
            )}
          </div>
        )}
      </Palco>
      <Folha className="space-y-10">
        {!carregando && !d.antes?.semDado && (
          <>
            {quadros && (
              <div className="mb-7 grid gap-x-12 gap-y-4 text-sm md:grid-cols-2">
                {(contam.length > 0 || conferindo) && (
                  <div className="space-y-3">
                    {contam.map((x) => (
                      <div key={x.cargo}><h2 className="font-bold">{x.cargo}</h2><p className="text-pretty">{x.como || x.txt}</p><Fonte de={x.fontes} className="mt-1 block" /></div>
                    ))}
                    {conferindo && <Conferindo c={c} />}
                  </div>
                )}
                <Eleicao2024 c={c} linha />
              </div>
            )}
            <section id="camara-mun" className="scroll-mt-6">
              <h2 className={h2de3}>{t('Vereadores', 'City councilors')}</h2>
              <p className="mb-3 text-muted-foreground">{oQueFaz().camara}</p>
              <TabelaPessoas
                f={f} titulo={t('Vereadores', 'City councilors')} buscaRotulo={t('Nome do vereador', 'Councilor’s name')} passo={12}
                coluna={d.passado ? undefined : { nome: t('Votos em 2024', 'Votes in 2024'), valor: (p) => (p.votos != null ? <span className="tabular-nums">{num(p.votos)}</span> : '') }}
              />
              <OrigemCamara d={d} c={c} />
              <p className="mt-1 max-w-3xl text-sm text-muted-foreground">{avisoTermo(d) || (!d.passado && avisoCidade(c))} {!d.passado && <Fonte de={x2.flatMap((x) => x.fontes)} />}</p>
            </section>
            <section id="votacoes" className="scroll-mt-6 text-[0.9375rem]">
              <h2 className={cn(h2de3, 'mb-3')}>{t('Como votaram na Câmara Municipal', 'How the City Council voted')}</h2>
              {d.passado ? <VotosAntes c={c} /> : <VotosDaCamara c={c} />}
            </section>
            {!d.passado && c.prefeito?.executivo && (
              <section className="text-[0.9375rem]">
                <h2 className={cn(h2de3, 'mb-3')}>{t('Leis que a prefeitura assinou', 'Laws the mayor signed')}</h2>
                <LeisAssinadas e={c.prefeito.executivo} casa={t('A Câmara Municipal', 'The City Council')} />
              </section>
            )}
          </>
        )}
        <OndeConferir c={c} titulo={h2de3} />
        <Rumo c={c} />
      </Folha>
    </>
  )
}

/** Sem cidade escolhida: a única coisa na tela é a busca. */
function SemCidade({ naoAchou }: { naoAchou?: boolean }) {
  const { layout, quatro } = useSite()
  useTitulo(t('Cidade', 'City'))
  const titulo = t('Qual é a sua cidade?', 'Which city is yours?')
  const txt = naoAchou ? t('Não encontramos essa cidade. Procure pelo nome.', 'We could not find that city. Search for it by name.') : t('Veja quem é o prefeito e quem são os vereadores.', 'See who the mayor and the city councilors are.')
  if (quatro) return <Suspense fallback={<Palco className="min-h-[70dvh]">{null}</Palco>}><SemCidade4 titulo={titulo} txt={txt} alerta={naoAchou} /></Suspense>
  if (layout === 1)
    return (
      <div className="mx-auto max-w-2xl px-4 pt-10 md:pt-20">
        <h1 className="text-3xl font-semibold tracking-tight">{titulo}</h1>
        <p className="mt-1 mb-5 text-lg text-muted-foreground" role={naoAchou ? 'alert' : undefined}>{txt}</p>
        <EscolheCidade className="border shadow-sm" />
      </div>
    )
  return (
    <Palco className="min-h-[70dvh] pt-2">
      <div className="mx-auto max-w-2xl text-center">
        <Cena3d nome="prefeitura" className="h-72" />
        <h1 className="text-4xl font-extrabold md:text-5xl">{titulo}</h1>
        <p className="mt-2 mb-6 text-lg text-palco-suave" role={naoAchou ? 'alert' : undefined}>{txt}</p>
        <EscolheCidade className={cn('text-left', layout === 2 && 'rounded-3xl!')} />
      </div>
    </Palco>
  )
}

/** Brasília e Fernando de Noronha não têm prefeito nem vereadores: a página explica por quê. */
function SemPrefeito({ df }: { df: boolean }) {
  const { layout, quatro } = useSite()
  const nome = df ? 'Brasília' : 'Fernando de Noronha'
  const uf = df ? 'DF' : 'PE'
  useTitulo(nome)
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
  if (quatro) return <Suspense fallback={<Palco className="min-h-[70dvh]">{null}</Palco>}><SemPrefeito4 df={df} nome={nome} uf={uf} txt={txt} fonte={fonte} /></Suspense>
  const corpo = (
    <>
      <p className="mt-4 text-lg text-pretty">
        {txt}
      </p>
      <p className="mt-2 text-sm"><Fonte de={fonte} />, <span className="text-xs text-muted-foreground">{fonte.titulo}</span></p>
      <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3">
        <NoSiteAtual caminho={url.estado(uf)} className="inline-flex items-center gap-1.5 font-medium underline underline-offset-3">{t(`Ver quem governa: ${nomeUf(uf)}`, `See who governs: ${nomeUf(uf)}`)}</NoSiteAtual>
        <TrocarCidade className={layout !== 1 ? 'rounded-full border-white/30 bg-palco-2 text-palco-texto hover:bg-assento-2/60 hover:text-palco-texto dark:bg-palco-2' : undefined} />
      </div>
    </>
  )
  if (layout !== 1)
    return <Palco className="pt-4 pb-14"><div className="max-w-3xl"><h1 className="text-4xl font-extrabold md:text-5xl">{nome}</h1>{corpo}</div></Palco>
  return <div className="mx-auto max-w-6xl px-4 pt-8 md:px-6"><div className="max-w-2xl"><h1 className="text-3xl font-semibold tracking-tight">{nome}</h1>{corpo}</div></div>
}

