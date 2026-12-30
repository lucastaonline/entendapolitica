import { constituicao } from '@/diagramas/pecas'
import { useDados } from './dados'
import { norm, num } from './formato'
import { cargoDeputado, cargoGovernador, cargoSenador, type Brasil } from './gente'
import { campo, idioma, t } from './idioma'
import type { Eleito, EleitosBr, EleitosUf, Fonte, Gente } from './tipos'

/** Quem foi eleito em 2026 e ainda vai tomar posse (dados/eleitos), no mesmo formato de quem está no cargo. */

/** Governador ou vice, em qualquer mandato, com os casos especiais: cargo vago, sem dado do TSE, quem assumiu no lugar de outro. */
export type Chefe = { p?: Gente; vice: boolean; vago: boolean; cargo: string; detalhe: string; notas: string[]; fontes: Fonte[] }
const CARGOS_EN: Record<string, string> = {
  presidente: 'president', 'vice-presidente': 'vice president', governador: 'governor', 'vice-governador': 'vice governor', senador: 'senator', 'deputado federal': 'federal deputy',
  'deputado estadual': 'state deputy', 'deputado distrital': 'district deputy', prefeito: 'mayor', 'vice-prefeito': 'vice mayor', vereador: 'city councilor',
}
const MASC: [RegExp, string][] = [[/^deputada (federal|estadual|distrital)$/, 'deputado $1'], [/^((?:vice-)?)governadora$/, '$1governador'], [/^senadora$/, 'senador'], [/^((?:vice-)?)prefeita$/, '$1prefeito'], [/^vereadora$/, 'vereador']]
export function cargoEn(cargo: string) {
  let k = norm(cargo)
  for (const [de, para] of MASC) k = k.replace(de, para)
  return CARGOS_EN[k] ?? cargo
}
export const minus = (s: string) => s.charAt(0).toLowerCase() + s.slice(1)
/** "deputado estadual (SP)", "vereadora em Porto Velho (RO)" */
function cargoLugar(c: { cargo: string; onde?: string }) {
  const cidade = /\(/.test(c.onde ?? '')
  const onde = !c.onde ? '' : cidade ? t(' em ', ' in ') + c.onde : ` (${c.onde})`
  return (idioma.en ? cargoEn(c.cargo) : minus(c.cargo)) + onde
}
/** De onde a pessoa vem: só a situação de hoje, sem adjetivo. */
function chegada(m: Eleito) {
  const f = m.genero === 'F'
  if (m.chegada === 'reeleicao') return f ? t('Reeleita', 'Re-elected') : t('Reeleito', 'Re-elected')
  if (m.chegada === 'troca' && m.atual) return t('Hoje: ', 'Today: ') + cargoLugar(m.atual)
  if (m.antes) return t('Era ', 'Was ') + cargoLugar(m.antes)
  return t('Sem cargo eletivo hoje', 'No elected office today')
}
export const votosTxt = (n?: number, chapa?: boolean) => (n == null ? '' : t(`${num(n)} ${n === 1 ? 'voto' : 'votos'}${chapa ? ' da chapa' : ''}`, `${num(n)} ${n === 1 ? 'vote' : 'votes'}${chapa ? ' for the ticket' : ''}`))
export const deEleito = (m: Eleito, cargo: string, nota = chegada(m)): Gente => ({ id: m.link || m.id, nome: m.nome, partido: m.partido, uf: m.uf, genero: m.genero, foto: m.foto, votos: m.votos, cargo, nota })

export const chefeEleito = (m: Eleito | undefined, vice: boolean): Chefe => ({
  p: m && deEleito(m, cargoGovernador(m.genero, vice)), vice, vago: false, cargo: cargoGovernador(m?.genero ?? 'M', vice),
  detalhe: m ? [votosTxt(m.votos, m.votosDaChapa), campo(m.situacao, m.situacao_en), chegada(m)].filter(Boolean).join(' · ') : '', notas: [], fontes: [],
})

export const fonteMandatos = () => constituicao('arts. 27, 28, 46 e 56', 'mandatos, suplentes e posse', 'terms, alternates and taking office')

/** Os dois eleitos em 2026 e quem continua desde 2022. Se quem continua foi eleito para outro cargo, entra o 1º suplente. */
export function senadores2027(s: NonNullable<EleitosUf['senado']>): Gente[] {
  const fim = s.fim?.slice(0, 4) ?? String(+s.posse.slice(0, 4) + 8)
  const eleitos = s.eleitos.map((x) => deEleito(x, cargoSenador(x.genero), [votosTxt(x.votos), chegada(x), `${t('mandato até', 'term until')} ${fim}`].filter(Boolean).join(' · ')))
  const ficam = s.continuam.map((x): Gente => {
    const ate = t(`Continua até ${x.fimMandato.slice(0, 4)}`, `Stays until ${x.fimMandato.slice(0, 4)}`)
    if (x.eleito2026 && x.assume)
      return {
        nome: x.assume.nome, partido: x.assume.partido, genero: x.assume.genero, foto: x.assume.foto, uf: x.uf, url: x.assume.tse, cargo: cargoSenador(x.assume.genero),
        nota: `${t(`Era o 1º suplente (partido de 2022). Assume a vaga de ${x.nome}`, `Was the 1st alternate (party in 2022). Takes the seat of ${x.nome}`)} · ${ate}`,
      }
    const outro = x.eleito2026 ? ' · ' + t(`eleit${x.genero === 'F' ? 'a' : 'o'} ${minus(x.eleito2026.cargo)} em 2026`, `elected ${cargoEn(x.eleito2026.cargo)} in 2026`) : ''
    return { ...x, id: x.link || x.id, cargo: cargoSenador(x.genero), nota: ate + outro }
  })
  return [...eleitos, ...ficam].sort((a, b) => norm(a.nome).localeCompare(norm(b.nome)))
}

/** O Brasil do próximo mandato. Cada parte some do arquivo dos eleitos quando eles tomam posse. */
export function useBrasilEleito(d: Brasil): Brasil & { acabou: boolean } {
  const { dado: e, erro } = useDados<EleitosBr>(d.quando === 'futuro' ? 'eleitos/BR.json' : null)
  if (d.quando !== 'futuro') return { ...d, acabou: false }
  const base = { fontes: [], erro: erro?.message === '404' ? undefined : erro }
  if (!e) return { ...d, governo: base, senado: base, camara: base, acabou: erro?.message === '404' }
  const fontes = [e.fontes.candidaturas, e.fontes.resultados, ...(e.fontes.posse ?? [])].filter((x): x is Fonte => !!x)
  const comum = { atualizado: e.atualizado, fontes: [...fontes, fonteMandatos()] }
  const pres = (m: Eleito | undefined, cargo: string) => (m ? [deEleito(m, cargo, [votosTxt(m.votos, m.votosDaChapa), campo(m.situacao, m.situacao_en), chegada(m)].filter(Boolean).join(' · '))] : [])
  const p = e.presidencia
  return {
    ...d, eleitos: e, acabou: false,
    governo: {
      ...comum, conta: e.contas?.presidencia, posse: p?.posse ?? e.posses?.presidente,
      lista: p && [...pres(p.presidente, p.presidente?.genero === 'F' ? t('Presidenta', 'President') : t('Presidente', 'President')), ...pres(p.vice, t('Vice-presidente', 'Vice President'))],
    },
    senado: { ...comum, fontes: [...(e.senado?.fontes ?? fontes), fonteMandatos()], conta: e.contas?.senado, posse: e.senado?.posse, total: 81, lista: e.senado && senadores2027(e.senado) },
    camara: { ...comum, conta: e.contas?.camara, posse: e.camara?.posse, total: e.camara?.vagas, lista: e.camara?.membros.map((x) => deEleito(x, cargoDeputado(x.genero))) },
  }
}
