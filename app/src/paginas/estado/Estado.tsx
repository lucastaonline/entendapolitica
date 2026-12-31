import { Vizinhas } from '@/componentes/Vizinhas'
import { destinos } from '@/componentes/Moldura'
import { useCabeca, useCabecaFixa } from '@/lib/cabeca'
import { cabeca } from './cabeca'
import { lazy, Suspense, useEffect, useMemo, useState } from 'react'
import { Link, Navigate, useLocation, useSearchParams } from 'react-router'
import { cn } from 'cn'
import { fraseTela, SaberMais } from '@/componentes/Dobra'
import { Aviso, Carregando, Falhou, Fonte, Ir, Mais } from '@/componentes/basico'
import { IconeAssembleia, IconeBrasilia, IconeCidades, IconePalacio, IconeVoto } from '@/componentes/Icones'
import { aba3, Folha, h2de3, Palco, seletorNoPalco } from '@/componentes/Palco'
import { SeletorMandato } from '@/componentes/SeletorMandato'
import { useDados } from '@/lib/dados'
import { eDF, nomeCasa, REGIOES, ufValida, useEstado, type LugarEstado } from '@/lib/estado'
import { doEstado, nomeUf, num } from '@/lib/formato'
import { faltaPosse } from '@/lib/gente'
import { campo, t } from '@/lib/idioma'
import { doHashAntigo, url, useMonta } from '@/lib/urls'
import { EscolheCidade } from '@/paginas/cidade/partes'
import { EscolheEstado, FaixaTermo, OndeVerEstado, cabecaEstado, TrocarEstado, VotosDaAssembleia } from './partes'

const Governo = lazy(() => import('@/diagramas/EstadoGoverno4'))
const Assembleia = lazy(() => import('@/diagramas/EstadoCasas4').then((m) => ({ default: m.Assembleia4 })))
const Brasilia = lazy(() => import('@/diagramas/EstadoCasas4').then((m) => ({ default: m.Brasilia4 })))
const Blocos = lazy(() => import('@/diagramas/EstadoBlocos'))
const MapaEstados = lazy(() => import('@/diagramas/MapaEstados').then((m) => ({ default: m.MapaEstados })))

type Aba = 'governo' | 'estaduais' | 'senadores' | 'votacoes' | 'cidade'
// os endereços de hoje, e os antigos (#qa-…), continuam abrindo a parte certa
const DE_HASH: Record<string, Aba> = { '#governo': 'governo', '#estaduais': 'estaduais', '#senadores': 'senadores', '#federais': 'senadores', '#votacoes': 'votacoes', '#cidade': 'cidade' }
const DE_ANTES = { 'qa-governo': 'governo', 'qa-senado': 'senadores', 'qa-camara': 'federais', 'qa-casa-fed': 'federais', 'qa-assembleia': 'estaduais', 'qa-casa-est': 'estaduais' }

export default function Estado() {
  const [q] = useSearchParams()
  const monta = useMonta()
  const cidade = q.get('cidade') ?? ''
  const uf = ufValida(q.get('uf'))
  if (/^\d{7}$/.test(cidade)) return <Navigate replace to={monta(url.cidade(cidade))} />
  return uf ? <ComUf key={uf} uf={uf} /> : <SemUf />
}

const vizinhos = () => destinos().map((x, i) => ({ nome: x.nome, para: x.para, n: i + 1 }))

function SemUf() {
  const monta = useMonta()
  useCabecaFixa(cabeca, '/estado.html')
  const [, brasil, , cidade] = vizinhos()
  const { dado: m } = useDados<{ fonte: import('@/lib/tipos').Fonte }>('mapa-brasil.json')
  return (
    <>
      <Palco className="pb-6">
        <div className="mx-auto grid max-w-5xl gap-x-12 gap-y-3 lg:grid-cols-[20rem_minmax(0,1fr)]">
          <div className="lg:pt-10">
            <h1 className="text-2xl leading-tight font-extrabold md:text-4xl">{t('Qual é o seu estado?', 'Which state is yours?')}</h1>
            <p className="mt-2 leading-snug text-palco-suave max-sm:hidden">{t('Veja quem governa, quem faz as leis e quem representa o estado em Brasília.', 'See who governs, who makes the laws and who represents the state in Brasília.')}</p>
            <EscolheEstado className="mt-3 lg:mt-5" />
            <p className="mt-4 text-sm text-palco-suave max-lg:hidden">{t('Com o teclado: Tab ou as setas andam pelos estados, e Enter abre o escolhido.', 'With the keyboard: Tab or the arrow keys move between states, and Enter opens the chosen one.')}</p>
          </div>
          <Suspense fallback={<div className="aspect-[1000/928]" />}><MapaEstados className="mx-auto w-full max-w-[36rem]" /></Suspense>
        </div>
      </Palco>
      <Folha>
        <h2 className={h2de3}>{t('Os 26 estados e o Distrito Federal', 'The 26 states and the Federal District')}</h2>
        <div className="mt-4 grid gap-x-8 gap-y-6 sm:grid-cols-2 lg:grid-cols-5">
          {REGIOES.map((r) => (
            <section key={r.id}>
              <h3 className="border-b pb-1.5 text-sm font-bold text-muted-foreground">{r.nome()}</h3>
              <ul className="max-sm:grid max-sm:grid-cols-2 letrona:max-[420px]:grid-cols-1">
                {r.ufs.map((uf) => <li key={uf}><Link to={monta(url.estado(uf))} className="flex min-h-11 items-center font-semibold underline-offset-3 outline-none hover:underline focus-visible:ring-3 focus-visible:ring-ring/50">{nomeUf(uf)}</Link></li>)}
              </ul>
            </section>
          ))}
        </div>
        {m && <Fonte de={[m.fonte]} className="mt-6 block text-sm" />}
      </Folha>
      <Vizinhas rotulo={t('Antes e depois', 'Before and after')} antes={brasil} depois={cidade} />
    </>
  )
}

function ComUf({ uf }: { uf: string }) {
  const { hash } = useLocation()
  const [q] = useSearchParams()
  const aba: Aba = DE_HASH[hash] ?? 'governo'
  const d = useEstado(uf, q.get('mandato') ?? '')
  const df = eDF(uf)
  const para = (s: string, hoje?: boolean) => {
    const n = new URLSearchParams(q)
    for (const k of ['partido', 'ver', 'nome']) n.delete(k)
    if (hoje) n.delete('mandato')
    return `/estado.html?${n}#${s}`
  }
  useCabeca(...cabecaEstado(d), `/estado.html?uf=${uf}` + (d.termo && d.quando !== 'agora' ? '&mandato=' + d.termo.id : ''))
  // #federais é a segunda metade de "Em Brasília"
  const pronto = !!d.camara.lista
  useEffect(() => {
    if (hash === '#federais' && pronto) document.getElementById('federais')?.scrollIntoView()
  }, [hash, pronto])
  const antes = doHashAntigo(hash, q, DE_ANTES)
  if (antes) return <Navigate replace to={antes} />
  if (d.acabou) return <Navigate replace to={para(hash.slice(1) || 'governo', true)} />
  const abas = [
    { id: 'governo' as Aba, nome: t('Governo', 'Executive'), Icone: IconePalacio },
    { id: 'estaduais' as Aba, nome: df ? t('Câmara Leg.', 'Chamber') : t('Assembleia', 'Assembly'), Icone: IconeAssembleia },
    { id: 'senadores' as Aba, nome: t('Em Brasília', 'In Brasília'), Icone: IconeBrasilia },
    { id: 'votacoes' as Aba, nome: t('Votações', 'Votes'), Icone: IconeVoto },
    ...(df ? [] : [{ id: 'cidade' as Aba, nome: t('Cidades', 'Cities'), Icone: IconeCidades }]),
  ]
  const [, brasil, , cidade] = vizinhos()
  const ordem = [brasil, ...abas.map((x) => ({ nome: x.nome, para: para(x.id) })), cidade]
  const aqui = 1 + abas.findIndex((x) => x.id === aba)
  return (
    <>
      <Palco className="pb-0">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2.5">
          <h1 className="mr-auto text-2xl leading-tight font-extrabold max-sm:w-full md:text-3xl">{nomeUf(uf)}</h1>
          <TrocarEstado className="h-9 rounded-full border-white/30 bg-palco-2 font-bold text-palco-texto hover:bg-assento-2/60 hover:text-palco-texto aria-expanded:bg-assento-2/60 aria-expanded:text-palco-texto max-sm:px-6 dark:bg-palco-2" />
          <SeletorMandato termos={d.termos} termo={d.termo} modo={d.quando} guardaUf className={cn('shrink-0', seletorNoPalco)} />
        </div>
        <FaixaTermo d={d} hoje={para(hash.slice(1) || 'governo', true)} />
        <nav aria-label={t(`Partes da política ${doEstado(uf)}`, `Parts of politics ${doEstado(uf)}`)} className={cn('-mx-4 mt-2 grid border-b border-white/15 px-1 letrona:flex letrona:flex-wrap md:mx-0 md:mt-1 md:flex md:gap-2 md:px-0', df ? 'grid-cols-4' : 'grid-cols-5')}>
          {abas.map((x) => (
            <Link key={x.id} to={para(x.id)} preventScrollReset aria-current={x.id === aba ? 'true' : undefined} className={cn(aba3, 'h-14 flex-col gap-0.5! text-[0.8125rem] font-bold max-md:px-0! md:h-12 md:flex-row md:gap-2! md:px-3 md:text-base md:first:pl-0 md:first:after:left-0 letrona:max-w-full letrona:flex-row letrona:gap-2! letrona:px-3!')}>
              <x.Icone className="h-5 md:h-6" />
              {x.nome}
            </Link>
          ))}
        </nav>
      </Palco>
      {d.erro && !d.hoje && !d.eleitos ? <Folha><Falhou erro={d.erro} /></Folha> : (
        <Suspense fallback={<Palco className="espera h-96"><span /></Palco>}>
          {aba === 'governo' ? <Governo d={d} para={para} /> : aba === 'estaduais' ? <Assembleia d={d} para={para} /> : aba === 'senadores' ? <Brasilia d={d} para={para} /> : aba === 'votacoes' ? <Votacoes d={d} hoje={para('votacoes', true)} /> : df ? <SemCidades para={para} /> : <Cidades d={d} />}
        </Suspense>
      )}
      <Folha className="pt-0 empty:hidden">
        {d.quando === 'agora' && d.termos.some((x) => faltaPosse(x) && x.id === '2027') && <p className="border-t pt-4"><Ir para={`/estado.html?uf=${uf}&mandato=2027${hash}`} className="inline-flex min-h-11 items-center rounded-sm text-lg font-bold underline underline-offset-3 outline-none focus-visible:ring-3 focus-visible:ring-ring/60">{t('Quem assume em 2027', 'Who takes office in 2027')}</Ir></p>}
      </Folha>
      <Vizinhas rotulo={t('Antes e depois', 'Before and after')} antes={ordem[aqui - 1]} depois={ordem[aqui + 1]} />
    </>
  )
}

function Votacoes({ d, hoje }: { d: LugarEstado; hoje: string }) {
  return (
    <>
      <Palco className="pt-2 pb-3">
        <div className="flex items-center gap-4">
          <Blocos qual="votacao" className="w-28! shrink-0 sm:w-36!" />
          <div>
            <h2 className="font-bold text-palco-suave">{t(`Votações da ${nomeCasa(d.uf)}`, `Votes in the ${nomeCasa(d.uf)}`)}</h2>
            <p className={fraseTela}>{t('Em cada votação, os deputados dizem Sim ou Não a uma proposta.', 'In each vote, the deputies say Yes or No to a proposal.')}</p>
          </div>
        </div>
      </Palco>
      <Folha className="space-y-10 pt-4 md:pt-5">
        {d.carregando && d.quando === 'agora' ? <Carregando /> : <VotosDaAssembleia d={d} hoje={hoje} />}
        {d.quando === 'agora' && <SaberMais><OndeVerEstado d={d} /></SaberMais>}
      </Folha>
    </>
  )
}

const SemCidades = ({ para }: { para(s: string): string }) => (
  <Folha>
    <Aviso className="max-w-prose">
      <p>{t('O Distrito Federal não é dividido em cidades com prefeito e vereadores. Quem cuida dessas coisas é o próprio governo do DF, e as leis são feitas pela Câmara Legislativa.', 'The Federal District is not divided into cities with mayors and city councilors. The Federal District’s own government takes care of those things, and its laws are made by the Legislative Chamber.')}</p>
      <p className="mt-1"><Ir para={para('governo')}>{t('Ver quem governa', 'See who governs')}</Ir></p>
    </Aviso>
  </Folha>
)

type CidadeDoEstado = { ibge: number | string; nome: string; prefeito?: string; interino?: boolean }
function Cidades({ d }: { d: LugarEstado }) {
  const { uf } = d
  const monta = useMonta()
  const { dado, erro } = useDados<CidadeDoEstado[]>(`cidades/${uf}.json`)
  const [n, setN] = useState(30)
  const l = useMemo(() => [...(dado ?? [])].sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR')), [dado])
  const capital = d.hoje?.capital
  return (
    <>
      <Palco className="pt-2 pb-5">
        <div className="grid items-center gap-x-8 gap-y-3 md:grid-cols-[auto_minmax(0,1fr)]">
          <div className="flex items-center gap-4">
            <Blocos qual="cidades" className="w-32! shrink-0 md:w-56!" />
            <p className="leading-tight md:hidden"><b className="block text-3xl font-extrabold">{l.length ? num(l.length) : ''}</b>{t('municípios', 'municipalities')}</p>
          </div>
          <div className="max-w-xl">
            <h2 className="text-lg leading-tight font-extrabold md:text-2xl"><span className="max-md:hidden">{l.length > 0 && t(`${num(l.length)} municípios. `, `${num(l.length)} municipalities. `)}</span>{t('Qual é a sua cidade?', 'Which city is yours?')}</h2>
            <EscolheCidade uf={uf} className="mt-3" />
            {capital && <Link to={monta(url.cidade(capital.ibge))} className="mt-2 inline-flex min-h-11 items-center font-bold underline underline-offset-3 outline-none focus-visible:ring-3 focus-visible:ring-destaque">{t(`Ver a capital, ${capital.nome}`, `See the capital, ${capital.nome}`)}</Link>}
          </div>
        </div>
      </Palco>
      <Folha className="pt-4 md:pt-5">
        {d.quando !== 'agora' && (
          <Aviso className="mb-6 max-w-prose">
            <p>{d.quando === 'passado'
              ? t('Prefeitos e vereadores são eleitos em outros anos (1996, 2000, 2004...), por isso os mandatos das cidades são outros. Aqui aparece quem está no cargo hoje; na página da cidade dá para ver os mandatos anteriores.', 'Mayors and city councilors are elected in other years (1996, 2000, 2004...), so city terms are different. This shows who is in office today; on the city’s page you can see earlier terms.')
              : t('Em 2026 não houve eleição nas cidades: prefeitos e vereadores continuam no mandato de 2025 a 2028.', 'There was no city election in 2026: mayors and city councilors continue in the 2025 to 2028 term.')}</p>
          </Aviso>
        )}
        {d.hoje?.aviso && <Aviso className="mb-6 max-w-prose"><p>{campo(d.hoje.aviso, d.hoje.aviso_en)}</p></Aviso>}
        <h2 className={h2de3}>{t('Quem é o prefeito de cada cidade', 'Who is the mayor of each city')}</h2>
        {erro ? <Falhou erro={erro} /> : !dado ? <Carregando /> : (
          <>
            <ul className="mt-3 border-t text-[0.9375rem] sm:grid sm:grid-cols-2 sm:gap-x-10">
              {l.slice(0, n).map((x) => (
                <li key={x.ibge} className="group relative flex min-h-12 flex-wrap items-center justify-between gap-x-4 border-b py-2">
                  <Link to={monta(url.cidade(String(x.ibge)))} className="linha-inteira font-bold underline-offset-3 outline-none group-hover:underline focus-visible:ring-3 focus-visible:ring-ring/50">{x.nome}</Link>
                  <span className="text-muted-foreground">{x.prefeito ?? t('sem dado', 'no data')}{x.interino && t(' (interino)', ' (acting)')}</span>
                </li>
              ))}
            </ul>
            <Mais resta={l.length - n} passo={60} mais={() => setN(n + 60)} todos={() => setN(l.length)} />
          </>
        )}
        {d.hoje?.fonteMunicipios && <Fonte de={[d.hoje.fonteMunicipios]} atualizado={d.hoje.atualizado} className="mt-6 block text-sm" />}
      </Folha>
    </>
  )
}
