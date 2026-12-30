import { useState } from 'react'
import { Archive, ArrowRight, BedDouble, Building2, Bus, Car, CarTaxiFront, CircleHelp, Coins, FileText, Fuel, GraduationCap, House, Layers2, Luggage, Mail, Megaphone, MessagesSquare, Newspaper, Package, Pause, Phone, Plane, Scale, ShieldCheck, Ship, Stamp, Ticket, Undo2, Utensils, X, type LucideIcon } from 'lucide-react'
import { cn } from 'cn'
import { Fonte } from '@/componentes/basico'
import { h2de3 } from '@/componentes/Palco'
import { Button } from '@/components/ui/button'
import { gastosEmConferencia, type Secao } from '@/lib/fatos'
import { dinheiro, dinheiroCurto, num, quantos } from '@/lib/formato'
import { listaFontes } from '@/lib/gente'
import { Mai, passosDaLei, poderes } from '@/lib/cargos'
import { campo, oficial, t } from '@/lib/idioma'
import { STATUS } from '@/lib/propostas'
import type { Perfil } from '@/lib/tipos'
import { CATS, COR, nomeVoto, type Cat } from '@/lib/votos'
import { Gastos, mesAno } from '@/paginas/pessoa/Outros'
import { C, caixa, cil, laje, lin, naTela, t as tampo, type Cor } from './iso'
import { Explica, Iso, Seta } from './pecas'

type Abre = (secao: Secao, filtro?: Record<string, string>) => void

/** Layout 4: a ficha em desenhos. Folhas são propostas, cubos são votos, moedas são dinheiro. Tocar abre a parte já filtrada. */
export default function Resumo4({ p, abre }: { p: Perfil; abre: Abre }) {
  const dois = !!p.votacoes && !!p.gastos
  return (
    <div className="space-y-10">
      {p.executivo && <Leis p={p} abre={abre} />}
      {p.propostas && <Caminho p={p} abre={abre} />}
      {(p.votacoes || p.gastos) && (
        <div className={cn('grid gap-x-14 gap-y-10', dois && 'lg:grid-cols-2')}>
          {p.votacoes && <Votos p={p} abre={abre} />}
          {p.gastos && <Dinheiro p={p} abre={abre} />}
        </div>
      )}
    </div>
  )
}

// ---------- folhas de papel ----------
const ALTO = 50
/** Uma pilha de folhas em cima da laje. Até umas 16, dá para contar uma por uma; com mais, a altura acompanha a quantidade. */
function folhas(partes: [number, Cor][], porFolha: number, selo?: boolean) {
  let s = laje(34, 34, 5)
  let z = 0
  let i = 0
  for (const [n, c] of partes) {
    if (!n) continue
    if (porFolha >= 1.8)
      for (let k = 0; k < n; k++, i++, z += porFolha) s += caixa(5 + (i % 3) * 0.7, 6 + ((i * 2) % 3) * 0.7, z, 23, 20, porFolha - 0.5, c)
    else {
      const h = Math.max(1.4, n * porFolha)
      s += caixa(5, 6, z, 23, 20, h, c)
      for (let k = 1.7; k < h - 0.6; k += 1.7) s += lin([[5, 26, z + k], [28, 26, z + k]], c[2], 0.5) + lin([[28, 26, z + k], [28, 6, z + k]], c[1], 0.5)
      z += h
    }
  }
  if (z) {
    const tinta = '#7f95b8'
    for (const [y, w] of [[10, 15], [14, 12], [18, 15]]) s += tampo(8.5, y, w, 1.4, z, tinta)
    if (selo) s += cil(23, 22, z, 2.6, 0.9, C.ouro)
  }
  return s
}
const ASSINOU: Cor = ['#a9c4ec', '#86a9dd', '#5f86c0']

type Etapa = { k: string; n: number; partes: [number, Cor][]; nome: string; Icone: LucideIcon; vai?: () => void }
function Bloco({ e, teto, porFolha, i, linhas2 }: { e: Etapa; teto: number; porFolha: number; i: number; linhas2?: boolean }) {
  const dentro = (
    <>
      <span className="sobe block" style={{ animationDelay: i * 70 + 'ms' }}>
        <Iso caixa={`-31 ${-teto - 2} 62 ${teto + 43}`} svg={folhas(e.partes, porFolha, e.k === 'lei')} className="bloco-peca" />
      </span>
      <span className="mt-1 block text-2xl leading-none font-extrabold tabular-nums">{num(e.n)}</span>
      <span className={cn('mt-1 flex items-start justify-center gap-1 text-[0.8125rem] leading-tight md:text-sm', linhas2 && 'min-h-[2.5em]', e.vai && 'underline decoration-current/30 underline-offset-3 group-hover:decoration-current')}>
        <e.Icone aria-hidden="true" className="mt-px size-4 shrink-0 max-md:hidden" />{e.nome}
      </span>
    </>
  )
  const classe = 'flex min-w-0 flex-col justify-end text-center w-full md:w-34'
  return e.vai && e.n ? (
    <button type="button" onClick={e.vai} className={cn(classe, 'bloco group rounded-lg outline-none focus-visible:ring-3 focus-visible:ring-ring/60')}>{dentro}</button>
  ) : (
    <p className={cn(classe, !e.n && 'text-muted-foreground')}>{dentro}</p>
  )
}

const FORA: Record<string, LucideIcon> = { junta: Layers2, arquivada: Archive, rejeitada: X, parada: Pause, retirada: Undo2, outra: CircleHelp }
/** "O que aconteceu com as propostas?": a estrada de uma proposta, com as folhas onde elas estão agora. */
function Caminho({ p, abre }: { p: Perfil; abre: Abre }) {
  const pr = p.propostas!
  const r = pr.resumo
  const total = r.total ?? 0
  const escopo = (campo(pr.escopo, pr.escopo_en) ?? '').replace(/\.$/, '') + (pr.doMandato ? t(` no mandato de ${pr.doMandato}`, ` in the ${pr.doMandato} term`) : '')
  if (!total)
    return (
      <section>
        <h2 className={h2de3}>{t('Propostas', 'Proposals')}</h2>
        <p className="max-w-prose">{escopo || t('Nenhuma proposta registrada.', 'No proposals on record.')}</p>
        <Fonte de={pr.fonte} atualizado={p.atualizado} className="mt-1 block" />
      </section>
    )
  const porFolha = Math.min(3, ALTO / total)
  const lista = pr.lista ?? []
  const partes = (k?: string): [number, Cor][] => {
    const l = k ? lista.filter((x) => (STATUS[x.status] ? x.status : 'outra') === k) : lista
    // sem a lista, vale só o número do resumo
    if (!l.length) return [[k ? (r[k] ?? 0) : total, C.branco]]
    const autor = l.filter((x) => x.papel === 'autor').length
    return [[autor, C.branco], [l.length - autor, ASSINOU]]
  }
  const etapa = (k: string, Icone: LucideIcon): Etapa => ({ k, n: r[k] ?? 0, partes: partes(k), nome: t(...STATUS[k].varias), Icone, vai: () => abre('propostas', { 'prop-papel': 'todas', 'prop-status': k }) })
  const via: Etapa[] = [
    { k: 'todas', n: total, partes: partes(), nome: t('Apresentadas', 'Filed'), Icone: FileText, vai: () => abre('propostas', { 'prop-papel': 'todas' }) },
    etapa('andando', MessagesSquare), etapa('aprovada', Stamp), etapa('lei', Scale),
  ]
  const fora = Object.keys(FORA).filter((k) => r[k]).map((k) => etapa(k, FORA[k]))
  const teto = (l: Etapa[]) => Math.max(...l.map((x) => Math.max(x.n ? 1.4 : 0, x.n * porFolha))) + 3
  const passos = passosDaLei(p)
  return (
    <section>
      <h2 className={h2de3}>{t('O que aconteceu com as propostas?', 'What happened to the proposals?')}</h2>
      <p className="mt-0.5 text-sm text-muted-foreground">
        <span className="mr-4">{t('Cada folha é uma proposta, onde ela está agora.', 'Each sheet is a proposal, where it stands now.')}{porFolha < 1.8 && ' ' + t('A altura mostra a quantidade.', 'Height shows how many.')}</span>
        {!!r.autor && !!r.coautor && <Cor2 cor={C.branco} txt={t(`${num(r.autor)} de autoria principal`, `${num(r.autor)} as main author`)} />}{' '}
        {!!r.autor && !!r.coautor && <Cor2 cor={ASSINOU} txt={quantos(r.coautor, 'assinada junto com outros', 'assinadas junto com outros', 'co-signed with others', 'co-signed with others')} />}
      </p>
      <ol className="mt-1 flex items-end gap-1.5 md:gap-0">
        {via.map((e, i) => (
          <li key={e.k} className={cn('flex min-w-0 flex-1 items-end', i > 0 ? 'md:flex-[1_1_auto]' : 'md:flex-none')}>
            {i > 0 && <Seta verbo={passos[i - 1].verbo} titulo={passos[i - 1].titulo} fontes={[passos[i - 1].f]} className="mb-18 flex-1 text-sm max-md:hidden">{passos[i - 1].txt}</Seta>}
            {i > 0 && <ArrowRight aria-hidden="true" className="-mr-1 mb-20 size-4 shrink-0 stroke-3 text-assento-2 md:hidden" />}
            <Bloco e={e} teto={teto(via)} porFolha={porFolha} i={i} linhas2 />
          </li>
        ))}
      </ol>
      {fora.length > 0 && (
        <div className="mt-5 border-t pt-3">
          <h3 className="text-sm font-bold text-muted-foreground">{t('Tiveram outro destino', 'Had another outcome')}</h3>
          <ul className="grid grid-cols-4 gap-x-2.5 gap-y-4 md:flex md:gap-x-6">
            {fora.map((e, i) => <li key={e.k} className="flex"><Bloco e={e} teto={teto(fora)} porFolha={porFolha} i={i + 4} linhas2 /></li>)}
          </ul>
        </div>
      )}
      <div className="mt-4 space-y-1 text-sm text-muted-foreground">
        <p className="max-w-prose">{t('Quantidade não mede qualidade: uma proposta pode mudar uma palavra ou uma lei inteira.', 'Quantity is not quality: one proposal may change a single word or a whole law.')} {escopo && escopo.replace(/\.?$/, '.')}</p>
        <p className="md:hidden">
          <Explica titulo={t('Como uma proposta vira lei?', 'How does a proposal become law?')} fontes={passos.map((x) => x.f)} gatilho={<Button variant="outline" className="my-1 h-11">{t('Como uma proposta vira lei?', 'How does a proposal become law?')}</Button>}>
            {passos.map((x) => <p key={x.verbo}><b>{x.titulo}.</b> {x.txt}</p>)}
          </Explica>
        </p>
        <Fonte de={pr.fonte} atualizado={p.atualizado} />
      </div>
    </section>
  )
}
const Cor2 = ({ cor, txt }: { cor: Cor; txt: string }) => (
  <span className="mr-2 inline-flex items-center gap-1.5 whitespace-nowrap"><span aria-hidden="true" className="h-2.5 w-4 rounded-[2px] ring-1 ring-foreground/25" style={{ background: cor[0] }} />{txt}</span>
)

/** Quem governa recebe as leis prontas do Congresso e assina ou veta. */
function Leis({ p, abre }: { p: Perfil; abre: Abre }) {
  const e = p.executivo!
  if (e.leisSancionadas == null && e.vetos == null) return null
  const maior = Math.max(e.leisSancionadas ?? 0, e.vetos ?? 0, 1)
  const porFolha = Math.min(3, ALTO / maior)
  const vai = () => abre('propostas')
  const c = poderes(p)
  const l: Etapa[] = [
    ...(e.leisSancionadas != null ? [{ k: 'lei', n: e.leisSancionadas, partes: [[e.leisSancionadas, C.branco]] as [number, Cor][], nome: t('leis assinadas', 'laws signed'), Icone: Stamp, vai }] : []),
    ...(e.vetos != null ? [{ k: 'vetos', n: e.vetos, partes: (e.vetosTotais != null ? [[e.vetosTotais, C.grafite], [e.vetosParciais ?? 0, C.cinza]] : [[e.vetos, C.cinza]]) as [number, Cor][], nome: t('vetos', 'vetoes'), Icone: Undo2, vai }] : []),
  ]
  const promulgou = e.leisPromulgadasPelaCasa
  return (
    <section>
      <h2 className={h2de3}>{t(`O que fez com as leis que ${c.casa} aprovou?`, `What was done with the laws ${c.casa} passed?`)}</h2>
      <div className="mt-1 grid gap-x-14 gap-y-3 lg:grid-cols-[auto_minmax(0,1fr)] lg:items-end">
      <div className="flex items-end gap-2 md:gap-6">
        <Seta verbo={t(`${c.curta} manda`, `${c.curta} sends`)} titulo={t('Assinar ou vetar', 'Sign or veto')} fontes={[c.base]} className="mb-14 text-sm">
          {t(`${Mai(c.chefe)} assina (sanciona) ou recusa (veta), no todo ou em parte. ${Mai(c.casa)} pode derrubar o veto. A regra está ${c.regra}.`, `${Mai(c.chefe)} signs or vetoes, in whole or in part. ${Mai(c.casa)} can override the veto. The rule is in ${c.regra}.`)}
        </Seta>
        {l.map((x, i) => <Bloco key={x.k} e={x} teto={Math.max(...l.map((y) => y.n * porFolha)) + 3} porFolha={porFolha} i={i} />)}
      </div>
      <div className="space-y-1 text-sm text-muted-foreground">
        {e.vetosTotais != null && <p><Cor2 cor={C.grafite} txt={t(`${num(e.vetosTotais)} ${e.vetosTotais === 1 ? 'veto' : 'vetos'} da lei inteira`, `${num(e.vetosTotais)} ${e.vetosTotais === 1 ? 'veto' : 'vetoes'} of a whole law`)} /> <Cor2 cor={C.cinza} txt={t(`${num(e.vetosParciais ?? 0)} de uma parte`, `${num(e.vetosParciais ?? 0)} of a part`)} /></p>}
        <p className="max-w-prose">{t('O número, sozinho, não diz se as decisões foram boas ou ruins.', 'The number alone does not say whether decisions were good or bad.')} </p>
        {!!promulgou && <p className="max-w-prose">{t(`Fora daqui: ${num(promulgou)} ${promulgou === 1 ? 'lei que' : 'leis que'} ${c.casa} publicou por conta própria.`, `Not counted here: ${num(promulgou)} ${promulgou === 1 ? 'law' : 'laws'} ${c.casa} enacted on its own.`)}</p>}
        <p className="flex flex-wrap items-center gap-x-4"><Fonte de={[...listaFontes(e.fonte), ...listaFontes(e.fontes)]} /><button type="button" onClick={vai} className="min-h-11 rounded-sm font-medium text-foreground underline decoration-current/30 underline-offset-3 outline-none hover:decoration-current focus-visible:ring-3 focus-visible:ring-ring/60">{t('Como contamos', 'How we count')}</button></p>
      </div>
      </div>
    </section>
  )
}

// ---------- votos ----------
const L = 10
/** Do cubo a ao cubo b, coluna por coluna, de baixo para cima. */
function pedaco(a: number, b: number, linhas: number) {
  let s = ''
  while (a < b) {
    const c = Math.floor(a / linhas)
    const de = a % linhas
    const cheias = de === 0 ? Math.floor((b - a) / linhas) : 0
    const ate = cheias ? linhas : Math.min(linhas, de + b - a)
    const w = Math.max(1, cheias)
    s += `M${c * L} ${(linhas - ate) * L}h${w * L}v${(ate - de) * L}h${-w * L}z`
    a += cheias ? cheias * linhas : ate - de
  }
  return s
}
/** "Como votou?": um muro em que cada cubo é uma votação. */
function Votos({ p, abre }: { p: Perfil; abre: Abre }) {
  const [foco, setFoco] = useState<Cat | null>(null)
  const vs = p.votacoes!
  const r = vs.resumo
  const total = r?.total ?? 0
  const titulo = <h2 className={h2de3}>{t('Como votou?', 'How did they vote?')}</h2>
  if (!total)
    return <section>{titulo}<p className="max-w-prose">{campo(vs.escopo, vs.escopo_en) || t('Nenhuma votação registrada.', 'No votes on record.')}</p><Fonte de={vs.fonte} atualizado={p.atualizado} className="mt-1 block" /></section>
  const linhas = Math.max(3, Math.round(Math.sqrt(total / 2)))
  const colunas = Math.ceil(total / linhas)
  let i = 0
  const grupos = CATS.filter((c) => r?.[c]).map((c) => ({ c, n: r![c], d: pedaco(i, (i += r![c]), linhas) }))
  const resto = total % linhas || linhas
  const W = colunas * L
  const H = linhas * L
  const f = 5
  return (
    <section>
      {titulo}
      <p className="mt-0.5 text-sm text-muted-foreground">{t(`Cada cubo é uma votação: ${num(total)} ao todo.`, `Each cube is one vote: ${num(total)} in all.`)}</p>
      <svg aria-hidden="true" viewBox={`-1 ${-f - 1} ${W + f + 2} ${H + f + 2}`} className="sobe mt-3 block h-auto w-full" style={{ maxWidth: colunas * 30 }}>
        <defs><pattern id="cubo" width={L} height={L} patternUnits="userSpaceOnUse"><path d="M0 .8H10" stroke="#fff" strokeOpacity=".5" strokeWidth="1.6" /><path d="M9.3 0V10" stroke="#000" strokeOpacity=".26" strokeWidth="1.4" /></pattern></defs>
        {/* tampo e lateral do muro */}
        <path d={`M0 0l${f} ${-f}H${(colunas - 1) * L + f}l${-f} ${f}zM${(colunas - 1) * L} ${H - resto * L}l${f} ${-f}h${L}l${-f} ${f}z`} fill="var(--assento)" />
        <path d={`M${W} ${H - resto * L}l${f} ${-f}V${H - f}l${-f} ${f}z` + (resto < linhas ? `M${W - L} 0l${f} ${-f}V${H - resto * L - f}l${-f} ${f}z` : '')} fill="var(--assento-2)" />
        {grupos.map((g) => (
          <path key={g.c} d={g.d} fill={COR[g.c]} opacity={foco && foco !== g.c ? 0.25 : 1} className="cursor-pointer transition-opacity" onPointerEnter={() => setFoco(g.c)} onPointerLeave={() => setFoco(null)} onClick={() => abre('votacoes', { voto: g.c })} />
        ))}
        <path d={pedaco(0, total, linhas)} fill="url(#cubo)" className="pointer-events-none" />
      </svg>
      <ul className="mt-3 flex flex-wrap gap-x-2 gap-y-1">
        {grupos.map((g) => (
          <li key={g.c}>
            <button type="button" onClick={() => abre('votacoes', { voto: g.c })} onPointerEnter={() => setFoco(g.c)} onPointerLeave={() => setFoco(null)} onFocus={() => setFoco(g.c)} onBlur={() => setFoco(null)} className="flex min-h-11 items-center gap-2 rounded-lg px-2 outline-none first:-ml-2 hover:bg-secondary focus-visible:ring-3 focus-visible:ring-ring/60">
              <span aria-hidden="true" className="size-4 rounded-[3px] ring-1 ring-foreground/20" style={{ background: COR[g.c] }} />
              <span className="underline decoration-current/30 underline-offset-3">{nomeVoto(g.c)}</span> <b className="text-xl font-extrabold tabular-nums">{num(g.n)}</b>
            </button>
          </li>
        ))}
      </ul>
      <div className="mt-2 space-y-1 text-sm text-muted-foreground">
        <p>{t('Votar Sim não é bom e votar Não não é ruim: depende do que estava em votação.', 'Voting Yes is not good and voting No is not bad: it depends on what was being voted on.')}</p>
        <Fonte de={vs.fonte} atualizado={p.atualizado} />
      </div>
    </section>
  )
}

// ---------- dinheiro ----------
const MOEDA = 10_000
/** Nome curto e ícone de cada tipo oficial de gasto. O nome oficial aparece ao tocar. */
const TIPOS: [RegExp, string, string, LucideIcon][] = [
  [/^passagens? a[eé]rea -|^passagem/i, 'Passagem de avião', 'Plane tickets', Plane], [/^passagens a[eé]reas/i, 'Passagens', 'Tickets', Ticket], [/^passagens terr/i, 'Ônibus e barco', 'Bus and boat', Bus],
  [/divulga/i, 'Divulgação', 'Publicity', Megaphone], [/aeronave/i, 'Aluguel de avião', 'Aircraft hire', Plane], [/embarca/i, 'Aluguel de barco', 'Boat hire', Ship], [/ve[ií]culo/i, 'Aluguel de carro', 'Car hire', Car],
  [/^manuten|^aluguel de im/i, 'Escritório', 'Office', Building2], [/^locomo/i, 'Viagens', 'Travel', Luggage], [/^combust/i, 'Combustível', 'Fuel', Fuel], [/^hosped/i, 'Hotel', 'Hotel', BedDouble], [/alimenta/i, 'Comida', 'Food', Utensils],
  [/moradia/i, 'Moradia', 'Housing', House], [/consultoria/i, 'Consultoria', 'Consulting', GraduationCap], [/material de consumo/i, 'Material', 'Supplies', Package], [/seguran/i, 'Segurança', 'Security', ShieldCheck],
  [/t[aá]xi/i, 'Táxi e pedágio', 'Taxi and tolls', CarTaxiFront], [/posta(l|is)/i, 'Correio', 'Post', Mail], [/telefon/i, 'Telefone', 'Phone', Phone], [/publica/i, 'Jornais e revistas', 'Newspapers', Newspaper],
]
/** Montinhos de até 10 moedas. O resto que não completa uma moeda vira uma moeda mais fina. */
function moedas(valor: number) {
  const q = Math.max(0.3, valor / MOEDA)
  const montes = Math.ceil(q / 10)
  const alto = Math.min(10, q) * 2.4
  let s = ''
  for (let m = 0; m < montes; m++) {
    const nesta = Math.min(10, q - m * 10)
    let g = ''
    for (let k = 0; k < nesta; k++) g += cil(0, 0, k * 2.4, 5, Math.min(1, Math.max(0.25, nesta - k)) * 2.4 - 0.4, C.ouro)
    const [, y] = naTela([0, 0, nesta * 2.4 - 0.4])
    g += `<ellipse cx="0" cy="${y}" rx="3.9" ry="2.2" fill="none" stroke="${C.ouro[2]}" stroke-width=".7"/>`
    s += `<g transform="translate(${m * 13.4 + 6.7} 0)">${g}</g>`
  }
  return { s, w: montes * 13.4, h: alto + 8, y: -alto - 4 }
}
/** Quando a Casa só publica o total: as moedas sem separar por tipo. */
function Total({ valor }: { valor: number }) {
  const d = moedas(valor)
  return (
    <>
      <Iso caixa={`0 ${d.y} ${d.w} ${d.h}`} svg={d.s} className="sobe mt-3" style={{ width: d.w * 2, maxWidth: '100%' }} />
      <p className="mt-2">{t('A Casa não separa estes gastos por tipo.', 'The legislature does not break this spending down by type.')}</p>
    </>
  )
}
/** "Quanto usou da verba?": uma moeda vale R$ 10 mil, em toda ficha. */
function Dinheiro({ p, abre }: { p: Perfil; abre: Abre }) {
  const g = p.gastos!
  const titulo = <h2 className={h2de3}>{t(`Quanto usou da verba em ${g.ano}?`, `How much of the allowance was used in ${g.ano}?`)}</h2>
  if (gastosEmConferencia(g)) return <section>{titulo}<div className="mt-2"><Gastos p={p} /></div></section>
  const m = new Map<string, { Icone: LucideIcon; valor: number; oficiais: { tipo: string; valor: number }[] }>()
  for (const x of g.porTipo ?? []) {
    if (!x.valor) continue
    const c = TIPOS.find(([re]) => re.test(x.tipo))
    const nome = c ? t(c[1], c[2]) : oficial('gasto', x.tipo)
    const o = m.get(nome) ?? { Icone: c?.[3] ?? Coins, valor: 0, oficiais: [] }
    o.valor += x.valor
    o.oficiais.push(x)
    m.set(nome, o)
  }
  const todos = [...m].map(([nome, o]) => ({ nome, ...o })).filter((x) => x.valor > 0).sort((a, b) => b.valor - a.valor)
  const resto = todos.length > 7 ? todos.slice(6) : []
  const linhas = resto.length ? [...todos.slice(0, 6), { nome: t('Outros tipos', 'Other types'), Icone: Coins, valor: resto.reduce((s, x) => s + x.valor, 0), oficiais: resto.flatMap((x) => x.oficiais) }] : todos
  return (
    <section>
      {titulo}
      <p className="mt-0.5 text-sm text-muted-foreground">
        <b className="text-2xl font-extrabold text-foreground tabular-nums">{dinheiroCurto(g.total)}</b> <span className="ml-1 inline-flex items-center gap-1.5"><Iso caixa="-7 -7 14 11" svg={() => cil(0, 0, 0, 5, 2, C.ouro)} className="w-6" />{t('= R$ 10 mil', '= R$ 10,000')}</span>
      </p>
      {!g.porTipo?.length && g.total > 0 && <Total valor={g.total} />}
      <ul className="mt-2 divide-y">
        {linhas.map((x, i) => {
          const d = moedas(x.valor)
          return (
            <li key={x.nome}>
              <Explica
                titulo={x.nome}
                gatilho={
                  <button type="button" aria-label={`${x.nome}: ${dinheiro(x.valor)}`} className="grid min-h-12 w-full grid-cols-[1.25rem_minmax(0,6.25rem)_minmax(0,1fr)_auto] items-center gap-2 rounded-md py-1 text-left leading-tight outline-none hover:bg-muted/60 focus-visible:ring-3 focus-visible:ring-ring/60 sm:grid-cols-[1.5rem_9rem_minmax(0,1fr)_auto] sm:gap-3">
                    <x.Icone aria-hidden="true" className="size-5 text-assento-2" />
                    <span className="hyphens-auto">{x.nome}</span>
                    <span className="sobe block" style={{ animationDelay: i * 60 + 'ms' }}><Iso caixa={`0 ${d.y} ${d.w} ${d.h}`} svg={d.s} style={{ width: d.w * 1.62, maxWidth: '100%' }} /></span>
                    <span className="text-right font-bold whitespace-nowrap tabular-nums">{dinheiroCurto(x.valor)}</span>
                  </button>
                }
              >
                <ul className="space-y-1 text-sm">
                  {x.oficiais.map((o) => <li key={o.tipo} className="flex justify-between gap-3"><span lang={oficial('gasto', o.tipo) === o.tipo ? 'pt-BR' : undefined}>{oficial('gasto', o.tipo)}</span><span className="font-bold whitespace-nowrap tabular-nums">{dinheiro(o.valor)}</span></li>)}
                </ul>
                <Fonte de={g.fonte} />
              </Explica>
            </li>
          )
        })}
      </ul>
      {!g.total && <p>{t('Nenhum gasto registrado neste ano.', 'No spending on record this year.')}</p>}
      <div className="mt-2 space-y-1 text-sm text-muted-foreground">
        <p>{t('É uma verba para as despesas do trabalho. Não é salário.', 'It is an allowance for work expenses. It is not salary.')} {t('Gastar mais ou menos não diz se o trabalho é bom.', 'Spending more or less does not say whether the work is good.')}</p>
        {g.mandatoTotal != null && <p>{t('Desde', 'Since')} {mesAno(g.desde)}: <b className="text-foreground">{dinheiroCurto(g.mandatoTotal)}</b>.</p>}
        <p className="flex flex-wrap items-center gap-x-4"><Fonte de={g.fonte} atualizado={p.atualizado} /><button type="button" onClick={() => abre('gastos')} className="min-h-11 rounded-sm font-medium text-foreground underline decoration-current/30 underline-offset-3 outline-none hover:decoration-current focus-visible:ring-3 focus-visible:ring-ring/60">{t('Ver todos os gastos', 'See all the spending')}</button></p>
      </div>
    </section>
  )
}
