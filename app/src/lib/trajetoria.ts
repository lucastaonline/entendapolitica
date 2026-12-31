import { useMemo } from 'react'
import { useDados } from './dados'
import { idioma, t } from './idioma'
import { data, dataLonga, hoje, nomeUf } from './formato'
import type { Fonte, Perfil } from './tipos'

/*
 * A história de uma pessoa na política (dados/trajetoria): cada eleição desde 1994, segundo o TSE, e cada
 * mandato exercido. As contas de datas são as mesmas do site atual (js/trajetoria.js), porque os endereços
 * ?mandato=<cargo>-<ano> já foram compartilhados.
 */
type NaCasa = { casa: string; id: string | number; leg?: number; i?: string; f?: string | null; dl?: string; como?: string; hoje?: boolean; pf?: string; pl?: string; fez?: { prop?: number; autor?: number; lei?: number } }
export type Item = {
  k: 'c' | 'a' | 'm' | 'stf' | 'min'
  a?: number; c?: string; p?: string; r?: string; v?: number | null; sq?: string | null; ue?: string; uf?: string; cid?: string
  s?: boolean | number; dt?: string; ex?: string; ex_en?: string; po?: string; n?: string; ch?: { n?: string; v?: number }; t?: number; ds?: number | string
  hoje?: boolean | number; m?: NaCasa; fontes?: Fonte[]; i?: string; txt?: string; txt_en?: string; min?: string; min_en?: string
}
type Bruto = [number, string, string | number | null, string, string, number | null, string | null, Partial<Item>?] | Item
export type ArquivoTrajetoria = {
  ues: Record<string, [string, string, string]>
  tse?: Record<string, { data?: string; divulga?: string | number }>
  pessoas: Record<string, { it: Bruto[]; falta?: number[] } | undefined>
}
export type MandatoT = {
  id: string; c: string; i: string; f: string | null; fl?: string | null; fr: [string, string]; como?: string; hoje: boolean; andando?: boolean
  aprox?: boolean; futuro?: boolean; m?: NaCasa; it: Item; uf?: string; ue?: string; p?: string; a?: number
}

/** O mesmo sorteio de arquivo do site atual (FNV-1a de 32 bits). */
export function balde(chave: string, n = 256) {
  let h = 0x811c9dc5
  for (let i = 0; i < chave.length; i++) h = Math.imul(h ^ (chave.charCodeAt(i) & 0xff), 0x01000193) >>> 0
  return (h % n).toString(16).padStart(2, '0')
}

const CARGO: Record<string, [string, string, string]> = {
  pres: ['Presidente', 'Presidenta', 'President'], vp: ['Vice-presidente', 'Vice-presidente', 'Vice President'],
  gov: ['Governador', 'Governadora', 'Governor'], vgov: ['Vice-governador', 'Vice-governadora', 'Vice Governor'],
  sen: ['Senador', 'Senadora', 'Senator'], s1: ['1º suplente de senador', '1ª suplente de senador', '1st alternate senator'], s2: ['2º suplente de senador', '2ª suplente de senador', '2nd alternate senator'],
  dep: ['Deputado federal', 'Deputada federal', 'Federal Deputy'], dest: ['Deputado estadual', 'Deputada estadual', 'State Deputy'], ddist: ['Deputado distrital', 'Deputada distrital', 'District Deputy'],
  pref: ['Prefeito', 'Prefeita', 'Mayor'], vpref: ['Vice-prefeito', 'Vice-prefeita', 'Vice Mayor'], ver: ['Vereador', 'Vereadora', 'City Councilor'],
  stf: ['Ministro do STF', 'Ministra do STF', 'Supreme Court Justice'], min: ['Ministro', 'Ministra', 'Minister'],
}
export const cargoT = (c?: string, g?: string) => CARGO[c ?? '']?.[idioma.en ? 2 : g === 'F' ? 1 : 0] ?? c ?? ''
const NIVEL: Record<string, 'estado' | 'cidade'> = { gov: 'estado', vgov: 'estado', dest: 'estado', ddist: 'estado', pref: 'cidade', vpref: 'cidade', ver: 'cidade' }
export const nivelDe = (x: Item) => (x.k === 'stf' || x.k === 'min' ? 'pais' : NIVEL[x.c ?? ''] ?? 'pais')

const RES: Record<string, [string, string, string]> = {
  e: ['Eleito', 'Eleita', 'Elected'], eqp: ['Eleito', 'Eleita', 'Elected'], emed: ['Eleito', 'Eleita', 'Elected'], '2t': ['Foi ao 2º turno', 'Foi ao 2º turno', 'Went to the runoff'],
  sup: ['Suplente', 'Suplente', 'Alternate'], ne: ['Não eleito', 'Não eleita', 'Not elected'],
  neg: ['A Justiça Eleitoral não aceitou a candidatura', 'A Justiça Eleitoral não aceitou a candidatura', 'The Electoral Courts did not accept the candidacy'],
  nega: ['A Justiça Eleitoral negou a candidatura depois da eleição', 'A Justiça Eleitoral negou a candidatura depois da eleição', 'The Electoral Courts denied the candidacy after the election'],
  ren: ['A candidatura acabou antes da eleição', 'A candidatura acabou antes da eleição', 'The candidacy ended before the election'],
  rena: ['A candidatura acabou depois da eleição', 'A candidatura acabou depois da eleição', 'The candidacy ended after the election'],
  sub: ['Foi trocado por outra pessoa antes da eleição', 'Foi trocada por outra pessoa antes da eleição', 'Was replaced by someone else before the election'],
  cas: ['A candidatura foi cassada', 'A candidatura foi cassada', 'The candidacy was revoked'], inapto: ['A candidatura não valeu', 'A candidatura não valeu', 'The candidacy was not valid'],
  sr: ['O TSE não publica o resultado desta candidatura', 'O TSE não publica o resultado desta candidatura', 'The TSE does not publish the result of this candidacy'],
  sv: ['O TSE não registra o resultado do vice nesta eleição', 'O TSE não registra o resultado do vice nesta eleição', 'The TSE does not record the running mate’s result in this election'],
}
const CHAPA = /^(vp|vgov|vpref|s1|s2)$/
export const foiEleito = (x: Item) => /^e(qp|med)?$/.test(x.r ?? '')
export function resultadoT(x: Item, g?: string): string {
  const f = g === 'F'
  if (CHAPA.test(x.c ?? '') && x.ch?.n) {
    if (foiEleito(x)) return t(`${f ? 'Eleita' : 'Eleito'} na chapa de ${x.ch.n}`, `Elected on ${x.ch.n}’s ticket`)
    if (x.r === '2t') return t(`A chapa de ${x.ch.n} foi ao 2º turno`, `${x.ch.n}’s ticket went to the runoff`)
    if (x.r === 'ne') return t(`A chapa de ${x.ch.n} não foi eleita`, `${x.ch.n}’s ticket was not elected`)
  }
  const r = RES[x.r ?? '']?.[idioma.en ? 2 : f ? 1 : 0] ?? x.r ?? ''
  return x.t === 2 && /^(e|ne)$/.test(x.r ?? '') ? `${r} ${t('no 2º turno', 'in the runoff')}` : r
}
/** Explicação dos termos do TSE. A tela mostra cada uma só na primeira vez que aparece. */
export function explicaResultado(x: Item, exerceu: boolean): string | undefined {
  const e: Record<string, [string, string]> = {
    eqp: ['Pelas vagas que os votos do partido garantiram (quociente partidário).', 'Through the seats the party’s votes secured (party quota).'],
    emed: ['Numa das vagas que sobraram, que vão para os partidos com as maiores médias de votos.', 'In one of the leftover seats, which go to the parties with the highest vote averages.'],
    sup: exerceu ? ['Ficou como suplente e depois assumiu a vaga.', 'Was an alternate and later took the seat.'] : ['Ficou na fila: pode assumir se uma vaga abrir.', 'Next in line: can take office if a seat opens up.'],
    ren: ['O TSE registra renúncia, morte ou cassação, sem dizer qual.', 'The TSE records resignation, death or revocation, without saying which.'],
    rena: ['O TSE registra renúncia, morte ou cassação, sem dizer qual.', 'The TSE records resignation, death or revocation, without saying which.'],
    inapto: ['O TSE marca a candidatura como “inapta”: o registro foi negado, cancelado ou retirado.', 'The TSE marks the candidacy as “inapta” (not valid): the registration was denied, cancelled or withdrawn.'],
  }
  return e[x.r ?? ''] && t(...e[x.r ?? ''])
}

function abreItem(x: Bruto, ues: ArquivoTrajetoria['ues']): Item {
  if (!Array.isArray(x)) return x
  const [a, c, lugar, p, r, v, sq, extra] = x
  const l = String(lugar ?? '')
  return { k: 'c', a, c, p, r, v, sq, ...(/^\d+$/.test(l) ? { ue: l, uf: ues[l]?.[2] } : { uf: l || undefined }), ...extra }
}

const EXEC = /^(pres|vp|gov|vgov|pref|vpref)$/
const COM_TERMO = /^(pres|vp|gov|vgov|pref|vpref|ver|dest|ddist)$/
const legislatura = (l: number): [string, string] => {
  const a = 1987 + 4 * (l - 48)
  return [`${a}-02-01`, `${a + 4}-01-31`]
}
/** O período de cada cargo pela Constituição (posse em janeiro mudou a partir da eleição de 2022). */
function termo(c: string, a: number, x: Item): [string, string] {
  if (x.s) {
    let y = a
    while (/^(pref|vpref|ver)$/.test(c) ? y % 4 !== 0 : y % 4 !== 2) y++
    return [x.dt || `${a}-01-01`, `${y}-12-31`]
  }
  if (/^(pres|vp|gov|vgov)$/.test(c)) return [`${a + 1}-01-01`, a >= 2022 ? `${a + 5}-01-0${/^(pres|vp)$/.test(c) ? 5 : 6}` : `${a + 4}-12-31`]
  if (/^(dest|ddist)$/.test(c)) return [`${a + 1}-02-01`, `${a + 5}-01-31`]
  return [`${a + 1}-01-01`, `${a + 4}-12-31`]
}

type Base = { id: string; genero?: string; mandato?: Perfil['mandato'] }
function mandatosDe(p: Base, itens: Item[]): { lista: MandatoT[]; atual?: MandatoT } {
  const h = hoje()
  const pm = p.mandato
  const l: MandatoT[] = []
  for (const x of itens) {
    let d: Omit<MandatoT, 'it' | 'id'> | undefined
    if (x.m) {
      const m = x.m
      const sen = m.casa === 'senado'
      const r = m.leg ? legislatura(m.leg) : null
      const i = (m.dl && r ? r[0] : m.i) ?? r?.[0]
      if (!i) continue
      const f = m.f || null
      d = {
        c: sen ? 'sen' : 'dep', m, i, f, fr: sen ? [m.i ?? i, f ?? '9999-12-31'] : (r ?? [i, f ?? '9999-12-31']), como: m.como ?? (x.r === 'sup' ? 'suplente' : 'titular'),
        hoje: !!(x.hoje || m.hoje), andando: !f, fl: !f && r ? r[1] : null,
      }
    } else if (x.k === 'c' && x.c && x.a && !x.po && COM_TERMO.test(x.c) && (foiEleito(x) || (x.hoje && (x.r === 'sup' || x.ex)))) {
      const tm = termo(x.c, x.a, x)
      d = { c: x.c, i: tm[0], f: tm[1], fr: tm, aprox: true, hoje: !!x.hoje, como: x.r === 'sup' ? 'suplente' : 'titular' }
    } else if (x.k !== 'c' && x.i) {
      d = { c: x.k === 'stf' || x.k === 'min' ? x.k : (x.c ?? ''), i: x.i, f: null, hoje: !!x.hoje, como: 'titular', fr: [x.i, '9999-12-31'] }
    }
    if (!d) continue
    const md: MandatoT = { ...d, id: '', it: x, uf: x.uf, ue: x.ue, p: x.p, a: x.a }
    if (md.hoje) {
      if (pm?.inicio && md.c !== 'dep' && !md.m) {
        md.i = pm.inicio
        md.aprox = false
      }
      if (!md.f || md.aprox) md.f = pm?.fim || md.f
      md.andando = true
      md.fr = [md.fr[0], '9999-12-31']
    } else if (md.f && md.f >= h && !md.m) md.andando = true
    l.push(md)
  }
  l.sort((a, b) => b.i.localeCompare(a.i) || Number(b.hoje) - Number(a.hoje))
  const usados = new Set<string>()
  for (const md of l) {
    md.id = `${md.c}-${md.i.slice(0, 4)}`
    if (usados.has(md.id)) md.id = `${md.c}-${md.i}`
    usados.add(md.id)
  }
  const atual = l.find((x) => x.hoje)
  for (const md of l)
    if (md.hoje && md !== atual) {
      md.hoje = false
      md.andando = false
      if (atual && atual.i > md.i) md.f = atual.i
    }
  return { lista: l, atual }
}

export type Historia = { itens: Item[]; mandatos: MandatoT[]; atual?: MandatoT; futuro?: MandatoT; falta: number[]; arq?: ArquivoTrajetoria }
export function useHistoria(p?: Base | null): { h?: Historia; erro?: Error } {
  const { dado, erro } = useDados<ArquivoTrajetoria>(p ? `trajetoria/${balde(p.id)}.json` : null)
  const id = p?.id
  const inicio = p?.mandato?.inicio
  const h = useMemo<Historia | undefined>(() => {
    if (!dado || !p) return undefined
    const t = dado.pessoas[p.id]
    const itens = (t?.it ?? []).map((x) => abreItem(x, dado.ues))
    const { lista, atual } = mandatosDe(p, itens)
    // eleito em 2026: para quem já tem um cargo, o próximo mandato é uma opção a mais; para quem não tem, é a página de hoje
    const po = itens.find((x) => x.po && x.po > hoje())
    const novo = id?.startsWith('e26-')
    return {
      itens, mandatos: lista, atual, falta: (t?.falta ?? []).filter((a) => a <= 1996), arq: dado,
      futuro: po && { id: novo ? '' : `${po.c}-${po.po!.slice(0, 4)}`, futuro: true, c: po.c ?? '', uf: po.uf, ue: po.ue, it: po, i: po.po!, f: null, fr: [po.po!, '9999-12-31'], hoje: false, p: po.p, a: po.a },
    }
    // o perfil é o mesmo enquanto o id e o começo do mandato forem os mesmos
  }, [dado, id, inicio])
  return { h, erro }
}

export function lugarT(x: { ue?: string; uf?: string; c?: string; cid?: string }, arq?: ArquivoTrajetoria): { txt: string; ibge?: string } {
  if (/^(pres|vp|stf|min)$/.test(x.c ?? '')) return { txt: '' }
  const u = x.ue ? arq?.ues[x.ue] : x.cid ? Object.values(arq?.ues ?? {}).find((k) => k[0] === x.cid) : undefined
  if (u) return { txt: `${u[1]} (${u[2]})`, ibge: u[0] }
  return { txt: x.uf && x.uf !== 'BR' ? nomeUf(x.uf) : '' }
}
export function periodoT(md: MandatoT): string {
  const a = md.i.slice(0, 4)
  if (md.futuro) return t(`posse em ${dataLonga(md.i)}`, `takes office on ${dataLonga(md.i)}`)
  const f = md.f || md.fl
  if (!f) return t(`desde ${a}`, `since ${a}`)
  let b = Number(f.slice(0, 4))
  if (EXEC.test(md.c) && f.slice(5, 7) === '01' && b > Number(a)) b--
  if (String(b) === a) return md.aprox ? a : `${data(md.i)} ${t('a', 'to')} ${data(f)}`
  return t(`${a} a ${b}`, `${a}–${b}`)
}
/** O período das propostas contadas. Suplente que saiu e voltou na mesma legislatura: a conta é da legislatura inteira, e a frase diz isso. */
export function noPeriodo(md: MandatoT): string {
  const a = md.fr[0].slice(0, 4)
  if (md.c === 'dep' && a < md.i.slice(0, 4)) return t(` na legislatura de ${a} a ${Number(a) + 4}`, ` in the ${a}–${Number(a) + 4} legislature`)
  return t(` no mandato de ${periodoT(md)}`, ` in the ${periodoT(md)} term`)
}
export function cargoLugar(md: MandatoT, g?: string, arq?: ArquivoTrajetoria): string {
  const l = lugarT({ ...md.it, c: md.c, ue: md.ue, uf: md.uf }, arq).txt
  const min = md.c === 'min' ? (idioma.en && md.it.min_en) || md.it.min : ''
  return [cargoT(md.c, g), min || l].filter(Boolean).join(' · ')
}
export function rotuloT(md: MandatoT, g?: string, arq?: ArquivoTrajetoria): string {
  const a = Number(md.i.slice(0, 4))
  const b = a + (md.c === 'sen' ? 8 : EXEC.test(md.c) ? 3 : 4)
  if (md.futuro) return `${t(`${a} a ${b}`, `${a}–${b}`)} – ${cargoLugar(md, g, arq)}${t(' (vai começar)', ' (upcoming)')}`
  return `${periodoT(md)} – ${cargoLugar(md, g, arq)}${md.hoje ? t(' (atual)', ' (current)') : md.andando ? t(' (em curso)', ' (ongoing)') : ''}`
}

const REGIAO: Record<string, string> = {}
for (const [r, l] of Object.entries({ NORTE: 'AC AM AP PA RO RR TO', NORDESTE: 'AL BA CE MA PB PE PI RN SE', CENTROOESTE: 'DF GO MS MT', SUDESTE: 'ES MG RJ SP', SUL: 'PR RS SC' }))
  for (const uf of l.split(' ')) REGIAO[uf] = r

export function fontesMandato(m?: NaCasa): Fonte[] {
  if (m?.casa === 'camara')
    return [
      { veiculo: 'Câmara dos Deputados', titulo: `Dados Abertos: deputados da ${m.leg}ª legislatura`, url: `https://dadosabertos.camara.leg.br/api/v2/deputados?idLegislatura=${m.leg}&itens=100` },
      { veiculo: 'Câmara dos Deputados', titulo: 'Dados Abertos: proposições e autores, por ano', url: 'https://dadosabertos.camara.leg.br/swagger/api.html#staticfile' },
      { veiculo: 'Câmara dos Deputados', titulo: 'Página oficial', url: `https://www.camara.leg.br/deputados/${m.id}` },
    ]
  if (m?.casa === 'senado')
    return [
      { veiculo: 'Senado Federal', titulo: 'Dados Abertos: mandatos', url: `https://legis.senado.leg.br/dadosabertos/senador/${m.id}/mandatos.json` },
      { veiculo: 'Senado Federal', titulo: 'Dados Abertos: processos de sua autoria', url: `https://legis.senado.leg.br/dadosabertos/processo.json?codigoParlamentarAutor=${m.id}` },
      { veiculo: 'Senado Federal', titulo: 'Página oficial', url: `https://www25.senado.leg.br/web/senadores/senador/-/perfil/${m.id}` },
    ]
  return []
}
export function fontesItem(x: Item, arq?: ArquivoTrajetoria): Fonte[] {
  const l: Fonte[] = [...(x.fontes ?? [])]
  if (x.k === 'c' && x.a) {
    const ds = Number(x.ds) || (x.a % 2 ? x.a - 1 : x.a)
    const cab = arq?.tse?.[String(x.ds ?? ds)] ?? arq?.tse?.[String(ds)]
    const veiculo = 'TSE'
    l.push({ veiculo, titulo: `Dados Abertos: candidatos de ${x.ds ?? ds}`, url: `https://dadosabertos.tse.jus.br/dataset/candidatos-${x.ds ?? ds}`, data: cab?.data })
    if (x.v != null || x.ch?.v != null) l.push({ veiculo, titulo: `Dados Abertos: resultados de ${x.ds ?? ds}`, url: `https://dadosabertos.tse.jus.br/dataset/resultados-${x.ds ?? ds}`, data: cab?.data })
    if (x.sq && cab?.divulga) {
      const uf = x.uf && x.uf !== 'BR' ? x.uf : 'BR'
      l.push({ veiculo, titulo: `DivulgaCandContas: a candidatura de ${x.a}`, url: `https://divulgacandcontas.tse.jus.br/divulga/#/candidato/${uf === 'BR' ? 'BR' : REGIAO[uf]}/${uf}/${cab.divulga}/${x.sq}/${x.ds ?? ds}/${x.ue ?? uf}` })
    }
  }
  return [...l, ...fontesMandato(x.m)]
}
