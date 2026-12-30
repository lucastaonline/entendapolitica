import { t } from './idioma'
import type { Catalogo, Votada } from './tipos'
import type { Casa } from './votos'

/**
 * De qual proposta é esta votação? A Câmara guarda numa página só as propostas que andaram juntas, e às vezes troca o número
 * de uma proposta depois da votação. Então o número da página pode não ser o que está escrito no registro da votação.
 * Aqui os dois são comparados. Quando não batem e o dado não explica, vale o número do registro, sem o texto da outra página.
 */
export type Qual = {
  /** O número a mostrar. Sem ele, não se sabe qual foi o texto votado. */ sigla?: string
  /** Serve só para dizer o tipo ("um projeto de lei"), nunca para aparecer como número. */ tipo?: string
  /** O texto oficial guardado é mesmo o do que foi votado: pode ser citado. */ cita: boolean
  ementa?: string; url?: string
  /** A página onde a Casa guarda a votação, quando é a de outro número. */ pagina?: string
  /** O número que a proposta tinha no dia. */ antes?: string
  /** O registro precisa aparecer inteiro: há dúvida sobre o número. */ mostra?: boolean
}
type Entrada = {
  descricao?: string; propostaId?: string
  proposta?: string | { sigla?: string; propostaId?: string; url?: string; ementa?: string; votada?: Votada; numeroNaVotacao?: string } | null
  votada?: string; numeroNaVotacao?: string
}

const TIPOS: [string, string][] = [
  ['PEC', String.raw`propostas? de emenda (?:a|à) constitui[cç][aã]o|pec`], ['PLP', 'projetos? de lei complementar|plp'], ['PLV', String.raw`projeto de lei de convers[aã]o|plv`],
  ['PLC', String.raw`projeto de lei da c[aâ]mara|plc`], ['PLS', 'projeto de lei do senado|pls'], ['PDL', 'projetos? de decreto legislativo|pd[lcs]'], ['PRC', String.raw`projetos? de resolu[cç][aã]o|pr[csn]`],
  ['MPV', String.raw`medidas? provis[oó]rias?|mpv|mp`], ['PLN', 'pln'], ['PL', 'projetos? de lei|pl'], ['REQ', 'requerimentos?|re?q[sn]?'], ['MSC', 'mensagem|msc'],
]
const NUMERO = new RegExp(String.raw`(?<![\p{L}\d])(?:` + TIPOS.map(([, r]) => `(${r})`).join('|') + String.raw`)\s*(?:,?\s*n?[º°.o]*\s*)?(\d[\d.]*)\s*(?:-?[A-Z](?![\p{L}]))?\s*(?:/|,? de )\s*(\d{4}|\d{2})(?!\d)`, 'giu')
type Num = { tipo: string; n: number; ano: number }
const ano = (x: string) => (x.length === 2 ? (+x > 45 ? 1900 : 2000) + +x : +x)
function numeros(txt: string): Num[] {
  return [...txt.matchAll(NUMERO)].map((m) => ({ tipo: TIPOS[m.slice(1, TIPOS.length + 1).findIndex(Boolean)][0], n: +m[TIPOS.length + 1].replace(/\./g, ''), ano: ano(m[TIPOS.length + 2]) }))
}
const FAMILIA: Record<string, string> = { PDC: 'PDL', PDS: 'PDL', PRS: 'PRC', PRN: 'PRC', RQS: 'REQ', RQN: 'REQ', PLC: 'PL', PLS: 'PL', MP: 'MPV', PLV: 'MPV' }
const familia = (x: string) => FAMILIA[x] ?? x
const LEI = /^(PL|PLP)$/

/** O que o registro diz: o mesmo número da página, outro, um número quase igual (erro de digitação?), ou nenhum. */
export function noRegistro(descricao: string, sigla?: string): { caso: 'mesmo' | 'nenhum' } | { caso: 'outro' | 'quase'; sigla: string } {
  const s = /^([A-Z]+) (\d+)\/(\d{4})$/.exec(sigla ?? '')
  const l = numeros(descricao).filter((x) => x.tipo !== 'REQ')
  // um pedido (requerimento), uma emenda da outra Casa e parecidos citam a proposta a que se ligam: não é troca de número
  if (!s || !/^(PEC|PLP?|PL[CSVN]|PD[LCS]|PR[CSN]|MPV?|MSC)$/.test(s[1]) || !l.length) return { caso: 'nenhum' }
  const f = familia(s[1])
  const [n, a] = [+s[2], +s[3]]
  if (l.some((x) => x.n === n && x.ano === a && (familia(x.tipo) === f || (LEI.test(familia(x.tipo)) && LEI.test(f))))) return { caso: 'mesmo' }
  // o projeto de conversão é a mesma medida provisória, com outro número
  if (f === 'MPV' && l.some((x) => familia(x.tipo) === 'MPV')) return { caso: 'mesmo' }
  const x = l[0]
  return { caso: x.n === n && familia(x.tipo) === f ? 'quase' : 'outro', sigla: `${x.tipo} ${x.n}/${x.ano}` }
}

const abre = (v: Entrada) => {
  const p = typeof v.proposta === 'string' ? { sigla: v.proposta } : (v.proposta ?? {})
  return { sigla: p.sigla, url: 'url' in p ? p.url : undefined, ementa: 'ementa' in p ? p.ementa : undefined, id: v.propostaId ?? ('propostaId' in p ? p.propostaId : undefined), votada: ('votada' in p ? p.votada : undefined) ?? (v.votada ? { sigla: v.votada } as Votada : undefined), antes: ('numeroNaVotacao' in p ? p.numeroNaVotacao : undefined) ?? v.numeroNaVotacao }
}

/** Páginas em que se votou, com certeza ou talvez, um texto de outro número. O que não traz número, nelas, não se sabe de qual texto é. */
const guardadas = new WeakMap<Catalogo, Map<string, Set<string>>>()
export function misturadas(c: Catalogo): Map<string, Set<string>> {
  let m = guardadas.get(c)
  if (!m) {
    m = new Map()
    for (const v of Object.values(c.votacoes)) {
      const p = abre(v)
      if (!p.id || p.antes) continue
      const r = p.votada ? null : noRegistro(v.descricao ?? '', p.sigla)
      const outra = p.votada?.sigla ?? (r?.caso === 'outro' ? r.sigla : undefined)
      if (outra) m.set(p.id, (m.get(p.id) ?? new Set([familia((p.sigla ?? '').split(' ')[0])])).add(familia(outra.split(' ')[0])))
    }
    guardadas.set(c, m)
  }
  return m
}

/** Só a votação sem número no registro depende das outras da mesma página. */
export function precisaDasOutras(v: Entrada) {
  const p = abre(v)
  return !!p.sigla && !p.votada && !p.antes && noRegistro(v.descricao ?? '', p.sigla).caso === 'nenhum' && !/^(RE?Q|SCD|ECD|OFS|REP|SAP)/.test(p.sigla)
}

export function qualProposta(v: Entrada, c?: Catalogo): Qual {
  const p = abre(v)
  const nossa = { sigla: p.sigla, tipo: p.sigla, ementa: p.ementa, url: p.url, cita: !!p.sigla }
  if (p.votada?.sigla) return { ...p.votada, tipo: p.votada.sigla, cita: !!p.votada.ementa, pagina: p.votada.sigla === p.sigla ? undefined : p.sigla }
  if (p.antes) return { ...nossa, antes: p.antes === p.sigla ? undefined : p.antes }
  const r = noRegistro(v.descricao ?? '', p.sigla)
  if (r.caso === 'outro') return { sigla: r.sigla, tipo: r.sigla, cita: false, pagina: p.sigla, mostra: true }
  if (r.caso === 'quase') return { ...nossa, mostra: true }
  if (r.caso === 'nenhum' && c && p.id && precisaDasOutras(v)) {
    const tipos = misturadas(c).get(p.id)
    if (tipos) return { tipo: tipos.size === 1 ? p.sigla : undefined, cita: false, pagina: p.sigla, mostra: true }
  }
  return nossa
}

const da = (sigla: string) => (/^(PEC|MPV?|MSC)\b/.test(sigla) ? 'da' : 'do')
export const naPagina = (sigla: string) => t(`página ${da(sigla)} ${sigla}`, `${sigla} page`)
/** O que a pessoa precisa saber sobre o número, em uma frase. Nada quando está tudo certo. */
export function notaDoNumero(q: Qual, casa: Casa): string | undefined {
  if (q.pagina && q.cita) return t(`No site ${casa === 'camara' ? 'da Câmara' : 'do Senado'}, esta votação aparece na página de outra proposta (${q.pagina}), porque as duas andaram no mesmo processo.`, `On the ${casa === 'camara' ? 'Chamber’s' : 'Senate’s'} website, this vote appears on the page of another proposal (${q.pagina}), because the two moved through the same process.`)
  const guarda = q.pagina && t(`O site ${casa === 'camara' ? 'da Câmara' : 'do Senado'} guarda esta votação na página ${da(q.pagina)} ${q.pagina}.`, `The ${casa === 'camara' ? 'Chamber’s' : 'Senate’s'} website keeps this vote on the page of ${q.pagina}.`)
  if (q.antes) return t(`No dia da votação, esta proposta tinha outro número: ${q.antes}.`, `On the day of the vote, this proposal had another number: ${q.antes}.`)
  return guarda && !q.sigla ? t('O registro oficial não diz o número do texto votado. ', 'The official record does not give the number of the text voted on. ') + guarda : guarda
}
/** O nome da votação. Num pedido (urgência, prazo, ordem do dia), o que se votou não foi a proposta: o nome diz isso. */
export const nomeDaVotacao = (q: Qual, cat?: string) =>
  q.sigla && cat === 'procedimento' && !/^(RE?Q|RQ)/.test(q.sigla) ? t(`Pedido ligado ${da(q.sigla) === 'da' ? 'à' : 'ao'} ${q.sigla}`, `Request linked to ${q.sigla}`) : q.sigla
/** Para a busca: acha pelo número do registro, pelo da página e pelo antigo. */
export const siglasDe = (v: Entrada) => {
  const p = abre(v)
  const q = qualProposta(v)
  return [...new Set([p.sigla, q.sigla, p.antes].filter(Boolean))].join(' ')
}