import { lazy, Suspense, useEffect, useMemo, useRef, useState, type ElementType, type ReactNode } from 'react'
import { useLocation } from 'react-router'
import { Abas } from '@/componentes/Abas'
import { Carregando, Externo, Falhou, Fonte, Ir, OutraAba, Veiculo } from '@/componentes/basico'
import { abreDobra, Dobra, SaberMais } from '@/componentes/Dobra'
import { useDados } from '@/lib/dados'
import { corta, data, dataLonga, hora, norm, num } from '@/lib/formato'
import { fraseVoto, semPlacar } from '@/lib/fraseVoto'
import { listaFontes } from '@/lib/gente'
import { t } from '@/lib/idioma'
import { motivo } from '@/lib/motivos'
import type { Catalogo, Fonte as TFonte, Gente, Orientacao, Placar, Votacao } from '@/lib/tipos'
import { url } from '@/lib/urls'
import { naPagina, nomeDaVotacao, notaDoNumero, precisaDasOutras, qualProposta } from '@/lib/votada'
import { casaCurta, casaNome, CATS, categoria, catVoto, COR, fontesNominal, fontesOrientacao, nomeVoto, quorum, TOTAL, type Cat, type Casa } from '@/lib/votos'
import { Primeira } from './Primeira'
import { corDe, nomePartido, Quem, useQuem, type Eleitor } from './Quem'

const carrega4 = () => import('@/diagramas/Votacao4')
const Torres = lazy(() => carrega4().then((m) => ({ default: m.Torres })))
const Plenario = lazy(() => carrega4().then((m) => ({ default: m.Plenario })))
const OQueE = lazy(() => carrega4().then((m) => ({ default: m.OQueE })))
const Colunas = lazy(() => carrega4().then((m) => ({ default: m.Colunas })))
const CaminhoLei = lazy(() => carrega4().then((m) => ({ default: m.CaminhoLei })))

export const porNome = <T extends { nome: string }>(l: T[]) => l.sort((a, b) => norm(a.nome).localeCompare(norm(b.nome)))
export const porVoto = (l: Eleitor[]) =>
  l.slice().sort((a, b) => CATS.indexOf(a.voto) - CATS.indexOf(b.voto) || norm(a.partido).localeCompare(norm(b.partido)) || norm(a.nome).localeCompare(norm(b.nome)))
/** O placar de cada partido (o da época da votação), de A a Z. */
export function porPartido(gente: Eleitor[]) {
  const m = new Map<string, Placar>()
  for (const p of gente) {
    const x = m.get(p.partido ?? '') ?? { total: 0 }
    x[p.voto] = (x[p.voto] ?? 0) + 1
    x.total++
    m.set(p.partido ?? '', x)
  }
  return [...m].sort((a, b) => norm(nomePartido(a[0])).localeCompare(norm(nomePartido(b[0]))))
}

export type Aba = 'pessoas' | 'partidos'
/** As duas abas da votação. Na página, os endereços antigos (#quem, #partidos, #orientacoes) abrem a aba certa. */
export function useAbas(pagina?: boolean) {
  const { hash } = useLocation()
  const pede = pagina ? hash.slice(1) : ''
  const daPagina: Aba | undefined = /^(partidos|orientacoes)$/.test(pede) ? 'partidos' : pede === 'quem' ? 'pessoas' : undefined
  const [aba, setAba] = useState<Aba>(daPagina ?? 'pessoas')
  const [visto, setVisto] = useState(pede)
  if (visto !== pede) {
    setVisto(pede)
    if (daPagina) setAba(daPagina)
  }
  const mostra = (a: Aba, rola?: boolean) => {
    setAba(a)
    if (rola) abreDobra('votos')
  }
  return { aba, mostra, pede, dentro: !!daPagina }
}
export const itensAbas = () => [['pessoas', t('Por pessoa', 'By person')], ['partidos', t('Por partido', 'By party')]] as const

const minuscula = (s: string) => s.charAt(0).toLowerCase() + s.slice(1)
export const NotaVoto = ({ obstrucao }: { obstrucao?: boolean }) => (
  <>
    <p>
      {t(
        'Votar “Sim” não é bom e votar “Não” não é ruim: depende do que estava sendo votado. E não votar tem muitos motivos: a pessoa pode estar em missão oficial, de licença, presidindo a sessão ou ausente.',
        'Voting “Yes” is not good and voting “No” is not bad: it depends on what was being voted on. And there are many reasons for not voting: the person may be on an official mission, on leave, presiding over the session or absent.',
      )}
    </p>
    {obstrucao && (
      <p>
        {t(
          '“Obstrução” é um recurso das regras da Casa: o partido deixa de contar para o número mínimo de presentes, para adiar ou evitar a votação.',
          '“Obstruction” is a tool allowed by the house’s rules: the party stops counting toward the minimum number of members present, to delay or prevent the vote.',
        )}
      </p>
    )}
  </>
)

/** Uma votação do Congresso inteira: o mesmo conteúdo na janela e na página votacao.html. */
export function Ficha({ casa, id, Titulo, pagina, abre }: { casa: Casa; id: string; Titulo: ElementType; pagina?: boolean; /** avisa a página quando os dados chegam */ abre?(d: Votacao): void }) {
  const { dado: d, erro } = useDados<Votacao>(`votacoes/${casa}/${id}.json`)
  // o rosto e a página de cada um vêm da lista de quem está em exercício hoje
  // sem número no registro, só as outras votações da mesma página dizem se o texto guardado nela é o que foi votado
  const falta = !!d && precisaDasOutras(d)
  const outras = useDados<Catalogo>(falta ? `votacoes/${casa}.json` : null)
  const { dado: hoje } = useDados<{ membros: Gente[] }>(d && `${casa}.json`)
  const f = useQuem()
  const { aba, mostra, pede, dentro } = useAbas(pagina)

  const gente = useMemo<Eleitor[]>(() => {
    const agora = hoje && new Map(hoje.membros.map((p) => [p.id, p]))
    return porNome(
      (d?.votos ?? []).map(([pid, nome, partido, uf, bruto]): Eleitor => {
        const p = agora?.get(pid)
        const voto = catVoto(bruto)
        const m = voto === 'Outro' ? motivo(bruto, d?.legenda) : undefined
        return { id: agora && !p ? undefined : pid, nome, partido, uf, voto, foto: p?.foto, fora: !!agora && !p, curto: m?.curto, longo: m?.longo }
      }),
    )
  }, [d, hoje])
  const noPlenario = useMemo(() => porVoto(gente), [gente])
  const partidos = useMemo(() => porPartido(gente), [gente])
  const outros = useMemo(() => {
    const m = new Map<string, number>()
    for (const p of gente) if (p.longo) m.set(p.longo, (m.get(p.longo) ?? 0) + 1)
    return [...m].sort((a, b) => b[1] - a[1])
  }, [gente])
  const pedidos = useMemo(() => {
    const m = new Map<string, { orientacao: string | null; tipo?: string }>()
    for (const o of d?.orientacoes ?? []) for (const s of o.partidos ?? []) if (!m.has(norm(s))) m.set(norm(s), { orientacao: null, tipo: o.tipo })
    for (const [s, o] of Object.entries(d?.orientacaoPartidos ?? {})) m.set(norm(s), o)
    return m
  }, [d])
  useEffect(() => { if (d) abre?.(d) }, [d, abre])
  useEffect(() => { if (d && pede) document.getElementById(pede)?.scrollIntoView({ block: 'start' }) }, [d, pede])

  if (!d)
    return (
      <div className="p-4 pt-6 sm:p-8">
        <Titulo className="mb-4 pr-12 text-2xl font-extrabold">{erro ? t('Não encontramos essa votação', 'We did not find this vote') : t('Carregando a votação', 'Loading the vote')}</Titulo>
        {!erro ? <Carregando /> : erro.message !== '404' ? <Falhou erro={erro} /> : <SemVotacao />}
      </div>
    )

  const H = pagina ? 'h2' : 'h3'
  const ancora = (x: string) => (pagina ? x : undefined)
  const semLista = falta && !outras.dado
  const visto = qualProposta(d, outras.dado)
  const qual = semLista ? { ...visto, cita: false } : visto
  const numero = notaDoNumero(qual, casa)
  const frase = fraseVoto(d, casa, qual)
  const q = quorum(d, casa)
  const c = categoria(d.categoria)
  const faltou = casa === 'camara' ? TOTAL.camara - d.placar.total : 0
  const temPedido = !!d.orientacoes?.length
  const pedaco = /^(mantid|suprimid)[oa] o texto/i.test(d.descricao)
  const simNao = (p: Placar) => t(`Sim ${num(p.Sim ?? 0)}, Não ${num(p['Não'] ?? 0)}`, `Yes ${num(p.Sim ?? 0)}, No ${num(p['Não'] ?? 0)}`)
  const vistas = new Set<string>()
  const fontes = listaFontes([...listaFontes(d.fontes), ...c.fontes, ...(q?.fontes ?? []), ...(temPedido ? fontesOrientacao : []), ...fontesNominal]).filter((x) => x.url && !vistas.has(x.url) && vistas.add(x.url))
  const escolhe = (x: Cat) => {
    const nova = f.voto === x ? '' : x
    f.escolhe({ voto: nova, partido: '' })
    mostra('pessoas', !!nova)
  }
  return (
    <div className="px-4 pb-6 sm:px-8">
      <Primeira
        Titulo={Titulo} H={H} pagina={pagina} sigla={nomeDaVotacao(qual, d.categoria)} frase={frase} texto={qual.cita ? qual.ementa : undefined} espera={semLista && !outras.erro}
        numero={numero && !qual.cita && <>{numero} {qual.pagina && d.proposta?.url && <Externo href={d.proposta.url}>{t('Abrir essa página', 'Open that page')}</Externo>}</>}
        quando={`${casaNome(casa)}, ${dataLonga(d.data)}`}
        registro={<p className="mt-3 max-w-prose leading-snug"><span lang="pt-BR">“{semPlacar(d.descricao)}”</span><span className="block text-sm text-muted-foreground">{t('Descrição oficial da votação', 'Official description of the vote (in Portuguese)')}</span></p>}
        oque={<Suspense>{qual.sigla && <OQueE sigla={qual.sigla} casa={casa} />}</Suspense>}
        torres={<Suspense fallback={<div className="h-60" />}><Torres placar={d.placar} total={TOTAL[casa]} minimo={d.quorum?.minimoSim} cat={f.voto} escolhe={escolhe} /></Suspense>}
        fontes={<Fonte de={fontes} atualizado={d.atualizado} className="text-base" />}
        aviso={d.aviso && t(
          `Atenção: a descrição oficial traz um placar (${simNao(d.aviso.oficial)}) diferente da soma dos votos de cada um, publicada pela própria Casa (${simNao(d.aviso.contado)}). Mostramos os dois; o placar daqui e a lista abaixo são os votos de cada um.`,
          `Note: the official description shows a count (${simNao(d.aviso.oficial)}) that is different from the sum of each member’s vote, published by the house itself (${simNao(d.aviso.contado)}). We show both; the count here and the list below are the individual votes.`,
        )}
      />

      <SaberMais>
        <Dobra id="votos" H={H} aberta={dentro || !!(f.voto || f.partido || f.uf || f.nome)} titulo={t('Quem votou o quê?', 'Who voted for what?')} dica={t('Procure uma pessoa ou veja cada partido.', 'Look for a person or see each party.')}>
          <Suspense fallback={<div className="h-64" />}><Plenario pessoas={noPlenario} cor={corDe} /></Suspense>
          <Abas itens={itensAbas()} atual={aba} muda={mostra} rotulo={t('Ver os votos', 'See the votes')} ids={{ pessoas: pagina ? 'quem' : 'votos-pessoas', partidos: pagina ? 'partidos' : 'votos-partidos' }}>
            {aba === 'pessoas' ? (
              <Quem
                gente={gente}
                f={f}
                comUf
                intro={
                  casa === 'camara'
                    ? t('Todos que registraram voto. Toque numa pessoa para ver quem é.', 'Everyone who registered a vote. Tap a person to see who they are.')
                    : t('Os 81 senadores da época, com o voto ou o motivo de não terem votado. Toque numa pessoa para ver quem é.', 'The 81 senators at the time, with their vote or the reason they did not vote. Tap a person to see who they are.')
                }
              />
            ) : (
              <Suspense fallback={<Carregando />}>
                <Colunas partidos={partidos} a={casa === 'camara' ? 3 : 2} pedidos={temPedido ? pedidos : undefined} toca={(s) => { f.escolhe({ partido: s, voto: '' }); mostra('pessoas', true) }}>
                  <p className="mt-4 max-w-prose text-sm text-muted-foreground">
                    {t('O partido é o que a pessoa tinha no dia da votação.', 'The party is the one each person belonged to on the day of the vote.')}{' '}
                    {!temPedido && t('Para esta votação, a Casa não publicou orientações.', 'For this vote, the house did not publish any orientations.')}
                  </p>
                </Colunas>
                {temPedido && <Orientacoes l={d.orientacoes!} casa={casa} H={pagina ? 'h3' : 'h4'} id={ancora('orientacoes')} />}
              </Suspense>
            )}
          </Abas>
        </Dobra>

        <Dobra id="texto-oficial" H={H} titulo={t('O que diz o texto oficial?', 'What does the official text say?')} dica={t('As palavras da Casa, inteiras, e os links dela.', 'The house’s own words, in full, and its links.')}>
          <div className="max-w-prose space-y-3">
            {qual.cita && qual.ementa && (
              <p className="leading-relaxed">
                <Longo txt={qual.ementa} />
                <span className="mt-0.5 block text-sm text-muted-foreground">{t('Texto oficial (ementa)', 'Official summary (ementa, in Portuguese)')}</span>
              </p>
            )}
            <p className="leading-relaxed">
              <span lang="pt-BR">{d.descricao}</span>
              <span className="mt-0.5 block text-sm text-muted-foreground">{t('Descrição oficial da votação', 'Official description of the vote (in Portuguese)')}</span>
            </p>
            {numero && <p>{numero}</p>}
            <p className="flex flex-wrap gap-x-5 *:inline-block *:py-2.5">
              <Externo href={d.url}>{casa === 'senado' ? t('Ver esta votação no site do Senado', 'See this vote on the Senate website') : t('Ver esta votação no site da Câmara', 'See this vote on the Chamber of Deputies website')}</Externo>
              {qual.url && qual.cita && <Externo href={qual.url}>{t('Ver a proposta', 'See the proposal')}</Externo>}
              {qual.pagina && d.proposta?.url && <Externo href={d.proposta.url}>{t(`Ver a ${naPagina(qual.pagina)}`, `See the ${naPagina(qual.pagina)}`)}</Externo>}
            </p>
            {casa === 'camara' && d.url.includes('presenca-comissoes') && (
              <p className="text-sm text-muted-foreground">{t('No site da Câmara, escolha esta votação na lista da sessão.', 'On the Chamber’s website, choose this vote in the session’s list.')}</p>
            )}
          </div>
        </Dobra>

        <Dobra id="como-funciona" H={H} titulo={t('Como funciona esta votação?', 'How does this vote work?')} dica={t('Quantos votos eram precisos e quem não votou.', 'How many votes were needed and who did not vote.')}>
          <div className="max-w-prose space-y-3 leading-relaxed">
            <p><b>{c.nome}.</b> {c.explica} <Fonte de={c.fontes} /></p>
            {pedaco && (
              <p>
                {t(
                  'Nesta votação, um pedaço do texto foi votado sozinho (um destaque): quem votou “Sim” queria que ele continuasse na proposta; quem votou “Não” queria tirá-lo.',
                  'In this vote, one piece of the text was voted on separately: those who voted “Yes” wanted it to stay in the proposal; those who voted “No” wanted to take it out.',
                )}
              </p>
            )}
            <p>{q ? q.txt : t('Os dados oficiais não dizem quantos votos “Sim” esta votação precisava.', 'The official data does not say how many “Yes” votes this one needed.')} {q && <Fonte de={q.fontes} />}</p>
            {outros.length > 0 && <p>{t('Em “Outro”: ', 'In “Other”: ')}{outros.map(([x, n]) => `${minuscula(x)} (${num(n)})`).join('; ')}.</p>}
            {faltou > 0 && (
              <p>
                {t(
                  `Não registraram voto: ${num(faltou)}. A Câmara publica só quem registrou voto. Quem não registrou pode estar ausente, de licença, em missão oficial ou ter outro motivo.`,
                  `Did not register a vote: ${num(faltou)}. The Chamber only publishes who registered a vote. Those who did not may have been absent, on leave, on an official mission or had another reason.`,
                )}
              </p>
            )}
            <NotaVoto obstrucao={!!d.placar['Obstrução']} />
            <p>
              {d.hora
                ? t(`Foi uma votação nominal (com o nome de cada um) no Plenário, em ${dataLonga(d.data)}, às ${hora(d.hora)}.`, `It was a roll-call vote (with each name) in the full house on ${dataLonga(d.data)}, at ${hora(d.hora)}.`)
                : t(`Foi uma votação nominal (com o nome de cada um) no Plenário, em ${dataLonga(d.data)}.`, `It was a roll-call vote (with each name) in the full house on ${dataLonga(d.data)}.`)}
              {d.presidente && <> {t('Quem presidia a sessão: ', 'Presiding over the session: ')}{d.presidente}.</>}
            </p>
          </div>
        </Dobra>

        {qual.sigla && (
          <Dobra id="caminho" H={H} titulo={t('Por onde a proposta passa?', 'Where does the proposal go?')} dica={t('O caminho até valer, com as outras votações dela.', 'The path until it applies, with its other votes.')}>
            <Suspense fallback={<div className="h-60" />}><CaminhoLei sigla={qual.sigla} url={qual.url} casa={casa} id={id} /></Suspense>
          </Dobra>
        )}

        {pagina && (
          <Dobra id="fontes" H={H} titulo={t('De onde vêm estes dados?', 'Where does this data come from?')} dica={t('Todas as fontes, uma por uma.', 'All the sources, one by one.')}>
            <div className="max-w-prose space-y-2 text-sm text-muted-foreground"><Fontes l={fontes} atualizado={d.atualizado} /></div>
          </Dobra>
        )}
      </SaberMais>
    </div>
  )
}

export function Fontes({ l, atualizado }: { l: TFonte[]; atualizado?: string }) {
  return (
    <>
      <h3 className="text-base font-bold text-foreground">{t('Todas as fontes desta página', 'All the sources on this page')}</h3>
      <ul>
        {l.map((x) => (
          <li key={x.url}>
            <a href={x.url} target="_blank" rel="noopener noreferrer" className="inline-block rounded-sm py-1.5 underline decoration-current/30 underline-offset-3 outline-none hover:decoration-current focus-visible:ring-3 focus-visible:ring-ring/60">
              <b className="font-semibold text-foreground"><Veiculo n={x.veiculo} /></b>: <Veiculo n={x.titulo} /><OutraAba />
            </a>
          </li>
        ))}
      </ul>
      {atualizado && <p>{t('Dados atualizados em', 'Data updated on')} {data(atualizado)}.</p>}
    </>
  )
}

export const SemVotacao = () => (
  <div className="space-y-3">
    <p className="max-w-prose">
      {t(
        'O endereço pode estar errado, ou a votação não está nos nossos dados. Aqui só entram as votações em que ficou registrado o voto de cada um; nas simbólicas e nas secretas, isso não existe.',
        'The address may be wrong, or the vote is not in our data. Only votes in which each person’s choice was recorded are here; in voice votes and secret ballots there is no such record.',
      )}{' '}
      <Fonte de={fontesNominal} />
    </p>
    <p className="flex flex-wrap gap-x-6">
      <Ir para={url.votacoes} className="inline-flex min-h-11 items-center font-bold underline underline-offset-3">{t('Ver todas as votações', 'See all the votes')}</Ir>
      <Ir para={url.brasil()} className="inline-flex min-h-11 items-center font-bold underline underline-offset-3">{t('Ver quem governa o Brasil', 'See who governs Brazil')}</Ir>
    </p>
  </div>
)

// ---------- o que cada liderança pediu ----------
const GRUPOS: Record<string, () => [string, string]> = {
  governo: () => [t('Governo', 'Government'), t('O líder do governo, que fala pelo presidente da República.', 'The government leader, who speaks for the President.')],
  maioria: () => [t('Maioria', 'Majority'), t('O partido ou bloco com mais cadeiras.', 'The party or bloc with the most seats.')],
  minoria: () => [t('Minoria', 'Minority'), t('O maior grupo que tem, sobre o governo, uma posição diferente da Maioria.', 'The largest group that takes a different position on the government from the Majority.')],
  oposicao: () => [t('Oposição', 'Opposition'), t('Os partidos que fazem oposição ao governo.', 'The parties that oppose the government.')],
  bancada: () => [t('Bancada Feminina', 'Women’s caucus'), t('As senadoras, juntas, com uma líder própria.', 'The women senators together, with their own leader.')],
}
const semPrefixo = (o: Orientacao) => norm(o.lideranca.replace(/^(Bl|Fdr) /, ''))
function Orientacoes({ l, casa, H, id }: { l: Orientacao[]; casa: Casa; H: 'h3' | 'h4'; id?: string }) {
  const { hash } = useLocation()
  const cx = useRef<HTMLElement>(null)
  // esta parte só aparece depois que o código das colunas chega
  useEffect(() => { if (id && hash === '#' + id) cx.current?.scrollIntoView({ block: 'start' }) }, [id, hash])
  const ordem = Object.keys(GRUPOS)
  const grupos = l.filter((o) => GRUPOS[o.tipo]).sort((a, b) => ordem.indexOf(a.tipo) - ordem.indexOf(b.tipo))
  const outros = l.filter((o) => !GRUPOS[o.tipo]).sort((a, b) => semPrefixo(a).localeCompare(semPrefixo(b)))
  const tipo = (o: Orientacao) => (o.tipo === 'federacao' ? t('Federação', 'Federation') : o.tipo === 'bloco' ? t('Bloco', 'Bloc') : t('Partido', 'Party'))
  const linha = (o: Orientacao, nome: ReactNode, sub: ReactNode) => (
    <li key={o.lideranca} className="flex items-start justify-between gap-4 border-b py-2">
      <span className="min-w-0"><b className="font-semibold">{nome}</b><span className="block text-sm text-muted-foreground">{sub}</span></span>
      <span className="flex shrink-0 items-center gap-1.5 text-sm font-medium">
        {o.orientacao ? (
          <><span aria-hidden="true" className="size-2.5 rounded-full" style={{ background: COR[o.orientacao as Cat] ?? COR.Outro }} />{nomeVoto(o.orientacao)}</>
        ) : (
          <span className="font-normal text-muted-foreground">{t('não orientou', 'no orientation')}</span>
        )}
      </span>
    </li>
  )
  return (
    <section ref={cx} id={id} className="mt-8 scroll-mt-4 text-[0.9375rem]">
      <H className="text-lg font-extrabold">{t('O que cada liderança pediu?', 'What did each leadership ask for?')}</H>
      <p className="mt-1 max-w-prose text-sm text-muted-foreground">
        {t(
          'Orientação é o voto que o líder de um partido (ou de um grupo de partidos) pede para a sua bancada logo antes da votação. É só um pedido: cada um decide o próprio voto. A lista é completa, do jeito que a Casa publicou.',
          'An orientation is the vote that the leader of a party (or of a group of parties) asks their members to cast just before the vote. It is only a request: each member decides their own vote. This is the full list, as the house published it.',
        )}{' '}
        <Fonte de={fontesOrientacao} />
      </p>
      <div className="mt-3 grid gap-x-10 gap-y-5 sm:grid-cols-2">
        {grupos.length > 0 && (
          <div>
            <p className="text-sm font-bold text-muted-foreground">{t('Governo e grupos da Casa', 'Government and groups in the house')}</p>
            <ul>{grupos.map((o) => linha(o, ...GRUPOS[o.tipo]()))}</ul>
          </div>
        )}
        {outros.length > 0 && (
          <div>
            <p className="text-sm font-bold text-muted-foreground">{t('Partidos, federações e blocos', 'Parties, federations and blocs')}</p>
            <ul>
              {outros.map((o) => linha(o, <span lang="pt-BR">{o.lideranca}</span>, tipo(o) + (o.tipo !== 'partido' && o.partidos?.length ? `. ${t('Partidos que o nome mostra', 'Parties shown in the name')}: ${o.partidos.join(', ')}` : '')))}
            </ul>
          </div>
        )}
      </div>
      <p className="mt-3 max-w-prose text-sm text-muted-foreground">
        {casa === 'camara' &&
          t(
            '“Bl” quer dizer bloco: partidos que se juntam e passam a ter um líder só. O nome do bloco vem abreviado do jeito que a Câmara publica (às vezes cortado com “...”, e aí não dá para saber todos os partidos dele). “Fdr” quer dizer federação: partidos que se unem para agir como se fossem um só, por pelo menos 4 anos. ',
            '“Bl” means bloc: parties that join together under a single leader. The bloc’s name is abbreviated the way the Chamber publishes it (sometimes cut off with “...”, and then it is not possible to know all of its parties). “Fdr” means federation: parties that unite to act as a single one for at least 4 years. ',
          )}
        {t('“Liberado”: o líder deixou cada um votar como quiser', '“Free vote”: the leader let each member vote as they wished')}{casa === 'senado' && t(' (o Senado escreve “livre”)', '')}.
      </p>
    </section>
  )
}
export const tituloVotacao = (d: Votacao, casa: Casa) => `${t('Votação', 'Vote')}${((s) => (s ? ' ' + s : ''))(nomeDaVotacao(qualProposta(d), d.categoria))} (${data(d.data)}, ${casaCurta(casa)})`

/** Texto oficial: quando é muito comprido, começa cortado, com um botão para ler inteiro. */
export function Longo({ txt }: { txt: string }) {
  const [inteiro, setInteiro] = useState(false)
  const curto = txt.length < 320
  return (
    <>
      <span lang="pt-BR">{inteiro || curto ? txt : corta(txt, 260)}</span>{' '}
      {!curto && <button type="button" aria-expanded={inteiro} className="-my-2.5 inline-flex min-h-11 items-center rounded-sm font-semibold underline underline-offset-3 outline-none focus-visible:ring-3 focus-visible:ring-ring/50" onClick={() => setInteiro(!inteiro)}>{inteiro ? t('Mostrar menos', 'Show less') : t('Ler inteiro', 'Read it all')}</button>}
    </>
  )
}
