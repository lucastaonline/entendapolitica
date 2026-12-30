import { useTrilha } from '@/lib/trilha'
import { useDeferredValue, useEffect, useMemo, useRef, useState } from 'react'
import { useLocation, useSearchParams } from 'react-router'
import { X } from 'lucide-react'
import { cn } from 'cn'
import { Button } from '@/components/ui/button'
import { NativeSelect, NativeSelectOption } from '@/components/ui/native-select'
import { Carregando, Elo, Falhou, Fonte, Mais } from '@/componentes/basico'
import { CampoTexto } from '@/componentes/Filtro'
import { Folha, h2de3, Palco } from '@/componentes/Palco'
import { Barra, LinkVotacao, placarTxt } from '@/componentes/Votacoes'
import { anoEmMeses, caixaAno, COR_TIPO, maosLevantadas, painelVotos, TIPOS, topoMes, urnaSecreta } from '@/diagramas/modelosVotos'
import { C } from '@/diagramas/iso'
import { Iso } from '@/diagramas/pecas'
import { useDados } from '@/lib/dados'
import { data, norm, num, quantos } from '@/lib/formato'
import { useCabecaFixa } from '@/lib/cabeca'
import { t } from '@/lib/idioma'
import { cabeca } from './cabeca'
import type { Catalogo, VotacaoResumo } from '@/lib/tipos'
import { url, useTrocaParams } from '@/lib/urls'
import { casaCurta, categoria, fontesNominal, resultado, type Casa } from '@/lib/votos'

type Linha = VotacaoResumo & { casa: Casa; chave: string; palavras: string[] }
const PASSO = 30
const RES = { aprovado: /^aprovad/i, rejeitado: /^rejeitad/i } as const

/** Todas as votações das duas Casas, da mais nova para a mais antiga (a mesma ordem do site atual). */
function useTodas() {
  const cam = useDados<Catalogo>('votacoes/camara.json')
  const sen = useDados<Catalogo>('votacoes/senado.json')
  const lista = useMemo(() => {
    if (!cam.dado || !sen.dado) return
    return ([['camara', cam.dado], ['senado', sen.dado]] as const)
      .flatMap(([casa, c]) =>
        Object.entries(c.votacoes).map(([chave, v]): Linha => ({
          ...v, casa, chave,
          // o placar escrito na descrição ("Sim: 300...") atrapalharia a busca por número
          palavras: norm((v.proposta ?? '') + ' ' + (v.descricao ?? '').replace(/\bSim:? \d[\s\S]*$/i, '')).split(/[^a-z0-9]+/).filter(Boolean),
        })),
      )
      .sort((a, b) => b.data.localeCompare(a.data) || (b.hora ?? '').localeCompare(a.hora ?? '') || a.casa.localeCompare(b.casa))
  }, [cam.dado, sen.dado])
  return { lista, erro: cam.erro ?? sen.erro, fontes: [cam.dado?.fonte, sen.dado?.fonte].filter((x) => !!x), atualizado: [cam.dado?.atualizado, sen.dado?.atualizado].filter((x) => !!x).sort().pop() }
}
/** Cada palavra procurada precisa ser o começo de uma palavra do texto; número só vale inteiro ("PEC 4" não acha a PEC 45). */
const bate = (v: Linha, ps: string[]) => ps.every((p) => v.palavras.some((w) => (/^\d+$/.test(p) ? w === p : w.startsWith(p))))

type Filtros = { casa: string; ano: string; cat: string; res: string; q: string }
function filtra(l: Linha[], f: Filtros, menos?: keyof Filtros) {
  const ps = menos === 'q' ? [] : norm(f.q).split(/[^a-z0-9]+/).filter(Boolean)
  return l.filter(
    (v) =>
      (menos === 'casa' || !f.casa || v.casa === f.casa) && (menos === 'ano' || !f.ano || v.data.startsWith(f.ano)) && (menos === 'cat' || !f.cat || v.categoria === f.cat) &&
      (menos === 'res' || !f.res || RES[f.res as keyof typeof RES].test(v.resultado ?? '')) && (!ps.length || bate(v, ps)),
  )
}

export default function Votacoes() {
  useTrilha([{ nome: t('Brasil', 'Brazil'), para: url.brasil(), porta: 'brasil' }], t('Votações', 'Votes'))
  useCabecaFixa(cabeca, url.votacoes)
  const { lista, erro, fontes, atualizado } = useTodas()
  const [p] = useSearchParams()
  const { hash } = useLocation()
  const troca = useTrocaParams()
  const [q, setQ] = useState(p.get('q') ?? '')
  const lenta = useDeferredValue(q)
  const espera = useRef<ReturnType<typeof setTimeout>>(undefined)
  useEffect(() => () => clearTimeout(espera.current), [])
  const anos = useMemo(() => [...new Set((lista ?? []).map((v) => v.data.slice(0, 4)))].sort(), [lista])
  const um = (k: string, vale: readonly string[]) => (vale.includes(p.get(k) ?? '') ? p.get(k)! : '')
  const f: Filtros = { casa: um('casa', ['camara', 'senado']), ano: um('ano', anos), cat: um('cat', TIPOS), res: um('res', Object.keys(RES)), q: lenta }
  const chave = Object.values(f).join('|')
  const [n, setN] = useState(PASSO)
  const [antes, setAntes] = useState(chave)
  if (chave !== antes) {
    setAntes(chave)
    setN(PASSO)
  }
  useEffect(() => { if (lista && hash) document.getElementById(hash.slice(1))?.scrollIntoView({ block: 'start' }) }, [lista, hash])

  const achadas = useMemo(() => filtra(lista ?? [], f), [lista, chave]) // eslint-disable-line react-hooks/exhaustive-deps
  const ativo = !!(f.casa || f.ano || f.cat || f.res || q.trim())
  const escreve = (x: string) => {
    setQ(x)
    clearTimeout(espera.current)
    espera.current = setTimeout(() => troca({ q: x.trim() }), 250)
  }
  const limpa = () => {
    clearTimeout(espera.current)
    setQ('')
    troca({ q: '', casa: '', ano: '', cat: '', res: '' })
  }
  if (erro) return <Folha><h1 className="mb-4 text-2xl font-extrabold">{t('Como o Congresso votou', 'How Congress voted')}</h1><Falhou erro={erro} /></Folha>
  return (
    <>
      <Palco className="pt-4 pb-6 md:pt-6">
        <p className="text-sm text-palco-suave">{t('Câmara dos Deputados e Senado Federal', 'Chamber of Deputies and Federal Senate')}</p>
        <h1 className="mt-0.5 text-2xl font-extrabold tracking-tight md:text-3xl">{t('Como o Congresso votou', 'How Congress voted')}</h1>
        <p className="mt-1 max-w-prose leading-snug text-palco-suave">
          {t('Aqui estão todas as votações em que o voto de cada um ficou registrado no Plenário, desde fevereiro de 2023.', 'Here are all the votes in which each member’s vote was recorded in the full house, since February 2023.')}
        </p>
        {!lista ? <div className="h-72" /> : <Anos lista={lista} f={f} anos={anos} troca={troca} />}
      </Palco>
      <Folha>
        <section id="todas" className="scroll-mt-4">
          <h2 className={h2de3}>{t('Todas as votações', 'All the votes')}</h2>
          <div className="mt-3 grid grid-cols-2 gap-2 *:min-w-0 md:grid-cols-[minmax(0,2fr)_repeat(4,minmax(0,1fr))] [&_select]:w-full">
            <CampoTexto className="max-md:col-span-2" valor={q} muda={escreve} rotulo={t('Procurar (ex.: PEC 45, urgência)', 'Search (e.g. PEC 45, urgência)')} />
            <NativeSelect className="w-full" aria-label={t('Casa', 'House')} value={f.casa} onChange={(e) => troca({ casa: e.target.value })}>
              <NativeSelectOption value="">{t('As duas Casas', 'Both houses')}</NativeSelectOption>
              <NativeSelectOption value="camara">{t('Câmara', 'Chamber')}</NativeSelectOption>
              <NativeSelectOption value="senado">{t('Senado', 'Senate')}</NativeSelectOption>
            </NativeSelect>
            <NativeSelect className="w-full" aria-label={t('Ano', 'Year')} value={f.ano} onChange={(e) => troca({ ano: e.target.value })}>
              <NativeSelectOption value="">{t('Todos os anos', 'All years')}</NativeSelectOption>
              {anos.toReversed().map((a) => <NativeSelectOption key={a} value={a}>{a}</NativeSelectOption>)}
            </NativeSelect>
            <NativeSelect className="w-full" aria-label={t('Tipo de votação', 'Type of vote')} value={f.cat} onChange={(e) => troca({ cat: e.target.value })}>
              <NativeSelectOption value="">{t('Todos os tipos', 'All types')}</NativeSelectOption>
              {TIPOS.map((c) => <NativeSelectOption key={c} value={c}>{categoria(c).nome}</NativeSelectOption>)}
            </NativeSelect>
            <NativeSelect className="w-full" aria-label={t('Resultado', 'Result')} value={f.res} onChange={(e) => troca({ res: e.target.value })}>
              <NativeSelectOption value="">{t('Todos os resultados', 'All results')}</NativeSelectOption>
              <NativeSelectOption value="aprovado">{t('Aprovado', 'Approved')}</NativeSelectOption>
              <NativeSelectOption value="rejeitado">{t('Rejeitado', 'Rejected')}</NativeSelectOption>
            </NativeSelect>
          </div>
          {!lista ? <div className="mt-4"><Carregando linhas={8} /></div> : (
            <>
              <div className="flex min-h-11 flex-wrap items-center gap-x-2 text-sm text-muted-foreground">
                <p role="status">
                  {!achadas.length
                    ? t('Nenhuma votação encontrada com esses filtros.', 'No votes found with these filters.')
                    : t(`Mostrando ${num(Math.min(n, achadas.length))} de ${quantos(achadas.length, 'votação', 'votações', 'vote', 'votes')}, da mais nova para a mais antiga.`, `Showing ${num(Math.min(n, achadas.length))} of ${quantos(achadas.length, 'votação', 'votações', 'vote', 'votes')}, newest first.`)}
                </p>
                {ativo && <Button variant="ghost" size="sm" onClick={limpa}><X aria-hidden="true" />{t('Limpar', 'Clear')}</Button>}
              </div>
              <ul className="divide-y border-y">{achadas.slice(0, n).map((v) => <LinhaTodas key={v.casa + v.chave} v={v} />)}</ul>
              <div className="mt-4"><Mais resta={achadas.length - n} passo={PASSO} mais={() => setN(n + PASSO)} /></div>
            </>
          )}
          <div className="mt-4 max-w-prose space-y-2 text-sm text-muted-foreground">
            <p>{t('Votar “Sim” não é bom e votar “Não” não é ruim: depende do que estava sendo votado. E um “Sim” num pedido ou numa mudança não é o mesmo que um “Sim” no texto inteiro. Abra cada votação para entender.', 'Voting “Yes” is not good and voting “No” is not bad: it depends on what was being voted on. Also, a “Yes” on a request or on a change is not the same as a “Yes” on the whole bill. Open each vote to understand it.')}</p>
            <p>{t('“Outro”: presidia a sessão, estava ausente, de licença ou em missão oficial. No Senado, a lista traz todos os senadores; na Câmara, só quem registrou voto.', '“Other”: was presiding over the session, was absent, on leave or on an official mission. In the Senate, the list has all the senators; in the Chamber, only those who registered a vote. The descriptions are official texts in Portuguese.')}</p>
          </div>
        </section>
        <Nominal />
        <Categorias />
        <section id="fontes" className="mt-10 max-w-prose scroll-mt-4 space-y-2 text-[0.9375rem]">
          <h2 className={h2de3}>{t('De onde vem isso', 'Where this comes from')}</h2>
          <p>
            {t('As votações vêm dos dados abertos da Câmara dos Deputados e do Senado Federal.', 'The votes come from the open data of the Chamber of Deputies and the Federal Senate.')}{' '}
            <Fonte de={fontes} atualizado={atualizado} />
          </p>
          <p className="flex flex-wrap gap-x-5"><Elo para={url.dados}>{t('Veja de onde vem cada informação', 'See where each piece of information comes from')}</Elo><Elo para={url.imparcialidade}>{t('Como cuidamos da imparcialidade', 'How we stay impartial')}</Elo></p>
        </section>
      </Folha>
    </>
  )
}

function LinhaTodas({ v }: { v: Linha }) {
  const r = resultado(v.resultado, v.descricao)
  return (
    <li className="relative grid gap-x-8 gap-y-2 py-4 transition-colors hover:bg-muted/60 sm:grid-cols-[1fr_15rem] sm:items-center sm:px-2">
      <div className="min-w-0">
        <p className="text-sm text-muted-foreground">{casaCurta(v.casa)} · {data(v.data)} · {categoria(v.categoria).nome}</p>
        <LinkVotacao casa={v.casa} chave={v.chave} className="linha-inteira text-base font-semibold">{v.proposta ? <span lang="pt-BR">{v.proposta}</span> : t('Votação no Plenário', 'Vote in the full house')}</LinkVotacao>
        <p lang="pt-BR" className="mt-0.5 line-clamp-3 text-sm text-pretty text-muted-foreground">{v.descricao}</p>
      </div>
      <div className="text-sm">
        <p className="mb-1.5 flex justify-between gap-3"><span className="font-semibold">{r.txt}</span><span className="shrink-0 text-right text-muted-foreground tabular-nums">{placarTxt(v.placar)}</span></p>
        <Barra placar={v.placar} />
      </div>
    </li>
  )
}

// ---------- quantas votações em cada mês ----------
/** Quatro anos lado a lado, um bloco por mês. Tocar num ano mostra só as dele; os outros filtros mudam a altura dos blocos. */
function Anos({ lista, f, anos, troca }: { lista: Linha[]; f: Filtros; anos: string[]; troca(x: Record<string, string>): void }) {
  const chave = Object.values(f).join('|')
  const { porAno, porTipo, topo } = useMemo(() => {
    const m = new Map(anos.map((a) => [a, Array.from({ length: 12 }, () => ({}) as Record<string, number>)]))
    for (const v of filtra(lista, f, 'ano')) {
      const mes = m.get(v.data.slice(0, 4))![+v.data.slice(5, 7) - 1]
      mes[v.categoria] = (mes[v.categoria] ?? 0) + 1
    }
    const c: Record<string, number> = {}
    for (const v of filtra(lista, f, 'cat')) c[v.categoria] = (c[v.categoria] ?? 0) + 1
    // a escala é a de todas as votações: filtrar faz os blocos baixarem, não crescerem
    const meses = new Map<string, number>()
    for (const v of lista) meses.set(v.data.slice(0, 7), (meses.get(v.data.slice(0, 7)) ?? 0) + 1)
    return { porAno: m, porTipo: c, topo: Math.max(...[...meses].map(([k, n]) => topoMes(+k.slice(5) - 1, n))) }
  }, [lista, anos, chave]) // eslint-disable-line react-hooks/exhaustive-deps
  const nomeMes = (i: number) => new Date(2023, i, 15).toLocaleDateString(t('pt-BR', 'en-US'), { month: 'long' })
  return (
    <section aria-labelledby="titulo-anos" className="mt-4">
      <h2 id="titulo-anos" className="text-lg font-extrabold">{t('Quantas votações em cada mês?', 'How many votes in each month?')}</h2>
      <p className="text-sm text-palco-suave">{t('Cada bloco é um mês, de janeiro a dezembro. Quanto mais alto, mais votações. Toque num ano para ver só as dele.', 'Each block is a month, from January to December. The taller it is, the more votes. Tap a year to see only its votes.')}</p>
      <ul className="mt-2 grid grid-cols-2 gap-x-3 gap-y-2 md:grid-cols-4 md:gap-x-5">
        {anos.map((a) => {
          const meses = porAno.get(a)!
          const contas = meses.map((m) => Object.values(m).reduce((x, y) => x + y, 0))
          const total = contas.reduce((x, y) => x + y, 0)
          const ligado = f.ano === a
          return (
            <li key={a}>
              <button type="button" aria-pressed={ligado} onClick={() => troca({ ano: ligado ? '' : a })} className={cn('bloco w-full rounded-lg px-1 pb-1.5 text-center outline-none transition-opacity focus-visible:ring-3 focus-visible:ring-destaque', f.ano && !ligado && 'opacity-50')}>
                <Ano meses={meses} ligado={ligado} topo={topo} />
                <span className="mt-1 block text-xl leading-none font-extrabold">{a}</span>
                <span className="mt-0.5 block text-sm underline decoration-current/40 underline-offset-3">{quantos(total, 'votação', 'votações', 'vote', 'votes')}</span>
                <span className="sr-only">{total > 0 && ': ' + contas.map((c, i) => c && `${nomeMes(i)}, ${c}`).filter(Boolean).join('; ')}</span>
              </button>
            </li>
          )
        })}
      </ul>
      <div role="group" aria-label={t('Tipo de votação', 'Type of vote')} className="mt-3 flex flex-wrap justify-center gap-2">
        {TIPOS.map((c) => {
          const ligado = f.cat === c
          return (
            <button key={c} type="button" aria-pressed={ligado} onClick={() => troca({ cat: ligado ? '' : c })} className={cn('inline-flex h-10 items-center gap-2 rounded-full border border-white/25 px-3 text-sm outline-none transition-colors focus-visible:ring-3 focus-visible:ring-destaque pointer-coarse:h-11', ligado ? 'border-destaque bg-destaque font-bold text-destaque-texto' : 'hover:bg-palco-2')}>
              <span aria-hidden="true" className="size-3 rounded-xs ring-1 ring-black/20" style={{ background: COR_TIPO[c][1] }} />{categoria(c).nome} <span className="tabular-nums opacity-80">{num(porTipo[c] ?? 0)}</span>
            </button>
          )
        })}
      </div>
    </section>
  )
}
function Ano({ meses, ligado, topo }: { meses: Record<string, number>[]; ligado: boolean; topo: number }) {
  const svg = useMemo(() => anoEmMeses(meses, ligado ? C.ouro : C.laje), [meses, ligado])
  return <Iso svg={svg} caixa={caixaAno(topo)} className="bloco-peca mx-auto max-w-72" />
}

// ---------- o que é ----------
function Nominal() {
  const jeitos = [
    [painelVotos, t('Votação nominal', 'Roll-call vote'), t('Cada um aperta um botão no painel: Sim, Não ou Abstenção (na Câmara, também “Obstrução”). Todo mundo fica sabendo quem votou o quê. São as votações desta página.', 'Each member presses a button on the electronic panel: Yes, No or Abstain (in the Chamber, also “Obstruction”). Everyone can see who voted for what. These are the votes on this page.')],
    [maosLevantadas, t('Votação simbólica', 'Voice vote'), t('O presidente da sessão pergunta quem concorda e anuncia o resultado. É rápida, mas o voto de cada um não fica registrado. Por isso ela não aparece aqui.', 'The president of the session asks who agrees and announces the result. It is quick, but each member’s vote is not recorded, so it does not appear here.')],
    [urnaSecreta, t('Votação secreta', 'Secret vote'), t('Usada em poucos casos que as regras dizem, como quando o Senado escolhe algumas autoridades. Só o resultado é divulgado. Essas também não estão aqui.', 'Used in a few cases set by the rules, such as when the Senate chooses some authorities. Only the result is announced, so these votes are not on this page either.')],
  ] as const
  return (
    <section id="nominal" className="mt-12 scroll-mt-4">
      <h2 className={h2de3}>{t('Por que o voto de cada um só aparece em algumas?', 'Why does each member’s vote only appear in some?')}</h2>
      <p className="mt-1 max-w-prose text-[0.9375rem] text-muted-foreground">{t('Na Câmara e no Senado, existem três jeitos de votar. Só em um deles fica registrado o voto de cada um: a votação nominal.', 'There are three ways of voting in the Chamber and in the Senate. Only in one of them is each member’s vote recorded: the roll-call vote.')} <Fonte de={fontesNominal} /></p>
      <ul className="mt-4 grid gap-x-8 gap-y-4 md:grid-cols-3">
        {jeitos.map(([desenho, nome, txt]) => (
          <li key={nome} className="flex items-center gap-4 md:block">
            <Iso svg={desenho} caixa="-38 -36 76 84" className="w-28 shrink-0 md:w-40" />
            <div className="min-w-0"><h3 className="font-extrabold">{nome}</h3><p className="mt-0.5 text-[0.9375rem] leading-snug text-muted-foreground">{txt}</p></div>
          </li>
        ))}
      </ul>
    </section>
  )
}
function Categorias() {
  const fontes = TIPOS.flatMap((c) => categoria(c).fontes)
  return (
    <section id="categorias" className="mt-12 scroll-mt-4">
      <h2 className={h2de3}>{t('Sobre o que é cada votação', 'What each vote is about')}</h2>
      <p className="mt-1 max-w-prose text-[0.9375rem] text-muted-foreground">{t('Uma proposta costuma passar por várias votações no mesmo dia. Para a lista ficar mais fácil de entender, cada uma ganha uma destas quatro etiquetas, a partir da descrição oficial.', 'A bill usually goes through several votes on the same day. To make the list easier to read, each vote gets one of these four labels, based on its official description.')}</p>
      <dl className="mt-3 grid gap-x-10 gap-y-4 md:grid-cols-2">
        {TIPOS.map((c) => (
          <div key={c}>
            <dt className="flex items-center gap-2 font-bold"><span aria-hidden="true" className="size-3 rounded-xs ring-1 ring-black/25" style={{ background: COR_TIPO[c][1] }} />{categoria(c).nome}</dt>
            <dd className="mt-0.5 text-[0.9375rem] leading-snug text-muted-foreground">{categoria(c).explica}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-3 max-w-prose text-sm text-muted-foreground">{t('A etiqueta é dada por uma regra fixa, igual para todas as votações, que lê a descrição oficial. A descrição aparece sempre junto.', 'The label is given by a fixed rule, the same for every vote, that reads the official description. The description always appears next to it.')} <Fonte de={fontes} /></p>
    </section>
  )
}