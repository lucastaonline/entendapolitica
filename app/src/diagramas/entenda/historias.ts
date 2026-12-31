import { camara, escola, lixo, onibus, policia, posto, praca, prefeitura, rua } from '../modelosCidade'
import { cadeira, casaCamara, casaSenado, congresso, constituicaoLivro, folhaLei, palacioEstado, palacioPlanalto, stf, tribunal, votantes } from '../modelosPoderes'
import { arvore, bola, C, caixa, cil, type Cor, e, gente, lin, PELE, t } from '../iso'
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

const CORES = [C.tijolo, C.azul, C.lilas, C.folha, C.marinho] as const
const pes = (l: readonly (readonly [number, number, number?])[], k = 1, z = 0) => l.map(([x, y, i = 0]) => gente(x, y, z, CORES[i % 5], PELE[i % 5], k)).join('')
const torre = (x: number, y: number, n: number, c: Cor = C.ouro, l = 7) => Array.from({ length: n }, (_, i) => caixa(x, y, i * 3.2, l, l, 2.6, c)).join('')
/** Tempo no cargo: oito blocos para o senador, quatro para os outros. */
const anos = () => [[3, 8], [12, 4], [21, 4], [30, 4]].map(([x, n], i) => torre(x, 10, n, i ? C.areia : C.ouro, 6) + gente(x + 3, 26, 0, CORES[i], PELE[i], 1.2)).join('')
const quatro = () => torre(6, 12, 4, C.ouro, 11) + gente(28, 20, 0, C.tijolo, PELE[1], 1.6)
const duplas = () => [2, 15, 28].map((x, i) => caixa(x, 12, 0, 11, 16, 3, C.branco) + gente(x + 3.5, 18, 3, CORES[i], PELE[i], 1.1) + gente(x + 8, 24, 3, CORES[i], PELE[i + 1], 0.8)).join('')
const fila = () => [[4, 13, 0], [15, 10, 1], [26, 7, 2]].map(([x, h, i]) => caixa(x, 12, 0, 9, 9, h, i === 1 ? C.ouro : C.branco) + gente(x + 4.5, 17, h, CORES[i], PELE[i], 1)).join('')
const trio = (...l: (() => string)[]) => E.mini(l[0](), 11, 0, 0, 0.5) + E.mini(l[1](), 0, 20, 0, 0.5) + E.mini(l[2](), 20, 20, 0, 0.5)
const predios = (n: number) => Array.from({ length: n }, (_, i) => caixa(3 + i * 12, 6, 0, 8, 22, 13, C.vidro) + caixa(2 + i * 12, 5, 13, 10, 24, 1.6, C.branco)).join('')
/** Cada figurinha vale umas 1.700 vagas: 34 de vereador, 7 de prefeito e vice, 1 de todas as outras. */
const vagas = () => t(0, 0, 40, 27, 0.1, C.folha[0]) + t(0, 29, 28, 11, 0.1, C.azul[0]) + t(30, 29, 10, 11, 0.1, C.ouro[0]) + Array.from({ length: 34 }, (_, i) => gente(3 + (i % 9) * 4.2, 4 + Math.floor(i / 9) * 6.2, 0, C.folha, PELE[i % 5], 0.55)).join('') + Array.from({ length: 7 }, (_, i) => gente(3 + i * 3.7, 35, 0, C.marinho, PELE[i % 5], 0.55)).join('') + gente(35, 35, 0, C.tijolo, PELE[1], 0.55)
const salarios = (l: readonly number[]) => l.map((n, i) => torre(2 + i * 13, 8, n, C.ouro, 8) + gente(6 + i * 13, 25, 0, CORES[i], PELE[i], 1.1)).join('')
const teto = () => salarios([3, 5, 2]) + caixa(0, 4, 19, 39, 14, 1.6, C.marinho)
/** O círculo e o quadrado do exemplo inventado, com o que cada um quer. */
const inventados = () => E.mini(parque(), 0, 0, 0, 0.5) + E.mini(onibus(), 20, 0, 0, 0.5) + caixa(4, 27, 0, 12, 3, 12, C.branco) + bola(10, 30.2, 6, 3.4, C.lilas) + caixa(24, 27, 0, 12, 3, 12, C.branco) + e(27, 3, 6, 6, 30.2, C.azul[1])
const federacao = () => caixa(2, 10, 0, 36, 20, 3, C.ouro) + pes([[8, 16, 0], [13, 23, 0], [7, 25, 0]], 1.1, 3) + pes([[25, 16, 1], [31, 21, 1], [26, 26, 1]], 1.1, 3)

/** Câmara e Senado lado a lado: a cuia virada para cima e a virada para baixo. */
const duasCasas = (papel = 0) => E.mini(casaCamara(), 0, 20, 0, 0.55) + E.mini(casaSenado(), 20, 0, 0, 0.55) + (papel ? E.mini(folhaLei(), 20, 24, 0, 0.5) : '')
const estado2 = (a: number, b: number) => t(0, 12, 21, 26, 0.1, C.areia[0]) + t(25, 12, 14, 26, 0.1, C.folha[0]) + pes(Array.from({ length: a }, (_, i) => [(a > 3 ? 3 : 5) + (i % 5) * 3.8, (a > 3 ? 16 : 24) + Math.floor(i / 5) * 5, i % 5] as const), a > 3 ? 0.6 : 0.9) + pes(Array.from({ length: b }, (_, i) => [28 + i * 4, 24, i] as const), a > 3 ? 0.6 : 0.9)
const trocas = () => [2, 15, 28].map((x, i) => caixa(x, 14, 0, 10, 10, 6, i ? C.ouro : C.branco) + gente(x + 5, 19, 6, CORES[i], PELE[i], 1.2)).join('')
const doisLados = (troca: boolean) => E.mini(palacioPlanalto(), 11, -4, 0, 0.5) + pes([[4, 22, 0], [9, 28, 0], [3, 31, 0]].map(([x, y]) => [x, y, troca ? 3 : 1] as const), 1) + pes([[29, 22, 0], [34, 28, 0], [28, 31, 0]].map(([x, y]) => [x, y, troca ? 1 : 3] as const), 1)

const papelCom = (sim: boolean) => folhaLei() + sinal(20, 20, sim)
/** Cadeiras da turma de 30: quem disse sim, quem disse não e quem faltou. */
const turma30 = (sim: number, nao: number) => t(0, 0, 40, 34, 0.1, C.areia[0]) + Array.from({ length: 30 }, (_, i) => gente(4 + (i % 6) * 6.4, 5 + Math.floor(i / 6) * 6, 0, i < sim ? C.ouro : i < sim + nao ? C.lilas : C.cinza, PELE[i % 5], 0.8)).join('')
/** Quanto da Casa inteira é preciso: a parte cheia da barra, para a Câmara e o Senado. */
const parteDaCasa = (l: readonly (readonly [number, number])[]) => l.map(([sim, votou], i) => caixa(1, 8 + i * 15, 0, 38, 9, 2, C.cinza) + caixa(1, 8 + i * 15, 2, 38 * votou, 9, 2, C.lilas) + caixa(1, 8 + i * 15, 4, 38 * sim, 9, 4, C.ouro)).join('')
const mesaPresidente = (sim?: boolean) => E.mini(palacioPlanalto(), 9, -6, 0, 0.55) + caixa(10, 25, 0, 20, 9, 6, C.madeira) + E.mini(folhaLei(), 13, 23, 6, 0.32) + gente(20, 20, 0, C.marinho, PELE[1], 1.2) + (sim === undefined ? '' : E.mini(sinal(20, 20, sim), 24, 24, 0, 0.4))
const jornal = () => caixa(8, 6, 0, 24, 30, 2, C.branco) + caixa(10, 8, 2, 20, 6, 0.6, C.marinho) + [17, 21, 25, 29].map((y) => lin([[11, y, 2.1], [19, y, 2.1]], '#8fa3c4', 1.2) + lin([[22, y, 2.1], [29, y, 2.1]], '#8fa3c4', 1.2)).join('')
const assinaturas = () => caixa(6, 4, 0, 24, 30, 2, C.branco) + [9, 14, 19, 24, 29].map((y, i) => lin([[9, y, 2.1], [13, y - 1.6, 2.1], [16, y + 1, 2.1], [20, y - 1, 2.1], [26, y, 2.1]], ['#c2492c', '#2f6fb0', '#3d8b4d', '#6d5aa8', '#8a5a2b'][i], 1.4)).join('') + pes([[36, 10, 0], [36, 20, 1], [35, 30, 2], [22, 38, 3]], 0.9)
const daPedra = (f: () => string) => cil(20, 20, 0, 21, 8, C.cinza, 18) + E.mini(f(), 7, 7, 8, 0.66)
const cancela = () => pes([[7, 14, 0], [7, 26, 1]], 1.3) + caixa(18, 6, 0, 3, 3, 14, C.grafite) + caixa(18, 6, 10, 3, 28, 3, C.tijolo) + E.mini(folhaLei(), 23, 12, 0, 0.42)
const parqueNovo = () => praca() + cil(34, 34, 0, 3.4, 2, C.branco) + cil(34, 34, 2, 1.4, 6, C.azul) + cil(34, 34, 8, 2, 1.8, C.branco, 3.4)
/** Quinze dias úteis para o presidente responder. */
const quinzeDias = () => E.mini(mesaPresidente(), 7, -8, 0, 0.8) + Array.from({ length: 15 }, (_, i) => caixa(3 + (i % 5) * 7.2, 24 + Math.floor(i / 5) * 5.4, 0, 6, 4.2, 1.4, C.ouro)).join('')

const computador = () => caixa(9, 20, 0, 22, 12, 1.6, C.cinza) + caixa(17, 11, 0, 6, 5, 7, C.grafite) + caixa(4, 11, 6, 32, 3, 24, C.marinho) + caixa(6, 14, 8, 28, 0.6, 20, C.branco) + [12, 16, 20, 24].map((z, i) => lin([[9, 14.8, z], [9 + [20, 13, 17, 10][i], 14.8, z]], ['#c98a1b', '#2f6fb0', '#3d8b4d', '#6d5aa8'][i], 2)).join('')
const comGente = (svg: string) => E.mini(svg, 2, -3, 0, 0.82) + pes([[5, 37, 0], [15, 39, 1], [26, 39, 2], [36, 36, 3]], 0.9)
/** Votos sim em amarelo, votos não em lilás, e a marca dos 308. */
const placar = (marca: boolean) => t(0, 0, 40, 40, 0.1, C.areia[0]) + caixa(2, 8, 0, 36 * (229 / 513), 9, 6, C.ouro) + (marca ? caixa(2 + 36 * (229 / 513), 8, 0, 36 * (79 / 513), 9, 2, C.branco) + caixa(2 + 36 * (308 / 513), 5, 0, 1.6, 15, 14, C.marinho) : caixa(2, 22, 0, 36 * (218 / 513), 9, 6, C.lilas))
const leiEStf = () => E.mini(congresso(), 0, -14, 0, 0.62) + E.mini(stf(), 17, 14, 0, 0.62) + E.mini(folhaLei(), 0, 22, 0, 0.4)

export const CENAS_PARADAS: Record<string, CenaParada[]> = {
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
  4: [
    cena(E.pulpitos, -14),
    cena(() => E.andares(), -34), cena(() => palacioPlanalto() + pes([[8, 37, 3], [20, 38, 1], [32, 37, 4]], 0.8), -28), cena(() => palacioEstado() + pes([[8, 37, 4], [32, 37, 4]], 0.8), -40), cena(prefeitura, -30), cena(E.calendarios, -16), cena(() => cadeira(C.ouro) + gente(20, 20, 9, C.tijolo, PELE[1], 1.2), -18), cena(E.doisTurnos, -14),
    cena(folhaLei, 4), cena(casaSenado, -26), cena(casaCamara, -30), cena(E.plenarioIso, -5), cena(camara, -14), cena(anos, -22), cena(votantes, -6),
    cena(duplas, -14), cena(() => cadeira(C.ouro) + pes([[34, 26, 1]], 1.3), -18), cena(() => cadeira(C.marinho) + pes([[32, 16, 1], [32, 30, 2]], 1.1), -18), cena(fila, -20),
    cena(E.roda, -5), cena(E.grupos, -3), cena(() => trio(palacioEstado, prefeitura, E.roda), -24), cena(E.cadeiraVazia, -14),
    cena(() => predios(3), -14), cena(() => trio(posto, escola, E.cofre), -14), cena(() => E.mini(parque(), 0, 9, 0, 0.5) + E.mini(visita(), 20, 9, 0, 0.5), -10), cena(() => E.mini(predios(3), 0, 0, 0, 0.62) + E.mini(folhaLei(), 18, 18, 0, 0.55), -12),
    cena(vagas, -5),
    cena(() => salarios([4, 4, 4]), -14), cena(congresso, -33), cena(() => salarios([2, 4, 3]), -14), cena(teto, -26),
    cena(E.grupos, -3), cena(E.pulpitos, -14), cena(inventados, -12), cena(federacao, -10),
    cena((s) => (s.q10 > 0 ? anos() : E.calendarios()), -22), cena((s) => (s.q11 > 0 ? E.grupos() : palacioPlanalto()), -28),
    cena(bandeira, -31),
  ],
  5: [
    cena(congresso, -33), cena(() => duasCasas(), -20),
    cena(E.plenarioIso, -5), cena(() => estado2(20, 3), -5), cena(quatro, -14), cena(casaSenado, -26), cena(() => estado2(3, 3), -5), cena(trocas, -14),
    cena(escola, -17), cena(votantes, -6), cena(E.roda, -5), cena(folhaLei, 4), cena(() => duasCasas(1), -20),
    cena(E.grupos, -3), cena(() => trio(posto, escola, quadra), -14), cena(constituicaoLivro, -4), cena(E.plenarioIso, -5), cena(E.roda, -5),
    cena(E.pulpitos, -14), cena(folhaLei, 4), cena(congresso, -33), cena(() => cadeira(C.marinho) + pes([[34, 26, 1]], 1.3), -18), cena(fila, -20),
    cena(E.pulpitos, -14), cena(E.cofre, -20), cena(E.grupos, -3), cena(stf, -28), cena(E.balanca, -24),
    cena(() => trio(palacioEstado, camara, distrito), -24), cena(palacioEstado, -40), cena(camara, -14), cena(distrito, -36),
    cena(E.grupos, -3), cena(E.roda, -5), cena(() => doisLados(false), -24), cena(() => doisLados(true), -24), cena(fila, -20),
    cena((s) => (s.q9 > 0 ? estado2(3, 3) : E.mapaDobrado()), -5), cena((s) => (s.q10 > 0 ? casaSenado() : casaCamara()), -30),
    cena(bandeira, -31),
  ],
  6: [
    cena(praca, -12),
    cena(praca, -12), cena(() => folhaLei() + pes([[4, 37, 0], [37, 34, 1]], 0.9), 0), cena(E.roda, -5), cena(E.plenarioIso, -5), cena(() => duasCasas(1), -20), cena(() => mesaPresidente(), -26), cena(() => papelCom(false), -4), cena(jornal, 2),
    cena(() => trio(escola, onibus, parque), -14), cena(() => folhaLei() + pes([[4, 37, 0], [37, 34, 1]], 0.9), 0), cena(constituicaoLivro, -4), cena(() => mesaPresidente(true), -26), cena(congresso, -33), cena(() => folhaLei() + [3, 15, 27].map((x) => caixa(x, 36, 0, 8, 5, 4, C.ouro)).join(''), 4),
    cena(() => turma30(0, 0), -6), cena(() => turma30(11, 9), -6), cena(() => turma30(16, 0), -6), cena(() => turma30(18, 0), -6),
    cena(() => parteDaCasa([[151 / 513, 300 / 513], [26 / 81, 50 / 81]]), -4), cena(() => parteDaCasa([[0.002, 257 / 513], [0.002, 41 / 81]]), -4), cena(() => parteDaCasa([[257 / 513, 0], [41 / 81, 0]]), -4), cena(() => parteDaCasa([[308 / 513, 0], [49 / 81, 0]]), -4),
    cena(() => mesaPresidente(true), -26), cena(() => mesaPresidente(false), -26), cena(quinzeDias, -26), cena(() => constituicaoLivro() + sinal(20, 20, false), -8), cena(() => duasCasas(1), -20),
    cena(assinaturas, 0), cena(() => E.mini(congresso(), 9, -4, 0, 0.6) + E.mini(assinaturas(), 12, 20, 0, 0.5), -24), cena(() => duasCasas(1), -20), cena(() => mesaPresidente(true), -26), cena(cancela, -12), cena(assinaturas, 0),
    cena(() => daPedra(constituicaoLivro), -14), cena(() => daPedra(E.urna), -20), cena(() => daPedra(E.tresPoderes), -26), cena(() => daPedra(() => pes([[12, 24, 0], [24, 12, 1], [26, 26, 2]], 2)), -22), cena(() => E.andares(), -34),
    cena(E.cofre, -20), cena(folhaLei, 4), cena(() => trio(posto, escola, rua), -14), cena(() => posto() + pes([[4, 34, 0], [30, 34, 1]], 0.9), -17), cena(() => posto() + moeda(4, 33, 0) + moeda(24, 34, 0) + moeda(32, 33, 0), -17),
    cena((s) => (s.q10 > 0 ? parteDaCasa([[308 / 513, 0], [49 / 81, 0]]) : E.plenarioIso()), -5), cena((s) => mesaPresidente(s.q11 > 0 ? true : undefined), -26),
    cena(parqueNovo, -12),
  ],
  10: [
    cena(() => trio(computador, E.urna, E.boletim), -14), cena(() => trio(computador, E.urna, E.boletim), -14),
    cena(E.urna, -20), cena(() => E.urna() + sinal(34, 34, false), -20), cena(() => E.urna() + sinal(34, 34, true), -20), cena(E.urna, -20), cena(E.urna, -20),
    cena(() => comGente(computador()), -20), cena(() => comGente(E.urna()), -20), cena(E.cofreFechado, -20), cena(E.lacre, -20), cena(E.urnaBoletim, -44), cena(E.titulo, -14), cena(E.embaralhado, -20), cena(() => comGente(E.boletim()), -24), cena(E.viagem, -20), cena(() => comGente(computador()), -20),
    cena(() => E.mini(E.camadas(), 6, 6, 0, 0.7), -44), cena(E.lacre, -20), cena(E.urnaBoletim, -44), cena(computador, -20), cena(() => comGente(E.urnaBoletim()), -44), cena(() => comGente(E.urna()), -20),
    cena((s) => E.urna() + (s.q5 > 0 ? sinal(34, 34, true) : ''), -20),
    cena(E.urnaBoletim, -44), cena(() => comGente(E.boletim()), -24), cena(E.boletim, -26), cena(() => E.boletim() + sinal(35, 35, true), -26),
    cena(() => E.mini(E.boletim(), 0, 10, 0, 0.6) + E.mini(computador(), 17, -4, 0, 0.6), -26),
    cena(E.urnaBoletim, -44), cena(E.embaralhado, -20), cena(leiEStf, -30), cena(leiEStf, -30), cena(stf, -30), cena(() => placar(false), -10), cena(() => placar(true), -16), cena(constituicaoLivro, -4),
    cena((s) => placar(s.q9 > 0), -16),
    cena(() => trio(computador, E.urna, E.boletim), -14),
  ],
  '10a': [
    cena(() => trio(computador, E.urna, E.boletim), -14), cena(() => comGente(computador()), -20), cena(() => comGente(E.urna()), -20), cena(() => E.urna() + sinal(34, 34, true), -20), cena(E.cofreFechado, -20), cena(E.urna, -20), cena(E.embaralhado, -20), cena(E.boletim, -26), cena(() => comGente(E.urna()), -20),
    cena(E.chaves, -20), cena(computador, -20), cena(() => E.urna() + sinal(34, 34, true), -20), cena(() => E.urna() + sinal(34, 34, true), -20), cena(() => comGente(E.urna()), -20), cena(E.lacre, -20), cena(E.lacre, -20), cena(() => E.lacre() + sinal(34, 34, true), -20),
    cena(E.lacre, -20), cena((s) => E.lacre() + (s.q6 > 0 ? sinal(34, 34, true) : ''), -20), cena(E.chaves, -20), cena(() => comGente(computador()), -20), cena(E.urna, -20), cena(() => E.urna() + sinal(34, 34, true), -20), cena(E.urna, -20), cena(() => E.urna() + sinal(34, 34, false), -20),
    cena(() => comGente(E.urna()), -20), cena(() => comGente(E.urna()), -20), cena(() => comGente(E.caixaAberta()), -20), cena(() => comGente(E.urna()), -20), cena(E.titulo, -14), cena(() => comGente(E.urna()), -20), cena(E.viagem, -20), cena(E.viagem, -20),
    cena(computador, -20), cena(E.urnaBoletim, -44), cena(E.urna, -20), cena(E.embaralhado, -20), cena(E.urnaBoletim, -44), cena(() => comGente(E.urna()), -20), cena(() => comGente(E.urna()), -20), cena(() => comGente(E.lacre()), -20),
    cena(() => comGente(E.boletim()), -24), cena(() => comGente(E.boletim()), -24), cena(E.boletim, -26), cena(() => E.boletim() + sinal(35, 35, true), -26), cena((s) => E.boletim() + (s.q16 > 0 ? sinal(35, 35, true) : ''), -26), cena(E.caixaAberta, -20), cena(votantes, -14), cena(E.urna, -20), cena(() => E.urna() + sinal(34, 34, true), -20), cena(() => comGente(E.boletim()), -24),
    cena(leiEStf, -30), cena(E.embaralhado, -20), cena((s) => E.urna() + (s.q20 > 0 ? sinal(34, 34, false) : ''), -20), cena(() => trio(computador, E.urna, E.boletim), -14),
  ],
}
