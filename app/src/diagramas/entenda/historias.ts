import { camara, escola, lixo, onibus, policia, posto, praca, prefeitura, rua } from '../modelosCidade'
import { cadeira, casaCamara, casaSenado, congresso, constituicaoLivro, folhaLei, palacioEstado, palacioPlanalto, stf, tribunal, votantes } from '../modelosPoderes'
import { arvore, C, caixa, cil, type Cor, gente, lin, PELE, t } from '../iso'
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
/** Torres de votos, lado a lado; a primeira da lista fica à esquerda. */
const torres = (...l: [alto: number, cor: Cor][]) => l.map(([h, cor], i) => caixa(4 + i * (34 / l.length), 15, 0, 24 / l.length, 12, h, cor)).join('')
const P4 = [C.azul, C.ouro, C.lilas, C.madeira]
/** Fileira de cadeiras: a cor é a do partido que ficou com ela; sem cor, está vazia. */
const cadeiras = (l: ((typeof C)['azul'] | undefined)[]) => l.map((cor, i) => E.mini(cadeira(cor ?? C.branco), 1 + (i % 5) * 7.4, i < 5 ? 4 : 20, 0, 0.42)).join('')
const confirma = (cor: Cor) => caixa(4, 12, 0, 32, 16, 5, C.grafite) + caixa(8, 15, 5, 11, 10, 3, cor) + caixa(22, 15, 5, 11, 10, 3, C.folha)
/** Mesa redonda com gente em volta. */
const roda6 = () => [[20, 5], [33, 12], [7, 12]].map(([x, y], i) => gente(x, y, 0, P4[i], PELE[i], 1)).join('') + cil(20, 20, 0, 9, 5, C.madeira) + [[7, 27], [20, 35], [33, 27]].map(([x, y], i) => gente(x, y, 0, [C.tijolo, C.folha, C.marinho][i], PELE[i + 1], 1)).join('')
/** Três terços de um painel; os cheios são os votos que é preciso ter. */
const tercos = (cheios: number) => [0, 1, 2].map((i) => caixa(3 + i * 12, 14, 0, 10, 8, 26, i < cheios ? C.azul : C.branco)).join('')
const dupla = (a: Cor, b: Cor) => gente(11, 24, 0, a, PELE[1], 1.7) + gente(29, 14, 0, b, PELE[3], 1.7)
/** Caminho de passos no chão, com alguém em um deles. */
const caminho = (onde: number) => [0, 1, 2, 3].map((i) => caixa(3 + i * 9, 16, 0, 7, 8, 2, i < 3 ? C.branco : C.ouro) + (i === onde ? gente(6.5 + i * 9, 20, 2, C.tijolo, PELE[1], 1.1) : '')).join('')
const tela = () => caixa(16, 18, 0, 8, 6, 5, C.grafite) + caixa(4, 18, 5, 32, 3, 22, C.marinho) + caixa(7, 21, 9, 5, 0.6, 10, C.azul) + caixa(15, 21, 9, 5, 0.6, 15, C.ouro) + caixa(23, 21, 9, 5, 0.6, 8, C.lilas)
const aparelho = () => caixa(12, 16, 0, 16, 4, 28, C.marinho) + caixa(13.6, 20, 3, 12.8, 0.5, 22, C.branco)
const parque = () => praca() + arvore(20, 34, 0, 0.7)
const predio3 = () => E.andares()
/** O Distrito Federal: um só palácio, sem cidades em volta. */
const distrito = () => caixa(2, 2, 0, 36, 36, 3, C.ouro) + E.mini(palacioEstado(), 7, 7, 3, 0.62)
const comGrades = () => caixa(6, 6, 0, 28, 20, 15, C.areia) + caixa(5, 5, 15, 30, 22, 2, C.madeira) + [11, 16, 21, 26].map((x) => lin([[x, 26.2, 4], [x, 26.2, 12]], '#33415c', 1.6)).join('') + lin([[9, 26.2, 12], [28, 26.2, 12]], '#33415c', 1.6)
const passaporte = () => caixa(8, 14, 0, 24, 16, 4, C.marinho) + caixa(17, 19, 4, 6, 6, 1, C.ouro) + gente(35, 34, 0, C.tijolo, PELE[0], 0.8)
const aposentados = () => [[9, 25], [25, 9]].map(([x, y], i) => gente(x, y, 0, [C.lilas, C.folha][i], PELE[i * 2], 1.5) + moeda(x + 4, y + 7, 0) + moeda(x + 4, y + 7, 1.4)).join('')
const dinheiro = () => caixa(5, 7, 0, 22, 18, 13, C.cinza) + caixa(8, 10, 13, 8, 10, 4, C.azul) + moeda(29, 12, 0) + moeda(30, 20, 0) + moeda(29, 28, 0) + moeda(18, 30, 0)
const tropa = () => bandeira() + [C.folha, C.marinho, C.azul].map((c, i) => gente(6 + i * 14, 37, 0, c, PELE[i], 0.9)).join('')
const visita = () => caixa(4, 8, 0, 14, 14, 14, C.azul) + caixa(24, 8, 0, 14, 14, 14, C.tijolo) + gente(16, 32, 0, C.azul, PELE[1], 1.1) + gente(25, 32, 0, C.tijolo, PELE[2], 1.1)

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
  3: [
    cena(predio3, -34), cena(predio3, -34),
    cena(predio3, -34), cena(congresso, -33), cena(palacioEstado, -40), cena(prefeitura, -30), cena(E.mapaDobrado, -8),
    cena(E.mapaDobrado, -8), cena(prefeitura, -30), cena(E.grupos, -3),
    cena(dinheiro, -12), cena(tropa, -31), cena(visita, -8), cena(passaporte, 0), cena(aposentados, -6),
    cena(policia, -8), cena(() => escola() + gente(17, 37, 0, C.marinho, PELE[2], 1), -17), cena(posto, -17), cena(comGrades, -12),
    cena(direito, -17), cena(posto, -17), cena(lixo, -14), cena(onibus, -12), cena(rua, -22),
    cena(predio3, -34),
    cena(distrito, -32), cena(E.cadeiraVazia, -14), cena(E.urna, -13), cena(E.plenarioIso, -5), cena(congresso, -33),
    cena((s) => (s.q9 > 0 ? prefeitura() : rua()), -30), cena((s) => (s.q10 > 0 ? E.cadeiraVazia() : prefeitura()), -32),
    cena(bandeira, -31),
  ],
  7: [
    cena(E.urna, -13), cena(votantes, -6),
    cena(palacioPlanalto, -28), cena(prefeitura, -30), cena(E.calendarios, -16), cena(E.doisTurnos, -4),
    cena(E.titulo, 1), cena(votantes, -6), cena(E.grupos, -3), cena(() => folhaLei() + moeda(3, 34, 0), 0),
    cena(E.urna, -13), cena(E.urna, -13), cena(E.urnaBoletim, -33), cena(E.boletim, -24), cena(E.urna, -13),
    cena(() => torres([30, C.azul], [20, C.ouro], [14, C.lilas]), -26), cena(() => cadeiras([C.azul, C.azul, C.azul, C.azul, C.ouro, C.ouro, C.ouro, C.lilas]), -14), cena(() => cadeira(C.azul) + gente(20, 20, 9, C.tijolo, PELE[1], 1.2), -18),
    cena(palacioEstado, -40), cena(() => torres([30, C.azul], [18, C.ouro]), -26), cena(E.doisTurnos, -4),
    cena(() => torres([42, P4[0]], [27, P4[1]], [19, P4[2]], [12, P4[3]]), -38), cena(() => cadeiras([P4[0], P4[0], P4[0], P4[0], P4[1], P4[1], P4[2], P4[3], undefined, undefined]), -14), cena(() => cadeiras([P4[0], P4[0], P4[0], P4[0], P4[1], P4[1], P4[2], P4[3], P4[2], P4[1]]), -14), cena(() => torres([32, P4[0]], [24, P4[1]], [16, P4[2]], [8, P4[3]]), -28),
    cena(E.grupos, -3), cena(E.grupos, -3), cena(tribunal, -30), cena(() => folhaLei() + sinal(20, 20, false), -4), cena(E.megafone, -16),
    cena(() => confirma(C.branco), 0), cena(() => confirma(C.cinza), 0), cena(E.brancoNulo, 0), cena(() => torres([24, C.azul], [14, C.ouro]) + sinal(8, 33, true), -20),
    cena((s) => (s.q10 > 0 ? torres([24, C.azul], [14, C.ouro]) + sinal(8, 33, true) : E.brancoNulo()), -20),
    cena(bandeira, -31),
  ],
  8: [
    cena(quadra, 2), cena(E.balanca, -18),
    cena(tribunal, -30), cena(stf, -30), cena(() => cadeira(C.azul) + gente(20, 20, 9, C.marinho, PELE[1], 1.2), -18), cena(tribunal, -30),
    cena(E.megafone, -16), cena(() => dupla(C.marinho, C.tijolo), -14), cena(E.cofre, -20), cena(policia, -14), cena(palacioPlanalto, -28),
    cena(escola, -17), cena(roda6, -10), cena(() => folhaLei() + moeda(3, 34, 0) + moeda(9, 35, 0), 0), cena(policia, -14), cena(E.balanca, -18), cena(() => caminho(1), -6),
    cena(roda6, -10), cena(() => tercos(1), -22), cena(folhaLei, 4), cena(() => folhaLei() + gente(4, 37, 0, C.marinho, PELE[1], 0.9), 0),
    cena(constituicaoLivro, -4), cena(casaCamara, -30), cena(() => tercos(2), -22), cena(() => cadeira(C.marinho), -18), cena(() => tercos(2), -22), cena(E.cadeiraVazia, -14),
    cena(casaCamara, -30), cena(E.cadeiraVazia, -14), cena(casaSenado, -26), cena(casaCamara, -30), cena(casaSenado, -26), cena(casaSenado, -26),
    cena(congresso, -33), cena(() => dupla(C.grafite, C.madeira) + moeda(17, 19, 0) + moeda(21, 23, 0), -14), cena(E.pulpitos, -14), cena(() => caminho(1), -6),
    cena(tela, -24), cena(() => folhaLei() + gente(4, 37, 0, C.tijolo, PELE[1], 0.9), 0), cena(E.noticia, -20),
    cena((s) => (s.q10 > 0 ? folhaLei() + gente(4, 37, 0, C.marinho, PELE[1], 0.9) : roda6()), -10),
    cena(bandeira, -31),
  ],
  9: [
    cena(E.megafone, -16), cena(escola, -17),
    cena(() => dupla(C.azul, C.ouro), -14), cena(E.noticia, -20), cena(E.titulo, 1), cena(E.titulo, 1),
    cena(casaSenado, -26), cena(() => torres([32, C.azul]), -28), cena(casaCamara, -30), cena(roda6, -10), cena(folhaLei, 4),
    cena(aparelho, -24), cena(folhaLei, 4), cena(escola, -17), cena(posto, -17),
    cena(E.urna, -13), cena(tela, -24), cena(E.urna, -13), cena(casaCamara, -30), cena(casaSenado, -26),
    cena(() => dupla(C.tijolo, C.lilas), -14), cena(() => dupla(C.tijolo, C.lilas), -14), cena(() => dupla(C.tijolo, C.lilas), -14), cena(E.urna, -13), cena(quadra, 2), cena(() => dupla(C.tijolo, C.lilas), -14),
    cena(aparelho, -24), cena(E.noticia, -20), cena(E.noticia, -20), cena(aparelho, -24), cena(tela, -24), cena(() => aparelho() + sinal(8, 33, false), -24),
    cena(E.titulo, 1), cena((s) => (s.q9 > 0 ? tela() : aparelho()), -24),
    cena(bandeira, -31),
  ],
}
