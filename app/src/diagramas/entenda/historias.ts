import { escola, onibus, posto, praca, rua } from '../modelosCidade'
import { casaCamara, congresso, constituicaoLivro, folhaLei, votantes } from '../modelosPoderes'
import { arvore, C, caixa, gente, PELE } from '../iso'
import * as E from './pecasEntenda'

/** O desenho parado de cada frase da história, na mesma ordem das frases. */
export type CenaParada = { svg(sinais: Record<string, number>): string; caixa: string }
const cena = (svg: CenaParada['svg'], topo = -36): CenaParada => ({ svg, caixa: `-39 ${topo - 3} 78 ${54 - topo}` })
const moeda = (x: number, y: number, z: number) => caixa(x, y, z, 4, 4, 1.4, C.ouro)
const iguais = () => [6, 16, 26].map((x, i) => gente(x + 3, 14, 0, [C.tijolo, C.azul, C.lilas][i], PELE[i], 1.5) + caixa(x, 24, 0, 6, 6, 6, C.ouro)).join('')
const direito = () => escola() + gente(21, 37, 0, C.tijolo, PELE[2], 0.8)
const bandeira = () => caixa(8, 8, 0, 24, 24, 8, C.folha) + caixa(12, 12, 8, 16, 16, 6, C.folha) + caixa(19, 19, 14, 2, 2, 36, C.branco) + '<path d="M1.500-28l19 5-19 7.500z" fill="#ffd84d"/>'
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
}
