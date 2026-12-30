import base from '@/legado/votos.json'
import { idioma, t } from './idioma'
import { norm, num } from './formato'
import type { Fonte, Placar, Votacao } from './tipos'

export type Casa = 'camara' | 'senado'
export const CATS = ['Sim', 'Não', 'Abstenção', 'Obstrução', 'Outro'] as const
export type Cat = (typeof CATS)[number]
export const TOTAL: Record<Casa, number> = { camara: 513, senado: 81 }
export const COR: Record<Cat, string> = {
  Sim: 'var(--voto-sim)', Não: 'var(--voto-nao)', Abstenção: 'var(--voto-abs)', Obstrução: 'var(--voto-obs)', Outro: 'var(--voto-outro)',
}
export const nomeVoto = (c: string) =>
  idioma.en ? ({ Sim: 'Yes', Não: 'No', Abstenção: 'Abstained', Obstrução: 'Obstruction', Outro: 'Other', Liberado: 'Free vote' } as Record<string, string>)[c] ?? c : c
export const catVoto = (v: string): Cat =>
  v === 'Sim' || v === 'Não' || v === 'Abstenção' ? v : /^(Obstrução|P-OD|OB)$/.test(v) ? 'Obstrução' : 'Outro'
export const casaCurta = (c: Casa) => (c === 'senado' ? t('Senado', 'Senate') : t('Câmara', 'Chamber'))
export const casaNome = (c: Casa) => (c === 'senado' ? t('Senado Federal', 'Federal Senate') : t('Câmara dos Deputados', 'Chamber of Deputies'))
export const chaveVer = (casa: Casa, chave: string) => `vot:${casa}:${chave.split(':').pop()}`

export function resultado(r?: string | null, desc?: string): { txt: string; tipo: 'sim' | 'nao' | 'outro' } {
  const n = norm(r)
  if (/^aprovad/.test(n)) return { txt: t('Aprovado', 'Approved'), tipo: 'sim' }
  if (/^rejeitad/.test(n)) return { txt: t('Rejeitado', 'Rejected'), tipo: 'nao' }
  if (!r && /^mantid[oa] o texto/i.test(desc ?? '')) return { txt: t('Texto mantido', 'Text kept'), tipo: 'sim' }
  if (!r && /^suprimid[oa] o texto/i.test(desc ?? '')) return { txt: t('Texto retirado', 'Text removed'), tipo: 'nao' }
  return { txt: r || t('Resultado não informado', 'Result not reported'), tipo: 'outro' }
}

type Categoria = { nome: string[]; explica: string[]; fontes: Fonte[] }
const CAT = base.categorias as Record<string, Categoria>
export const categoria = (c: string) => {
  const x = CAT[c] ?? CAT.outra
  return { nome: t(x.nome[0], x.nome[1]), explica: t(x.explica[0], x.explica[1]), fontes: x.fontes }
}
export const fontesQuorum = (casa: Casa) => ({ comum: base.fontes.maioria[casa] as Fonte[], complementar: base.fontes.plp as Fonte[], pec: base.fontes.pec as Fonte[] })
export const fontesNominal = base.fontes.nominal as Fonte[]
export const fontesOrientacao = base.fontes.orientacao as Fonte[]

const gente = (n: number, casa: Casa) =>
  casa === 'senado' ? t(n === 1 ? 'senador' : 'senadores', n === 1 ? 'senator' : 'senators') : t(n === 1 ? 'deputado' : 'deputados', n === 1 ? 'deputy' : 'deputies')

/** Quantos votos são precisos: mesmos textos e fontes do site atual (js/votacao.js). */
export function quorum(d: Votacao, casa: Casa): { txt: string; fontes: Fonte[] } | null {
  const q = d.quorum
  const n = q?.minimoSim ?? q?.presentes
  if (!q || n == null) return null
  const tot = TOTAL[casa]
  const conta = q.minimoSim ? ' ' + t(`Nesta votação, foram ${num(d.placar.Sim ?? 0)} votos “Sim”.`, `In this vote, there were ${num(d.placar.Sim ?? 0)} “Yes” votes.`) : ''
  if (q.regra === 'pec')
    return {
      txt: t(
        `Para mudar a Constituição (PEC), são precisos pelo menos ${num(n)} votos “Sim”: três quintos dos ${num(tot)} ${gente(tot, casa)}. E isso em dois turnos (duas votações) em cada Casa.`,
        `To change the Constitution (a PEC), at least ${num(n)} “Yes” votes are needed: three fifths of the ${num(tot)} ${gente(tot, casa)}. And that in two rounds (two votes) in each house.`,
      ) + conta,
      fontes: base.fontes.pec,
    }
  if (q.regra === 'plp')
    return {
      txt: t(
        `Um projeto de lei complementar precisa de pelo menos ${num(n)} votos “Sim”: mais da metade de todos os ${num(tot)} ${gente(tot, casa)} (a maioria absoluta).`,
        `A complementary law bill needs at least ${num(n)} “Yes” votes: more than half of all ${num(tot)} ${gente(tot, casa)} (an absolute majority).`,
      ) + conta,
      fontes: base.fontes.plp,
    }
  if (q.regra === 'urgencia155')
    return {
      txt: t(
        `Este tipo de pedido de urgência (art. 155 do Regimento da Câmara) precisa de pelo menos ${num(n)} votos “Sim”: mais da metade dos ${num(tot)} deputados.`,
        `This kind of urgency request (art. 155 of the Chamber's rules) needs at least ${num(n)} “Yes” votes: more than half of the ${num(tot)} deputies.`,
      ) + conta,
      fontes: base.fontes.urgencia155,
    }
  if (q.regra === 'maioria')
    return {
      txt: t(
        `Regra geral: ganha o lado com mais votos, desde que pelo menos ${num(n)} ${gente(n, casa)} (mais da metade) estejam presentes.`,
        `General rule: the side with more votes wins, as long as at least ${num(n)} ${gente(n, casa)} (more than half) are present.`,
      ) + conta,
      fontes: base.fontes.maioria[casa],
    }
  return null
}
export const partesPlacar = (p: Placar) => CATS.filter((c) => p[c]).map((c) => ({ cat: c, n: p[c] as number }))
