import type { Object3D } from 'three'
import { carrega } from '@/lib/dados'
import { balao, bandeiraDoBrasil, folhaDeFrente, interroga, selo } from '../cartazes'
import * as Cidade from '../cidade3d'
import { entre, mistura, type Ponto } from '../linha'
import { encheMapa, noMapa, pecasDoMapa, UFS, type Malha } from '../pais3d'
import type { Montador, Sinais, Vista } from '../palco3d'
import { anel, cartaz, em, Forma, luz, pessoa, PELE, ROUPAS, T3 } from '../pecas3d'
import * as Poder from '../poderes3d'
import { carimba, chegaEFica, daqui, mostra, passaAnel, roteiro, salta, type Momento } from '../roteiro'
import * as S from '../servicos3d'
import { acena, ciclo, fala, flutua, fonte, jorra, mao, morro, onda, passeia, pulsa, respira, tremula, vez } from '../vivo'

// Parte 3: União, estados e municípios. Um prédio de três andares, o mapa do Brasil e o que cada um faz.
const PREDIO: Ponto = [0, 0, 0]
const MAPA: Ponto = [-360, 40, 0]
const DF: Ponto = [-340, 380, 0]
const ANDAR = [66, 44, 22] as const
const COR = [T3.azul, T3.lilas, T3.folha] as const
/** As paradas de cada rua: da União, do estado e da cidade. */
const U = (i: number): Ponto => [300 + i * 118, -300, 0]
const E = (i: number): Ponto => [300 + i * 118, 0, 0]
const ruaD = (i: number, dx = 0, dy = 0): Ponto => [300 + i * 118 + dx, 300 + dy, 0]
const ld = daqui(DF)
const mp = noMapa(MAPA, 0.2)
const PISTA = 34
const CHAO = 5.6

const N = 30
type Onde = (i: number) => Ponto
type Trecho = readonly [de: number, ate: number, onde: Onde]
const quem = (...l: Trecho[]) => {
  const r = Array.from({ length: N }, () => null as Ponto | null)
  for (const [de, ate, onde] of l) for (let i = de; i <= ate; i++) r[i] = onde(i - de)
  return r
}
const so = (i: number, p: Ponto): Trecho => [i, i, () => p]
const certo = (s: Sinais, q: string) => Math.max(0, s[q] ?? 0)
const some = (o: Object3D, k: number, tam: number) => o.scale.multiplyScalar(mistura(1, tam, k) || 0.001)

export const monta: Montador = ({ en }) => {
  const tx = (pt: string, ing: string) => (en ? ing : pt)
  const { gente, tem, solto, soltos, arvores, pronta } = roteiro(N, { 0: T3.marinho, 1: '#6d5aa8', 2: '#3f8f5b', 3: '#39435a', 4: T3.marinho, 5: T3.marinho, 6: T3.tijolo, 7: T3.branco, 8: '#7d9a63', 9: T3.azul, 12: T3.branco, 13: T3.branco })
  Poder.poeFaixa(gente[0])
  S.poeIdade(gente[10])
  S.poeIdade(gente[11])
  for (const [i, cor] of [[3, '#39435a'], [4, T3.marinho], [5, T3.marinho], [6, T3.ouro], [7, T3.branco], [8, '#7d9a63'], [9, T3.azul]] as const) S.poeQuepe(gente[i], cor)

  // o chão de cada lugar
  const ilha = (x: number, y: number, w: number, d: number) => tem(new Forma().bloco(x, y, -3, w, d, 3, T3.laje).bloco(x, y, -9, w, d, 6, T3.laje2).chao(), PREDIO)
  const pisos = [ilha(-104, -104, 208, 208), ilha(238, -362, 596, 124), ilha(238, -62, 478, 124), ilha(120, 236, 714, 124), ilha(-440, 280, 200, 200)]
  tem(new Forma().bloco(-150, -172, -6, 300, 344, 3, T3.agua).bloco(-150, -172, -10, 300, 344, 4, T3.laje2).chao(), MAPA)
  arvores([[-96, 92], [92, -96, 1.1], [94, 92, 0.9], [256, -346], [360, -350, 1.2], [476, -348], [594, -350, 1.1], [712, -348], [256, -46], [360, -48, 1.15], [477, -48], [596, -48, 1.1], [704, -46], [712, 252, 1.1], [594, 250], [476, 250, 1.15], [360, 250], [140, 250, 1.1], [240, 250], [-430, 292], [-252, 292, 1.1], [-430, 468], [-252, 468]])

  // o prédio: cada andar tem a sua cor, o seu terraço e a sua placa
  const LADO = [-26, 22, 78] as const
  const andares = ANDAR.map((topo, n) => {
    const b = LADO[n]
    const w = b + 78
    const f = new Forma().bloco(-78, -78, topo - 22, w, w, 20, T3.branco).bloco(-79.4, -79.4, topo - 2, w + 2.8, w + 2.8, 2, COR[n])
    for (let v = -72; v < b - 10; v += 13) f.bloco(v, b, topo - 16, 7, 0.7, 9, T3.vidro).bloco(b, v, topo - 16, 0.7, 7, 9, T3.vidro)
    if (n === 2) f.bloco(2, b, 0, 12, 1.4, 15, T3.escuro).bloco(0, b, 15, 16, 4, 1.6, COR[n])
    return tem(f.peca(), PREDIO)
  })
  const nomes = [tx('País', 'Country'), tx('Estado', 'State'), tx('Cidade', 'City')]
  const placas = nomes.map((nome, n) => tem(Poder.placa(nome, n ? 38 : 34), ([[-25, -25, 53], [23, 23, 27], [80, 80, 8]] as const)[n], [[-9, 2], [3 + n, 3 + n], [24, 24], [32]]))
  const sedes = ([
    [Poder.planalto3d, -61, -42, 0], [Poder.congresso3d, -42, -61, 0], [Poder.palacioEstado3d, -42, -4, 1], [Poder.assembleia3d, -4, -44, 1], [Poder.prefeitura3d, -34, 44, 2], [Poder.camaraMunicipal3d, 44, -36, 2],
  ] as const).map(([faz, x, y, n], i) => tem(faz().peca(), [x, y, ANDAR[n]], [[-9]], { tam: n ? 0.5 : 0.44, gira: i % 2 ? Math.PI / 2 : 0 }))
  const naFrente = (n: number, i: number): Ponto => { const [x, y] = ([[[-60, -31], [-31, -60]], [[-42, 15], [15, -44]], [[-34, 66], [66, -36]]] as const)[n][i]; return [x, y, ANDAR[n]] }
  const quina = (n: number, i: number): Ponto => {
    const [a, b] = ([[0, 0], [-1, 0.5], [0.5, -1], [-2, 0.9], [0.9, -2], [0.9, 0.9], [-0.6, -0.8]] as const)[i]
    const [c, s] = ([[-33, 5.6], [10, 8], [52, 9.5]] as const)[n]
    return [c + a * s, c + b * s, ANDAR[n]]
  }
  const aro = solto(anel(17))
  const frisos = ANDAR.map((topo, n) => tem(new Forma().bloco(-79.8, -79.8, topo - 6, LADO[n] + 81.6, LADO[n] + 81.6, 5.9, T3.ouro).peca(false), PREDIO, [[0, 2]]))
  const acende = (n: number, k: number, v: number) => frisos[n].scale.multiplyScalar(mistura(1, 0.98 + 0.02 * v, k))
  ;([[-66, 52, T3.areia, T3.tijolo], [4, 58, T3.branco, T3.azul], [58, 4, T3.areia, T3.madeira]] as const).map(([x, y, a, b], i) => tem(S.casa3d(a, b).peca(), [x, y, 22], [[-9]], { tam: 0.62, gira: i === 2 ? Math.PI / 2 : 0 }))
  const mastrinho = tem(Cidade.mastro().peca(), [-68, -68, 66], [[-9]], { tam: 0.42 })
  const pano = (o: Object3D, k: number, t: number) => tremula(o.children[0] as Parameters<typeof tremula>[0], t, k, 40)
  const bandeirinha = tem(bandeiraDoBrasil(), [-68, -68, 91], [[-9]], { tam: 0.42 })

  // o que cada andar tem: tarefas, leis e dinheiro
  const tresCoisas = ANDAR.map((topo, n) => [Cidade.capacete().peca(), folhaDeFrente(), Cidade.moeda().peca()].map((o, i) => tem(o, daqui([[-31, -31, 0], [12, 12, 0], [56, 56, 0]][n] as unknown as Ponto)((i - 1) * 19, 4, topo + [11, 17, 22][i]), [[2, 2]], { tam: [2.1, 0.72, 1.7][i], gira: i === 2 ? Math.PI / 4 : 0 })))

  // o mapa: 26 estados e o Distrito Federal
  const estados = pecasDoMapa()
  let ufs: Malha['ufs'] | undefined
  const emUf = (uf: string, z = 0): Ponto => (ufs?.[uf] ? mp(ufs[uf].x, ufs[uf].y, z) : mp(480, 440, z))
  for (const uf of UFS) tem(estados[uf], () => emUf(uf, uf === 'DF' ? 1.4 : 0))
  void carrega<Malha>('mapa-brasil.json').then((m) => { ufs = m.ufs; encheMapa(m, estados, mp, 7) }, () => {})
  const conta = tem(Poder.placa(tx('26 estados', '26 states'), 62), mp(150, 690, 6), [[7, 7]])
  const nomeDf = tem(Poder.placa(tx('Distrito Federal', 'Federal District'), 58), () => emUf('DF', 26), [[7, 7], [25, 25]])
  const vilas = Array.from({ length: 54 }, (_, i) => {
    const uf = UFS[(i * 7) % 27]
    const r = i < 27 ? 4 : /DF|SE|AL|RN|PB|ES|RJ/.test(uf) ? 6 : 34
    const casa = new Forma().bloco(-3, -3, 0, 6, 6, 5, T3.branco).telhado(-3, -3, 5, 6, 6, 4, i % 2 ? T3.tijolo : T3.azul, 1).peca()
    return tem(casa, () => (ufs?.[uf] ? mp(ufs[uf].x + Math.cos(i * 2.4) * r, ufs[uf].y + Math.sin(i * 2.4) * r * 0.8, 7) : mp(480, 440)), [[8, 8]])
  })
  const povo = Array.from({ length: 26 }, (_, i) => tem(pessoa(ROUPAS[(i * 3) % 7], PELE[(i * 2) % PELE.length]), () => emUf(UFS[(i * 5) % 27], 7.4), [[9, 9]], { tam: 0.95 }))

  // o que é da União
  const placaDe = (n: number, p: Ponto, m: number) => tem(Poder.placa([tx('União', 'Union'), nomes[1], nomes[2]][n], 36), p, [[m, m]])
  const la = [0, 1, 2, 3, 4].map((i) => daqui(U(i)))
  ;([[-19, -26, 37], [-36, -24, 26], [0, 36, 2], [-14, -30, 33], [30, -24, 30]] as const).forEach((p, i) => placaDe(0, la[i](p[0], p[1], p[2]), 10 + i))
  tem(S.maquina().peca(), la[0](-8, -10))
  const notas = soltos(S.nota().peca(), 5)
  const moedas = soltos(Cidade.moeda().peca(), 4)
  const fimDaEsteira: Ponto = [la[0](-8, -10)[0] + 56, la[0](-8, -10)[1], 0]
  tem(new Forma().bloco(-9, -9, 0, 18, 18, 3, T3.madeira).peca(), fimDaEsteira)
  tem(new Forma().bloco(-36, -22, 0, 66, 40, 0.8, T3.agua).peca(false), la[1](-26, 6))
  const barco = tem(S.navio().peca(), la[1](-24, 4, 0.6))
  const verde = tem(S.caminhao().peca(), la[1](30, -2))
  const asa = tem(S.aviao().peca(), la[1](6, -20, 44), [[11, 11]], { tam: 0.9 })
  tem(new Forma().cil(0, 0, 0, 7, 4, T3.madeira, 4, 20).peca(), la[2](0, -20))
  const mundo = tem(S.globo().peca(), la[2](0, -20, 16))
  tem(Cidade.mesa().peca(), la[2](0, 8))
  const acordo = tem(folhaDeFrente(), la[2](0, 5, 7.4), [[12, 12]], { tam: 0.8 })
  for (const s of [-1, 1]) tem(Cidade.mastro().peca(), la[2](s * 34, -8), [[-9]], { tam: 0.5 })
  const flamulas = [tem(bandeiraDoBrasil(), la[2](-34, -8, 29), [[-9]], { tam: 0.5 }), tem(outraBandeira(), la[2](34, -8, 29), [[-9]], { tam: 0.5 })]
  const vale = solto(cartaz(15, (c) => selo(c, '#3d8b4d', true)))
  tem(S.balcao().peca(), la[3](-14, -2), [[-9]], { gira: Math.PI / 4 })
  const passe = tem(S.passaporte().peca(), la[3](-10, -2, 10.4), [[13, 13]], { gira: Math.PI / 4, tam: 0.95 })
  tem(Poder.placa(tx('Polícia Federal', 'Federal Police'), 50), la[3](-14, -20, 21), [[13, 13]])
  const malinha = tem(S.mala().peca(), la[3](22, 16), [[13, 13]], { gira: Math.PI / 4 })
  tem(S.aviao().peca(), la[3](34, -26, 1), [[-9]], { tam: 1.1 })
  tem(Cidade.loja().peca(), la[4](-20, -12), [[-9]], { tam: 1.15 })
  tem(Poder.placa('INSS', 30), la[4](-20, -4, 38), [[14, 14]])
  const pagas = soltos(Cidade.moeda().peca(), 2)
  tem(new Forma().bloco(-9, -2.4, 4, 18, 5, 1.2, T3.madeira).bloco(-8, -2, 0, 1.4, 4, 4, T3.grafite).bloco(6.6, -2, 0, 1.4, 4, 4, T3.grafite).peca(), la[4](34, 0), [[-9]], { gira: Math.PI / 4 })

  // o que é do estado
  const le = [0, 1, 2, 3].map((i) => daqui(E(i)))
  ;([[-28, -20, 32], [-22, -14, 42], [32, -22, 30], [0, -18, 48]] as const).forEach((p, i) => placaDe(1, le[i](p[0], p[1], p[2]), 15 + i))
  const carro = tem(S.viatura().peca(), le[0](-24, 6))
  tem(S.bombeiros().peca(), le[0](20, -14))
  const sobe = tem(S.escada().peca(), [le[0](20, -14)[0] - 14, le[0](20, -14)[1], 17.4])
  tem(Cidade.escola().peca(), le[1](-20, -20))
  tem(S.quadroNegro().peca(), le[1](24, -16), [[-9]], { gira: Math.PI / 4 })
  tem(Poder.placa(tx('Ensino médio', 'High school'), 44), le[1](26, -18, 23), [[16, 16]])
  tem(Cidade.hospital().peca(), le[2](-12, -22))
  const resgate = tem(S.ambulancia().peca(), le[2](18, 10))
  const rodinha = tem(S.cadeiraDeRodas().peca(), le[2](-22, 26), [[17, 17]], { gira: -Math.PI / 4 })
  tem(S.presidio().peca(), le[3](0, -16))
  const portao = tem(S.grade().peca(), [le[3](0, -16)[0], le[3](0, -16)[1] + 21.5, 0])

  // o que é da cidade
  tem(Cidade.estrada(700, 24).peca(), [477, 300 + PISTA, 0])
  ;([[-46, -30, 26], [-40, -26, 24], [-48, -30, 26], [-42, -24, 26], [-44, -34, 22]] as const).forEach(([dx, dy, z], i) => { const p = ruaD(i, dx, dy); placaDe(2, [p[0], p[1], z], 19 + i) })
  tem(Cidade.escola().peca(), ruaD(0, -8, -26), [[-9]], { tam: 0.9 })
  tem(S.blocosDeBrincar().peca(), ruaD(0, 34, -10))
  const pequenos = ([[6, 6], [16, 13], [27, 3], [40, 5], [42, -14]] as const).map(([dx, dy], i) => tem(pessoa(ROUPAS[(i * 2 + 1) % 7], PELE[(i + 1) % PELE.length]), ruaD(0, dx, dy), [[-9]], { tam: 0.68 }))
  const bola = tem(Cidade.bola().peca(), ruaD(0, 20, 8), [[19, 19]], { tam: 0.8 })
  tem(Cidade.posto().peca(), ruaD(1, -6, -26))
  const filho = tem(pessoa(T3.ouro, PELE[2]), ruaD(1, 25, 11), [[20, 20]], { tam: 0.68 })
  const cuidado = solto(cartaz(17, (c) => { balao(c); c.fillStyle = '#33538a'; c.beginPath(); c.roundRect(110, 44, 36, 110, 8); c.roundRect(73, 81, 110, 36, 8); c.fill() }))
  for (const [dx, a, b] of [[-34, T3.areia, T3.tijolo], [-6, T3.branco, T3.azul], [22, T3.areia, T3.madeira]] as const) tem(S.casa3d(a, b).peca(), ruaD(2, dx, -24))
  const lixo = tem(S.caminhaoLixo().peca(), ruaD(2, 6, PISTA - 2))
  const sacos = soltos(S.saco().peca(), 2)
  for (const dx of [-38, 20]) tem(S.lixeira().peca(), ruaD(2, dx, -2))
  const varre = tem(S.vassoura().peca(), ruaD(2, 42, 9), [[21, 21]])
  const linhaDoOnibus = tem(Cidade.onibus().peca(), ruaD(3, 4, PISTA - 1), [[-9]], { tam: 0.86 })
  tem(S.ponto().peca(), ruaD(3, 2, 10))
  tem(Cidade.loja().peca(), ruaD(3, -24, -28), [[-9]], { tam: 0.9 })
  tem(S.casa3d(T3.branco, T3.tijolo).peca(), ruaD(3, 26, -26))
  tem(Cidade.praca().peca(), ruaD(4, -6, -26))
  const agua = tem(fonte(), ruaD(4, -6, -26), [[23, 23]])
  const luzes = [-40, 0, 40].map((dx) => { tem(Cidade.poste().peca(), ruaD(4, dx, 13)); return [solto(luz(17, 0.55)), ruaD(4, dx, 21)] as const })
  // a rua com um buraco
  const RUA: Ponto = [172, 300 + PISTA, 1.3]
  tem(S.casa3d(T3.branco, T3.azul).peca(), [150, 280, 0], [[-9]], { tam: 1.2 })
  tem(S.casa3d(T3.areia, T3.tijolo).peca(), [204, 280, 0], [[-9]], { tam: 1.2 })
  tem(S.buraco().peca(false), RUA, [[-9]], { quando: (_, s) => 1 - certo(s, 'q9') })
  tem(S.remendo().peca(false), RUA, [[30, 30]], { quando: (_, s) => certo(s, 'q9') })
  for (const s of [-1, 1]) tem(S.cone().peca(), [RUA[0] + s * 13, RUA[1] + 5, 1.3], [[30, 30]])
  const rolo = tem(Cidade.rolo().peca(), [RUA[0] - 34, RUA[1], 1.3], [[30, 30]], { quando: (_, s) => certo(s, 'q9') })

  // o jogo: a coisa sai da frente do prédio e vai para o andar de quem cuida dela
  const SAIDA: Ponto = [25, -102, 48]
  const destino = [2, 1, 0, 2, 0, 1, 2, 0, 3, 3]
  const floresta = new Forma()
  for (const [x, y, k] of [[-9, -5, 1], [5, -8, 1.2], [9, 6, 0.9], [-5, 8, 0.8]] as const) floresta.junta(Cidade.arvore(k), x, y, 0)
  const coisas: readonly (readonly [Object3D, number])[] = [
    [new Forma().junta(S.buraco()).junta(S.cone(), 9, 5, 0).peca(), 1.5], [S.viatura().peca(), 1.05], [S.passaporte().peca(), 2], [Cidade.posto().peca(), 0.72], [S.capelo().peca(), 1.6],
    [Cidade.escola().peca(), 0.6], [S.caminhaoLixo().peca(), 0.85], [S.poeIdade(pessoa(T3.lilas, PELE[1])), 1.7], [Cidade.hospital().peca(), 0.62], [floresta.peca(), 1],
  ]
  const vaiPara = (i: number): Ponto => { const n = destino[i]; if (n === 3) return [62, 62, 40]; const p = quina(n, 5); return [p[0], p[1], p[2] + 1] }
  coisas.forEach(([o, tam], i) => tem(o, (_, s) => {
    const k = certo(s, `a7_${i}`)
    const v = vaiPara(i)
    return [mistura(SAIDA[0], v[0], k), mistura(SAIDA[1], v[1], k), mistura(SAIDA[2], v[2], k) + Math.sin(Math.PI * k) * 30]
  }, [[24, 24]], { tam, gira: i === 2 || i === 7 ? Math.PI / 4 : 0, quando: (_, s) => certo(s, `j7_${i}`) }))
  tem(Poder.pedestal(45, 13).peca(), [25, -102, 0], [[24, 24]])
  const respondida = (s: Sinais, n?: number) => Math.max(0, ...destino.map((d, i) => (n === undefined || d === n || d === 3 ? certo(s, `a7_${i}`) * certo(s, `j7_${i}`) : 0)))
  for (const n of [0, 1, 2]) tem(new Forma().bloco(-79.8, -79.8, -2.6, LADO[n] + 81.6, LADO[n] + 81.6, 3, T3.ouro).peca(false), [0, 0, ANDAR[n]], [[24, 24]], { quando: (_, s) => (respondida(s, n) > 0.02 ? 1 : 0) })
  const duvida = tem(cartaz(30, (c) => { balao(c); interroga(c) }), [25, -102, 72], [[24, 24]], { quando: (_, s) => 1 - respondida(s) })

  // o Distrito Federal
  const quartos = ([[-1, -1], [1, -1], [-1, 1], [1, 1]] as const).map(([a, b]) => ({ a, b, o: tem(new Forma().bloco(-34, -34, 0, 68, 68, 5, T3.ouro).bloco(-31, -31, 5, 62, 62, 0.6, '#fbe7a6').peca(), [DF[0] + a * 34, DF[1] + b * 34, 0]) }))
  const miudo = [Poder.palacioEstado3d(), Poder.prefeitura3d()].map((f) => tem(f.peca(), () => emUf('DF', 8), [[25, 25]], { tam: 0.34 }))
  const cadeiras = [-26, 26].map((d) => tem(Poder.cadeira3d(d < 0 ? '#3f8f5b' : T3.madeira).peca(), ld(d, 0, CHAO), [[26, 26]], { tam: 1.35, gira: Math.PI / 4 }))
  ;[tx('Prefeito', 'Mayor'), tx('Vereador', 'City councilor')].forEach((nome, i) => tem(Poder.placa(nome, i && en ? 52 : 40), ld([-26, 26][i], 16, CHAO - 1), [[26, 26]]))
  const vazias = [-26, 26].map((d) => tem(cartaz(21, (c) => selo(c, '#c2492c', false)), ld(d, 2, CHAO + 23), [[26, 26]]))
  tem(Poder.palacioEstado3d().peca(), ld(-24, -26, CHAO), [[27, 27]], { tam: 0.8 })
  tem(Cidade.urna().peca(), ld(26, 2, CHAO), [[27, 27]])
  const votos = soltos(Cidade.cedula().peca(), 2)
  tem(Poder.pedestal(5, 9).peca(), ld(-22, 12, CHAO), [[27, 27]])
  tem(Poder.assembleia3d().peca(), ld(0, -28, CHAO), [[28, 28]])
  tem(Poder.placa(tx('Câmara Legislativa', 'Legislative Chamber'), 74), ld(0, -26, CHAO + 37), [[28, 28]])
  const leiDf = tem(folhaDeFrente(), ld(0, 8, CHAO), [[28, 28]])
  ;[Poder.congresso3d(), Poder.planalto3d(), Poder.stf3d()].forEach((f, i) => tem(f.peca(), ld([0, -48, 48][i], [-44, 0, 0][i], CHAO), [[29, 29]], { tam: 0.66 }))
  tem(Cidade.mastro().peca(), ld(0, 6, CHAO), [[29, 29]], { tam: 0.72 })
  const bandeirona = tem(bandeiraDoBrasil(), ld(0, 6, CHAO + 42), [[29, 29]], { tam: 0.72 })
  tem(Poder.placa('Brasília', 44), ld(-34, 40, CHAO), [[29, 29]])
  // as perguntas
  tem(Poder.cadeira3d('#3f8f5b').peca(), ld(0, -4, CHAO), [[31, 31]], { tam: 1.6, gira: Math.PI / 4 })
  tem(Poder.placa(tx('Prefeito', 'Mayor'), 44), ld(0, 20, CHAO), [[31, 31]])
  const naoTem = tem(cartaz(24, (c) => selo(c, '#c2492c', false)), ld(0, -2, CHAO + 27), [[31, 31]], { quando: (_, s) => certo(s, 'q10') })
  const pergunta = tem(cartaz(30, (c) => { balao(c); interroga(c) }), (T) => (T > 30.5 ? ld(0, -2, CHAO + 27) : [RUA[0], RUA[1], 12]), [[30, 31]], { quando: (T, s) => 1 - certo(s, T > 30.5 ? 'q10' : 'q9') })

  // quem mora em cada andar
  const TURMA = [[0, 14, 15], [1, 16, 17, 18, 19], [2, 20, 21, 22, 23, 24, 25]] as const
  const noPredio = quem(...TURMA.flatMap((l, n) => l.map((g, i) => so(g, quina(n, i)))))
  const noAndar = (n: number) => quem(so(n, naFrente(n, 0)), so(TURMA[n][1], naFrente(n, 1)), so(TURMA[n][2], (([x, y, z]) => [x + 2, y + 9, z] as const)(naFrente(n, 1))), ...TURMA[n].slice(3).map((g, i) => so(g, quina(n, i))))
  const predio: Vista = [-4, -4, 30, 256, 228, 0]
  const mapa: Vista = [MAPA[0], MAPA[1] + 4, 0, 262, 190, 0]
  const ergue = (g: number, v: number, t: number) => { mao(gente[g], v); acena(gente[g], g, t, v) }

  const governo = (n: number): Momento => ({
    v: ([[-52, -52, 78, 120, 78, 0], [-10, -10, 58, 148, 92, 0], [30, 30, 27, 190, 118, 0]] as const)[n] as unknown as Vista,
    g: noAndar(n),
    vida(k, t) {
      const i = passaAnel(aro, k, t, [0, 1].map((q) => { const o = sedes[n * 2 + q].position; return [o.x, o.z, ANDAR[n] + 0.6] as const }), 3)
      const v = k * morro(ciclo(t, 3), 0.1, 0.25, 0.7, 0.9)
      salta(sedes[n * 2 + i], v, 2)
      for (const g of i ? TURMA[n].slice(1, 3) : [n]) { ergue(g, v, t); fala(gente[g], t, v, g) }
      if (!n) pano(bandeirinha, k, t)
      TURMA[n].slice(3).forEach((g, j, l) => fala(gente[g], t, k * 0.5 * vez(t, l.length, 1.4, j), g))
    },
  })

  return pronta([
    { v: predio, g: noPredio, vida(k, t) { pano(bandeirinha, k, t); placas.forEach((p, i) => { const v = vez(t, 3, 2.4, i); acende(i, k, v); pulsa(p, k * 0.16 * v); for (const g of TURMA[i]) ergue(g, k * v, t) }) } },
    {
      // o prédio se divide nos três andares e volta a ser um só
      v: predio, g: noPredio,
      vida(k, t) {
        pano(bandeirinha, k, t)
        const x = ciclo(t, 7)
        ;[0, 1].forEach((n) => {
          const h = k * (2 - n) * 8 * morro(x, 0.1, 0.3, 0.62, 0.84)
          for (const o of [andares[n], frisos[n], placas[n], sedes[n * 2], sedes[n * 2 + 1], ...(n ? [] : [mastrinho, bandeirinha]), ...TURMA[n].map((g) => gente[g])]) o.position.y += h
        })
        frisos.forEach((_, n) => acende(n, k, morro(x, 0.1, 0.3, 0.62, 0.84)))
        TURMA.flat().forEach((g, i) => fala(gente[g], t, k * 0.5 * vez(t, 15, 0.9, i), g))
      },
    },
    { v: predio, g: noPredio, vida(k, t) { for (const n of [0, 1, 2]) { const v = vez(t, 3, 3.6, n); acende(n, k, v); tresCoisas[n].forEach((o, i) => { some(o, k, v); flutua(o, t, k, 1.4, 4.6, i * 0.2) }); ergue(n, k * v, t) } pano(bandeirinha, k, t) } },
    governo(0), governo(1), governo(2),
    {
      // os estados tentam se afastar e voltam a ser um só país
      v: mapa, g: [],
      vida(k, t) {
        const x = ciclo(t, 7)
        const longe = k * 0.13 * morro(x, 0.12, 0.34, 0.42, 0.56)
        for (const uf of UFS) { const p = estados[uf].position; p.x += (p.x - MAPA[0]) * longe; p.z += (p.z - MAPA[1]) * longe; p.y += k * 3 * morro(x, 0.54, 0.6, 0.62, 0.76) }
      },
    },
    {
      v: mapa, g: [],
      vida(k, t) {
        const x = ciclo(t, 9) * 30
        UFS.filter((uf) => uf !== 'DF').forEach((uf, i) => { estados[uf].position.y += k * 9 * morro(x - i * 0.86, 0, 0.7, 1.1, 2.4) })
        const v = k * morro(x, 23.4, 24.4, 28.4, 29.6)
        salta(estados.DF, v, 12)
        salta(nomeDf, v, 5)
        pulsa(conta, k * 0.1 * morro(x, 21, 22, 23, 24))
      },
    },
    {
      v: mapa, g: [],
      vida(k, t) { const x = ciclo(t, 9); vilas.forEach((v, i) => { const a = 0.04 + ((i * 11) % 54) * 0.0085; some(v, k, morro(x, a, a + 0.05, 0.92, 0.98)); salta(v, k * morro(x, a, a + 0.04, a + 0.05, a + 0.1), 3) }) },
    },
    { v: mapa, g: [], vida(k, t) { povo.forEach((p, i) => { respira(p, i, t, k); const v = k * vez(t, 6, 1.3, i % 6); salta(p, v, 4); mao(p, v); acena(p, i, t, v) }) } },
    {
      v: [U(0)[0] + 12, U(0)[1] - 2, 12, 126, 84, 0], g: quem(so(14, la[0](30, -32)), so(15, la[0](2, 28))),
      vida(k, t) {
        const [x0, y0] = la[0](-8, -10)
        notas.forEach((o, i) => {
          const x = ciclo(t, 7, i / 5)
          const cai = entre(x, 0.6, 0.74)
          em(o, [x0 + 4 + mistura(0, 39, Math.min(1, x / 0.6)) + 13 * cai, y0 - 2, mistura(5.6, 3.4 + i * 0.5, cai) + 3 * Math.sin(cai * Math.PI)])
          mostra(o, k * morro(x, 0, 0.06, 0.92, 1))
        })
        moedas.forEach((o, i) => {
          const x = ciclo(t, 7, i / 4 + 0.12)
          const cai = entre(x, 0.6, 0.74)
          em(o, [x0 + 4 + mistura(0, 39, Math.min(1, x / 0.6)) + 13 * cai, y0 + 5, mistura(9.4, 7, cai)])
          o.rotation.z = -Math.min(1, x / 0.74) * 12
          mostra(o, k * 0.8 * morro(x, 0, 0.06, 0.92, 1))
        })
        ergue(15, k * morro(ciclo(t, 5), 0.2, 0.3, 0.6, 0.7), t)
        fala(gente[14], t, k * 0.6, 1)
      },
    },
    {
      v: [U(1)[0], U(1)[1], 22, 140, 104, 0], g: quem(so(7, la[1](-26, 32)), so(8, la[1](32, 22)), so(9, la[1](3, 26))),
      vida(k, t) {
        const x = ciclo(t, 11)
        barco.position.y += k * 0.7 * onda(t, 3.1)
        barco.position.x += k * 7 * onda(t, 11)
        barco.rotation.x = k * 0.05 * onda(t, 3.7)
        verde.position.x += k * 7 * onda(t, 7.5, 0.3)
        asa.position.x += k * 44 * (x * 2 - 1)
        asa.position.y += k * 2 * onda(t, 4)
        some(asa, k, morro(x, 0, 0.1, 0.88, 0.99))
        ;[7, 8, 9].forEach((g, n) => { const v = k * vez(t, 3, 3, n); mao(gente[g], v); salta(gente[g], v, 2) })
      },
    },
    {
      v: [U(2)[0], U(2)[1] - 4, 18, 122, 88, 0], g: quem(so(16, la[2](-20, 12)), so(17, la[2](20, 12)), so(14, la[2](-36, 22)), so(15, la[2](36, 22))),
      vida(k, t) {
        const x = ciclo(t, 8)
        mundo.rotation.y = t * 0.35 * k
        ;[16, 17].forEach((g, n) => {
          fala(gente[g], t, k * morro(x, n * 0.24, 0.05 + n * 0.24, 0.2 + n * 0.24, 0.26 + n * 0.24), n)
          const v = k * morro(x, 0.54, 0.62, 0.86, 0.94)
          gente[g].position.x += (n ? -4 : 4) * v
          gente[g].position.z += (n ? 4 : -4) * v
          mao(gente[g], v)
        })
        em(vale, la[2](0, 9, 24))
        carimba(vale, k, x, 0.6, 0.88)
        salta(acordo, k * morro(x, 0.5, 0.58, 0.62, 0.72), 3)
        flamulas.forEach((f) => pano(f, k, t))
      },
    },
    {
      v: [U(3)[0], U(3)[1], 14, 112, 88, 0], g: quem(so(3, la[3](-16, -13)), so(18, la[3](4, 14))),
      vida(k, t) {
        const x = ciclo(t, 8)
        const v = k * entre(x, 0.12, 0.3)
        const aparece = morro(x, 0, 0.05, 0.92, 0.99)
        passeia(gente[18], k, x, [[0, la[3](4, 14)], [0.4, la[3](4, 14)], [0.72, la[3](32, 4)], [1, la[3](32, 4)]])
        const p = gente[18].position
        const b = la[3](-10, -2, 10.4)
        em(passe, [mistura(b[0], p.x + 5, v), mistura(b[1], p.z - 3, v), mistura(b[2], 7, v) + 6 * k * Math.sin(Math.PI * entre(x, 0.12, 0.3))])
        em(malinha, [mistura(malinha.position.x, p.x - 6, k), mistura(malinha.position.z, p.z + 7, k), 0])
        for (const o of [gente[18], passe, malinha]) some(o, k, aparece)
        ergue(3, k * morro(x, 0.04, 0.12, 0.3, 0.38), t)
        fala(gente[3], t, k * morro(x, 0, 0.05, 0.3, 0.4))
      },
    },
    {
      v: [U(4)[0], U(4)[1], 16, 122, 88, 0], g: quem(so(10, la[4](6, 20)), so(11, la[4](34, 2, 5)), so(14, la[4](22, 28))),
      vida(k, t) {
        const x = ciclo(t, 7)
        ;[10, 11].forEach((g, i) => {
          const p = gente[g].position
          chegaEFica(pagas[i], k, (x - i * 0.34) / 0.6, la[4](-14, -2, 14), [p.x + 4, p.z + 2, p.y + 12], 14, 1.5, 0.6)
          const v = k * morro(x, 0.32 + i * 0.34, 0.4 + i * 0.34, 0.56 + i * 0.34, 0.64 + i * 0.34)
          mao(gente[g], v)
          salta(gente[g], v, 1.4)
        })
        fala(gente[14], t, k * 0.5, 2)
      },
    },
    {
      v: [E(0)[0], E(0)[1], 18, 128, 92, 0], g: quem(so(4, le[0](-36, 24)), so(5, le[0](-14, 28)), so(6, le[0](22, 14)), so(18, le[0](4, 26))),
      vida(k, t) {
        carro.position.x += k * 12 * onda(t, 9)
        sobe.rotation.z = mistura(0.08, 0.08 + 0.62 * morro(ciclo(t, 8), 0.1, 0.35, 0.7, 0.95), k)
        ;[4, 5, 6].forEach((g, i) => { const v = k * vez(t, 3, 2.4, i); mao(gente[g], v); salta(gente[g], v, 2) })
        fala(gente[18], t, k * 0.6, 3)
      },
    },
    {
      v: [E(1)[0], E(1)[1] - 2, 16, 128, 92, 0], g: quem(so(16, le[1](40, -4)), [17, 23, (i) => le[1](6 + (i % 4) * 9.4, 12 + Math.floor(i / 4) * 11)]),
      vida(k, t) { fala(gente[16], t, k * 0.8); mao(gente[16], k * morro(ciclo(t, 6), 0.1, 0.2, 0.7, 0.8)); for (let i = 17; i < 24; i++) ergue(i, k * vez(t, 7, 1.3, (i * 3) % 7), t) },
    },
    {
      v: [E(2)[0], E(2)[1] - 2, 20, 126, 98, 0], g: quem(so(12, le[2](2, 14)), so(24, le[2](-21, 25, 2.4)), so(25, le[2](42, 26))),
      vida(k, t) {
        const x = ciclo(t, 8)
        resgate.position.x += k * mistura(28, 0, entre(x, 0, 0.32))
        some(resgate, k, morro(x, 0, 0.06, 0.92, 0.99))
        const v = k * morro(x, 0.4, 0.5, 0.86, 0.94)
        for (const o of [gente[24], rodinha]) { o.position.x -= v * 5; o.position.z -= v * 11 }
        passeia(gente[12], k, x, [[0, le[2](2, 14)], [0.3, le[2](2, 14)], [0.42, le[2](-9, 22)], [0.86, le[2](-12, 12)], [1, le[2](2, 14)]])
        fala(gente[12], t, k * morro(x, 0.4, 0.5, 0.8, 0.9))
        fala(gente[25], t, k * 0.5, 1)
      },
    },
    {
      v: [E(3)[0], E(3)[1] - 2, 18, 128, 94, 0], g: quem(so(5, le[3](-34, 14)), so(4, [le[3](0, -16)[0] + 30, le[3](0, -16)[1] + 18, 25])),
      vida(k, t) {
        const x = ciclo(t, 9)
        passeia(gente[5], k, x, [[0, le[3](-34, 14)], [0.44, le[3](22, 32)], [0.5, le[3](22, 32)], [0.94, le[3](-34, 14)], [1, le[3](-34, 14)]])
        portao.position.x += k * 7 * morro(x, 0.16, 0.24, 0.3, 0.4)
        gente[4].rotation.y = k * 0.8 * onda(t, 6)
      },
    },
    {
      v: [ruaD(0, 6)[0], ruaD(0, 0, -8)[1], 13, 128, 88, 0], g: quem(so(14, ruaD(0, 50, 2))),
      vida(k, t) {
        const v = 0.5 - 0.5 * onda(t, 6.4, 0.25)
        em(bola, [mistura(bola.position.x, ruaD(0, mistura(9, 38, v))[0], k), ruaD(0, 0, 10)[1], 5.4 * k * Math.abs(onda(t, 6.4))])
        bola.rotation.z = -v * 9
        pequenos.forEach((p, i) => { respira(p, i, t, k); salta(p, k * Math.abs(onda(t, [3, 3.8, 3.4, 3.2, 4.2][i])) * vez(t, 2, 2.6, i % 2), 3); mao(p, k * vez(t, 5, 1.4, i)) })
        fala(gente[14], t, k * 0.6)
      },
    },
    {
      v: [ruaD(1, 4)[0], ruaD(1, 0, -8)[1], 14, 124, 88, 0], g: quem(so(13, ruaD(1, 8, 2)), so(15, ruaD(1, 34, 6)), so(16, ruaD(1, 44, -2)), so(17, ruaD(1, 50, -14))),
      vida(k, t) {
        const x = ciclo(t, 7)
        respira(filho, 3, t, k)
        passeia(filho, k, x, [[0, ruaD(1, 25, 11)], [0.12, ruaD(1, 25, 11)], [0.3, ruaD(1, 15, 7)], [0.78, ruaD(1, 15, 7)], [0.96, ruaD(1, 25, 11)], [1, ruaD(1, 25, 11)]], 0.68)
        em(cuidado, [gente[13].position.x, gente[13].position.z, 15])
        carimba(cuidado, k, x, 0.34, 0.72)
        mao(gente[13], k * morro(x, 0.3, 0.36, 0.62, 0.7))
        ;[15, 16, 17].forEach((g, i) => fala(gente[g], t, k * vez(t, 3, 1.8, i) * 0.7, g))
      },
    },
    {
      v: [ruaD(2, 2)[0], ruaD(2, 0, 2)[1], 11, 134, 88, 0], g: quem(so(18, ruaD(2, -26, 12)), so(19, ruaD(2, 44, 11))),
      vida(k, t) {
        const x = ciclo(t, 8)
        lixo.position.x += k * mistura(-8, 16, entre(x, 0.62, 0.88)) - k * 4
        some(lixo, k, morro(x, 0, 0.05, 0.95, 1))
        const boca = ruaD(2, -26, PISTA - 2)
        sacos.forEach((s, i) => {
          const a = 0.12 + i * 0.22
          const v = entre(x, a, a + 0.14)
          const de = ruaD(2, -38, 4 + i * 4)
          em(s, [mistura(de[0], boca[0], v), mistura(de[1], boca[1], v), 10 * v + 11 * Math.sin(v * Math.PI)])
          mostra(s, k * entre(x, 0, 0.05) * (1 - entre(x, a + 0.13, a + 0.17)))
          mao(gente[18], k * morro(x, a - 0.05, a, a + 0.08, a + 0.14))
        })
        const b = k * onda(t, 1.7)
        varre.position.x += 3 * b
        varre.rotation.z = 0.35 * b
        gente[19].position.x += 0.8 * b
      },
    },
    {
      v: [ruaD(3, 4)[0], ruaD(3, 0, 6)[1], 12, 132, 88, 0], g: quem(so(20, ruaD(3, -4, 12)), so(21, ruaD(3, 8, 12)), so(22, ruaD(3, 22, 8))),
      vida(k, t) {
        const x = ciclo(t, 9)
        linhaDoOnibus.position.x += k * (x < 0.6 ? mistura(-52, 0, entre(x, 0, 0.36)) : mistura(0, 50, entre(x, 0.68, 0.98)))
        some(linhaDoOnibus, k, morro(x, 0, 0.07, 0.92, 0.99))
        ergue(21, k * morro(x, 0.02, 0.1, 0.3, 0.4), t)
        ;[20, 21].forEach((g, i) => { const de = ruaD(3, i ? 8 : -4, 12); passeia(gente[g], k, x, [[0, de], [0.42, de], [0.56, ruaD(3, 11, 24)], [0.9, ruaD(3, 11, 24)], [0.91, de], [1, de]]); some(gente[g], k, 1 - entre(x, 0.54, 0.62) + entre(x, 0.92, 0.99)) })
        fala(gente[22], t, k * 0.5)
      },
    },
    {
      v: [ruaD(4)[0], ruaD(4, 0, -6)[1], 17, 134, 96, 0], g: quem(so(23, ruaD(4, -26, -10)), so(24, ruaD(4, 24, -30)), so(25, ruaD(4, 26, -4)), so(19, ruaD(4, -30, 21))),
      vida(k, t) {
        const x = ciclo(t, 9)
        jorra(agua, t, k)
        luzes.forEach(([l, p], i) => { em(l, [p[0], p[1], 1.4]); mostra(l, k * morro(x, 0.1 + i * 0.12, 0.2 + i * 0.12, 0.86, 0.96)) })
        ;[23, 24, 25].forEach((g, i) => fala(gente[g], t, k * vez(t, 3, 2, i) * 0.8, g))
        passeia(gente[19], k, x, [[0, ruaD(4, -30, 21)], [0.5, ruaD(4, 34, 21)], [1, ruaD(4, -30, 21)]])
      },
    },
    {
      v: [2, -8, 31, 256, 228, 0], g: noPredio,
      vida(k, t, s) {
        flutua(duvida, t, k, 2)
        coisas.forEach(([o]) => { if (o.visible) { o.rotation.y += k * 0.14 * onda(t, 5); salta(o, k * (0.5 + 0.5 * onda(t, 3.2)), 1.2) } })
        TURMA.forEach((l, n) => { const v = k * respondida(s, n); if (v > 0.05) for (const g of l) ergue(g, v, t) })
        TURMA.flat().forEach((g, i) => fala(gente[g], t, k * 0.4 * vez(t, 15, 1.2, i), g))
      },
    },
    {
      // os dois trabalhos, o do estado e o da cidade, no mesmo lugar
      v: [MAPA[0] + 28, MAPA[1] + 14, 6, 142, 96, 0], g: [],
      vida(k, t) { const x = ciclo(t, 7); miudo.forEach((o, i) => salta(o, k * morro(x, i * 0.4, 0.1 + i * 0.4, 0.24 + i * 0.4, 0.36 + i * 0.4), 9)); salta(estados.DF, k * onda(t, 3.5), 1.4) },
    },
    {
      v: [DF[0], DF[1], 12, 172, 112, 0], g: [],
      vida(k, t) {
        const x = ciclo(t, 7)
        const v = k * 7 * morro(x, 0.06, 0.26, 0.36, 0.5)
        quartos.forEach(({ a, b, o }) => { o.position.x += a * v; o.position.z += b * v })
        cadeiras.forEach((c, i) => { c.position.x += (i ? 0.7 : -0.7) * v; c.position.z -= (i ? 0.7 : -0.7) * v })
        vazias.forEach((o, i) => pulsa(o, k * 0.16 * morro(x, 0.48 + i * 0.1, 0.56 + i * 0.1, 0.62 + i * 0.1, 0.74 + i * 0.1)))
      },
    },
    {
      v: [ld(0, -4)[0], ld(0, -4)[1], 22, 128, 98, 0], g: quem(so(1, ld(-22, 12, CHAO + 6.6)), [14, 19, (i) => ld(16 + (i % 3) * 13, 24 + Math.floor(i / 3) * 10, CHAO)]), maos: (i) => i === 1,
      vida(k, t) {
        const x = ciclo(t, 6)
        votos.forEach((o, i) => { const p = gente[14 + ((Math.floor(t / 6) * 2 + i) % 6)].position; chegaEFica(o, k, (x - i * 0.36) / 0.4, [p.x, p.z, 14], ld(26, 2, CHAO + 20), 12, 0.9, 0.8) })
        acena(gente[1], 1, t, k)
        salta(gente[1], k * morro(x, 0.72, 0.8, 0.84, 0.94), 2)
        for (let i = 14; i < 20; i++) mao(gente[i], k * vez(t, 6, 1, i - 14))
      },
    },
    {
      v: [ld(0, -8)[0], ld(0, -8)[1], 26, 144, 114, 0], g: quem([14, 21, (i) => ld((i < 4 ? -44 : 16) + (i % 4) * 9.4, 12 + (i % 2) * 9, CHAO)]),
      vida(k, t) {
        const x = ciclo(t, 7)
        for (let i = 14; i < 22; i++) if (i !== 16 && i !== 20) mao(gente[i], k * morro(x, 0.14 + (i - 14) * 0.035, 0.2 + (i - 14) * 0.035, 0.86, 0.94))
        em(vale, ld(6, 12, CHAO + 17))
        carimba(vale, k, x, 0.52, 0.88)
        salta(leiDf, k * morro(x, 0.48, 0.56, 0.6, 0.7), 3)
      },
    },
    { v: [ld(0, -10)[0], ld(0, -10)[1], 24, 168, 120, 0], g: quem([14, 22, (i) => ld(-36 + i * 9, 24 + (i % 2) * 9, CHAO)]), vida(k, t) { pano(bandeirona, k, t); for (let i = 14; i < 23; i++) { const v = k * vez(t, 9, 1.1, i - 14); ergue(i, v, t); fala(gente[i], t, v, i) } } },
    {
      v: [RUA[0] + 8, RUA[1] - 20, 14, 142, 90, 0], g: quem([0, 2, (i) => [RUA[0] + 34 + i * 11, RUA[1] - 30 + i * 7, 0]], so(24, [RUA[0] - 26, RUA[1] - 20, 0]), so(25, [RUA[0] - 17, RUA[1] - 24, 0])),
      vida(k, t, s) {
        const c = certo(s, 'q9') * k
        flutua(pergunta, t, k, 2)
        ergue(2, c, t)
        salta(gente[2], c * (0.5 + 0.5 * onda(t, 2.4)), 2)
        rolo.position.x += c * (30 - 30 * onda(t, 7, 0.25))
        ;[24, 25].forEach((g, i) => fala(gente[g], t, k * vez(t, 2, 1.8, i), g))
        for (const g of [0, 1, 2]) fala(gente[g], t, (k - c) * 0.6 * vez(t, 3, 1.6, g), g)
      },
    },
    {
      v: [DF[0], DF[1], 19, 142, 98, 0], g: quem(so(1, ld(30, 8, CHAO)), [14, 19, (i) => ld(-54 + (i % 3) * 11, 14 + Math.floor(i / 3) * 12, CHAO)]),
      vida(k, t, s) {
        const c = certo(s, 'q10') * k
        flutua(pergunta, t, k, 2)
        flutua(naoTem, t, k, 1.4)
        ergue(1, c, t)
        salta(gente[1], c * (0.5 + 0.5 * onda(t, 2.4)), 2)
        for (let i = 14; i < 20; i++) fala(gente[i], t, k * vez(t, 6, 1.3, i - 14), i)
      },
    },
    { v: predio, g: noPredio, maos: () => true, vida(k, t) { for (const g of TURMA.flat()) acena(gente[g], g, t, k); pano(bandeirinha, k, t) } },
  ], pisos)
}

/** Bandeira de um país inventado. */
function outraBandeira() {
  const o = bandeiraDoBrasil()
  const mapa = (o.children[0] as unknown as { material: { map: { image: HTMLCanvasElement; needsUpdate: boolean } } }).material.map
  const c = mapa.image.getContext('2d')!
  c.fillStyle = '#f7f9fd'
  c.fillRect(0, 0, mapa.image.width, mapa.image.height)
  c.fillStyle = '#7cc7e6'
  c.fillRect(0, 0, 512, 110)
  c.fillRect(0, 248, 512, 110)
  mapa.needsUpdate = true
  return o
}
