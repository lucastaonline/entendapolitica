import { lazy, Suspense, useEffect } from 'react'
import { useLocation, useNavigate, useSearchParams } from 'react-router'
import { ArrowRight, FileText, History, UserRound, Vote, Wallet } from 'lucide-react'
import { cn } from 'cn'
import { Tabs, TabsContent } from '@/components/ui/tabs'
import { Button } from '@/components/ui/button'
import { NativeSelect, NativeSelectOption } from '@/components/ui/native-select'
import { Aviso, Carregando, Externo, Falhou, Fonte, Ir } from '@/componentes/basico'
import { Fatos } from '@/componentes/Gaveta'
import { botaoGrande, Dobra, fraseGrande, SaberMais } from '@/componentes/Dobra'
import { Folha, Palco, seletorNoPalco } from '@/componentes/Palco'
import { constituicao } from '@/diagramas/pecas'
import { useCabeca } from '@/lib/cabeca'
import { listaFontes } from '@/lib/gente'
import type { Achado } from '@/lib/gente'
import { campo, frase, t } from '@/lib/idioma'
import { data, dataLonga, doEstado, hoje, idade, nomeUf, num, partido } from '@/lib/formato'
import { esfera, oQueFazCargo, trabalho } from '@/lib/cargos'
import { fatos, type Fato, type Secao } from '@/lib/fatos'
import { dentro, perfilDeHoje, resumoDe, todasAsFontes, usePessoa, useVista, type Vazio } from '@/lib/pessoa'
import { cargoLugar, fontesItem, periodoT, resultadoT, rotuloT, useHistoria, type Historia, type MandatoT } from '@/lib/trajetoria'
import { useTrilha } from '@/lib/trilha'
import { url, useMonta, useTrocaParams } from '@/lib/urls'
import type { Perfil } from '@/lib/tipos'
import { OndeVer, SemDados, temOndeVer } from './OndeVer'
import { Comissoes, Gastos } from './Outros'
import { LeisAssinadas, Propostas } from './Propostas'
import { ListaFontes, Topo } from './Topo'
import { useDaPessoa, useSemNome } from './cabecalho'
import { Trajetoria } from './Trajetoria'
import { VotosDaPessoa } from './Votos'
const Resumo4 = lazy(() => import('@/diagramas/Resumo4'))
const Mais4 = lazy(() => import('@/diagramas/Resumo4').then((m) => ({ default: m.Mais4 })))
const Stf = lazy(() => import('./Stf'))
const Eleito26 = lazy(() => import('./Eleito26'))

export default function Pessoa() {
  const [q] = useSearchParams()
  const id = q.get('id') ?? ''
  if (id.startsWith('e26-')) return <Suspense fallback={<Esperando />}><Eleito26 key={id} id={id} /></Suspense>
  return <Achada key={id} id={id} />
}
export const Esperando = ({ erro }: { erro?: Error }) => (
  <div className="mx-auto max-w-6xl px-4 pt-8 md:px-6">
    <SemNome erro={erro} />
    <h1 className="mb-5 text-2xl font-semibold">{erro ? t('Não encontramos esta pessoa', 'We could not find this person') : t('Carregando o perfil', 'Loading the profile')}</h1>
    {erro ? <Falhou erro={erro} /> : <Carregando />}
  </div>
)

export function SemNome({ erro }: { erro?: Error }) {
  useSemNome(!!erro)
  return null
}

function Achada({ id }: { id: string }) {
  const [q] = useSearchParams()
  const { p, a, vazio, erro } = usePessoa(id)
  if (vazio) return <CargoVago v={vazio} />
  if (!p) return <Esperando erro={erro} />
  if (p.tipo === 'stf' && a.stf && !q.get('mandato')) return <Suspense fallback={<Esperando />}><Stf p={p} d={a.stf} /></Suspense>
  return <Completo base={p} a={a} />
}

/** Ninguém no cargo, ou quem governa hoje não foi conferido: a página diz por quê. */
function CargoVago({ v }: { v: Vazio }) {
  const [q] = useSearchParams()
  useCabeca(v.titulo, v.txt, url.pessoa(q.get('id') ?? ''))
  useTrilha([...(v.uf ? [{ nome: nomeUf(v.uf), para: url.estado(v.uf), porta: 'estado' as const }] : []), ...(v.cidade ? [{ nome: v.cidade.nome, para: url.cidade(v.cidade.ibge), porta: 'cidade' as const }] : [])], v.titulo)
  return (
    <>
      <Palco className="pt-2 pb-6"><h1 className="mx-auto max-w-3xl text-3xl font-extrabold">{v.titulo}</h1></Palco>
      <div className="mx-auto max-w-3xl px-4 pt-6 md:px-6">
        <p className="max-w-prose">{v.txt}</p>
        <Fonte de={v.fontes} className="mt-3 block" />
        {(v.cidade || v.uf) && (
          <Button asChild className="mt-6"><Ir para={v.cidade ? url.cidade(v.cidade.ibge) : url.estado(v.uf)}>{t(`Ver a política de ${v.cidade?.nome ?? nomeUf(v.uf)}`, `See politics in ${v.cidade?.nome ?? nomeUf(v.uf)}`)}</Ir></Button>
        )}
      </div>
    </>
  )
}

type Aba = { id: Secao; nome: string; ver(): React.ReactNode }
const EXEC = /^(pres|gov|pref)$/
const LEGIS = /^(dep|sen|dest|ddist|ver)$/
const ICONES = { sobre: UserRound, propostas: FileText, votacoes: Vote, gastos: Wallet, trajetoria: History }
function abasDe(p: Perfil, md?: MandatoT): Aba[] {
  const l: Aba[] = []
  const leis = md ? EXEC.test(p.tipo) : EXEC.test(p.tipo) && !!p.executivo
  const temProp = !!p.propostas
  if (md ? !/^(stf|min)$/.test(p.tipo) : temProp || leis)
    l.push({
      id: 'propostas', nome: leis ? t('Leis e propostas', 'Laws and proposals') : t('Propostas', 'Proposals'),
      ver: () => (
        <>
          {leis && <section id="leis" className="mb-10 scroll-mt-20">{md && !p.executivo ? <SemDados v={p} md={md} oque="leis" /> : <LeisAssinadas p={p} />}</section>}
          {temProp ? <Propostas p={p} periodo={md && periodoT(md)} /> : md && <SemDados v={p} md={md} oque="propostas" />}
        </>
      ),
    })
  const temVoto = !!(p.votacoes?.lista?.length || p.votacoes?.votos?.length || p.votacoes?.arquivo)
  if (temVoto || (md && LEGIS.test(p.tipo))) l.push({ id: 'votacoes', nome: t('Votações', 'Votes'), ver: () => (temVoto ? <VotosDaPessoa p={p} /> : <SemDados v={p} md={md!} oque="votacoes" />) })
  if (p.gastos || (md && LEGIS.test(p.tipo))) l.push({ id: 'gastos', nome: t('Gastos', 'Spending'), ver: () => (p.gastos ? <Gastos p={p} /> : <SemDados v={p} md={md!} oque="gastos" />) })
  return l
}

/** Os endereços de hoje (#leis, #fontes, #sobre…) levam para a aba certa e, se for o caso, até o pedaço dela. */
const DENTRO: Record<string, Secao> = { leis: 'propostas', fontes: 'sobre', 'onde-ver': 'sobre', resumo: 'sobre', historico: 'trajetoria' }
export function useRolaAte(alvo?: string) {
  const { key } = useLocation()
  useEffect(() => {
    if (!alvo) return
    let n = 0
    const rola = () => { document.getElementById(alvo)?.scrollIntoView(); if (++n > 12) para() }
    const i = setInterval(rola, 120)
    const para = () => { clearInterval(i); for (const e of ['wheel', 'touchstart', 'keydown', 'pointerdown']) removeEventListener(e, para) }
    for (const e of ['wheel', 'touchstart', 'keydown', 'pointerdown']) addEventListener(e, para, { passive: true })
    return para
  }, [alvo, key])
}
const FILTROS = ['prop-papel', 'prop-status', 'prop-tema', 'prop-q', 'voto-tipo', 'voto']
function useAba(ids: string[]) {
  const loc = useLocation()
  const navega = useNavigate()
  const h = loc.hash.slice(1)
  const aba = ids.includes(h) ? h : ids.includes(DENTRO[h]) ? DENTRO[h] : 'sobre'
  useRolaAte(h in DENTRO && DENTRO[h] === aba ? h : undefined)
  const vai = (v: string, filtro?: Record<string, string>, replace?: boolean) => {
    const q = new URLSearchParams(loc.search)
    if (filtro) for (const k of FILTROS) if (k.startsWith(v === 'votacoes' ? 'voto' : 'prop')) q.delete(k)
    for (const [k, x] of Object.entries(filtro ?? {})) q.set(k, x)
    void navega({ pathname: loc.pathname, search: q.toString(), hash: v === 'sobre' ? '' : '#' + v }, { replace })
  }
  // trocar de aba não enche o botão Voltar; ir de um desenho para a lista, sim
  return [aba, (v: string) => vai(v, undefined, true), vai] as const
}

function Contato({ p, className }: { p: Perfil; className?: string }) {
  const l = p.links ?? {}
  if (!l.oficial && !l.email && !l.redes?.length) return null
  return (
    <p className={cn('flex flex-wrap items-center gap-x-4 text-sm [&_a]:min-h-11 [&_a]:content-center md:[&_a]:min-h-8', className)}>
      {l.oficial && <Externo href={l.oficial}>{t('Página oficial', 'Official page')}</Externo>}
      {l.email && <a className="break-all underline decoration-current/30 underline-offset-3 hover:decoration-current" href={'mailto:' + l.email}>{l.email}</a>}
      {l.redes?.map((r) => {
        const u = typeof r === 'string' ? r : r.url
        return <Externo key={u} href={u}>{(typeof r === 'string' ? '' : r.nome) || (URL.canParse(u) ? new URL(u).hostname.replace(/^(www|m)\./, '') : u)}</Externo>
      })}
    </p>
  )
}

/** Os fatos de um mandato que já acabou. */
function fatosDoMandato(p: Perfil, md: MandatoT, h: Historia): Fato[] {
  const it = md.it
  const fontes = fontesItem(it, h.arq)
  const l: Fato[] = [{ nome: t('Cargo', 'Office'), valor: cargoLugar(md, p.genero, h.arq), fontes }]
  const legis = md.m && (md.m as { dl?: unknown }).dl
  l.push(
    md.m && !legis && md.f ? { nome: t('Período', 'Period'), valor: t(`de ${dataLonga(md.i)} a ${dataLonga(md.f)}`, `${dataLonga(md.i)} to ${dataLonga(md.f)}`) }
      : legis ? { nome: t('Período', 'Period'), valor: t(`legislatura de ${periodoT(md)}`, `${periodoT(md)} legislature`), nota: t('A Câmara não publica o dia em que cada um entrou e saiu nessa legislatura.', 'The Chamber does not publish the day each member started and left in that legislature.') }
        : !md.f ? { nome: t('Período', 'Period'), valor: t(`desde ${dataLonga(md.i)}`, `since ${dataLonga(md.i)}`) }
          : { nome: t('Período', 'Period'), valor: periodoT(md), nota: t('O mandato para o qual foi eleito(a).', 'The term this person was elected for.') },
  )
  const como = md.como === 'suplente' || md.m?.como === 'suplente' ? t('Era suplente e assumiu a vaga.', 'Was an alternate and took over the seat.')
    : it.k === 'c' ? `${resultadoT(it, p.genero)}${t(' na eleição de ', ' in the ')}${it.a}${t('', ' election')}` : it.k === 'a' ? campo(it.txt, it.txt_en) : ''
  if (como) l.push({ nome: t('Como chegou ao cargo', 'How they took office'), valor: como, fontes })
  if (it.v) l.push({ nome: t('Votos', 'Votes'), valor: num(it.v), fontes })
  if (md.p) l.push({ nome: t('Partido na época', 'Party at the time'), valor: partido(md.p) })
  const i = p.nascimento && idade(p.nascimento, md.i)
  if (i) l.push({ nome: t('Idade no começo do mandato', 'Age when the term began'), valor: t(`${i} anos`, `${i} years old`) })
  if (p.nomeCivil && p.nomeCivil !== p.nome) l.push({ nome: t('Nome completo', 'Full name'), valor: p.nomeCivil })
  if (md.aprox) l.push({ nome: t('Datas aproximadas', 'Approximate dates'), valor: t('As datas são as do mandato para o qual a pessoa foi eleita. Ela pode ter saído antes do fim.', 'The dates are those of the term the person was elected for. They may have left before it ended.') })
  return l
}

export function Mandatos({ h, md, p }: { h: Historia; md?: MandatoT; p: Perfil }) {
  const troca = useTrocaParams()
  const lista = [...(h.futuro ? [h.futuro] : []), ...h.mandatos]
  if (lista.length < 2) return null
  const agora = h.atual ?? lista.find((x) => !x.id)
  return (
    <div className={cn('mt-2.5 max-w-sm', seletorNoPalco)}>
      <NativeSelect
        className="w-full" aria-label={t('Escolha um mandato para ver só o que é daquele período', 'Pick a term to see only what belongs to that period')} value={md?.id ?? agora?.id ?? ''}
        onChange={(e) => {
          const x = lista.find((k) => k.id === e.target.value)
          troca({ ...Object.fromEntries(FILTROS.map((k) => [k, ''])), mandato: !x || x.hoje ? '' : x.id })
        }}
      >
        {!agora && <NativeSelectOption value="">{t('Hoje', 'Today')}</NativeSelectOption>}
        {lista.map((x) => (
          <NativeSelectOption key={x.id} value={x.id}>{rotuloT(x, p.genero, h.arq)}</NativeSelectOption>
        ))}
      </NativeSelect>
    </div>
  )
}

/** Qual mandato está aberto, quando não é o de hoje. */
export function Vendo({ md, h, g }: { md: MandatoT; h: Historia; g?: string }) {
  const troca = useTrocaParams()
  return (
    <div role="status" className="border-b bg-secondary">
      <p className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-4 px-4 py-1.5 text-sm md:px-6">
        <span>{t('Você está vendo:', 'You are viewing:')} <b>{cargoLugar(md, g, h.arq)}, {periodoT(md)}</b></span>
        <button type="button" className="min-h-11 rounded-sm font-semibold underline underline-offset-3 outline-none focus-visible:ring-3 focus-visible:ring-ring/50 md:min-h-8" onClick={() => troca({ ...Object.fromEntries(FILTROS.map((k) => [k, ''])), mandato: '' })}>{t('Voltar para hoje', 'Back to today')}</button>
      </p>
    </div>
  )
}

function DadosDe({ p }: { p: Perfil }) {
  const dia = p.infoCasa?.conferido
  if (!dia || !(/^(dest|ddist|ver)$/.test(p.tipo) || (/^(gov|pref)$/.test(p.tipo) && (p.propostas || p.executivo)))) return null
  const velho = Date.parse(hoje()) - Date.parse(dia) > 8 * 864e5
  const casa = p.tipo === 'ver' || p.tipo === 'pref' ? t('da Câmara Municipal', 'City Council') : p.uf === 'DF' ? t('da Câmara Legislativa', 'Legislative Chamber') : t('da Assembleia', 'State Assembly')
  return <p className="text-sm text-muted-foreground">{t(`Dados ${casa} atualizados em ${data(dia)}`, `${casa} data updated on ${data(dia)}`)}{velho && t(' (podem ter mudado desde então)', ' (may have changed since then)')}.</p>
}

export function Completo({ base, a }: { base: Perfil; a: Achado }) {
  const [q] = useSearchParams()
  const troca = useTrocaParams()
  const monta = useMonta()
  const min = base.tipo === 'min'
  const { h, erro } = useHistoria(base)
  const pedido = q.get('mandato')
  const achado = pedido ? h?.mandatos.find((x) => x.id === pedido) : undefined
  const md = achado && !achado.hoje && !achado.futuro ? achado : undefined
  const proximo = !!pedido && !!h?.futuro && h.futuro.id === pedido
  useEffect(() => { if (pedido && h && !md && !proximo) troca({ mandato: '' }) }, [pedido, h, md, proximo, troca])
  const vista = useVista(base, md, h)
  const deHoje = perfilDeHoje(base, h)
  const comData = deHoje.mandato?.inicio || !h?.atual ? deHoje : { ...deHoje, mandato: { ...deHoje.mandato, inicio: h.atual.i, fim: deHoje.mandato?.fim ?? h.atual.f ?? undefined } }
  const p = (md ? vista.p : comData) ?? base
  const carregando = !!pedido && (!h || (!!md && !vista.p))
  const l = [...abasDe(p, md), {
    id: 'trajetoria' as Secao, nome: t('Histórico', 'History'),
    ver: () => (
      <Trajetoria
        p={base} h={h} erro={erro} sel={md ?? h?.atual} para={(x) => monta(url.pessoa(base.id) + (x.hoje || x.futuro ? '' : '&mandato=' + encodeURIComponent(x.id)))}
        conta={(x) => {
          const todas = base.propostas?.lista
          if (!x.m || x.m.pf !== base.id || !todas) return undefined
          const r = resumoDe(todas.filter(dentro(x.fr)))
          return { prop: r.total, lei: r.lei ?? 0 }
        }}
      />
    ),
  }]
  const [aba, trocaAba, vai] = useAba(['sobre', ...l.map((x) => x.id)])
  const abas = [{ id: 'sobre' as Secao, nome: t('Resumo', 'Summary') }, ...l].map((x) => ({ id: x.id, nome: x.nome, Icone: ICONES[x.id as keyof typeof ICONES] }))
  const faz = oQueFazCargo(p)
  const m = a.ministerio
  const hojeNaoPassado = !md
  const trab = trabalho(p)
  const temDesenho = !min && !!(p.propostas?.resumo.total || p.votacoes?.resumo?.total || p.executivo?.leisSancionadas != null || p.executivo?.vetos != null)
  const cidade = typeof p.municipio === 'object' ? p.municipio : undefined
  const lugar = cidade?.ibge ? { nome: t(`Ver a política de ${cidade.nome}`, `See politics in ${cidade.nome}`), para: url.cidade(cidade.ibge) } : p.uf && esfera(p.tipo) === 'estado' ? { nome: t(`Ver a política ${doEstado(p.uf)}`, `See politics in ${nomeUf(p.uf)}`), para: url.estado(p.uf) } : { nome: t('Ver quem governa o Brasil', 'See who governs Brazil'), para: url.brasil() }
  useDaPessoa({ ...base, pasta: min && m ? campo(m.ministerio, m.ministerio_en) : undefined }, md && h ? { cargo: cargoLugar(md, base.genero, h.arq), periodo: periodoT(md) } : undefined, !proximo)
  if (proximo) return <Suspense fallback={<Esperando />}><Eleito26 id={base.id} de={base} /></Suspense>
  return (
    <Tabs value={aba} onValueChange={trocaAba} className="block">
      <Topo
        p={p} abas={abas} tempo={!!p.mandato?.inicio}
        sub={md && h ? [cargoLugar(md, p.genero, h.arq), md.p && partido(md.p), periodoT(md)].filter(Boolean).join(' · ') : undefined}
        chips={hojeNaoPassado ? [
          p.mandato?.como === 'suplente' && t('Era suplente e assumiu a vaga', 'Was an alternate and took over the seat'),
          p.interino && !/interin/i.test(p.cargo ?? '') && t(p.genero === 'F' ? 'Interina' : 'Interino', 'Acting'),
          campo(p.exercicio, p.exercicio_en),
        ] : []}
      >
        {h && !min && <Mandatos h={h} md={md} p={base} />}
      </Topo>
      {md && h && <Vendo md={md} h={h} g={p.genero} />}
      <Folha className="text-[0.9375rem]">
        {carregando ? (vista.erro ? <Falhou erro={vista.erro} /> : <Carregando />) : (
          <>
            <TabsContent value="sobre" className="text-[0.9375rem]">
              {hojeNaoPassado && p.avisoLista && <Aviso className="mb-6">{frase('aviso', p.avisoLista, p.avisoLista_en)}</Aviso>}
              {trab && <p className={cn(fraseGrande, 'max-w-4xl')}>{trab}</p>}
              {min && m && (
                <section className="mt-6 max-w-3xl">
                  <h2 className="font-bold text-muted-foreground">{t('O que o ministério faz', 'What the ministry does')}</h2>
                  <p className="mt-0.5 max-w-prose text-lg leading-snug font-semibold md:text-xl">{campo(m.oQueFaz, m.oQueFaz_en)}</p>
                  {m.nota && <p className="mt-2 max-w-prose text-base text-muted-foreground">{campo(m.nota, m.nota_en)}</p>}
                </section>
              )}
              {temDesenho && <div className="mt-7 md:mt-8"><Suspense fallback={<div className="h-96" />}><Resumo4 p={p} abre={vai} passado={!!md} /></Suspense></div>}
              {!temDesenho && hojeNaoPassado && (
                <Button asChild className={cn(botaoGrande, 'mt-6 max-sm:w-full')}><Ir para={lugar.para}>{lugar.nome}<ArrowRight aria-hidden="true" className="size-6" strokeWidth={2.6} /></Ir></Button>
              )}
              <SaberMais>
                {!min && (p.propostas || p.votacoes || p.gastos) && <Suspense><Mais4 p={p} abre={vai} passado={!!md} /></Suspense>}
                <Dobra aberta={!temDesenho} titulo={md ? t('Este mandato', 'This term') : t('Quem é', 'Who they are')} dica={md ? t('Período, votos e partido na época.', 'Period, votes and party at the time.') : t('Como chegou ao cargo e mais sobre a pessoa.', 'How they took office and more about them.')}>
                  <div className="max-w-3xl">
                    <Fatos lista={md && h ? fatosDoMandato(p, md, h) : fatos(p).filter((x) => !x.tempo || x.nota || !p.mandato?.fim)} />
                    {hojeNaoPassado && <Contato p={p} className="mt-3 border-t pt-2" />}
                  </div>
                </Dobra>
                {!!p.comissoes?.length && (
                  <Dobra titulo={t('Comissões', 'Committees')} dica={t('Os grupos de trabalho de que participa.', 'The working groups they take part in.')}>
                    <div className="max-w-3xl"><Comissoes p={p} /></div>
                  </Dobra>
                )}
                {faz && (
                  <Dobra titulo={faz.pergunta}>
                    <p className="max-w-prose text-base">{faz.txt}</p>
                    <p className="mt-2 flex flex-wrap items-center gap-x-5 text-sm">
                      <Ir para={url.entenda + '#parte-4'} className="min-h-11 content-center font-semibold underline underline-offset-3 md:min-h-8">{t('Entenda os cargos', 'Learn about the offices')}</Ir>
                      <Fonte de={min ? constituicao('art. 84, I', 'o presidente escolhe os ministros', 'the president chooses the ministers') : constituicao(poderesArt(p), 'o que faz cada cargo', 'what each office does')} />
                    </p>
                  </Dobra>
                )}
                {hojeNaoPassado && temOndeVer(p) && <Dobra id="onde-ver" titulo={t('Onde ver mais', 'Where to find more')} dica={t('O que o site não tem desta pessoa e onde procurar.', 'What this site does not have about this person and where to look.')}><OndeVer p={p} /></Dobra>}
                <Dobra id="fontes" titulo={md ? t('Todas as fontes deste mandato', 'All the sources for this term') : t('Todas as fontes desta página', 'All the sources on this page')} dica={t('De onde vem cada informação.', 'Where each piece of information comes from.')}>
                  <ListaFontes l={md && h ? todasAsFontes([fontesItem(md.it, h.arq), p.propostas?.fonte, p.votacoes?.fonte, p.gastos?.fonte]) : todasAsFontes([p, p.eleicao2026?.fonte && listaFontes(p.eleicao2026.fonte)])} />
                  <div className="mt-3 space-y-1">
                    {hojeNaoPassado && <DadosDe p={p} />}
                    {p.atualizado && hojeNaoPassado && <p className="text-sm text-muted-foreground">{t('Perfil atualizado em', 'Profile updated on')} {data(p.atualizado)}.</p>}
                    {p.fotoCredito && <p className="text-sm text-muted-foreground">{t('Foto:', 'Photo:')} <span lang="pt-BR">{p.fotoCredito}</span></p>}
                  </div>
                </Dobra>
              </SaberMais>
            </TabsContent>
            {l.map((x) => (
              <TabsContent key={x.id} value={x.id} className="text-[0.9375rem]">
                <h2 className="sr-only">{x.nome}</h2>
                {x.ver()}
              </TabsContent>
            ))}
          </>
        )}
      </Folha>
    </Tabs>
  )
}
const poderesArt = (p: Perfil) => ({ pres: 'art. 84', vp: 'art. 79', sen: 'arts. 49 a 52', dep: 'arts. 49 a 51' })[p.tipo] ?? (/^v?pref$|^ver$/.test(p.tipo) ? 'arts. 29 a 31' : 'arts. 25 a 28')
