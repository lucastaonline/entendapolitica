import { useMemo } from 'react'
import { cn } from 'cn'
import { Externo, Fonte } from '@/componentes/basico'
import { Hemiciclo } from '@/componentes/Hemiciclo'
import { LinkVotacao } from '@/componentes/Votacoes'
import { useDados } from '@/lib/dados'
import { data, num, partido } from '@/lib/formato'
import { t } from '@/lib/idioma'
import type { Catalogo, Fonte as TipoFonte, Gente, Placar, Votacao } from '@/lib/tipos'
import { casaCurta, categoria, fontesOrientacao, nomeVoto, partesPlacar, quorum, resultado, TOTAL, type Casa, type Cat } from '@/lib/votos'
import { Parada, Setas } from './Caminho'
import { casaCamara, casaSenado, constituicaoLivro, folhaLei, palacioPlanalto } from './modelosPoderes'
import { constituicao, Iso } from './pecas'
import { alturaTorre, legendaMinimo, Pilhas, torre } from './Pilhas'

// ---------- quantos votos ----------
type PropsContagem = { d: Votacao; casa: Casa; pessoas: Gente[]; cor(p: Gente): string; cat: Cat | ''; escolhe(c: Cat): void }
/** As torres de votos, com a placa do mínimo, e cada pessoa no seu lugar. */
function Contagem({ d, casa, pessoas, cor, cat, escolhe }: PropsContagem) {
  const q = quorum(d, casa)
  const min = d.quorum?.minimoSim
  const faltou = TOTAL[casa] - d.placar.total
  const partes = useMemo(() => partesPlacar(d.placar), [d.placar])
  const toque = t('Toque num ponto para ver quem é.', 'Tap a dot to see who it is.')
  return (
    <section className="-mx-5 mt-5 bg-secondary px-4 pt-4 pb-5 sm:-mx-8 sm:px-8">
      <h3 className="text-lg font-extrabold">{t('Quantos votos teve?', 'How many votes were there?')}</h3>
      <p className="text-sm text-muted-foreground">{t('Cada cubo é um voto. Cada ponto é uma pessoa.', 'Each cube is one vote. Each dot is a person.')} <span className="max-sm:hidden">{toque}</span></p>
      <div className="mt-2 grid items-end gap-x-6 gap-y-5 sm:grid-cols-[auto_minmax(0,1fr)] [--palco-2:var(--muted)] [--palco-suave:var(--muted-foreground)] [--palco-texto:var(--foreground)]">
        <Pilhas partes={partes} total={TOTAL[casa]} minimo={min} toca={escolhe} ligado={cat} largura="w-[4.6rem]" className="gap-x-1 sm:max-w-80" />
        <Hemiciclo className="mx-auto w-full max-w-md min-w-0" pessoas={pessoas} cor={cor} rotulo={t('Voto de cada pessoa', 'Each person’s vote')} centro={<p className="text-sm text-muted-foreground sm:hidden">{toque}</p>} />
      </div>
      <div className="mt-2 space-y-1 text-sm sm:mt-4">
        {min && <p className="font-bold">{legendaMinimo(min)}</p>}
        <p className="max-w-prose text-muted-foreground">
          {q ? q.txt : t('Os dados oficiais não dizem quantos votos “Sim” esta votação precisava.', 'The official data does not say how many “Yes” votes this one needed.')}{' '}
          {faltou > 0 && t(`${num(faltou)} não registraram voto.`, `${num(faltou)} did not record a vote.`)} {q && <Fonte de={q.fontes} />}
        </p>
      </div>
    </section>
  )
}

// ---------- por partido ----------
/** Uma coluna por partido, de A a Z. Tocar mostra as pessoas. */
export function Colunas({ partidos, casa, orienta, toca }: { partidos: [string, Placar][]; casa: Casa; orienta: NonNullable<Votacao['orientacaoPartidos']>; toca(s: string): void }) {
  const a = casa === 'camara' ? 3 : 2
  const tem = Object.values(orienta).some((o) => o?.orientacao)
  return (
    <div className="pt-3">
      <p className="text-sm text-muted-foreground">{t('Cada cubo é uma pessoa. Toque num partido para ver quem é.', 'Each cube is a person. Tap a party to see who.')}</p>
      <ul className="mt-2 grid grid-cols-[repeat(auto-fill,minmax(6.25rem,1fr))] gap-x-2 gap-y-5">
        {partidos.map(([s, pl]) => <li key={s} className="flex"><Coluna s={s} pl={pl} a={a} pediu={orienta[s]?.orientacao} toca={toca} /></li>)}
      </ul>
      {tem && (
        <p className="mt-4 text-sm text-muted-foreground">
          {t('“Líder pediu”: a liderança de cada partido pode pedir um voto antes da votação. Só aparece quando a Casa publicou.', '“Leader asked”: each party’s leadership may ask for a vote beforehand. It only appears when the house published it.')} <Fonte de={fontesOrientacao} />
        </p>
      )}
    </div>
  )
}
function Coluna({ s, pl, a, pediu, toca }: { s: string; pl: Placar; a: number; pediu?: string | null; toca(s: string): void }) {
  const partes = useMemo(() => partesPlacar(pl), [pl])
  const svg = useMemo(() => torre(partes, a), [partes, a])
  const alto = alturaTorre(pl.total, a)
  return (
    <button type="button" onClick={() => toca(s)} className="bloco flex w-full flex-col justify-end rounded-lg pb-1 text-center outline-none hover:bg-muted/60 focus-visible:ring-3 focus-visible:ring-ring/60">
      <span className="mx-auto block w-14"><Iso svg={svg} caixa={`-31 ${-alto - 2} 62 ${alto + 36}`} className="bloco-peca sobe" /></span>
      <span className="mt-1 block text-sm leading-tight font-bold underline decoration-current/30 underline-offset-3">{partido(s)}</span>
      <span className="block min-h-[4.6em] text-[0.8125rem] leading-tight text-muted-foreground">
        {partes.map((x) => <span key={x.cat} className="block tabular-nums">{num(x.n)} {nomeVoto(x.cat)}</span>)}
        {pediu && <span className="block">{t('Líder pediu', 'Leader asked')} {nomeVoto(pediu)}</span>}
      </span>
    </button>
  )
}

// ---------- o caminho ----------
type Etapa = Casa | 'presidente' | 'assina' | 'lei' | 'constituicao' | 'decreto' | 'regra'
type Tipo = { nome: string; oque: string; fontes: TipoFonte[]; via: Etapa[] }
const glossario = (): TipoFonte => ({ veiculo: 'Congresso Nacional', titulo: t('Glossário Legislativo', 'Legislative Glossary (in Portuguese)'), url: 'https://www.congressonacional.leg.br/legislacao-e-publicacoes/glossario-legislativo' })

/** O que é cada tipo de proposta e por onde ele passa: textos e fontes do site atual (V.tipoProposta, js/votacoes.js). */
function tipoDe(sigla: string | undefined, casa: Casa): Tipo | null {
  const s = /^[A-Z]+/.exec((sigla ?? '').toUpperCase())?.[0]
  switch (s) {
    case 'PEC':
      return {
        nome: t('uma mudança na Constituição', 'a change to the Constitution'), via: ['camara', 'senado', 'constituicao'],
        oque: t('A Constituição é a lei mais importante do país. Para mudar, precisa de três quintos dos votos, em dois turnos, na Câmara e no Senado.', 'The Constitution is the country’s most important law. Changing it needs three fifths of the votes, in two rounds, in the Chamber and in the Senate.'),
        fontes: [constituicao('art. 60', 'emendas à Constituição', 'constitutional amendments'), glossario()],
      }
    case 'MPV':
    case 'MP':
      return {
        nome: t('uma medida provisória', 'a provisional measure'), via: ['presidente', 'camara', 'senado', 'lei'],
        oque: t('O presidente cria em casos urgentes. Vale na hora, mas só por um tempo: o Congresso vota se ela vira lei.', 'The President creates it in urgent cases. It applies right away, but only for a while: Congress votes on whether it becomes law.'),
        fontes: [constituicao('art. 62', 'medidas provisórias', 'provisional measures'), glossario()],
      }
    case 'PDL':
    case 'PDC':
    case 'MSC':
      return {
        nome: s === 'MSC' ? t('uma mensagem do presidente ao Congresso', 'a message from the President to Congress') : t('uma decisão só do Congresso', 'a decision made only by Congress'), via: ['camara', 'senado', 'decreto'],
        oque: s === 'MSC' ? t('Traz, por exemplo, um acordo com outro país. Quem decide é o Congresso.', 'It brings, for example, an agreement with another country. Congress decides.') : t('É sobre assuntos que só o Congresso resolve, sem passar pelo presidente.', 'It is about matters that only Congress decides, without going to the President.'),
        fontes: [constituicao('art. 49', 'o que só o Congresso decide', 'what only Congress decides'), glossario()],
      }
    case 'PRC':
    case 'PRS':
      return {
        nome: t('uma regra da própria Casa', 'a rule of the house itself'), via: [casa, 'regra'],
        oque: t('Fala do funcionamento da Casa, ou de uma homenagem que ela concede.', 'It is about how the house itself works, or an honor that it grants.'),
        fontes: [constituicao('art. 59', 'os tipos de norma que o Legislativo vota', 'the types of rules the legislature votes on'), glossario()],
      }
    case 'PLP':
    case 'PL':
    case 'PLS':
    case 'PLC': {
      const plp = s === 'PLP'
      return {
        nome: plp ? t('um projeto de lei que precisa de mais votos', 'a bill that needs more votes') : t('um projeto de lei', 'a bill'), via: ['camara', 'senado', 'assina', 'lei'],
        oque: plp
          ? t('É a lei complementar, para assuntos em que a Constituição pede o “Sim” de mais da metade de todos os membros da Casa.', 'It is a complementary law, for subjects where the Constitution asks for a “Yes” from more than half of all the members of the house.')
          : t('O texto de uma lei que ainda está sendo discutido e votado.', 'The text of a law that is still being discussed and voted on.'),
        fontes: [plp ? constituicao('art. 69', 'lei complementar', 'complementary law') : constituicao('art. 61', 'projetos de lei', 'bills'), constituicao('art. 66', 'sanção e veto', 'signing and veto'), glossario()],
      }
    }
  }
  return null
}

function setaDe(tipo: Tipo, de: Etapa, para: Etapa) {
  const umaFonte = tipo.fontes.slice(0, 1)
  if (de === 'camara' && para === 'senado') {
    if (tipo.via[0] === 'presidente')
      return { verbo: t('depois', 'then'), titulo: t('Primeiro a Câmara, depois o Senado', 'First the Chamber, then the Senate'), txt: t('As medidas provisórias começam a ser votadas na Câmara.', 'Voting on provisional measures starts in the Chamber.'), fontes: [constituicao('art. 62, § 8º', 'a votação das medidas provisórias começa na Câmara', 'voting on provisional measures starts in the Chamber')] }
    if (para === 'senado' && tipo.via[2] === 'constituicao')
      return { ida: true, verbo: t('as duas votam', 'both vote'), titulo: t('Duas votações em cada Casa', 'Two votes in each house'), txt: t('São dois turnos na Câmara e dois no Senado, sempre com três quintos dos votos.', 'Two rounds in the Chamber and two in the Senate, always with three fifths of the votes.'), fontes: umaFonte }
    return { ida: true, verbo: t('uma revisa a outra', 'they review each other'), titulo: t('As duas casas votam', 'Both houses vote'), txt: t('O que a Câmara aprova o Senado revisa, e o contrário também.', 'What the Chamber approves, the Senate reviews, and the other way around.'), fontes: [constituicao('art. 65', 'uma casa revisa o projeto aprovado na outra', 'one house reviews what the other approved')] }
  }
  if (de === 'presidente') return { verbo: t('manda', 'sends'), titulo: t('O Congresso decide se fica', 'Congress decides whether it stays'), txt: tipo.oque, fontes: umaFonte }
  if (para === 'assina')
    return { verbo: t('se passar', 'if it passes'), titulo: t('O presidente assina ou veta', 'The President signs or vetoes'), txt: t('O presidente assina (sanciona) ou recusa (veta), no todo ou em parte. O Congresso pode derrubar o veto.', 'The President signs or vetoes, in whole or in part. Congress can override the veto.'), fontes: [constituicao('art. 66', 'sanção e veto dos projetos de lei', 'signing and vetoing bills')] }
  if (de === 'assina') return { verbo: t('se assinar', 'if signed'), titulo: t('Assinou, vira lei', 'Once signed, it becomes law'), txt: t('O presidente assina e manda publicar.', 'The President signs it and has it published.'), fontes: [constituicao('art. 84, IV', 'o presidente sanciona e manda publicar as leis', 'the President signs and orders the publication of laws')] }
  return { verbo: t('se passar', 'if it passes'), titulo: t('Se for aprovada, passa a valer', 'If approved, it applies'), txt: tipo.oque, fontes: umaFonte }
}

/** O caminho da proposta. Só tem chão amarelo a parada em que há votação registrada; o resto não é adivinhado. */
export function CaminhoLei({ sigla, url, casa, id, noPalco }: { sigla?: string; url?: string; casa: Casa; id: string; noPalco?: boolean }) {
  const cam = useDados<Catalogo>('votacoes/camara.json')
  const sen = useDados<Catalogo>('votacoes/senado.json')
  const votou = useMemo(() => {
    const de = (c?: Catalogo) =>
      Object.entries(c?.votacoes ?? {})
        .filter(([, v]) => v.proposta === sigla && v.categoria === 'principal')
        .sort((a, b) => b[1].data.localeCompare(a[1].data) || (b[1].hora ?? '').localeCompare(a[1].hora ?? ''))
    return { camara: de(cam.dado), senado: de(sen.dado) }
  }, [cam.dado, sen.dado, sigla])
  const tipo = tipoDe(sigla, casa)
  if (!tipo || !sigla) return <p className="text-sm text-muted-foreground">{t('Não sabemos o caminho deste tipo de proposta.', 'We do not know the path of this kind of proposal.')}</p>
  const pronto = cam.dado && sen.dado
  const suave = noPalco ? 'text-palco-suave' : 'text-muted-foreground'
  const peq = noPalco ? 'w-28 md:mx-auto md:w-36' : 'w-24 md:mx-auto md:w-28'

  const paradaCasa = (c: Casa) => {
    const l = votou[c]
    const atual = c === casa
    return (
      <Parada desenho={c === 'camara' ? casaCamara : casaSenado} titulo={casaCurta(c)} passou={l.length > 0 || atual} desenhoClasse={peq}>
        {!pronto ? <p className="text-sm">…</p> : l.length ? (
          <ul className="text-sm">
            {l.slice(0, 2).map(([k, v]) => {
              const este = atual && k.split(':').pop() === id
              const txt = `${resultado(v.resultado, v.descricao).txt}, ${num(v.placar.Sim ?? 0)} ${t('a', 'to')} ${num(v.placar.Não ?? 0)}`
              return (
                <li key={k}>
                  {este ? <b className="inline-block py-1">{txt}</b> : <LinkVotacao casa={c} chave={k} className="inline-block py-1 font-bold underline decoration-current/40 underline-offset-3 hover:decoration-current">{txt}</LinkVotacao>}
                  <span className={cn('block', suave)}>{data(v.data)}{este && !noPalco && ' · ' + t('esta', 'this one')}</span>
                </li>
              )
            })}
          </ul>
        ) : <p className={cn('text-sm', suave)}>{atual ? t('esta votação', 'this vote') : t('sem votação nome por nome nos nossos dados', 'no name-by-name vote in our data')}</p>}
      </Parada>
    )
  }
  const outras: Record<Exclude<Etapa, Casa>, [() => string, string, string?]> = {
    presidente: [palacioPlanalto, t('Presidente', 'President'), t('cria', 'creates it')],
    assina: [palacioPlanalto, t('Presidente', 'President'), t('assina ou veta', 'signs or vetoes')],
    lei: [folhaLei, t('Vira lei', 'Becomes law')],
    constituicao: [constituicaoLivro, t('A Constituição muda', 'The Constitution changes')],
    decreto: [folhaLei, t('Vira decreto', 'Becomes a decree')],
    regra: [folhaLei, t('Vira regra', 'Becomes a rule')],
  }
  return (
    <div>
      <p className={cn('max-w-prose text-sm', suave)}>
        <b className={noPalco ? 'text-palco-texto' : 'text-foreground'}><span lang="pt-BR">{sigla}</span> {t('é', 'is')} {tipo.nome}.</b> {tipo.oque} <Fonte de={tipo.fontes} />
      </p>
      <div className={cn('mt-2 grid gap-y-1 md:flex md:items-start md:justify-center', !noPalco && '-mx-5 bg-secondary px-4 py-4 sm:-mx-8 sm:px-6')}>
        {tipo.via.flatMap((v, i) => [
          i > 0 && <Setas key={'s' + v} {...setaDe(tipo, tipo.via[i - 1], v)} className={cn('min-w-0 px-0.5 text-sm', noPalco ? 'mt-14 flex-[0_1_9rem]' : 'mt-10 flex-[0_1_7rem]')} />,
          v === 'camara' || v === 'senado' ? (
            <div key={v} className={cn('md:shrink-0', noPalco ? 'md:w-44' : 'md:w-36')}>{paradaCasa(v)}</div>
          ) : (
            <div key={v} className={cn('md:shrink-0', noPalco ? 'md:w-40' : 'md:w-28')}>
              <Parada desenho={outras[v][0]} titulo={outras[v][1]} desenhoClasse={peq}>{outras[v][2] && <p className={cn('text-sm', suave)}>{outras[v][2]}</p>}</Parada>
            </div>
          ),
        ])}
      </div>
      <p className={cn('mt-3 max-w-prose text-sm', suave)}>
        {t('O chão amarelo marca onde há votação registrada. Os nossos dados não dizem em que ponto a proposta está hoje.', 'The yellow ground marks where a vote is on record. Our data does not say where the proposal stands today.')}{' '}
        {url && <Externo href={url}>{t('Ver onde ela está hoje', 'See where it stands today')}</Externo>}
      </p>
    </div>
  )
}

/** O que o Layout 4 mostra na janela da votação, antes das abas. */
export function Topo({ id, ...p }: PropsContagem & { id: string }) {
  const c = categoria(p.d.categoria)
  return (
    <>
      <Contagem {...p} />
      <p className="mt-5 max-w-prose text-sm text-muted-foreground"><b className="text-foreground">{c.nome}.</b> {c.explica} <Fonte de={c.fontes} /></p>
      <section className="mt-6 [--suave-aqui:var(--muted-foreground)]">
        <h3 className="text-lg font-extrabold">{t('Por onde a proposta passa?', 'Where does the proposal go?')}</h3>
        <CaminhoLei sigla={p.d.proposta?.sigla} url={p.d.proposta?.url} casa={p.casa} id={id} />
      </section>
    </>
  )
}
