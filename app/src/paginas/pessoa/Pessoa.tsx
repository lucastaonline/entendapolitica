import { lazy, Suspense, useEffect, type ReactNode } from 'react'
import { useLocation, useNavigate, useParams, useSearchParams } from 'react-router'
import { FileText, History, UserRound, Vote, Wallet } from 'lucide-react'
import { cn } from 'cn'
import { Button } from '@/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Carregando, Externo, Falhou, Fonte, Foto, Ir, NoSiteAtual } from '@/componentes/basico'
import { Fatos, fatosCidade, fatosEstado, fatosStf } from '@/componentes/Gaveta'
import { aba3, abas3, Folha, h2de3, Palco } from '@/componentes/Palco'
import { useSite } from '@/lib/contexto'
import { useDados } from '@/lib/dados'
import { fatos, numeros, type Secao } from '@/lib/fatos'
import { nomeUf, partido } from '@/lib/formato'
import { listaFontes, texto2026, useAchado, type Achado } from '@/lib/gente'
import { cargo, t } from '@/lib/idioma'
import type { Gente, MinistroStf, Perfil } from '@/lib/tipos'
import { url, useTitulo } from '@/lib/urls'
import { Comissoes, Gastos, Historico } from './Outros'
import { LeisAssinadas, Propostas } from './Propostas'
import { VotosDaPessoa } from './Votos'

const Resumo4 = lazy(() => import('@/diagramas/Resumo4'))
const Tempo4 = lazy(() => import('@/diagramas/Tempo4'))

type Parte = { id: Secao; nome: string; ver(visual: boolean): ReactNode }

function partes(p: Perfil, sit?: string, voto?: string): Parte[] {
  const casa = p.tipo === 'gov' ? t('A Assembleia Legislativa', 'The state legislature') : t('O Congresso', 'Congress')
  const l: Parte[] = []
  if (p.propostas || p.executivo)
    l.push({
      id: 'propostas',
      nome: p.executivo ? t('Leis e propostas', 'Laws and proposals') : t('Propostas', 'Proposals'),
      ver: (v) => (
        <div className="space-y-8">
          {p.executivo && <LeisAssinadas e={p.executivo} casa={casa} />}
          {p.propostas && <Propostas key={sit} p={p} visual={v} inicial={sit} />}
        </div>
      ),
    })
  if (p.votacoes) l.push({ id: 'votacoes', nome: t('Votações', 'Votes'), ver: (v) => <VotosDaPessoa key={voto} p={p} visual={v} inicial={voto} /> })
  if (p.gastos) l.push({ id: 'gastos', nome: t('Gastos', 'Spending'), ver: (v) => <Gastos p={p} visual={v} /> })
  l.push({ id: 'historico', nome: t('Histórico', 'History'), ver: (v) => <Historico id={p.id} genero={p.genero} anteriores={p.mandatosAnteriores} visual={v} /> })
  return l
}

export default function Pessoa() {
  const [q] = useSearchParams()
  const id = useParams().id ?? q.get('id') ?? ''
  const { layout } = useSite()
  const a = useAchado(id)
  useTitulo(a.gente?.nome ?? t('Pessoa', 'Person'))
  if (!a.gente)
    return (
      <div className="mx-auto max-w-6xl px-4 pt-8 md:px-6">
        <h1 className="mb-5 text-2xl font-semibold">{a.erro ? t('Não encontramos esta pessoa', 'We could not find this person') : t('Carregando o perfil', 'Loading the profile')}</h1>
        {a.erro ? <Falhou erro={a.erro} /> : <Carregando />}
      </div>
    )
  if (!a.perfil) return <SemPerfil a={a} p={a.gente} />
  return layout === 1 ? <Pessoa1 p={a.perfil} /> : layout === 2 ? <Pessoa2 p={a.perfil} /> : <Pessoa3 p={a.perfil} />
}

const subtitulo = (p: Gente) => [cargo(p.cargo), partido(p.partido), nomeUf(p.uf)].filter(Boolean).join(' · ')
function Em2026({ p, className }: { p: Gente; className?: string }) {
  const x = texto2026(p.eleicao2026, p.genero)
  return x ? <p className={className}>{x}</p> : null
}
function Contato({ p, className }: { p: Perfil; className?: string }) {
  const l = p.links ?? {}
  return (
    <p className={cn('flex flex-wrap gap-x-4 gap-y-1 text-sm', className)}>
      {l.oficial && <Externo href={l.oficial}>{t('Página oficial', 'Official page')}</Externo>}
      {l.email && <a className="underline decoration-current/30 underline-offset-3 hover:decoration-current" href={'mailto:' + l.email}>{t('E-mail', 'Email')}</a>}
      {l.redes?.map((r) => {
        const u = typeof r === 'string' ? r : r.url
        return <Externo key={u} href={u}>{(typeof r === 'string' ? '' : r.nome) || new URL(u).hostname.replace(/^www\.|\.com$/g, '')}</Externo>
      })}
    </p>
  )
}
const Creditos = ({ p }: { p: Perfil }) => (
  <div className="space-y-1 text-xs text-muted-foreground">
    <Fonte de={[...listaFontes((p as Gente).fontes), ...listaFontes(p.eleicao2026?.fonte)]} atualizado={p.atualizado} />
    {p.fotoCredito && <p>{t('Foto:', 'Photo:')} <span lang="pt-BR">{p.fotoCredito}</span></p>}
  </div>
)

function useAba(l: Parte[]) {
  const loc = useLocation()
  const navega = useNavigate()
  const aba = l.find((x) => '#' + x.id === loc.hash)?.id ?? 'resumo'
  const vai = (v: string, filtro?: Record<string, string>, replace?: boolean) => {
    const q = new URLSearchParams(loc.search)
    q.delete('sit')
    q.delete('voto')
    for (const [k, x] of Object.entries(filtro ?? {})) q.set(k, x)
    void navega({ pathname: loc.pathname, search: q.toString(), hash: v === 'resumo' ? '' : '#' + v }, { replace })
  }
  // trocar de aba não enche o botão Voltar; ir de um desenho para a lista, sim
  return [aba, (v: string) => vai(v, undefined, true), vai] as const
}

/** Layout 1: ficha fixa ao lado, uma aba por assunto. A aba fica no endereço (#votacoes). */
function Pessoa1({ p }: { p: Perfil }) {
  const l = partes(p)
  const [aba, troca] = useAba(l)
  const guia = 'flex-none px-1.5 after:inset-x-1.5! after:bottom-0! after:bg-primary first:pl-0 first:after:left-0! sm:px-3 sm:text-[0.9375rem] sm:after:inset-x-3! sm:first:after:left-0!'
  return (
    <div className="mx-auto grid max-w-6xl gap-x-12 px-4 pt-6 md:px-6 md:pt-9 lg:grid-cols-[15rem_minmax(0,1fr)]">
      <div className="lg:sticky lg:top-22 lg:self-start">
        <div className="flex items-center gap-4 lg:block">
          <Foto p={p} className="size-24 rounded-xl lg:h-72 lg:w-60" />
          <div className="min-w-0 lg:mt-4">
            <h1 lang="pt-BR" className="text-2xl leading-tight font-semibold tracking-tight">{p.nome}</h1>
            <p className="mt-1 text-muted-foreground">{subtitulo(p)}</p>
            <Em2026 p={p} className="mt-1 text-sm" />
          </div>
        </div>
        <Contato p={p} className="mt-3" />
        <div className="mt-3 max-lg:hidden"><Creditos p={p} /></div>
      </div>
      <Tabs value={aba} onValueChange={troca} className="mt-5 min-w-0 lg:mt-0">
        <TabsList variant="line" className="sem-barra h-11! w-full gap-0 sm:gap-1 justify-start overflow-x-auto overflow-y-hidden border-b p-0">
          <TabsTrigger value="resumo" className={guia}>{t('Resumo', 'Summary')}</TabsTrigger>
          {l.map((x) => <TabsTrigger key={x.id} value={x.id} className={guia}>{x.nome}</TabsTrigger>)}
        </TabsList>
        <TabsContent value="resumo" className="pt-5 text-[0.9375rem]">
          <ul className="grid grid-cols-2 gap-x-6 gap-y-5 sm:grid-cols-4">
            {numeros(p).map((x) => (
              <li key={x.nome}>
                <button type="button" onClick={() => troca(x.secao)} className="group w-full rounded-md text-left outline-none focus-visible:ring-3 focus-visible:ring-ring/50">
                  <span className="block text-2xl font-semibold tracking-tight tabular-nums">{x.valor}</span>
                  <span className="text-sm text-muted-foreground underline decoration-current/30 underline-offset-3 group-hover:decoration-current">{x.nome}</span>
                </button>
              </li>
            ))}
          </ul>
          <Fatos lista={fatos(p)} className="mt-6 border-y" />
          {!!p.comissoes?.length && (
            <section className="mt-8">
              <h2 className="mb-1 text-lg font-semibold tracking-tight">{t('Comissões', 'Committees')}</h2>
              <Comissoes p={p} />
            </section>
          )}
          <div className="mt-6 lg:hidden"><Creditos p={p} /></div>
        </TabsContent>
        {l.map((x) => (
          <TabsContent key={x.id} value={x.id} className="pt-5 text-[0.9375rem]">
            <h2 className="sr-only">{x.nome}</h2>
            {x.ver(false)}
          </TabsContent>
        ))}
      </Tabs>
    </div>
  )
}

/** Layout 2: uma história só, de cima a baixo. Os números do palco levam a cada parte. */
function Pessoa2({ p }: { p: Perfil }) {
  const { hash, key } = useLocation()
  useEffect(() => {
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView({ block: 'start' })
  }, [hash, key])
  const titulo = 'mb-3 text-3xl font-extrabold'
  return (
    <>
      <Palco className="grid gap-x-10 gap-y-5 pt-3 md:grid-cols-[17rem_1fr] md:items-end md:pt-5">
        <Foto p={p} className="aspect-[4/5] w-44 rounded-[2rem] bg-palco-2 text-palco-texto max-md:mx-auto md:w-68" />
        <div className="min-w-0 max-md:text-center">
          <h1 lang="pt-BR" className="text-4xl leading-[1.05] font-extrabold md:text-6xl">{p.nome}</h1>
          <p className="mt-2 text-lg text-palco-suave">{subtitulo(p)}</p>
          <Em2026 p={p} className="mt-1 font-bold text-destaque" />
          <ul className="mt-6 grid grid-cols-2 gap-2 lg:grid-cols-4">
            {numeros(p).map((x) => (
              <li key={x.nome}>
                <Ir
                  para={url.pessoa(p.id) + '#' + x.secao}
                  className="block h-full rounded-2xl bg-palco-2 px-4 py-3 text-left outline-none transition-colors hover:bg-assento-2/70 focus-visible:ring-3 focus-visible:ring-destaque"
                >
                  <span className="block text-2xl leading-tight font-extrabold tabular-nums">{x.valor}</span>
                  <span className="text-palco-suave">{x.nome}</span>
                </Ir>
              </li>
            ))}
          </ul>
        </div>
      </Palco>
      <div className="mx-auto max-w-6xl space-y-14 px-4 pt-10 text-base md:px-6">
        <section className="grid gap-x-12 gap-y-10 md:grid-cols-2">
          <div>
            <h2 className={titulo}>{t('Quem é', 'Who they are')}</h2>
            <Fatos lista={fatos(p)} />
            <Contato p={p} className="mt-4" />
          </div>
          {!!p.comissoes?.length && (
            <div>
              <h2 className={titulo}>{t('Comissões', 'Committees')}</h2>
              <Comissoes p={p} />
            </div>
          )}
        </section>
        {partes(p).map((x) => (
          <section key={x.id} id={x.id} className="scroll-mt-20">
            <h2 className={titulo}>{x.nome}</h2>
            {x.ver(true)}
          </section>
        ))}
        <Creditos p={p} />
      </div>
    </>
  )
}

/** Vereadores, prefeitos, STF e ministros: o perfil completo deles ainda está no site atual. */
function SemPerfil({ a, p }: { a: Achado; p: Gente }) {
  // o começo e o fim do mandato de vereadores ficam no arquivo da cidade, separado da lista
  const extra = useDados<{ pessoas: Record<string, Partial<Perfil>> }>((p as { extras?: string }).extras === 'cidade' && a.cidade ? `camaras/extras/${a.cidade.ibge}.json` : null).dado?.pessoas[p.id!]
  const mandato = extra?.mandato ? fatos({ genero: p.genero, mandato: extra.mandato } as Perfil) : []
  const base = a.tipo === 'stf' ? fatosStf(p as MinistroStf) : a.tipo === 'cidade' ? fatosCidade(a, p) : a.tipo === 'estado' ? fatosEstado(a, p) : []
  const lista = [...mandato, ...base.filter((x) => !mandato.some((m) => m.nome === x.nome))]
  const lugar = a.cidade ? `${a.cidade.nome} (${a.cidade.uf})` : nomeUf(p.uf)
  const l3 = useSite().layout === 3
  const cabeca = (
    <div className="mx-auto flex max-w-3xl items-center gap-5">
      <Foto p={p} className={cn('size-28', l3 ? 'rounded-xl bg-palco-2 text-palco-texto' : 'rounded-2xl')} />
      <div className="min-w-0">
        <h1 lang="pt-BR" className={cn('text-3xl leading-tight tracking-tight', l3 ? 'font-extrabold' : 'font-semibold')}>{p.nome}</h1>
        <p className={cn('mt-1', l3 ? 'text-palco-suave' : 'text-muted-foreground')}>{[cargo(p.cargo), partido(p.partido), lugar].filter(Boolean).join(' · ')}</p>
        <Em2026 p={p} className="text-sm" />
      </div>
    </div>
  )
  return (
    <>
    {l3 && <Palco className="pt-2 pb-5">{cabeca}</Palco>}
    <div className={cn('mx-auto max-w-3xl px-4 md:px-6', !l3 && 'pt-8')}>
      {!l3 && cabeca}
      <Fatos lista={lista} className="mt-6" />
      <Fonte de={p.fontes ?? a.estado?.deputadosEstaduais?.fonte} className="mt-3 block" />
      <div className="mt-6 flex flex-wrap gap-2">
        <Button asChild><NoSiteAtual caminho={url.pessoa(p.id!)}>{t('Ver o perfil completo', 'See the full profile')}</NoSiteAtual></Button>
        {a.cidade && <Button asChild variant="outline"><Ir para={url.cidade(a.cidade.ibge)}>{t('Ver a cidade', 'See the city')}</Ir></Button>}
      </div>
      <section className="mt-10">
        <h2 className="mb-2 text-xl font-semibold">{t('Histórico', 'History')}</h2>
        <Historico id={p.id!} genero={p.genero} />
      </section>
    </div>
    </>
  )
}

const ICONES = { resumo: UserRound, propostas: FileText, votacoes: Vote, gastos: Wallet, historico: History }
/** Layout 3: rosto, nome e números na faixa azul, com as abas na borda; embaixo, uma parte por vez, com a fonte em cada linha. */
function Pessoa3({ p }: { p: Perfil }) {
  const { quatro } = useSite()
  const [q] = useSearchParams()
  const l = partes(p, q.get('sit') ?? undefined, q.get('voto') ?? undefined)
  const [aba, troca, vai] = useAba(l)
  const abas = [{ id: 'resumo' as Secao, nome: t('Resumo', 'Summary') }, ...l]
  return (
    <Tabs value={aba} onValueChange={troca} className="block">
      <Palco className="pt-1 pb-0 md:pt-2">
        <div className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-x-4 gap-y-4 md:gap-x-7">
          <Foto p={p} className="size-24 rounded-xl bg-palco-2 text-palco-texto md:row-span-2 md:h-48 md:w-40" />
          <div className="min-w-0 md:self-end">
            <h1 lang="pt-BR" className="text-2xl leading-[1.1] font-extrabold md:text-4xl">{p.nome}</h1>
            <p className="mt-1 text-palco-suave md:text-lg">{subtitulo(p)}</p>
            <Em2026 p={p} className="text-sm md:text-base" />
          </div>
          {quatro ? (
            <div className="min-h-24 max-md:col-span-2 md:self-start md:pr-2"><Suspense><Tempo4 p={p} /></Suspense></div>
          ) : <ul className="grid grid-cols-2 gap-x-6 gap-y-2.5 max-md:col-span-2 md:flex md:gap-x-10 md:self-start">
            {numeros(p).map((x) => (
              <li key={x.nome}>
                <button type="button" onClick={() => troca(x.secao)} className="group rounded-sm text-left outline-none focus-visible:ring-3 focus-visible:ring-destaque">
                  <span className="block text-xl leading-tight font-extrabold tabular-nums md:text-2xl">{x.valor}</span>
                  <span className="text-sm text-palco-suave underline decoration-current/30 underline-offset-3 group-hover:decoration-current">{x.nome}</span>
                </button>
              </li>
            ))}
          </ul>}
        </div>
        <TabsList variant="line" className={cn(abas3, 'mt-3 h-14! w-auto items-stretch justify-start gap-0 overflow-y-hidden rounded-none p-0 px-1 md:mt-4 md:h-12! md:gap-2 md:px-0')}>
          {abas.map((x) => {
            const Icone = ICONES[x.id]
            return (
              <TabsTrigger key={x.id} value={x.id} className={cn(aba3, 'h-14 flex-[1_0_auto] flex-col gap-0.5! rounded-none border-0 px-1.5 text-[0.8125rem] font-bold md:h-12 md:flex-none md:flex-row md:gap-2! after:inset-x-1! after:bottom-0! after:h-[3px]! data-[state=active]:text-palco-texto! md:px-4 md:text-base md:first:pl-0 md:first:after:left-0!')}>
                <Icone aria-hidden="true" className="size-5" />
                {x.nome}
              </TabsTrigger>
            )
          })}
        </TabsList>
      </Palco>
      <Folha className="text-[0.9375rem]">
        <TabsContent value="resumo" className="text-[0.9375rem]">
          {quatro && <div className="mb-10"><Suspense fallback={<div className="h-96" />}><Resumo4 p={p} abre={vai} /></Suspense></div>}
          <div className={cn('grid gap-x-14 gap-y-8', p.comissoes?.length ? 'lg:grid-cols-[1.15fr_1fr]' : 'max-w-3xl')}>
            <section>
              <h2 className={h2de3}>{t('Quem é', 'Who they are')}</h2>
              <Fatos lista={quatro ? fatos(p).filter((x) => !x.tempo || x.nota) : fatos(p)} className="mt-1" />
              <Contato p={p} className="mt-3 border-t pt-3.5" />
            </section>
            {!!p.comissoes?.length && (
              <section>
                <h2 className={h2de3}>{t('Comissões', 'Committees')}</h2>
                <Comissoes p={p} />
              </section>
            )}
          </div>
          <div className="mt-8"><Creditos p={p} /></div>
        </TabsContent>
        {l.map((x) => (
          <TabsContent key={x.id} value={x.id} className="text-[0.9375rem]">
            <h2 className="sr-only">{x.nome}</h2>
            {x.ver(false)}
          </TabsContent>
        ))}
      </Folha>
    </Tabs>
  )
}
