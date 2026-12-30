import { useEffect, useMemo, useRef, useState, type ReactNode, type RefObject } from 'react'
import { cn } from 'cn'
import { Externo, Fonte } from '@/componentes/basico'
import { linkPontilhado } from '@/componentes/Dobra'
import { Hemiciclo } from '@/componentes/Hemiciclo'
import { LinkVotacao } from '@/componentes/Votacoes'
import { useDados } from '@/lib/dados'
import { data, norm, num, partido } from '@/lib/formato'
import { t } from '@/lib/idioma'
import { glossario, tipoLocal } from '@/lib/tipoProposta'
import type { Catalogo, Fonte as TipoFonte, Gente, Placar } from '@/lib/tipos'
import { qualProposta } from '@/lib/votada'
import { casaCurta, nomeVoto, partesPlacar, resultado, type Casa, type Cat } from '@/lib/votos'
import { Parada, Setas } from './Caminho'
import { casaCamara, casaSenado, constituicaoLivro, folhaLei, palacioPlanalto } from './modelosPoderes'
import { constituicao, Explica, Iso } from './pecas'
import { alturaTorre, legendaMinimo, Pilhas, torre } from './Pilhas'

// ---------- quantos votos ----------
/** As torres de votos, com a placa do mínimo quando ele é conhecido. */
export function Torres({ placar, total, minimo, cat, escolhe }: { placar: Placar; /** quantas pessoas a Casa tem: dá a escala */ total: number; minimo?: number; cat: Cat | ''; escolhe(c: Cat): void }) {
  const partes = useMemo(() => partesPlacar(placar), [placar])
  if (!partes.length) return null
  return (
    <div>
      <Pilhas partes={partes} total={total} minimo={minimo} toca={escolhe} ligado={cat} largura={partes.length > 4 ? 'w-[4.2rem]' : partes.length > 3 ? 'w-[4.75rem]' : 'w-24'} className={partes.length > 4 ? 'gap-x-0.5' : 'gap-x-1'} />
      <p className="mt-2 text-center text-sm text-muted-foreground">{t('Cada cubo é um voto.', 'Each cube is one vote.')} {!!minimo && legendaMinimo(minimo)}</p>
    </div>
  )
}
/** Cada pessoa no seu lugar, com a cor do voto. */
export function Plenario({ pessoas, cor }: { pessoas: Gente[]; cor(p: Gente): string }) {
  if (pessoas.length < 3) return null
  return (
    <div className="mb-6 [--palco-2:var(--muted)] [--palco-suave:var(--muted-foreground)] [--palco-texto:var(--foreground)]">
      <Hemiciclo className="mx-auto w-full max-w-lg min-w-0" enxuto={pessoas.length < 20} pessoas={pessoas} cor={cor} rotulo={t('Voto de cada pessoa', 'Each person’s vote')} centro={<p className="mx-auto max-w-72 text-sm text-balance sm:max-w-36 text-muted-foreground">{t('Cada ponto é uma pessoa. Toque para ver quem é.', 'Each dot is a person. Tap to see who it is.')}</p>} />
    </div>
  )
}
/** "O que é PEC?": o tipo da proposta, explicado onde a sigla aparece. */
export function OQueE({ sigla, casa }: { sigla?: string; casa: Casa }) {
  const tipo = tipoDe(sigla, casa) ?? tipoLocal(sigla, undefined, 'federal')
  const letras = /^[A-Z]+/.exec((sigla ?? '').toUpperCase())?.[0]
  if (!tipo || !letras) return null
  const titulo = t(`O que é ${letras}?`, `What is a ${letras}?`)
  return (
    <Explica titulo={titulo} fontes={tipo.fontes} gatilho={<button type="button" className={linkPontilhado}>{titulo}</button>}>
      <p><b>{tipo.nome[0].toUpperCase() + tipo.nome.slice(1)}.</b> {tipo.oque}</p>
    </Explica>
  )
}

// ---------- por partido ----------
export type Pedido = { orientacao: string | null; tipo?: string }
/** O que se sabe do pedido da liderança, em poucas palavras. Sem registro também é dito. */
function textoPedido(o: Pedido | undefined) {
  if (!o) return t('pedido não identificado', 'request not identified')
  if (!o.orientacao) return t('o líder não registrou pedido', 'the leader did not register a request')
  const quem = o.tipo === 'federacao' ? t('Federação pediu', 'Federation asked') : o.tipo === 'bloco' ? t('Bloco pediu', 'Bloc asked') : t('Líder pediu', 'Leader asked')
  return `${quem} ${nomeVoto(o.orientacao)}`
}
/** Uma coluna por partido, de A a Z. Tocar mostra as pessoas. Sem `pedidos`, a Casa não publicou orientação nesta votação. */
export function Colunas({ partidos, a, pedidos, toca, children }: { partidos: [string, Placar][]; /** cubos por lado */ a: number; pedidos?: Map<string, Pedido>; toca(s: string): void; children?: ReactNode }) {
  return (
    <div className="pt-3 text-[0.9375rem]">
      <p className="text-sm text-muted-foreground">{t('Cada cubo é uma pessoa. Toque num partido para ver quem é.', 'Each cube is a person. Tap a party to see who.')}</p>
      <ul className="mt-2 grid grid-cols-[repeat(auto-fill,minmax(6.25rem,1fr))] gap-x-2 gap-y-5">
        {partidos.map(([s, pl]) => <li key={s} className="flex"><Coluna s={s} pl={pl} a={a} pedido={pedidos && textoPedido(pedidos.get(norm(s)))} toca={toca} /></li>)}
      </ul>
      {children}
    </div>
  )
}
function Coluna({ s, pl, a, pedido, toca }: { s: string; pl: Placar; a: number; pedido?: string; toca(s: string): void }) {
  const partes = useMemo(() => partesPlacar(pl), [pl])
  const svg = useMemo(() => torre(partes, a), [partes, a])
  const alto = alturaTorre(pl.total, a)
  return (
    <button type="button" onClick={() => toca(s)} disabled={!s} className="bloco flex w-full flex-col justify-end rounded-lg pb-1 text-center outline-none hover:bg-muted/60 focus-visible:ring-3 focus-visible:ring-ring/60">
      <span className="mx-auto block w-14"><Iso svg={svg} caixa={`-31 ${-alto - 2} 62 ${alto + 36}`} className="bloco-peca sobe" /></span>
      <span className="mt-1 block text-sm leading-tight font-bold underline decoration-current/30 underline-offset-3">{partido(s) || t('Sem partido', 'No party')}</span>
      <span className="block min-h-[5.6em] text-[0.8125rem] leading-tight text-muted-foreground">
        {partes.map((x) => <span key={x.cat} className="block tabular-nums">{num(x.n)} {nomeVoto(x.cat)}</span>)}
        {pedido && <span className="mt-0.5 block border-t pt-0.5">{pedido}</span>}
      </span>
    </button>
  )
}

// ---------- o caminho ----------
type Etapa = Casa | 'presidente' | 'assina' | 'lei' | 'constituicao' | 'decreto' | 'regra'
type Tipo = { nome: string; oque: string; fontes: TipoFonte[]; via: Etapa[] }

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

/** As listas das duas Casas são grandes: só são baixadas quando o caminho está para aparecer na tela. */
function usePerto(alvo: RefObject<HTMLElement | null>) {
  const [perto, setPerto] = useState(false)
  useEffect(() => {
    if (!alvo.current) return
    const olho = new IntersectionObserver(([e]) => e.isIntersecting && setPerto(true), { rootMargin: '300px' })
    olho.observe(alvo.current)
    return () => olho.disconnect()
  }, [alvo])
  return perto
}

/** O caminho da proposta. Só tem chão amarelo a parada em que há votação registrada; o resto não é adivinhado. */
export function CaminhoLei({ sigla, url, casa, id, noPalco }: { sigla?: string; url?: string; casa: Casa; id: string; noPalco?: boolean }) {
  const raiz = useRef<HTMLDivElement>(null)
  const perto = usePerto(raiz)
  const cam = useDados<Catalogo>(perto ? 'votacoes/camara.json' : null)
  const sen = useDados<Catalogo>(perto ? 'votacoes/senado.json' : null)
  const votou = useMemo(() => {
    const de = (c?: Catalogo) =>
      Object.entries(c?.votacoes ?? {})
        .filter(([, v]) => v.categoria === 'principal' && qualProposta(v, c).sigla === sigla)
        .sort((a, b) => b[1].data.localeCompare(a[1].data) || (b[1].hora ?? '').localeCompare(a[1].hora ?? ''))
    return { camara: de(cam.dado), senado: de(sen.dado) }
  }, [cam.dado, sen.dado, sigla])
  const tipo = tipoDe(sigla, casa)
  const pedido = tipo ? null : tipoLocal(sigla, undefined, 'federal')
  if (pedido) return <p className="max-w-prose">{sigla} {t('é', 'is')} {pedido.nome}. {pedido.oque} <Fonte de={pedido.fontes} /></p>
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
    <div ref={raiz}>
      <p className={cn('max-w-prose text-sm', suave)}>
        <b className={noPalco ? 'text-palco-texto' : 'text-foreground'}><span lang="pt-BR">{sigla}</span> {t('é', 'is')} {tipo.nome}.</b> {tipo.oque} <Fonte de={tipo.fontes} />
      </p>
      <div className={cn('mt-2 grid gap-y-1 md:flex md:items-start md:justify-center', !noPalco && '-mx-4 bg-secondary px-4 py-4 sm:-mx-8 sm:px-6')}>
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
