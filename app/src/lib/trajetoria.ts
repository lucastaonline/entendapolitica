import { useDados } from './dados'
import { idioma, t } from './idioma'
import { data, nomeUf } from './formato'
import type { Fonte } from './tipos'

type Extra = {
  hoje?: boolean; m?: { casa: string; id: string | number; i?: string; f?: string; fez?: { prop?: number; autor?: number; lei?: number } }
  t?: number; ch?: { n: string; v?: number }; n?: string; ds?: string; fontes?: Fonte[]
}
type Item = [number, string, string | number | null, string, string, number | null, string, Extra?]
/** O que não é eleição: posse no STF ou num ministério, quem assumiu o lugar de outro (a) e mandato sem candidatura no TSE (m). */
type Cargo = { k: 'stf' | 'min' | 'a' | 'm'; c?: string; uf?: string; cid?: string; i?: string; hoje?: number; txt?: string; txt_en?: string; min?: string; min_en?: string; m?: Extra['m']; fontes?: Fonte[] }
type Arquivo = { ues: Record<string, [string, string, string]>; pessoas: Record<string, { it: (Item | Cargo)[] } | undefined> }

/** Mesmo sorteio de arquivo do site atual (FNV-1a de 32 bits do id, 256 arquivos). */
function balde(id: string) {
  let h = 0x811c9dc5
  for (let i = 0; i < id.length; i++) h = Math.imul(h ^ (id.charCodeAt(i) & 0xff), 0x01000193) >>> 0
  return (h % 256).toString(16).padStart(2, '0')
}
const CARGO: Record<string, [string, string, string]> = {
  pres: ['Presidente', 'Presidente', 'President'], vp: ['Vice-presidente', 'Vice-presidente', 'Vice President'],
  gov: ['Governador', 'Governadora', 'Governor'], vgov: ['Vice-governador', 'Vice-governadora', 'Vice Governor'],
  sen: ['Senador', 'Senadora', 'Senator'], s1: ['1º suplente de senador', '1ª suplente de senador', '1st alternate senator'], s2: ['2º suplente de senador', '2ª suplente de senador', '2nd alternate senator'],
  dep: ['Deputado federal', 'Deputada federal', 'Federal Deputy'], dest: ['Deputado estadual', 'Deputada estadual', 'State Deputy'], ddist: ['Deputado distrital', 'Deputada distrital', 'District Deputy'],
  pref: ['Prefeito', 'Prefeita', 'Mayor'], vpref: ['Vice-prefeito', 'Vice-prefeita', 'Vice Mayor'], ver: ['Vereador', 'Vereadora', 'City Councilor'],
}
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
export type Passo = {
  chave: string; ano: number; cargo: string; lugar: string; partido: string; resultado: string; eleito: boolean; votos?: number
  hoje: boolean; texto?: string; feitos?: { prop?: number; lei?: number }; fontes: Fonte[]
}
function fontesMandato(m: Extra['m']): Fonte[] {
  if (m?.casa === 'camara') return [{ veiculo: 'Câmara dos Deputados', titulo: t('Página oficial', 'Official page'), url: `https://www.camara.leg.br/deputados/${m.id}` }]
  if (m?.casa === 'senado') return [{ veiculo: 'Senado Federal', titulo: t('Página oficial', 'Official page'), url: `https://www25.senado.leg.br/web/senadores/senador/-/perfil/${m.id}` }]
  return []
}
function passoCargo(x: Cargo, i: number, k: 0 | 1 | 2, ues: Arquivo['ues']): Passo {
  const inicio = x.i ?? x.m?.i
  const cidade = x.cid && Object.values(ues).find((u) => u[0] === x.cid)
  const ministro = ['Ministro', 'Ministra', 'Minister'][k]
  const quando = inicio ? ` ${t('em', 'on')} ${data(inicio)}` : ''
  return {
    chave: `${x.k}-${inicio}-${i}`, ano: Number(inicio?.slice(0, 4)) || 0, partido: '', eleito: true, hoje: !!x.hoje, feitos: x.m?.fez,
    cargo: x.k === 'stf' ? t(`${ministro} do STF`, 'Supreme Court Justice') : x.k === 'min' ? ministro : (CARGO[x.c ?? '']?.[k] ?? x.c ?? ''),
    lugar: x.k === 'min' ? ((idioma.en && x.min_en) || x.min || '') : cidade ? `${cidade[1]} (${cidade[2]})` : x.uf && x.uf !== 'BR' ? nomeUf(x.uf) : '',
    resultado: x.k === 'm'
      ? t('Exerceu o mandato', 'Served in office') + (inicio ? `: ${data(inicio)}${x.m?.f ? ` – ${data(x.m.f)}` : ''}` : '')
      : x.k === 'stf' ? t('Tomou posse', 'Sworn in') + quando : t('Assumiu o cargo', 'Took office') + quando,
    texto: x.k === 'stf' ? t('Ministros do STF não são eleitos: o presidente da República indica e o Senado aprova.', 'Supreme Court justices are not elected: the President nominates and the Senate approves.')
      : x.k === 'min' ? t('Ministros não são eleitos: o presidente da República escolhe.', 'Ministers are not elected: the President chooses them.')
      : (idioma.en && x.txt_en) || x.txt,
    fontes: [...(x.fontes ?? []), ...fontesMandato(x.m)],
  }
}
export function useTrajetoria(id: string, genero?: string): { passos?: Passo[]; erro?: Error } {
  const { dado, erro } = useDados<Arquivo>(`trajetoria/${balde(id)}.json`)
  if (!dado) return { erro }
  const k = idioma.en ? 2 : genero === 'F' ? 1 : 0
  const passos = (dado.pessoas[id]?.it ?? []).map((x, i): Passo => {
    if (!Array.isArray(x)) return passoCargo(x, i, k, dado.ues)
    const [ano, cg, onde, partido, res, votos, , ex] = x
    const cidade = /^\d+$/.test(String(onde ?? '')) ? dado.ues[String(onde)] : null
    const m = ex?.m
    const fontes: Fonte[] = [{ veiculo: 'TSE', titulo: t(`Dados Abertos: candidatos de ${ano}`, `Open Data: ${ano} candidates`), url: `https://dadosabertos.tse.jus.br/dataset/candidatos-${ano}` }]
    fontes.push(...fontesMandato(m))
    return {
      chave: `${ano}-${cg}-${i}`, ano, partido, cargo: CARGO[cg]?.[k] ?? cg,
      lugar: cidade ? `${cidade[1]} (${cidade[2]})` : onde && onde !== 'BR' ? nomeUf(String(onde)) : '',
      resultado: RES[res]?.[k] ?? res, eleito: /^e/.test(res), votos: votos ?? undefined, hoje: !!ex?.hoje, feitos: m?.fez, fontes: ex?.fontes?.length ? ex.fontes : fontes,
    }
  })
  return { passos: passos.sort((a, b) => b.ano - a.ano) }
}
