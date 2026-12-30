import { idioma, t } from './idioma'

const loc = () => (idioma.en ? 'en-US' : 'pt-BR')
/** "1 voto", "2.450 votos": o número com a palavra certa, nas duas línguas. */
export const quantos = (n: number, um: string, varios: string, one: string, many: string) => `${num(n)} ${n === 1 ? t(um, one) : t(varios, many)}`
export const num = (n: number) => n.toLocaleString(loc())
export const dinheiro = (n: number) =>
  n.toLocaleString(loc(), { style: 'currency', currency: 'BRL' }).replace(/\u00a0/g, ' ')

export function dinheiroCurto(n: number): string {
  const a = Math.abs(n)
  const s = n < 0 ? '-' : ''
  const f = (v: number) => v.toLocaleString(loc(), { maximumFractionDigits: 1 })
  if (a >= 1e9) return s + t(`R$ ${f(a / 1e9)} ${Math.round(a / 1e8) < 20 ? 'bilhão' : 'bilhões'}`, `R$${f(a / 1e9)} billion`)
  if (a >= 1e6) return s + t(`R$ ${f(a / 1e6)} ${Math.round(a / 1e5) < 20 ? 'milhão' : 'milhões'}`, `R$${f(a / 1e6)} million`)
  if (a >= 1e4) return s + t(`R$ ${Math.round(a / 1e3)} mil`, `R$${Math.round(a / 1e3)} thousand`)
  return dinheiro(n)
}

const MESES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro']
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
const partes = (iso: string) => iso.slice(0, 10).split('-').map(Number)

export function data(iso?: string | null): string {
  if (!iso) return ''
  const [a, m, d] = partes(iso)
  if (!d) return m ? `${idioma.en ? MONTHS[m - 1] : MESES[m - 1]} ${idioma.en ? '' : 'de '}${a}` : String(a)
  return idioma.en ? `${MONTHS[m - 1].slice(0, 3)} ${d}, ${a}` : `${String(d).padStart(2, '0')}/${String(m).padStart(2, '0')}/${a}`
}
export function dataLonga(iso?: string | null): string {
  if (!iso) return ''
  const [a, m, d] = partes(iso)
  if (!d) return data(iso)
  return idioma.en ? `${MONTHS[m - 1]} ${d}, ${a}` : `${d === 1 ? '1º' : d} de ${MESES[m - 1]} de ${a}`
}
export function hora(h?: string | null): string {
  const m = /^(\d{2}):(\d{2})/.exec(h || '')
  if (!m) return ''
  return idioma.en ? `${+m[1] % 12 || 12}:${m[2]} ${+m[1] < 12 ? 'AM' : 'PM'}` : `${+m[1]}h${m[2]}`
}
export const norm = (s?: string | null) =>
  String(s ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
export const alfabetica = <T extends { nome: string }>(l: T[]) =>
  l.slice().sort((a, b) => norm(a.nome).localeCompare(norm(b.nome)))
export const partido = (p?: string | null) => (!p ? '' : /^sem partido$/i.test(p) ? t('Sem partido', 'No party') : p)

/** Hoje no fuso de Brasília (UTC-3). */
export const hoje = () => new Date(Date.now() - 3 * 3600e3).toISOString().slice(0, 10)
export function idade(nasc?: string | null, quando = hoje()) {
  if (!nasc) return null
  const [a, m, d] = partes(quando)
  const [A, M, D] = partes(nasc)
  return a - A - (m < M || (m === M && d < D) ? 1 : 0)
}

export const UFS: Record<string, string> = {
  AC: 'Acre', AL: 'Alagoas', AP: 'Amapá', AM: 'Amazonas', BA: 'Bahia', CE: 'Ceará', DF: 'Distrito Federal', ES: 'Espírito Santo',
  GO: 'Goiás', MA: 'Maranhão', MT: 'Mato Grosso', MS: 'Mato Grosso do Sul', MG: 'Minas Gerais', PA: 'Pará', PB: 'Paraíba', PR: 'Paraná',
  PE: 'Pernambuco', PI: 'Piauí', RJ: 'Rio de Janeiro', RN: 'Rio Grande do Norte', RS: 'Rio Grande do Sul', RO: 'Rondônia', RR: 'Roraima',
  SC: 'Santa Catarina', SP: 'São Paulo', SE: 'Sergipe', TO: 'Tocantins',
}
export const nomeUf = (uf?: string | null) => (!uf ? '' : idioma.en && uf === 'DF' ? 'Federal District' : UFS[uf] || uf)
const UF_IBGE: Record<string, string> = {
  11: 'RO', 12: 'AC', 13: 'AM', 14: 'RR', 15: 'PA', 16: 'AP', 17: 'TO', 21: 'MA', 22: 'PI', 23: 'CE', 24: 'RN', 25: 'PB', 26: 'PE', 27: 'AL', 28: 'SE', 29: 'BA',
  31: 'MG', 32: 'ES', 33: 'RJ', 35: 'SP', 41: 'PR', 42: 'SC', 43: 'RS', 50: 'MS', 51: 'MT', 52: 'GO', 53: 'DF',
}
export const ufDoIbge = (ibge: string) => UF_IBGE[ibge.slice(0, 2)]
export const maiuscula = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)
export const corta = (s: string, n: number) => (s.length > n ? s.slice(0, n - 10).replace(/\s+\S*$/, '') + '…' : s)

/** "no Acre", "na Bahia", "em Alagoas"; "do Acre", "da Bahia", "de Alagoas". */
export const noEstado = (uf: string) => (idioma.en ? (uf === 'DF' ? 'in the ' : 'in ') : /^(AL|GO|MG|MT|MS|PE|RO|RR|SC|SP|SE)$/.test(uf) ? 'em ' : /^(BA|PB)$/.test(uf) ? 'na ' : 'no ') + nomeUf(uf)
export const doEstado = (uf: string) => (idioma.en ? noEstado(uf).replace(/^in/, 'of') : noEstado(uf).replace(/^(no|na|em) /, (m) => ({ 'no ': 'do ', 'na ': 'da ', 'em ': 'de ' })[m]!))
/** "O Acre", "A Bahia", "Alagoas": o estado como quem faz a ação da frase. */
export const oEstado = (uf: string) => (idioma.en ? (uf === 'DF' ? 'The ' : '') : noEstado(uf).replace(/^(no|na|em) .*/s, (_, a: string) => ({ no: 'O ', na: 'A ', em: '' })[a]!)) + nomeUf(uf)
/** A véspera: os mandatos trazem o dia em que o seguinte começa. */
export const diaAntes = (d: string) => new Date(Date.parse(d + 'T12:00:00Z') - 864e5).toISOString().slice(0, 10)
