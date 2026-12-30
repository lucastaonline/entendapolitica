import { camara, escola, onibus, posto, praca, prefeitura, rua } from '../modelosCidade'
import { cadeira, casaCamara, casaSenado, congresso, constituicaoLivro, folhaLei, palacioEstado, palacioPlanalto, stf, tribunal, votantes } from '../modelosPoderes'
import { arvore, C, caixa, gente, lin, PELE, t } from '../iso'
import * as E from './pecasEntenda'

/** O desenho parado de cada frase da história, na mesma ordem das frases. */
export type CenaParada = { svg(sinais: Record<string, number>): string; caixa: string }
const cena = (svg: CenaParada['svg'], topo = -36): CenaParada => ({ svg, caixa: `-39 ${topo - 3} 78 ${54 - topo}` })
const moeda = (x: number, y: number, z: number) => caixa(x, y, z, 4, 4, 1.4, C.ouro)
const iguais = () => [6, 16, 26].map((x, i) => gente(x + 3, 14, 0, [C.tijolo, C.azul, C.lilas][i], PELE[i], 1.5) + caixa(x, 24, 0, 6, 6, 6, C.ouro)).join('')
const direito = () => escola() + gente(21, 37, 0, C.tijolo, PELE[2], 0.8)
const bandeira = () => caixa(8, 8, 0, 24, 24, 8, C.folha) + caixa(12, 12, 8, 16, 16, 6, C.folha) + caixa(19, 19, 14, 2, 2, 36, C.branco) + '<path d="M1.500-28l19 5-19 7.500z" fill="#ffd84d"/>'
/** Sinal em cima do papel: vale ou não vale. */
const sinal = (x: number, y: number, sim: boolean) => caixa(x - 8, y - 8, 4, 16, 16, 3, sim ? C.folha : C.tijolo) + lin(sim ? [[x - 5, y, 7.1], [x - 1, y + 4, 7.1], [x + 5, y - 5, 7.1]] : [[x - 5, y - 5, 7.1], [x + 5, y + 5, 7.1]], '#fff', 3) + (sim ? '' : lin([[x + 5, y - 5, 7.1], [x - 5, y + 5, 7.1]], '#fff', 3))
const quadra = () => t(1, 5, 38, 28, 0.1, C.folha[0]) + lin([[3, 7, 0.2], [37, 7, 0.2], [37, 31, 0.2], [3, 31, 0.2], [3, 7, 0.2]], '#fff', 1) + lin([[20, 7, 0.2], [20, 31, 0.2]], '#fff', 1) + [3, 37].map((x) => lin([[x, 15, 0], [x, 15, 7], [x, 23, 7], [x, 23, 0]], '#fff', 1.4)).join('') + gente(11, 24, 0, C.tijolo, PELE[2], 0.9) + gente(28, 14, 0, C.azul, PELE[4], 0.9)
const parque = () => praca() + arvore(20, 34, 0, 0.7)

export const CENAS_PARADAS: Record<number, CenaParada[]> = {
  1: [
    cena(E.roda, -5),
    cena(E.grupos, -3), cena(votantes, -6), cena(E.plenarioIso, -5),
    cena(escola, -17), cena(onibus, -12), cena(posto, -17), cena(parque, -12), cena(rua, -22),
    cena(E.urna, -13), cena(E.plenarioIso, -5), cena(E.calendarios, -16), cena(votantes, -6),
    cena(constituicaoLivro, -4), cena(folhaLei, 4), cena(congresso, -33),
    cena(E.cofre, -20), cena(() => posto() + moeda(4, 33, 0) + moeda(24, 34, 0) + moeda(32, 33, 0), -17), cena(casaCamara, -30),
    cena(direito, -17), cena(E.urna, -13),
    cena(E.megafone, -16), cena(iguais, -14),
    cena((s) => (s.q9 > 0 ? votantes() : E.roda()), -6), cena((s) => (s.q10 > 0 ? escola() + moeda(3, 33, 0) + moeda(11, 34, 0) + moeda(24, 34, 0) : E.cofre()), -20),
    cena(bandeira, -31),
  ],
  2: [
    cena(E.tresPoderes, -20), cena(E.tresPoderes, -20),
    cena(() => cadeira(C.ouro) + gente(20, 20, 9, C.tijolo, PELE[1], 1.2), -18), cena(E.pulpitos, -14), cena(E.balanca, -16), cena(constituicaoLivro, -4),
    cena(congresso, -33), cena(() => escola() + gente(8, 37, 0, C.marinho, PELE[2], 0.8), -17), cena(tribunal, -30),
    cena(() => folhaLei() + gente(4, 37, 0, C.tijolo, PELE[1], 0.8) + gente(37, 34, 0, C.azul, PELE[3], 0.8), 0), cena(quadra, 2), cena(() => quadra() + gente(20, 20, 0, C.grafite, PELE[1], 1.2), -2), cena(() => quadra() + [6, 14, 22, 30].map((x, i) => gente(x + 1, 16 + (i % 2) * 8, 0, C.tijolo, PELE[i], 1)).join(''), -2), cena(E.tresPoderes, -20),
    cena(() => folhaLei() + sinal(20, 20, false), -4), cena(() => folhaLei() + sinal(20, 20, true), -4), cena(() => constituicaoLivro() + sinal(20, 20, false), -8), cena(casaSenado, -26), cena(() => cadeira(C.marinho), -18), cena(E.cadeiraVazia, -14),
    cena(palacioPlanalto, -28), cena(congresso, -33), cena(stf, -30), cena(congresso, -33),
    cena(E.tresPoderes, -20), cena(palacioEstado, -40), cena(prefeitura, -30),
    cena((s) => (s.q7 > 0 ? congresso() : E.tresPoderes()), -33), cena((s) => (s.q8 > 0 ? stf() : folhaLei()), -30), cena((s) => (s.q9 > 0 ? prefeitura() : camara()), -30),
    cena(bandeira, -31),
  ],
}
