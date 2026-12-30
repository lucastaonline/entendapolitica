import { camara, prefeitura } from '../modelosCidade'
import { casaCamara, casaSenado, congresso, constituicaoLivro, folhaLei, palacioEstado, palacioPlanalto, stf, tribunal, votantes } from '../modelosPoderes'
import * as E from './pecasEntenda'

type D = () => string
/** O desenho grande de um passo. O número é o ponto mais alto dele, para não sobrar vazio em cima. */
export type Cena = { svg: D; caixa: string }
const cena = (svg: D, topo: number): Cena => ({ svg, caixa: `-37 ${topo - 3} 74 ${51 - topo}` })
const andaresAltos = () => E.andares(23)

const POR_NOME: Record<string, Cena> = {
  plenario: cena(E.plenarioIso, -5), urna: cena(E.urna, -13), constituicao: cena(constituicaoLivro, -4), cofre: cena(E.cofre, -20), megafone: cena(E.megafone, -16), 'tres-poderes': cena(E.tresPoderes, -15), balanca: cena(E.balanca, -18),
  niveis: cena(andaresAltos, -63), palacio: cena(palacioPlanalto, -17), mapa: cena(E.mapaDobrado, -2), predio: cena(prefeitura, -31), congresso: cena(congresso, -33), lei: cena(folhaLei, 4), 'urna-boletim': cena(E.urnaBoletim, -33),
}
// parte-passo (a = trilha avançada): quando há um desenho que explica melhor que o genérico
const POR_PASSO: Record<string, Cena> = {
  '1-1': cena(E.roda, -5), '1-4': cena(votantes, -6), '2-1': cena(E.tresPoderes, -15),
  '3-4': cena(palacioPlanalto, -17), '3-5': cena(palacioEstado, -23), '3-6': cena(prefeitura, -31),
  '4-1': cena(E.pulpitos, -8), '4-9': cena(E.grupos, -3), '5-5': cena(E.plenarioIso, -5), '5-6': cena(congresso, -33), '5-8': cena(E.grupos, -3),
  '6-6': cena(palacioPlanalto, -17), '7-1': cena(votantes, -6), '7-2': cena(E.calendarios, -16), '7-3': cena(E.titulo, 1), '7-6': cena(E.doisTurnos, -4), '7-9': cena(E.brancoNulo, 0),
  '8-1': cena(E.balanca, -18), '8-2': cena(stf, -18), '8-5': cena(congresso, -33), '8-8': cena(E.cadeiraVazia, -5), '9-2': cena(E.titulo, 1),
  '10-4': cena(E.camadas, -69), '10-6': cena(E.boletim, -24),
  '8-9': cena(E.caixaAberta, -11), '10a-4': cena(E.lacre, 0), '10a-7': cena(E.chaves, -11), '10a-9': cena(E.urna, -13), '10a-11': cena(E.viagem, -11), '10a-12': cena(E.boletim, -24), '10a-13': cena(E.embaralhado, 1), '10a-17': cena(E.caixaAberta, -11),
}
export const cenaDoPasso = (chave: string, ilustracao?: string): Cena | undefined => POR_PASSO[chave] ?? (ilustracao ? POR_NOME[ilustracao] : undefined)
/** Para histórias, passos e perguntas da trilha técnica: um desenho só, ao lado do título. */
export const cenaDaLista: Record<string, Cena> = { '8-6': cena(E.degraus, -19), '9-7': cena(E.noticia, -20), '10a-8': cena(E.urna, -13), '10a-10': cena(votantes, -6), '10a-15': cena(E.boletim, -24) }

/** Prédios no lugar do ícone, quando o cartão fala de um lugar. */
const CARTOES: Record<string, (D | undefined)[]> = {
  '2-3': [congresso, palacioPlanalto, tribunal], '3-2': [palacioPlanalto, palacioEstado, prefeitura], '4-2': [palacioPlanalto, palacioEstado, prefeitura],
  '4-3': [casaSenado, casaCamara, E.plenarioIso, camara], '5-7': [congresso, E.plenarioIso, E.plenarioIso, camara], '6-3': [folhaLei, undefined, constituicaoLivro, undefined, E.plenarioIso, palacioPlanalto],
  '10a-2': [E.caixaAberta, undefined, undefined, E.lacre],
  '2-7': [palacioPlanalto, palacioEstado, prefeitura], '5-2': [casaCamara, casaSenado], '7-5': [E.doisTurnos, E.plenarioIso],
}
export const desenhoDoCartao = (chave: string, i: number) => CARTOES[chave]?.[i]
/** Os ministérios são pesados e só aparecem num passo: chegam à parte. */
export const MINISTERIOS_DO_PASSO = ['saude', 'educacao', 'fazenda', 'meio-ambiente-e-mudanca-do-clima', 'relacoes-exteriores']
export { andares } from './pecasEntenda'