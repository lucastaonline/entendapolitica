import { url } from '@/lib/urls'
import { Vizinhas } from '@/componentes/Vizinhas'
import { lazy, Suspense, useMemo, type ReactNode } from 'react'
import { cn } from 'cn'
import { Aviso, Carregando, Fonte, Foto, LinkPessoa, Selo2026 } from '@/componentes/basico'
import { Dobra, fraseTela, SaberMais, Toque } from '@/componentes/Dobra'
import { Folha, h2de3, Palco, seletorNoPalco } from '@/componentes/Palco'
import { Perto } from '@/componentes/Perto'
import { SeletorMandato } from '@/componentes/SeletorMandato'
import { TabelaPessoas } from '@/componentes/Tabela'
import { SobreCasa } from '@/componentes/Termo'
import { nomeUf, num, partido } from '@/lib/formato'
import type { LugarCidade } from '@/lib/gente'
import { t } from '@/lib/idioma'
import type { Cidade as TCidade, Perfil } from '@/lib/tipos'
import { avisoTermo, camaraDe, Conferindo, nomeDe, OrigemCamara, quem, Rumo, SemDado, useVereadores, VotosAntes, type Quem } from '@/paginas/cidade/Cidade'
import { avisoCidade, Eleicao2024, OndeConferir, TrocarCidade, VotosDaCamara } from '@/paginas/cidade/partes'
import { LeisAssinadas } from '@/paginas/pessoa/Propostas'
import { agenciaPrefeitos, CenaCidade, LegendaCidade } from './CenaCidade'
import { laje } from './iso'
import { votantes } from './modelosPoderes'
import { constituicao, Iso } from './pecas'
import { Plenario4 } from './Plenario4'
import { Relacao } from './Relacao'

const ProximaEleicao = lazy(() => import('@/paginas/cidade/Eleicao').then((m) => ({ default: m.ProximaEleicao })))
const DepoisDele = lazy(() => import('@/paginas/cidade/Eleicao').then((m) => ({ default: m.DepoisDele })))
const Papeis = lazy(() => import('@/paginas/cidade/Eleicao').then((m) => ({ default: m.Papeis })))
const trocar4 = 'h-9 rounded-full border-white/30 bg-palco-2 font-bold text-palco-texto hover:bg-assento-2/60 hover:text-palco-texto aria-expanded:bg-assento-2/60 aria-expanded:text-palco-texto max-sm:flex-1 dark:bg-palco-2'

/** O que está numa dobra fechada só é baixado quando ela abre. */
const Tarde = ({ altura, children }: { altura: string; children: ReactNode }) => (
  <Perto altura={altura}><Suspense fallback={<div style={{ height: altura }} />}>{children}</Suspense></Perto>
)

/** "Quem cuida de quê na cidade?": a cidade em blocos de um lado; do outro, quem governa e quem faz as leis, com o que cada um faz em frases inteiras. */
export default function Cidade4({ d, c }: { d: LugarCidade; c: TCidade }) {
  const f = useVereadores(d, c)
  const acesos = useMemo(() => (f.ativo ? new Set(f.achadas) : null), [f.ativo, f.achadas])
  const carregando = d.passado && !d.antes
  const x2 = [quem(d, c, false), quem(d, c, true)]
  const ela = x2[0].p?.genero === 'F'
  const n = f.todas.length
  const vagas = d.passado ? 0 : Math.max(0, (c.vereadores.total ?? 0) - n)
  const contam = x2.filter((x) => x.como || x.txt || x.nota)
  const conferindo = !d.passado && !!(c.prefeito?.aConfirmar || c.vice?.aConfirmar)
  const quadros = !d.passado && (contam.length > 0 || !!c.maisVotado2024 || conferindo)
  const notas = d.antes ? [...d.antes.notas.cidade, ...d.antes.notas.governo] : []
  const gente = (k: number) => `${num(k)} ${k === 1 ? t('vereador', 'councilor') : t('vereadores', 'councilors')}`
  const quemE = (x: Quem) => x.p && <div key={x.cargo + x.vice} className="flex items-center gap-2.5"><Foto p={x.p} className="size-11 rounded-md" /><p className="min-w-0 leading-tight"><span className="block text-sm text-muted-foreground">{x.cargo}</span><LinkPessoa p={x.p} className="font-extrabold underline decoration-current/30 underline-offset-3 hover:decoration-current" /></p></div>
  return (
    <>
      <Palco className="pb-4">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2.5">
          <h1 className="mr-auto text-2xl leading-tight font-extrabold max-sm:w-full md:text-3xl">
            <span lang="pt-BR">{c.nome}</span> {/* no celular e no tablet, o estado já está na linha de cima, com o link */}<span className="font-semibold text-palco-suave max-lg:hidden">{nomeUf(c.uf)}</span>
          </h1>
          <TrocarCidade className={trocar4} />
          <SeletorMandato termos={d.termos} termo={d.termo} modo={d.passado ? 'passado' : 'agora'} className={cn('shrink-0', seletorNoPalco)} />
        </div>
        {carregando ? <div className="h-96" /> : d.antes?.semDado ? <div className="mt-5 max-w-2xl"><SemDado d={d} c={c} /></div> : (
          <>
          <h2 className={cn(fraseTela, 'mt-3 max-w-3xl')}>{t('A prefeitura cuida da cidade. A Câmara Municipal faz as leis.', 'The city government runs the city. The City Council makes the laws.')}</h2>
          <div className="mt-3 grid gap-x-8 gap-y-4 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
            <section aria-labelledby="cuida">
              <h3 id="cuida" className="sr-only">{t('Quem cuida de quê na cidade?', 'Who takes care of what in the city?')}</h3>
              <Toque>{t('Toque num bloco para ver quem cuida dele.', 'Tap a block to see who takes care of it.')}</Toque>
              <CenaCidade
                className="mt-1"
                mais={{
                  prefeitura: <div className="space-y-2">{x2.map(quemE)}</div>,
                  camara: n > 0 && <p><b>{gente(n)}</b> {t('nesta cidade. A Constituição põe um limite, que vai de 9 nas cidades pequenas até 55 nas maiores.', 'in this city. The Constitution sets a limit, from 9 in small cities to 55 in the biggest.')}</p>,
                }}
              />
              <LegendaCidade />
              <p className="mt-1 text-sm text-palco-suave">{t('O desenho é igual para todas as cidades.', 'The drawing is the same for every city.')}</p>
            </section>
            <div className="min-w-0">
              <Relacao
                className="mb-4"
                desenho={<Iso svg={() => laje(40, 40, 4) + votantes()} caixa="-37 -30 74 80" className="sobe w-24!" />}
                frases={[t('Quem vota escolhe prefeito, vice e vereadores.', 'Voters choose the mayor, the vice mayor and the councilors.')]}
                saiba={{
                  titulo: t('A eleição da cidade', 'The city’s election'), txt: t('A eleição é de 4 em 4 anos. O voto para prefeito vale também para o vice.', 'The election is every 4 years. A vote for the mayor also counts for the vice mayor.'),
                  fontes: [constituicao('art. 29', 'eleição do prefeito, do vice e dos vereadores', 'election of the mayor, vice mayor and councilors'), constituicao('art. 77', 'o voto num candidato vale também para o vice', 'a vote for a candidate also counts for the vice')],
                }}
              />
              <section id="governo-cidade" aria-label={t('Quem governa a cidade', 'Who governs the city')} className="grid scroll-mt-6 grid-cols-2 gap-x-4">
                {x2.map((x) => (
                  <div key={x.cargo + x.vice} className="group relative flex min-w-0 flex-col gap-x-3 gap-y-2 sm:flex-row sm:items-start lg:max-xl:flex-col letrona:sm:flex-col">
                    <Foto p={x.p ?? { nome: '' }} vago={x.vago} className={cn('aspect-[6/5] w-full rounded-xl bg-palco-2 text-palco-texto sm:aspect-square sm:w-24', x.p && 'transition-[scale] duration-200 group-hover:scale-[1.03]')} />
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-palco-suave">{x.cargo}</p>
                      {x.p ? <LinkPessoa p={x.p} className={cn('text-lg leading-tight font-extrabold focus-visible:ring-destaque', x.p.id && 'linha-inteira')} /> : <p className="leading-tight font-extrabold">{nomeDe(x)}</p>}
                      {x.p && <p className="text-[0.9375rem] leading-snug">{partido(x.p.partido)}</p>}
                      {x.p && x.detalhe && <p className="text-sm leading-snug text-palco-suave">{x.detalhe}</p>}
                      {x.p && <Selo2026 p={x.p} className="mt-1" />}
                      {x.p && x.nota && <a href="#aviso-governo" className="relative z-10 inline-flex min-h-8 items-center text-sm font-bold underline underline-offset-3">{t('Há um aviso sobre este cargo', 'There is a note about this office')}</a>}
                    </div>
                  </div>
                ))}
              </section>
            </div>
          </div>
          <div className="mt-4 grid gap-x-8 gap-y-3 border-t border-white/15 pt-4 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
            <Relacao
              className="lg:self-center"
              frases={[
                ela ? t('A prefeita propõe leis.', 'The mayor proposes laws.') : t('O prefeito propõe leis.', 'The mayor proposes laws.'),
                t('Os vereadores votam as leis e fiscalizam a prefeitura.', 'The councilors vote on the laws and oversee the city government.'),
              ]}
              saiba={{
                titulo: t('Quem propõe, quem vota e quem fiscaliza', 'Who proposes, who votes and who oversees'),
                fontes: [constituicao('art. 31', 'a Câmara fiscaliza a prefeitura', 'the council oversees the city government'), agenciaPrefeitos()],
                txt: <>
                  <p>{t('Para fazer uma obra, por exemplo, a prefeitura manda um projeto de lei e precisa que a Câmara aprove. Depois, o prefeito assina a lei ou diz não a ela (veta).', 'To build something, for example, the city government sends a bill and needs the council’s approval. Then the mayor signs the law or says no to it (a veto).')}</p>
                  <p>{t('Os vereadores também propõem leis. E conferem se a prefeitura cumpre a lei e cuida bem do dinheiro público.', 'Councilors propose laws too. And they check whether the city government follows the law and takes good care of public money.')}</p>
                </>,
              }}
            />
            {n > 0 && (
              <section aria-label={camaraDe(c)}>
                <Plenario4
                  key={d.termo!.id}
                  pessoas={f.todas} vagas={vagas} acesos={acesos} arranjo="partido" rostos={n <= 25 && f.todas.some((p) => p.foto)}
                  linhas={n <= 13 ? 1 : n <= 27 ? 2 : 3} dentro={n <= 13 ? 0.74 : 0.5}
                  uf="" partidoAtivo={f.partido} escolhe={f.escolhe} rotulo={t('Vereadores', 'City councilors')} gente={gente} meta={{ n: 0 }}
                  centro={(acesos && f.partido && partido(f.partido)) || t('vereadores', 'councilors')}
                />
              </section>
            )}
          </div>
          </>
        )}
      </Palco>
      <Folha className="space-y-10">
        {carregando ? <Carregando /> : !d.antes?.semDado && (
          <>
            {quadros && (
              <div className="mb-7 grid gap-x-12 gap-y-4 text-sm md:grid-cols-2">
                {(contam.length > 0 || conferindo) && (
                  <div id="aviso-governo" className="scroll-mt-6 space-y-3">
                    {contam.map((x) => <div key={x.cargo}><h2 className="font-bold">{x.cargo}</h2>{[x.como || x.txt, x.nota].filter(Boolean).map((y) => <p key={y} className="mt-1 text-pretty">{y}</p>)}<Fonte de={x.fontes} className="mt-1 block" /></div>)}
                    {conferindo && <Conferindo c={c} />}
                  </div>
                )}
                <Eleicao2024 c={c} linha />
              </div>
            )}
            {notas.length > 0 && <Aviso className="mb-7 max-w-3xl">{notas.map((x) => <p key={x}>{x}</p>)}</Aviso>}
            <section id="camara-mun" className="scroll-mt-6">
              <h2 className={cn(h2de3, 'mb-3')}>{t('Vereadores', 'City councilors')}</h2>
              <TabelaPessoas
                f={f} titulo={t('Vereadores', 'City councilors')} buscaRotulo={t('Nome do vereador', 'Councilor’s name')} passo={12}
                coluna={d.passado ? undefined : { nome: t('Votos em 2024', 'Votes in 2024'), valor: (p) => (p.votos != null ? <span className="tabular-nums">{num(p.votos)}</span> : '') }}
              />
              {n === 0 && <Aviso><p>{t('Não temos a lista de vereadores desta cidade.', 'We do not have the list of councilors for this city.')}</p></Aviso>}
              <OrigemCamara d={d} c={c} />
              {!!d.antes?.notas.camara.length && <Aviso className="mt-3 max-w-3xl">{d.antes.notas.camara.map((x) => <p key={x}>{x}</p>)}</Aviso>}
              <p className="mt-1 max-w-3xl text-sm text-muted-foreground">{avisoTermo(d) || (!d.passado && avisoCidade(c))} {!d.passado && <Fonte de={x2.flatMap((x) => x.fontes)} />}</p>
            </section>
          </>
        )}
        <SaberMais>
          {!carregando && !d.antes?.semDado && (
            <Dobra id="votacoes" titulo={t('Como votaram na Câmara Municipal', 'How the City Council voted')} dica={!d.passado && c.vereadores.infoCasa?.cobertura?.votacoes ? t('O voto de cada vereador.', 'Each councilor’s vote.') : undefined}>
              {d.passado ? <VotosAntes c={c} /> : <VotosDaCamara c={c} />}
            </Dobra>
          )}
          {!d.passado && c.prefeito?.executivo && (
            <Dobra titulo={t('Leis que a prefeitura assinou', 'Laws the mayor signed')}>
              <LeisAssinadas p={{ ...c.prefeito, tipo: 'pref' } as Perfil} />
            </Dobra>
          )}
          <Dobra id="papeis" titulo={t('Quem faz o quê na cidade', 'Who does what in a city')} dica={t('O prefeito, o vice e os vereadores.', 'The mayor, the vice mayor and the councilors.')}>
            <Tarde altura="24rem"><Papeis /></Tarde>
          </Dobra>
          <Dobra id="proxima-eleicao" titulo={d.passado ? t('E depois?', 'And then?') : t('Quando é a eleição?', 'When is the election?')} dica={d.passado ? t('Quem veio depois deste mandato.', 'Who came after this term.') : t('A data, as eleições fora de época e quem daqui foi eleito para outro cargo.', 'The date, special elections and who from here was elected to another office.')}>
            <Tarde altura={d.passado ? '8rem' : '24rem'}>{d.passado ? <DepoisDele d={d} c={c} /> : <ProximaEleicao c={c} />}</Tarde>
          </Dobra>
          {!d.passado && <SobreCasa i={c.vereadores.infoCasa} plural={t('vereadores', 'councilors')} />}
          <OndeConferir c={c} />
        </SaberMais>
        <Rumo c={c} />
      </Folha>
      <Vizinhas rotulo={t('Antes e depois', 'Before and after')} antes={{ n: 3, nome: nomeUf(c.uf), para: url.estado(c.uf) }} />
    </>
  )
}
