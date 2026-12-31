import { useMemo } from 'react'
import { cn } from 'cn'
import { Aviso, Carregando, Falhou, Fonte, Foto, LinkPessoa, Selo2026 } from '@/componentes/basico'
import { useFiltro } from '@/componentes/Filtro'
import { Dobra, fraseTela, SaberMais, Toque } from '@/componentes/Dobra'
import { Folha, h2de3, Palco } from '@/componentes/Palco'
import { TabelaPessoas } from '@/componentes/Tabela'
import { useDados } from '@/lib/dados'
import { eDF, estaduais, estadualUm, vagasEstaduais, vagasFederais, type Casa, type LugarEstado } from '@/lib/estado'
import { dataLonga, doEstado, noEstado, num, partido, oEstado } from '@/lib/formato'
import { t } from '@/lib/idioma'
import type { Fonte as TipoFonte, Gente } from '@/lib/tipos'
import { Contagem2027, JaTomaram, OndeVerEstado, OrigemCasa, SobreACasa } from '@/paginas/estado/partes'
import { laje } from './iso'
import type { Malha } from './MapaEstados'
import { casaCamara, casaSenado } from './modelosPoderes'
import { constituicao, Iso } from './pecas'
import { Plenario4 } from './Plenario4'
import { Relacao, type Saiba } from './Relacao'

const lc78 = (): TipoFonte => ({ veiculo: 'Lei Complementar 78', titulo: t('Lei Complementar 78, de 1993: número de deputados por estado', 'Complementary Law 78, of 1993: number of deputies per state (in Portuguese)'), url: 'https://www.planalto.gov.br/ccivil_03/leis/lcp/lcp78.htm' })
const senado = () => laje(40, 40, 4) + casaSenado()
const camaraFed = () => laje(40, 40, 4) + casaCamara()

function Desenho({ c, uf, termo, rotulo, um, varios, curto }: { c: Casa; uf: string; termo?: string; rotulo: string; um: string; varios: string; curto: string }) {
  const f = useFiltro(c.lista, { semUf: true })
  const acesos = useMemo(() => (f.ativo ? new Set(f.achadas) : null), [f.ativo, f.achadas])
  const n = f.todas.length
  const desenho = !c.lista ? <div className="h-72" /> : (
    <Plenario4
      key={rotulo + uf + termo} pessoas={f.todas} vagas={Math.max(0, (c.total ?? 0) - n)} acesos={acesos} arranjo="partido" rostos={n <= 27 && f.todas.some((p) => p.foto)}
      {...(n <= 13 ? { linhas: 1, dentro: 0.74 } : n <= 27 ? { linhas: 2, dentro: 0.5 } : { dentro: 0.42 })}
      uf="" partidoAtivo={f.partido} escolhe={f.escolhe} rotulo={rotulo} gente={(k) => `${num(k)} ${k === 1 ? um : varios}`} meta={{ n: 0 }}
      centro={(acesos && f.partido && partido(f.partido)) || curto}
    />
  )
  return { f, n, desenho }
}
const TOQUE = () => t('Toque numa peça para ver quem é.', 'Tap a piece to see who it is.')
const pecas = () => t('Cada peça é uma pessoa. Os partidos vão de A a Z: o lugar não quer dizer nada.', 'Each piece is a person. Parties go from A to Z: the position means nothing.')
const votosEm = (ano: string) => ({ nome: t(`Votos em ${ano}`, `Votes in ${ano}`), valor: (p: Gente) => (p.votos != null ? <span className="tabular-nums">{num(p.votos)}</span> : '') })

/** Os deputados estaduais (ou distritais): o plenário e, embaixo, a tabela com a busca. */
export function Assembleia4({ d, para }: { d: LugarEstado; para(s: string, hoje?: boolean): string }) {
  const df = eDF(d.uf)
  const c = d.estadual
  const varios = estaduais(d.uf)
  const { f, n, desenho } = Desenho({ c, uf: d.uf, termo: d.termo?.id, rotulo: df ? t('Deputados distritais', 'District deputies') : t('Deputados estaduais', 'State deputies'), um: estadualUm(d.uf), varios, curto: t('deputados', 'deputies') })
  if (c.erro) return <Folha><Falhou erro={c.erro} /></Folha>
  if (!d.carregando && !c.lista) return <Folha><JaTomaram hoje={para('estaduais', true)} /></Folha>
  const quantos = df
    ? [constituicao('arts. 27 e 32', 'quantos são os deputados distritais, por 4 anos', 'how many district deputies there are, for 4 years')]
    : [constituicao('art. 27', 'quantos são os deputados estaduais, por 4 anos', 'how many state deputies there are, for 4 years'), lc78()]
  return (
    <>
      <Palco className="pt-3 pb-3 md:pt-4 md:pb-5">
        <div className="grid items-start gap-x-8 gap-y-2 lg:grid-cols-[17rem_minmax(0,1fr)]">
          <div className="lg:pt-2">
            <h2 className={fraseTela}>{n > 0 ? t(`${num(n)} ${varios} fazem as leis ${doEstado(d.uf)} e fiscalizam o governador.`, `${num(n)} ${varios} make the laws ${doEstado(d.uf)} and oversee the governor.`) : t(`Os ${varios} fazem as leis ${doEstado(d.uf)} e fiscalizam o governador.`, `The ${varios} make the laws ${doEstado(d.uf)} and oversee the governor.`)}</h2>
            <Toque className="mt-2 lg:mt-4">{TOQUE()}</Toque>
            <p className="mt-3 text-[0.9375rem] leading-snug text-palco-suave max-lg:hidden">{pecas()}</p>
          </div>
          <div className="min-w-0">
            {desenho}
            <p className="mt-1.5 text-sm leading-snug text-palco-suave lg:hidden">{pecas()}</p>
          </div>
        </div>
      </Palco>
      <Folha className="space-y-10 pt-4 md:pt-5">
        <section>
          <Contagem2027 c={c} />
          {c.lista ? <TabelaPessoas f={f} titulo={varios} buscaRotulo={t('Nome do deputado', 'Deputy’s name')} passo={25} coluna={d.quando === 'passado' || !f.todas.some((p) => p.votos != null) ? undefined : votosEm(d.quando === 'futuro' ? '2026' : String(d.hoje?.deputadosEstaduais?.eleicao ?? ''))} /> : <Carregando />}
          <OrigemCasa lida={d.quando === 'agora' ? d.hoje?.deputadosEstaduais?.infoCasa?.conferido : undefined} c={{ ...c, fontes: [...c.fontes, ...quantos.filter((x) => !c.fontes.some((y) => y.titulo === x.titulo))] }}>
            <p>
              {t(`${df ? 'O Distrito Federal' : 'O estado'} tem ${vagasEstaduais(d.uf)} ${varios}, por 4 anos. O número depende de quantos deputados federais ele elege.`, `${df ? 'The Federal District' : 'The state'} has ${vagasEstaduais(d.uf)} ${varios}, for 4 years. The number depends on how many federal deputies it elects.`)}
              {c.posse && ' ' + t(`Tomam posse em ${dataLonga(c.posse)}.`, `They take office on ${dataLonga(c.posse)}.`)}
              {d.quando !== 'agora' && ' ' + t('O partido é o da eleição.', 'The party is the one from the election.')}
            </p>
          </OrigemCasa>
        </section>
        {d.quando === 'agora' && <SaberMais><SobreACasa d={d} /><OndeVerEstado d={d} /></SaberMais>}
      </Folha>
    </>
  )
}

/** O contorno do estado, com a mesma espessura das peças do mapa. */
function Silhueta({ uf, className }: { uf: string; className?: string }) {
  const { dado: m } = useDados<Malha>('mapa-brasil.json')
  const d = m?.ufs[uf]?.d
  const cx = useMemo(() => {
    const p = [...(d ?? '').matchAll(/(-?[\d.]+)[ ,](-?[\d.]+)/g)].map((x) => [+x[1], +x[2]])
    if (!p.length) return null
    const xs = p.map((x) => x[0])
    const ys = p.map((x) => x[1])
    const [x, y, X, Y] = [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)]
    const k = Math.max(X - x, Y - y)
    return { box: `${x - k * 0.03} ${y - k * 0.03} ${X - x + k * 0.06} ${Y - y + k * 0.15}`, k }
  }, [d])
  return (
    <div className={cn('grid place-items-center', className)}>
      {cx && (
        <svg aria-hidden="true" viewBox={cx.box} className="sobe size-full">
          <path d={d} transform={`translate(0 ${cx.k * 0.08})`} fill="var(--uf-lado)" stroke="var(--uf-lado)" strokeWidth={cx.k * 0.008} strokeLinejoin="round" />
          <path d={d} fill="var(--uf-1)" stroke="var(--uf-2)" strokeWidth={cx.k * 0.006} strokeLinejoin="round" />
        </svg>
      )}
    </div>
  )
}

/** "Quem o estado manda para Brasília?": 3 senadores e os deputados federais. */
export function Brasilia4({ d, para }: { d: LugarEstado; para(s: string, hoje?: boolean): string }) {
  const { f, desenho } = Desenho({ c: d.camara, uf: d.uf, termo: d.termo?.id, rotulo: t('Deputados federais', 'Federal deputies'), um: t('deputado federal', 'federal deputy'), varios: t('deputados federais', 'federal deputies'), curto: t('deputados federais', 'federal deputies') })
  const sen = d.senado.lista
  const c46 = constituicao('art. 46', '3 senadores por estado e pelo DF, com mandato de 8 anos', '3 senators per state and the Federal District, with 8-year terms')
  const c45 = [constituicao('art. 45', 'a Câmara e o número de deputados por estado', 'the Chamber and the number of deputies per state'), lc78()]
  const suplentes = d.quando === 'futuro' ? d.eleitos?.senado?.eleitos.filter((x) => x.suplentes?.length) : undefined
  const casa = (svg: () => string, nome: string, frase: string, saiba: Saiba) => (
    <div className="flex items-center gap-3">
      <Iso svg={svg} caixa="-37 -26 74 76" className="w-20! shrink-0 sm:w-28!" />
      <div className="min-w-0">
        <h3 className="font-bold text-palco-suave">{nome}</h3>
        <Relacao frases={[frase]} saiba={saiba} />
      </div>
    </div>
  )
  return (
    <>
      <Palco className="pt-3 pb-4 md:pt-4 md:pb-5">
        <div className="grid items-center gap-x-6 lg:grid-cols-[13rem_minmax(0,1fr)]">
          <div className="max-lg:flex max-lg:items-center max-lg:gap-4">
            <Silhueta uf={d.uf} className="h-20 w-24 shrink-0 lg:h-44 lg:w-full" />
            <h2 className="text-[1.375rem] leading-[1.2] font-extrabold text-balance lg:mt-3 lg:text-center">{t(`${oEstado(d.uf)} escolhe quem vai a Brasília fazer as leis do país.`, `${oEstado(d.uf)} chooses who goes to Brasília to make the country’s laws.`)}</h2>
          </div>
          <div className="min-w-0 space-y-3">
            <section id="senadores" className="scroll-mt-4 border-white/15 max-lg:mt-3">
              <div className="grid items-center gap-x-5 gap-y-2 md:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
                {casa(senado, t('Senado', 'Senate'), t(`Quem vota ${noEstado(d.uf)} escolhe 3 senadores.`, `Voters ${noEstado(d.uf)} choose 3 senators.`), {
                  titulo: t('Todos têm 3 senadores', 'Every state has 3 senators'), fontes: [c46],
                  txt: t('Todo estado, grande ou pequeno, e o Distrito Federal têm 3 senadores. O mandato é de 8 anos. Numa eleição são escolhidos 2; na seguinte, 1.', 'Every state, big or small, and the Federal District have 3 senators. The term is 8 years. One election chooses 2; the next one chooses 1.'),
                })}
                {!sen ? <div className="h-28" /> : sen.length === 0 ? <p className="text-palco-suave">{t('O TSE não mostra senadores deste estado neste mandato.', 'The TSE shows no senators for this state in this term.')}</p> : (
                  <ul className="grid grid-cols-3 gap-3 letrona:grid-cols-[repeat(auto-fit,minmax(9rem,1fr))]">
                    {sen.map((p) => (
                      <li key={p.nome} className="group relative min-w-0">
                        <Foto p={p} className={cn('aspect-square w-full max-w-28 rounded-xl bg-palco-2 text-palco-texto', p.id && 'transition-[scale] duration-200 group-hover:scale-[1.03]')} />
                        <LinkPessoa p={p} className={cn('mt-1.5 inline-block leading-tight font-extrabold focus-visible:ring-destaque', p.id && 'linha-inteira')} />
                        <p className="text-sm leading-snug">{partido(p.partido)}</p>
                        {p.nota && <p className="text-sm leading-snug text-palco-suave">{p.nota}</p>}
                        <Selo2026 p={p} className="mt-1" />
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </section>
            <section id="federais" className="scroll-mt-4 border-t border-white/15 pt-3">
              {casa(camaraFed, t('Câmara dos Deputados', 'Chamber of Deputies'), t(`Quem vota ${noEstado(d.uf)} escolhe ${vagasFederais(d.uf)} deputados federais.`, `Voters ${noEstado(d.uf)} choose ${vagasFederais(d.uf)} federal deputies.`), {
                titulo: t('Quantos deputados cada estado elege', 'How many deputies each state elects'), fontes: c45,
                txt: t('Quanto mais gente mora no estado, mais deputados ele tem: no mínimo 8, no máximo 70. O mandato é de 4 anos.', 'The more people live in a state, the more deputies it has: at least 8, at most 70. The term is 4 years.'),
              })}
              {f.todas.length > 0 && <Toque className="mt-1">{TOQUE()}</Toque>}
              {desenho}
            </section>
          </div>
        </div>
      </Palco>
      <Folha className="space-y-10 pt-4 md:pt-5">
        {!d.carregando && d.quando === 'futuro' && !d.camara.lista && <JaTomaram hoje={para('federais', true)} />}
        <section>
          <h2 className={cn(h2de3, 'mb-3')}>{t('Deputados federais', 'Federal deputies')}</h2>
          <Contagem2027 c={d.camara} />
          {d.camara.erro ? <Falhou erro={d.camara.erro} /> : d.camara.lista ? <TabelaPessoas f={f} titulo={t('Deputados federais', 'Federal deputies')} buscaRotulo={t('Nome do deputado', 'Deputy’s name')} passo={12} coluna={d.quando === 'futuro' ? votosEm('2026') : undefined} /> : !d.carregando ? null : <Carregando />}
          <OrigemCasa c={{ ...d.camara, fontes: [...d.camara.fontes, ...c45] }}>
            <p>{pecas()}{d.camara.posse && ' ' + t(`Tomam posse em ${dataLonga(d.camara.posse)}.`, `They take office on ${dataLonga(d.camara.posse)}.`)}</p>
          </OrigemCasa>
        </section>
        {(d.senado.conta || d.senado.aviso) && (
          <section>
            <h2 className={cn(h2de3, 'mb-3')}>{t('Senadores', 'Senators')}</h2>
            <Contagem2027 c={d.senado} />
            {d.senado.aviso && <Aviso className="max-w-prose"><p>{d.senado.aviso}</p></Aviso>}
          </section>
        )}
        <SaberMais>
          {suplentes && suplentes.length > 0 && (
            <Dobra titulo={t('Quem são os suplentes dos senadores?', 'Who are the senators’ alternates?')} dica={t('Eles assumem se a vaga ficar aberta.', 'They take the seat if it becomes vacant.')}>
              <p className="max-w-prose">{t('Cada senador é eleito com 2 suplentes, que assumem se a vaga ficar aberta:', 'Each senator is elected with 2 alternates, who take the seat if it becomes vacant:')}</p>
              <ul className="mt-2 max-w-3xl divide-y border-y text-[0.9375rem]">
                {suplentes.map((x) => (
                  <li key={x.id} className="gap-x-6 py-2.5 sm:grid sm:grid-cols-[14rem_1fr]">
                    <b lang="pt-BR">{x.nome}</b>
                    <span>{x.suplentes!.map((y) => <span key={y.id} className="block">{y.tipo === 'supl2' ? '2º' : '1º'}: <LinkPessoa p={{ id: y.link || y.id, nome: y.nome }} className="underline decoration-current/30 underline-offset-3 hover:decoration-current" /> <span className="text-muted-foreground">{partido(y.partido)}</span></span>)}</span>
                  </li>
                ))}
              </ul>
            </Dobra>
          )}
          <Dobra titulo={t('Quando os senadores são eleitos?', 'When are senators elected?')} dica={t('Não são todos na mesma eleição.', 'Not all in the same election.')}>
            <p className="max-w-prose">
              {d.quando === 'futuro' && d.eleitos?.senado
                ? t(`Em 2026 foram eleitos ${d.eleitos.senado.eleitos.length}, para o mandato que vai de ${dataLonga(d.eleitos.senado.posse)} a ${dataLonga(d.eleitos.senado.fim)}. O outro, eleito em 2022, continua até 2031.`, `In 2026, ${d.eleitos.senado.eleitos.length} were elected, for the term from ${dataLonga(d.eleitos.senado.posse)} to ${dataLonga(d.eleitos.senado.fim)}. The other one, elected in 2022, stays until 2031.`)
                : t('Os senadores não são eleitos todos juntos: numa eleição são 2 por estado, na seguinte é 1.', 'Senators are not all elected together: 2 per state in one election, 1 in the next.')}
            </p>
            <Fonte de={[...d.senado.fontes, c46]} atualizado={d.senado.atualizado} className="mt-2 block text-sm" />
          </Dobra>
        </SaberMais>
      </Folha>
    </>
  )
}
