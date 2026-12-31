import { carrega } from '@/lib/dados'
import { certo, cruz, elenco, enche, ergue as ergueMao, olha, pilha, so, some, votoCai, type Trecho } from '../ajudas'
import { balao, folhaDeFrente, interroga, numero, selo } from '../cartazes'
import * as Cidade from '../cidade3d'
import { entre, mistura, type Ponto } from '../linha'
import { multidao } from '../multidao'
import { encheMapa, noMapa, pecasDoMapa, UFS, type Malha } from '../pais3d'
import type { Montador } from '../palco3d'
import { balancaBandeira, bandeiraDoPartido, forma, ideia } from '../partidos3d'
import { anel, cartaz, em, Forma, luz, ROUPAS, T3 } from '../pecas3d'
import * as Poder from '../poderes3d'
import { carimba, chegaEFica, daqui, mostra, roteiro, salta, type Momento } from '../roteiro'
import * as S from '../servicos3d'
import { acena, ciclo, fala, flutua, mao, morro, onda, passeia, pulsa, vez } from '../vivo'

// Parte 4: quem é quem. Uma praça com os sete cargos e um lugar para cada tarefa deles.
const PRACA: Ponto = [0, 0, 0]
const MAPA: Ponto = [-420, 40, 0]
const ESPLANADA: Ponto = [0, -440, 0]
const TAPETES: Ponto = [-400, -470, 0]
const lugarDe = (c: number, r: number): Ponto => [300 + c * 240, -600 + r * 240, 0]
const mp = noMapa(MAPA, 0.2)
const la = daqui(PRACA)
const le = daqui(ESPLANADA)
const lt = daqui(TAPETES)

const N = 30
const quem = elenco(N)

export const monta: Montador = ({ en }) => {
  const tx = (pt: string, ing: string) => (en ? ing : pt)
  // 0 presidente, 1 governador, 2 prefeito, 3 senador, 4 a 6 deputados e vereador, 7 a 9 vices, 20 a 24 fardas, 25 toga
  const { gente, tem, solto, soltos, arvores, pronta } = roteiro(N, { 0: T3.marinho, 1: '#6d5aa8', 2: '#3f8f5b', 3: '#39435a', 4: T3.madeira, 5: T3.azul, 6: T3.tijolo, 7: '#4a6da8', 8: '#8f7cc4', 9: '#62ad78', 20: '#7d9a63', 21: T3.branco, 22: T3.azul, 23: T3.marinho, 24: T3.marinho, 25: Poder.TOGA })
  Poder.poeFaixa(gente[0])
  Poder.poeGola(gente[25])
  for (const [i, cor] of [[20, '#7d9a63'], [21, T3.branco], [22, T3.azul], [23, T3.marinho], [24, T3.marinho]] as const) S.poeQuepe(gente[i], cor)
  const ergue = (g: number, v: number, t: number) => ergueMao(gente, g, v, t)

  // o chão de cada lugar
  const ilha = ([x, y]: Ponto, w: number, d = w) => tem(new Forma().bloco(x - w / 2, y - d / 2, -3, w, d, 3, T3.laje).bloco(x - w / 2, y - d / 2, -9, w, d, 6, T3.laje2).chao(), [0, 0, 0])
  const pisos = [ilha(PRACA, 236), ilha(ESPLANADA, 244), ilha(TAPETES, 262)]
  const casas = [[0, 0], [1, 0], [2, 0], [3, 0], [4, 0], [0, 1], [1, 1], [2, 1], [3, 1], [4, 1], [0, 2], [1, 2], [2, 2], [3, 2], [4, 2], [0, 3], [1, 3], [2, 3], [3, 3], [3, 4], [0, 4], [1, 4], [2, 4], [4, 3], [4, 4], [0, 5], [1, 5]] as const
  for (const [c, r] of casas) pisos.push(ilha(lugarDe(c, r), 158))
  arvores(casas.flatMap(([c, r], i) => { const [x, y] = lugarDe(c, r); return [[x - 68, y - 68, 1 + (i % 3) * 0.1] as const, [x + 68, y - 66, 0.9 + (i % 2) * 0.2] as const, [x - 66, y + 68, 1] as const] }))
  arvores([[-106, -104, 1.2], [106, -106], [-108, 104, 1.1], [108, 104], [-112, -550], [110, -552, 1.1], [-110, -330, 1.1], [112, -328]])
  tem(new Forma().bloco(-150, -172, -6, 300, 344, 3, T3.agua).bloco(-150, -172, -10, 300, 344, 4, T3.laje2).chao(), MAPA)
  const L = (c: number, r: number) => daqui(lugarDe(c, r))
  const placa = (texto: string, largura: number, p: Ponto, m: number, ate = m) => tem(Poder.placa(texto, largura), p, [[m, ate]])
  const degrau = (p: Ponto, h = 6, r = 9) => tem(Poder.pedestal(h, r).peca(), p)
  const vale = solto(cartaz(15, (c) => selo(c, '#3d8b4d', true)))
  const urninha = (p: Ponto, tam = 0.6) => tem(Cidade.urna().peca(), p, [[-9]], { tam })
  const votos = soltos(Cidade.cedula().peca(), 5)
  const lupa = Poder.lupa3d().peca()
  lupa.rotation.y = Math.PI / 4
  solto(lupa)
  const folha = solto(folhaDeFrente())

  // a praça: quem governa de um lado, quem faz as leis do outro
  const altos = [-68, -47, -26, 8, 28, 48, 68].map((d) => la(d, 14, 7.6))
  for (const [x, y] of altos) degrau([x, y, 0], 6, 8.6)
  tem(Poder.planalto3d().peca(), la(-44, -34), [[-9]], { tam: 0.8 })
  tem(Poder.congresso3d().peca(), la(40, -34), [[-9]], { tam: 0.8 })
  const lados = [tem(Poder.placa(tx('Governam', 'They govern'), 44), la(-47, 38), [[-9, 1], [8, 8], [38]]), tem(Poder.placa(tx('Fazem as leis', 'They make the laws'), 50), la(38, 38), [[-9, 0], [8, 8], [38]])]
  const obras = [Cidade.posto(), Cidade.escola(), Cidade.onibus()].map((f, i) => tem(f.peca(), la([-74, -47, -18][i], 58), [[0, 1]], { tam: [0.5, 0.46, 0.56][i], gira: i === 2 ? -Math.PI / 4 : 0 }))
  const naPraca = quem([0, 6, (i) => altos[i]])

  // 2 a 4: o que cada um governa
  const [p2, p3, p4] = [L(0, 0), L(1, 0), L(2, 0)]
  tem(Poder.planalto3d().peca(), p2(-36, -28), [[-9]], { tam: 0.82 })
  degrau(p2(-32, 12), 8, 10)
  placa(tx('Presidente', 'President'), 40, p2(-32, 28), 2)
  const verde = tem(S.caminhao().peca(), p2(12, -6), [[-9]], { tam: 0.95 })
  tem(new Forma().bloco(-26, -16, 0, 52, 32, 0.8, T3.agua).peca(false), p2(30, 34))
  const barco = tem(S.navio().peca(), p2(31, 33, 0.6))
  const asa = tem(S.aviao().peca(), p2(30, -34, 40), [[2, 2]])
  tem(Poder.palacioEstado3d().peca(), p3(-34, -28), [[-9]], { tam: 0.9 })
  degrau(p3(-30, 14), 8, 10)
  placa(tx('Governador', 'Governor'), 42, p3(-30, 30), 3)
  const carro = tem(S.viatura().peca(), p3(28, -6), [[-9]], { tam: 1.25 })
  tem(Poder.prefeitura3d().peca(), p4(-34, -30), [[-9]], { tam: 0.86 })
  tem(Cidade.posto().peca(), p4(30, -34), [[-9]], { tam: 0.92 })
  const c4 = lugarDe(2, 0)
  tem(Cidade.estrada(150, 22).peca(), [c4[0], c4[1] + 46, 0])
  degrau([c4[0] - 6, c4[1] + 16, 0], 8, 9)
  placa(tx('Prefeito', 'Mayor'), 32, [c4[0] - 6, c4[1] + 26, 1], 4)
  const luzes = [-48, 14, 52].map((dx) => { tem(Cidade.poste().peca(), [c4[0] + dx, c4[1] + 26, 0]); return [solto(luz(17, 0.55)), [c4[0] + dx, c4[1] + 35, 1.4] as Ponto] as const })
  const rolo = tem(Cidade.rolo().peca(), [c4[0], c4[1] + 46, 1.3])

  // 5 a 7: quanto tempo ficam e como vencem
  const p5 = L(3, 0)
  const ano = (l: typeof p5, d: number, f: number, n: number, m: number, tam = 0.9) => tem(numero(n), l(d, f), [[m, m]], { tam, gira: Math.PI / 4 })
  const pistas = [-26, 6, 38] as const
  const anos5 = pistas.map((f) => [1, 2, 3, 4].map((n) => ano(p5, -14 + n * 17, f, n, 5)))
  ;[tx('Presidente', 'President'), tx('Governador', 'Governor'), tx('Prefeito', 'Mayor')].forEach((nome, i) => placa(nome, 31, p5(-31, pistas[i] + 5), 5))
  const quatro = tem(Poder.placa(tx('4 anos', '4 years'), 40), p5(28, -44, 26), [[5, 5]])
  const p6 = L(4, 0)
  const voltas = [-26, 24] as const
  const anos6 = voltas.map((f) => [1, 2, 3, 4].map((n) => ano(p6, -12 + n * 15, f, n, 6, 0.8)))
  placa(tx('Primeira vez', '1st time'), 36, p6(-34, voltas[0] + 5), 6)
  placa(tx('Segunda vez', '2nd time'), 36, p6(-34, voltas[1] + 5), 6)
  urninha(p6(67, voltas[0] - 2), 0.8)
  for (const d of [60, 68, 76]) tem(S.cone().peca(), p6(d, voltas[1] + 4))
  const para = tem(cartaz(17, (c) => selo(c, '#c2492c', false)), p6(68, voltas[1] - 6, 6), [[6, 6]])
  const p7 = L(0, 1)
  const colunas = [-34, 0, 34].map((d) => tem(new Forma().bloco(-7, -7, 0, 14, 14, 50, T3.ouro).peca(), p7(d, -14)))
  tem(new Forma().bloco(-56, -0.7, 0, 112, 1.4, 1.6, T3.marinho).bloco(-56, -1, -26, 1.6, 2, 27.6, T3.marinho).bloco(54.4, -1, -26, 1.6, 2, 27.6, T3.marinho).peca(), p7(0, -26, 26), [[-9]], { gira: Math.PI / 4 })
  placa(tx('Mais da metade', 'More than half'), 50, p7(30, -28, 30), 7)
  const turnos = [tx('1ª votação', '1st vote'), tx('2ª votação', '2nd vote')].map((nome) => solto(Poder.placa(nome, 46)))

  // 9 a 12: quem faz as leis
  const estados = pecasDoMapa()
  let ufs: Malha['ufs'] | undefined
  const emUf = (uf: string, z = 0): Ponto => (ufs?.[uf] ? mp(ufs[uf].x, ufs[uf].y, z) : mp(480, 440, z))
  for (const uf of UFS) tem(estados[uf], () => emUf(uf, uf === 'DF' ? 1.4 : 0))
  void carrega<Malha>('mapa-brasil.json').then((m) => { ufs = m.ufs; encheMapa(m, estados, mp, 7) }, () => {})
  const trio = daqui([0, 0, 0])
  const senadores = UFS.map((uf, i) => {
    const p = [0, 1, 2].map((n) => trio((n - 1) * 5.4, n === 1 ? -1.6 : 1.6))
    const g = multidao(p, 0.62, 1, [ROUPAS[(i * 3) % 7]])[0]
    return tem(g, () => emUf(uf, uf === 'DF' ? 9 : 7.2), [[9, 9]])
  })
  const tresPorEstado = placa(tx('3 por estado', '3 per state'), 60, mp(200, 700, 6), 9)
  const nomeDf = tem(Poder.placa(tx('Distrito Federal', 'Federal District'), 58), () => emUf('DF', 22), [[9, 9]])
  const p10 = L(1, 1)
  const c10 = p10(0, 6)
  tem(new Forma().cil(0, 0, 0, 71, 1.2, '#dbe7f7', 71, 64).cil(0, 0, 1.2, 16, 0.6, T3.branco, 16, 40).peca(false), c10)
  const cadeiras: Ponto[] = []
  // 513 lugares, um por deputado federal
  const raios = Array.from({ length: 11 }, (_, i) => 24 + i * 4.4)
  const soma = raios.reduce((a, b) => a + b, 0)
  let conta = 0
  raios.forEach((r, i) => {
    const n = i === raios.length - 1 ? 513 - conta : Math.round((513 * r) / soma)
    conta += n
    for (let j = 0; j < n; j++) { const a = Math.PI * (0.88 + (1.24 * (j + 0.5)) / n); const [x, y] = trio(Math.cos(a) * r, Math.sin(a) * r); cadeiras.push([x, y, 0]) }
  })
  const camara = multidao(cadeiras, 0.36, 6).map((m) => tem(m, [c10[0], c10[1], 1.2]))
  degrau([c10[0], c10[1], 1.2], 6, 9)
  placa('513', 30, [c10[0], c10[1], 32], 10)
  const recado = solto(cartaz(16, (c) => { balao(c); c.fillStyle = '#33538a'; c.beginPath(); c.arc(92, 98, 13, 0, 7); c.arc(128, 98, 13, 0, 7); c.arc(164, 98, 13, 0, 7); c.fill() }))
  const p11 = L(2, 1)
  tem(Poder.assembleia3d().peca(), p11(0, -34))
  placa(tx('Assembleia Legislativa', 'Legislative Assembly'), 70, p11(0, -30, 38), 11)
  const leiDoEstado = tem(folhaDeFrente(), p11(0, 10), [[11, 11]])
  const p12 = L(3, 1)
  tem(Poder.camaraMunicipal3d().peca(), p12(-36, -30), [[-9]], { tam: 0.92 })
  tem(Poder.prefeitura3d().peca(), p12(38, -32), [[-9]], { tam: 0.86 })
  degrau(p12(-34, 10), 8, 9)
  placa(tx('Vereador', 'City councilor'), en ? 46 : 36, p12(-34, 25), 12)
  placa(tx('Prefeito', 'Mayor'), 32, p12(34, 25), 12)
  tem(Poder.bancada(24, 7).peca(), p12(50, 8), [[-9]], { gira: Math.PI / 4 })
  const papeis = [0, 1].map((i) => tem(folhaDeFrente(), p12(45 + i * 11, 8, 8.2), [[12, 12]], { tam: 0.5 }))
  const leiDaCidade = tem(folhaDeFrente(), p12(-12, 14), [[12, 12]], { tam: 0.8 })

  // 13 e 36: 8 anos e 4 anos
  const p13 = L(4, 1)
  const [fSen, fDep] = [-16, 26]
  const dAno = (n: number) => -54 + n * 13.4
  const oito = Array.from({ length: 8 }, (_, i) => tem(numero(i + 1), p13(dAno(i + 1), fSen), [[13, 13], [36, 36]], { tam: 0.72, gira: Math.PI / 4, quando: (T, s) => (T > 24 ? certo(s, 'q10') : 1) }))
  for (let i = 1; i <= 4; i++) tem(numero(i), p13(dAno(i), fDep), [[13, 13]], { tam: 0.72, gira: Math.PI / 4 })
  tem(Poder.placa(tx('Senador', 'Senator'), 34), p13(-34, fSen - 16, 9), [[13, 13], [36, 36]])
  placa(tx('Deputados e vereador', 'Deputies and councilor'), 54, p13(37, fDep + 4), 13)
  const pergunta = tem(cartaz(30, (c) => { balao(c); interroga(c) }), (T) => (T > 36.5 ? L(1, 3)(0, -12, 18) : p13(4, fSen, 6)), [[36, 37]], { quando: (T, s) => 1 - certo(s, T > 36.5 ? 'q11' : 'q10') })
  // 14: a volta que não tem fim
  const p14 = L(0, 2)
  tem(new Forma().cil(0, 0, 0, 48, 1.2, T3.areia, 48, 60).cil(0, 0, 1.2, 33, 0.6, T3.grama, 33, 60).peca(false), p14(0, 2))
  urninha(p14(0, -16, 1.8), 1.1)

  // 15 a 18: quem fica no lugar
  const p15 = L(1, 2)
  const pares = [-46, 0, 46] as const
  for (const d of pares) { degrau(p15(d, -4), 6, 15); urninha(p15(d, 20), 0.62) }
  ;[tx('Presidente e vice', 'President and vice'), tx('Governador e vice', 'Governor and vice'), tx('Prefeito e vice', 'Mayor and vice')].forEach((nome, i) => placa(nome, 41, p15(pares[i], 36), 15))
  const p16 = L(2, 2)
  tem(Poder.prefeitura3d().peca(), p16(0, -38), [[-9]], { tam: 0.95 })
  tem(Poder.cadeira3d('#3f8f5b').peca(), p16(0, -2), [[-9]], { tam: 1.5, gira: Math.PI / 4 })
  const mala = tem(S.mala().peca(), p16(-10, 14), [[16, 16]], { gira: Math.PI / 4 })
  const [viceP, prefeita] = [tx('Vice-prefeita', 'Vice mayor'), tx('Prefeita', 'Mayor')].map((nome, i) => solto(Poder.placa(nome, i ? 36 : 44)))
  const p17 = L(3, 2)
  tem(Poder.congresso3d().peca(), p17(0, -40), [[-9]], { tam: 0.95 })
  tem(Poder.cadeira3d().peca(), p17(-14, -2), [[-9]], { tam: 1.5, gira: Math.PI / 4 })
  placa(tx('Senador', 'Senator'), 36, p17(-14, 34), 17)
  placa(tx('2 suplentes', '2 substitutes'), 42, p17(38, 30), 17)
  const p18 = L(4, 2)
  const fila = [-40, -19, 2, 23, 44] as const
  fila.forEach((d, i) => { tem(new Forma().bloco(-6, -6, 0, 12, 12, 40 - i * 7.4, T3.ouro).peca(), p18(d, -26), [[-9]], { gira: Math.PI / 4 }); ano(p18, d, -8, i + 1, 18, 0.62) })
  const cadeirasDoPartido = [-34, -8].map((d) => tem(Poder.cadeira3d(T3.madeira).peca(), p18(d, 38), [[-9]], { tam: 1.05, gira: Math.PI / 4 }))
  const doPartido = tem(bandeiraDoPartido('circulo'), p18(-60, -20), [[-9]], { tam: 0.62 })

  // 19 a 22: a equipe
  const p19 = L(0, 3)
  tem(Cidade.mesa().peca(), p19(14, 6), [[-9]], { tam: 1.25 })
  urninha(p19(-46, 20), 0.9)
  const semVoto = tem(cartaz(20, (c) => selo(c, '#c2492c', false)), p19(-46, 21, 19), [[19, 19]])
  const roda = (i: number): Ponto => p19(14 + Math.cos((i * Math.PI) / 2 + 0.5) * 30, 6 + Math.sin((i * Math.PI) / 2 + 0.5) * 24)
  const p20 = L(1, 3)
  tem(Poder.planalto3d().peca(), p20(0, -46), [[-9]], { tam: 0.95 })
  degrau(p20(0, -12), 9, 10)
  const postos = [-48, -16, 16, 48] as const
  const simbolos = [cruz(), S.capelo(), Cidade.moeda(), Cidade.arvore(0.8)].map((f, i) => tem(f.peca(), p20(postos[i], 10, [17, 20, 24, 15][i]), [[20, 20], [37, 37]], { tam: [0.85, 0.8, 1.7, 0.9][i], gira: i === 1 ? 0.3 : Math.PI / 4 }))
  ;[tx('Saúde', 'Health'), tx('Educação', 'Education'), tx('Dinheiro', 'Money'), tx('Natureza', 'Nature')].forEach((nome, i) => tem(Poder.placa(nome, 30), p20(postos[i], 24), [[20, 20], [37, 37]]))
  const p21 = L(2, 3)
  tem(Poder.palacioEstado3d().peca(), p21(-38, -34), [[-9]], { tam: 0.8 })
  tem(Poder.prefeitura3d().peca(), p21(38, -34), [[-9]], { tam: 0.8 })
  for (const d of [-38, 38]) degrau(p21(d, 0), 7, 9)
  for (const d of [-38, 38]) placa(tx('Secretários', 'Secretaries'), 42, p21(d, 38), 21)
  const p22 = L(3, 3)
  tem(Poder.planalto3d().peca(), p22(-30, -36), [[-9]], { tam: 0.86 })
  degrau(p22(-34, 6), 8, 10)
  tem(Poder.cadeira3d().peca(), p22(16, 0), [[-9]], { tam: 1.5, gira: Math.PI / 4 })
  placa(tx('Ministro', 'Minister'), 36, p22(16, 34), 22)

  // 23 a 26: os ministérios, um prédio para cada assunto
  const vagas = Array.from({ length: 8 }, (_, i) => -84 + i * 24)
  tem(new Forma().bloco(-112, -16, 0, 224, 32, 0.8, T3.grama).peca(false), le(0, 16), [[-9]], { gira: Math.PI / 4 })
  const ministerios = [...vagas, vagas[7]].map((d) => {
    const f = new Forma().bloco(-10, -7, 0, 20, 14, 30, T3.branco).bloco(10, -5, 2, 0.6, 10, 26, T3.folha).bloco(-3, 7, 0, 6, 0.8, 7, T3.escuro)
    for (let z = 9; z < 28; z += 5) f.bloco(-8.4, 7, z, 16.8, 0.6, 3, T3.vidro)
    return tem(f.peca(), le(d, -26), [[-9]], { gira: Math.PI / 4 })
  })
  const assuntos = [cruz(), S.capelo(), Cidade.moeda(), Cidade.arvore(0.8), S.globo(), Cidade.capacete(), S.aviao(), Cidade.bola()].map((f, i) => tem(f.peca(), le(vagas[i], -26, [32, 35, 38, 31, 41, 5, 33, 32][i]), [[23, 26]], { tam: [0.75, 0.75, 1.7, 0.72, 0.62, 2.2, 0.5, 1.7][i], gira: i === 1 ? 0.3 : Math.PI / 4 }))
  ;[tx('Saúde', 'Health'), tx('Educação', 'Education'), tx('Fazenda', 'Finance'), tx('Meio ambiente', 'Environment'), tx('Relações Exteriores', 'Foreign Affairs')].forEach((nome, i) => placa(nome, i > 2 ? 22.6 : 22, le(vagas[i], -14), i < 3 ? 24 : 25))
  const remedio = tem(cruz().peca(), le(vagas[0] + 6, 6, 0), [[24, 24]], { tam: 0.6, gira: Math.PI / 4 })
  tem(S.quadroNegro().peca(), le(vagas[1] + 2, 4), [[24, 24]], { tam: 0.7, gira: Math.PI / 4 })
  tem(Cidade.cofre().peca(), le(vagas[2] + 2, 4), [[24, 24]], { tam: 0.6, gira: Math.PI / 4 })
  const moedas = soltos(Cidade.moeda().peca(), 3)
  const mata = [[-8, 0, 0.7], [2, 5, 0.85], [-2, 14, 0.7], [8, 12, 0.6]].map(([d, f, k]) => tem(Cidade.arvore(k).peca(), le(vagas[3] + d - 2, f + 4), [[25, 25]]))
  const mundo = tem(S.globo().peca(), le(vagas[4] + 6, 8, 12), [[25, 25]], { tam: 0.8 })
  tem(new Forma().cil(0, 0, 0, 5, 3, T3.madeira, 3, 20).peca(), le(vagas[4] + 6, 8), [[25, 25]])
  const leiDosMinisterios = tem(folhaDeFrente(), le(28, 26), [[26, 26]], { tam: 1.2 })

  // 27: um boneco para cada 100 vagas
  const grade = (n: number, d0: number, f0: number, colunas: number, passo: number): Ponto[] => Array.from({ length: n }, (_, i) => lt(d0 + (i % colunas) * passo + (Math.floor(i / colunas) % 2) * passo * 0.4, f0 + Math.floor(i / colunas) * passo * 1.25)).map(([x, y]) => [x - TAPETES[0], y - TAPETES[1], 0])
  const tapete = (d: number, f: number, w: number, h: number, cor: string) => tem(new Forma().bloco(-w / 2, -h / 2, 0, w, h, 1, cor).peca(false), lt(d, f), [[-9]], { gira: Math.PI / 4 })
  tapete(-30, 0, 124, 144, '#fbe7a6')
  tapete(66, -22, 46, 74, '#dbe7f7')
  tapete(66, 46, 46, 34, '#e6def7')
  const povo = [
    ...multidao(grade(584, -87, -65, 26, 4.5), 0.42, 4, [T3.tijolo, T3.azul, T3.lilas, T3.folha]),
    ...multidao(grade(111, 48, -52, 9, 4.5), 0.42, 2, ['#3f8f5b', T3.madeira]),
    ...multidao(grade(17, 48, 36, 9, 4.5), 0.42, 1, [T3.marinho]),
  ].map((m) => tem(m, [TAPETES[0], TAPETES[1], 1]))
  const nomesTapete = [
    placa(tx('Vereadores: 58.435', 'City councilors: 58,435'), 92, lt(-30, 84), 27),
    placa(tx('Prefeitos e vices', 'Mayors and vices'), 50, lt(65, 24), 27),
    placa(tx('Todos os outros', 'All the others'), 50, lt(65, 72), 27),
  ]
  tem(Poder.placa(tx('1 boneco = 100 vagas', '1 figure = 100 seats'), 84, T3.branco, '#1c335a'), lt(50, -76, 10), [[27, 27]])

  // 28 a 31: quanto ganham
  const p28 = L(3, 4)
  const cinco = [-50, -25, 0, 25, 50] as const
  const iguais = cinco.map((d) => tem(pilha(12).peca(), p28(d, -8), [[28, 28]]))
  ;[tx('Presidente', 'President'), 'Vice', tx('Ministro', 'Minister'), tx('Deputado federal', 'Federal deputy'), tx('Senador', 'Senator')].forEach((nome, i) => placa(nome, [32, 24, 30, 46, 30][i], p28(cinco[i], [26, 40, 26, 47, 26][i]), 28))
  tem(Poder.placa('R$ 46.366,19', 80), p28(0, -20, 34), [[28, 28]])
  const p29 = L(0, 4)
  tem(Poder.congresso3d().peca(), p29(0, -38), [[-9]], { tam: 1.05 })
  const decreto = tem(folhaDeFrente(), p29(0, 12), [[29, 29]], { tam: 1.1 })
  const valor = tem(Cidade.moeda().peca(), p29(-17, 20, 5), [[29, 29]], { tam: 1.5, gira: Math.PI / 4 })
  const p30 = L(1, 4)
  const quatroPilhas = [[-42, 15], [4, 3], [28, 6], [52, 11]].map(([d, n]) => tem(pilha(n).peca(), p30(d, 10), [[30, 30]], { tam: 1.15 }))
  placa(tx('Deputado estadual', 'State deputy'), 42, p30(-41, 40), 30)
  tem(Poder.placa(tx('Vereador', 'City councilor'), 44), p30(28, 40), [[30, 30]])
  tem(Poder.assembleia3d().peca(), p30(-44, -30), [[-9]], { tam: 0.6 })
  for (const [d, f, k] of [[-6, -22, 0.8], [14, -30, 0.8], [26, -18, 0.75], [38, -34, 0.8], [60, -14, 0.7]] as const) tem(S.casa3d(k === 0.8 ? T3.areia : T3.branco, k === 0.75 ? T3.azul : T3.tijolo).peca(), p30(d, f), [[-9]], { tam: k })
  for (const [d, h] of [[46, 34], [58, 44]] as const) { const f = new Forma().bloco(-6, -6, 0, 12, 12, h, d === 46 ? T3.azul : T3.lilas); for (let z = 5; z < h - 4; z += 7) f.bloco(-4.4, 6, z, 8.8, 0.6, 3.6, T3.branco); tem(f.peca(), p30(d, -32)) }
  const p31 = L(2, 4)
  const alturas = [16, 7, 11, 4] as const
  const TETO = 16 * 1.9 * 1.1 + 1
  const salarios = [-42, -8, 20, 48].map((d, i) => tem(pilha(alturas[i]).peca(), p31(d, -6), [[31, 31]], { tam: 1.1 }))
  tem(new Forma().bloco(-62, -11, 0, 124, 22, 1.8, T3.vidro).bloco(-63, 10.6, -0.4, 126, 1.6, 2.6, T3.marinho).peca(), p31(0, -8, TETO), [[-9]], { gira: Math.PI / 4 })
  for (const d of [-62, 62]) for (const f of [-18, 2]) tem(new Forma().cil(0, 0, 0, 1.2, TETO, T3.marinho, 1.2, 12).peca(), p31(d, f))
  placa(tx('Teto', 'Limit'), 28, p31(8, -8, TETO + 3), 31)
  placa(tx('Ministro do STF', 'Supreme Court justice'), 46, p31(-36, 34), 31)

  // 32 a 35: os partidos, todos inventados
  const p33 = L(4, 3)
  const grupos = [[-44, 'circulo'], [0, 'quadrado'], [44, 'triangulo']] as const
  const bandeiras = grupos.map(([d, q]) => tem(bandeiraDoPartido(q), p33(d - 12, -28), [[-9]], { tam: 0.72 }))
  const ideias = grupos.map(([d, q]) => tem(ideia(q, 20), p33(d, 2, 20), [[32, 32]]))
  const p34 = L(4, 4)
  tem(Poder.bancada(32, 8).peca(), p34(-28, -2), [[-9]], { gira: Math.PI / 4 })
  const doBalcao = tem(bandeiraDoPartido('quadrado'), p34(-52, -24), [[-9]], { tam: 0.72 })
  const ficha = tem(folhaDeFrente(), p34(-28, -3, 9.2), [[33, 33]], { tam: 0.62 })
  tem(Cidade.tribuna().peca(), p34(36, -6), [[-9]], { tam: 0.95 })
  placa(tx('Partido', 'Party'), 32, p34(-28, 27), 33)
  placa(tx('Candidato', 'Candidate'), 38, p34(36, 20), 33)
  const cracha = solto(cartaz(13, (c) => { c.fillStyle = '#ffffff'; c.strokeStyle = '#33538a'; c.lineWidth = 12; c.beginPath(); c.roundRect(20, 20, 216, 216, 40); c.fill(); c.stroke(); forma(c, 'quadrado', 128, 128, 62) }))
  const p35 = L(0, 5)
  const dois = [0, 1].map((i) => tem(bandeiraDoPartido(i ? 'quadrado' : 'circulo'), p35(i ? 6 : -62, -12), [[-9]], { tam: 0.72 }))
  tem(Cidade.praca().peca(), p35(-38, -30), [[-9]], { tam: 0.82 })
  tem(Cidade.estrada(56, 20).peca(), p35(40, -34))
  const linha = tem(Cidade.onibus().peca(), p35(40, -34, 0.6), [[-9]], { tam: 0.72 })
  placa(tx('Partido Círculo', 'Circle Party'), 46, p35(-40, 20), 34)
  placa(tx('Partido Quadrado', 'Square Party'), 48, p35(42, 20), 34)
  const p36 = L(1, 5)
  const juntas = [0, 1].map((i) => tem(bandeiraDoPartido(i ? 'quadrado' : 'circulo'), p36(i ? 26 : -34, -18), [[-9]], { tam: 0.72 }))
  const abraco = solto(anel(50))
  const federacao = solto(Poder.placa(tx('Federação', 'Federation'), 48))

  // quem passa por cada lugar
  const entraNoLugar = (sai: number, entra: number, cadeira: Ponto, fora: Ponto, espera: Ponto, k: number, t: number) => {
    // 0 a .3 está no cargo; sai; quem espera anda até a cadeira
    const x = ciclo(t, 10)
    passeia(gente[sai], k, x, [[0, cadeira], [0.16, cadeira], [0.36, fora], [0.97, fora], [1, cadeira]])
    some(gente[sai], k, morro(x, 0, 0.05, 0.32, 0.39))
    passeia(gente[entra], k, x, [[0, espera], [0.4, espera], [0.58, cadeira], [0.95, cadeira], [1, espera]])
    some(gente[entra], k, 1 - morro(x, 0.93, 0.97, 0.98, 1))
    const v = k * morro(x, 0.6, 0.66, 0.84, 0.92)
    ergue(entra, v, t)
    return x
  }
  const inicio: Momento = {
    v: olha(la, -2, 8, 25, 174, 122), g: naPraca,
    vida(k, t) {
      // a lei sai de quem faz as leis e vira serviço do lado de quem governa
      const x = ciclo(t, 9)
      for (let i = 3; i < 7; i++) ergue(i, k * morro(x, 0.03 + (i - 3) * 0.03, 0.08 + (i - 3) * 0.03, 0.26, 0.32), t)
      const v = entre(x, 0.3, 0.48)
      const [a, b] = [la(42, 6, 26), la(-44, 6, 26)]
      em(folha, [mistura(a[0], b[0], v), mistura(a[1], b[1], v), 26 + 14 * Math.sin(Math.PI * v)])
      mostra(folha, k * morro(x, 0.12, 0.2, 0.5, 0.58), 0.8)
      for (let i = 0; i < 3; i++) ergue(i, k * morro(x, 0.54, 0.6, 0.86, 0.94), t)
      obras.forEach((o, i) => { const e = morro(x, 0.56 + i * 0.05, 0.62 + i * 0.05, 0.93, 0.99); some(o, k, e); salta(o, k * morro(x, 0.56 + i * 0.05, 0.6 + i * 0.05, 0.62 + i * 0.05, 0.7 + i * 0.05), 4) })
      pulsa(lados[0], k * 0.1 * morro(x, 0.52, 0.6, 0.7, 0.8))
      pulsa(lados[1], k * 0.1 * morro(x, 0.03, 0.1, 0.2, 0.28))
    },
  }
  const lado = (n: 24 | 25): Momento => ({
    v: olha(le, n === 24 ? -61 : -2, -4, 20, n === 24 ? 94 : 76, n === 24 ? 82 : 78),
    g: n === 24 ? quem(so(14, le(vagas[0] - 6, 10)), so(15, le(vagas[0] + 15, 13)), so(16, le(vagas[1] - 9, 10)), so(17, le(vagas[1] - 3, 17)), so(18, le(vagas[1] + 8, 18)), so(19, le(vagas[2] + 14, 14))) : quem(so(14, le(vagas[3] + 12, 14)), so(15, le(vagas[4] - 6, 16)), so(16, le(vagas[4] + 18, 16))),
    vida(k, t) {
      const i = n === 24 ? Math.floor(t / 3) % 3 : 3 + (Math.floor(t / 3) % 2)
      const v = k * morro(ciclo(t, 3), 0.08, 0.24, 0.72, 0.92)
      salta(assuntos[i], v, 3)
      pulsa(ministerios[i], 0.06 * v)
      if (n === 24) {
        pulsa(remedio, i === 0 ? v * 0.3 : 0)
        ergue(15, i === 0 ? v : 0, t)
        ergue(17, i === 1 ? v : 0, t)
        fala(gente[16], t, i === 1 ? v : 0)
        const c = le(vagas[2] + 2, 4, 17)
        moedas.forEach((o, m) => chegaEFica(o, k, ciclo(t, 3, m / 3), [c[0] + (m - 1) * 3, c[1] - (m - 1) * 3, c[2] + 14], c, 0, 0.7, 0.7))
        ergue(19, i === 2 ? v : 0, t)
      } else {
        mata.forEach((o, m) => { o.rotation.z += k * 0.05 * onda(t, 3.4, m * 0.2); pulsa(o, i === 3 ? v * 0.12 : 0) })
        mundo.rotation.y = t * 0.4 * k
        ;[15, 16].forEach((g, m) => fala(gente[g], t, k * vez(t, 2, 1.8, m), g))
        ergue(14, i === 3 ? v : 0, t)
      }
    },
  })

  return pronta([
    inicio,
    { ...inicio, v: olha(la, -50, 22, 16, 110, 92) },
    {
      v: olha(p2, 0, 0, 22, 144, 108), g: quem(so(0, p2(-32, 12, 9.6)), so(20, p2(-6, 14)), so(21, p2(4, 26)), so(22, p2(50, 8))),
      vida(k, t) {
        const x = ciclo(t, 9)
        ergue(0, k * morro(x, 0.02, 0.08, 0.86, 0.94), t)
        ;[20, 21, 22].forEach((g, i) => { const v = k * morro(x, 0.1 + i * 0.26, 0.16 + i * 0.26, 0.3 + i * 0.26, 0.38 + i * 0.26); mao(gente[g], v); salta(gente[g], v, 2) })
        verde.position.x += k * 9 * onda(t, 9)
        barco.position.x += k * 6 * onda(t, 9, 0.7)
        barco.position.y += k * 0.7 * onda(t, 3.1)
        const w = ciclo(t, 9, 0.35)
        asa.position.x += k * 46 * (w * 2 - 1)
        some(asa, k, morro(w, 0, 0.1, 0.88, 0.99))
      },
    },
    {
      v: olha(p3, 0, 0, 20, 136, 104), g: quem(so(1, p3(-30, 14, 9.6)), so(23, p3(12, 16)), so(24, p3(32, 22))),
      vida(k, t) {
        const x = ciclo(t, 8)
        ergue(1, k * morro(x, 0.04, 0.1, 0.34, 0.42), t)
        fala(gente[1], t, k * morro(x, 0.04, 0.1, 0.34, 0.42))
        ;[23, 24].forEach((g, i) => { const v = k * morro(x, 0.24 + i * 0.06, 0.3 + i * 0.06, 0.58, 0.66); mao(gente[g], v); salta(gente[g], v, 2) })
        carro.position.x += k * 16 * morro(x, 0.56, 0.74, 0.84, 0.98)
      },
    },
    {
      v: olha(p4, 0, 2, 18, 146, 108), g: quem(so(2, [c4[0] - 6, c4[1] + 16, 9.6]), so(14, [c4[0] + 30, c4[1] + 8, 0]), so(15, [c4[0] + 34, c4[1] - 4, 0]), so(16, [c4[0] - 40, c4[1] + 27, 0])),
      vida(k, t) {
        const x = ciclo(t, 9)
        ergue(2, k * morro(x, 0.02, 0.08, 0.8, 0.9), t)
        rolo.position.x += k * 44 * onda(t, 9)
        luzes.forEach(([l, p], i) => { em(l, p); mostra(l, k * morro(x, 0.2 + i * 0.1, 0.28 + i * 0.1, 0.86, 0.96)) })
        passeia(gente[14], k, x, [[0, [c4[0] + 30, c4[1] + 8, 0]], [0.5, [c4[0] + 6, c4[1] - 22, 0]], [1, [c4[0] + 30, c4[1] + 8, 0]]])
        fala(gente[15], t, k * 0.5)
      },
    },
    {
      v: olha(p5, 5, 4, 13, 132, 104), g: quem([0, 2, (i) => p5(-9, pistas[i])]),
      vida(k, t) {
        const x = ciclo(t, 9) * 6
        pistas.forEach((f, i) => {
          passeia(gente[i], k, x, [[0, p5(-9, f)], [0.4, p5(-9, f)], ...[1, 2, 3, 4].flatMap((n) => [[n - 0.1, p5(-14 + n * 17, f, 2)], [n + 0.35, p5(-14 + n * 17, f, 2)]] as [number, Ponto][]), [5.8, p5(54, f, 2)], [5.9, p5(-9, f)], [6, p5(-9, f)]])
          some(gente[i], k, 1 - morro(x, 5.6, 5.8, 5.9, 6))
          anos5[i].forEach((o, n) => salta(o, k * morro(x, n + 0.7, n + 0.95, n + 1.1, n + 1.4), 2))
          ergue(i, k * morro(x, 4.2, 4.4, 5.2, 5.5), t)
        })
        some(quatro, k, morro(x, 4, 4.3, 5.4, 5.7))
      },
    },
    {
      v: olha(p6, 10, 2, 13, 162, 112), g: quem(so(1, p6(-9, voltas[0]))),
      vida(k, t) {
        const x = ciclo(t, 13) * 13
        const anda = (f: number, a: number) => [1, 2, 3, 4].flatMap((n) => [[a + n * 0.9 - 0.2, p6(-12 + n * 15, f, 2)], [a + n * 0.9 + 0.2, p6(-12 + n * 15, f, 2)]] as [number, Ponto][])
        passeia(gente[1], k, x, [[0, p6(-9, voltas[0])], [0.3, p6(-9, voltas[0])], ...anda(voltas[0], 0), [6.2, p6(48, voltas[0], 2)], [6.3, p6(-9, voltas[1])], ...anda(voltas[1], 6.2), [12.7, p6(48, voltas[1], 2)], [12.8, p6(-9, voltas[0])]])
        some(gente[1], k, 1 - morro(x, 5.9, 6.2, 6.3, 6.6) - morro(x, 12.4, 12.7, 12.8, 13))
        const u = p6(67, voltas[0] - 2)
        votos.slice(0, 3).forEach((o, i) => votoCai(o, k, (x - 4 - i * 0.4) / 1.2, u, 17))
        ergue(1, k * morro(x, 4.8, 5.1, 5.7, 5.9), t)
        voltas.forEach((_, v) => anos6[v].forEach((o, n) => salta(o, k * morro(x, v * 6.2 + n * 0.9 + 0.7, v * 6.2 + n * 0.9 + 0.9, v * 6.2 + n * 0.9 + 1, v * 6.2 + n * 0.9 + 1.3), 2)))
        pulsa(para, k * 0.3 * morro(x, 10.4, 10.7, 11.6, 12.2))
      },
    },
    {
      v: olha(p7, 0, -2, 20, 128, 100), g: quem([10, 12, (i) => p7(-34 + i * 34, 14)]),
      vida(k, t) {
        const x = ciclo(t, 13)
        const [um, dois2] = [morro(x, 0.02, 0.18, 0.92, 0.98), entre(x, 0.46, 0.58)]
        const h1 = [22.5, 17.5, 10]
        const h2 = [29, 21, 0]
        colunas.forEach((o, i) => { const h = (mistura(h1[i], h2[i], dois2) * um) / 50; o.scale.y = mistura(h1[i] / 50, Math.max(h, 0.004), k); if (i === 2) some(o, k, 1 - entre(x, 0.4, 0.48)) })
        passeia(gente[12], k, x, [[0, p7(34, 14)], [0.36, p7(34, 14)], [0.46, p7(62, 24)], [0.96, p7(62, 24)], [1, p7(34, 14)]])
        some(gente[12], k, 1 - morro(x, 0.4, 0.47, 0.95, 1))
        turnos.forEach((o, i) => { em(o, p7(-22, 36)); mostra(o, k * (i ? morro(x, 0.46, 0.5, 0.94, 0.99) : morro(x, 0.01, 0.05, 0.4, 0.45))) })
        ergue(10, k * morro(x, 0.62, 0.68, 0.88, 0.94), t)
        salta(gente[10], k * morro(x, 0.62, 0.68, 0.88, 0.94) * (0.5 + 0.5 * onda(t, 1.6)), 2)
      },
    },
    {
      v: olha(la, -2, 8, 25, 174, 122), g: naPraca,
      vida(k, t) {
        const x = ciclo(t, 10)
        em(folha, la(38, 6, 27))
        mostra(folha, k * morro(x, 0.02, 0.08, 0.38, 0.44), 1.1)
        for (let i = 3; i < 7; i++) ergue(i, k * morro(x, 0.06 + (i - 3) * 0.03, 0.1 + (i - 3) * 0.03, 0.34, 0.4), t)
        em(vale, la(43, 8, 40))
        carimba(vale, k, x, 0.24, 0.36)
        const d = x < 0.76 ? mistura(-66, -22, entre(x, 0.52, 0.76)) : mistura(-22, -66, entre(x, 0.8, 0.96))
        em(lupa, la(mistura(20, d, entre(x, 0.42, 0.52)), 26, 18 + 1.5 * onda(t, 2)))
        mostra(lupa, k * morro(x, 0.4, 0.48, 0.92, 0.99), 1.1)
        for (let i = 0; i < 3; i++) fala(gente[i], t, k * morro(x, 0.5, 0.56, 0.88, 0.96), i)
      },
    },
    {
      v: [MAPA[0], MAPA[1] + 4, 2, 248, 184, 0], g: [],
      vida(k, t) {
        const x = ciclo(t, 9)
        UFS.forEach((uf, i) => {
          const n = uf === 'DF' ? 26 : UFS.filter((u) => u !== 'DF').indexOf(uf)
          const a = uf === 'DF' ? 0.62 : 0.03 + n * 0.02
          const v = k * morro(x, a, a + 0.05, a + 0.06, a + 0.14)
          some(senadores[i], k, morro(x, a, a + 0.05, 0.94, 0.99))
          salta(senadores[i], v, 7)
          salta(estados[uf], v, 3)
        })
        const v = k * morro(x, 0.62, 0.7, 0.86, 0.94)
        salta(nomeDf, v, 5)
        pulsa(nomeDf, v * 0.14)
        pulsa(tresPorEstado, k * 0.1 * morro(x, 0.05, 0.12, 0.5, 0.6))
      },
    },
    {
      v: olha(p10, 0, 4, 12, 160, 108), g: quem(so(4, [c10[0], c10[1], 9]), [14, 18, (i) => p10(-22 + i * 11, 48 + (i % 2) * 6)]),
      vida(k, t) {
        const x = ciclo(t, 8)
        camara.forEach((m, i) => salta(m, k * Math.max(0, onda(t, 2.6, i / 6)), 1.8))
        const de = gente[14 + (Math.floor(t / 8) % 5)].position
        chegaEFica(recado, k, x / 0.55, [de.x, de.z, 15], [c10[0], c10[1], 21], 6, 1, 0.55)
        for (let i = 14; i < 19; i++) mao(gente[i], k * (i - 14 === Math.floor(t / 8) % 5 ? morro(x, 0, 0.08, 0.3, 0.4) : 0))
        ergue(4, k * morro(x, 0.52, 0.6, 0.86, 0.95), t)
        fala(gente[4], t, k * morro(x, 0.5, 0.58, 0.9, 0.97))
      },
    },
    {
      v: olha(p11, -1, -4, 24, 146, 114), g: quem(so(5, p11(-18, 22)), enche(p11, 14, 17, -58, 16), enche(p11, 26, 29, 18, 16)),
      vida(k, t) {
        const x = ciclo(t, 7)
        ;[5, 14, 15, 17, 18, 19, 21].forEach((g, i) => mao(gente[g], k * morro(x, 0.1 + i * 0.04, 0.16 + i * 0.04, 0.86, 0.94)))
        em(vale, p11(6, 14, 17))
        carimba(vale, k, x, 0.5, 0.88)
        salta(leiDoEstado, k * morro(x, 0.46, 0.54, 0.58, 0.68), 3)
      },
    },
    {
      v: olha(p12, 0, -2, 20, 148, 106), g: quem(so(6, p12(-34, 10, 9.6)), so(2, p12(30, 10))),
      vida(k, t) {
        const x = ciclo(t, 10)
        em(vale, p12(-8, 16, 14))
        carimba(vale, k, x, 0.1, 0.4)
        salta(leiDaCidade, k * morro(x, 0.06, 0.12, 0.16, 0.24), 3)
        ergue(6, k * morro(x, 0.02, 0.08, 0.36, 0.44), t)
        const v = entre(x, 0.46, 0.6)
        const passa = 10 * onda(x, 0.2, 0.05) * morro(x, 0.6, 0.64, 0.84, 0.9)
        const [a, b] = [p12(-20, 14, 24), p12(50 + passa, 14, 20)]
        em(lupa, [mistura(a[0], b[0], v), mistura(a[1], b[1], v), mistura(a[2], b[2], v) + 8 * Math.sin(Math.PI * v)])
        mostra(lupa, k * morro(x, 0.42, 0.48, 0.9, 0.98), 0.95)
        papeis.forEach((o, i) => salta(o, k * morro(x, 0.6 + i * 0.1, 0.64 + i * 0.1, 0.7 + i * 0.1, 0.76 + i * 0.1), 2))
        fala(gente[2], t, k * morro(x, 0.58, 0.64, 0.86, 0.94))
      },
    },
    {
      v: olha(p13, 0, 2, 14, 148, 98), g: quem(so(3, p13(-54, fSen)), so(4, p13(-54, fDep - 5)), so(5, p13(-60, fDep + 3)), so(6, p13(-49, fDep + 4))),
      vida(k, t) {
        const x = ciclo(t, 12) * 12
        const passo = (n: number) => [[n * 1.1 - 0.2, n], [n * 1.1 + 0.3, n]] as const
        const vai = (g: number, ate: number, dd: number, df: number, f: number) => {
          const casa = (n: number): Ponto => p13(dAno(n) + dd, f + df, n ? 1.6 : 0)
          passeia(gente[g], k, x, [[0, casa(0)], [0.4, casa(0)], ...Array.from({ length: ate }, (_, n) => passo(n + 1)).flat().map(([a, n]) => [a, casa(n)] as [number, Ponto]), [11.7, casa(ate)], [11.8, casa(0)]])
          some(gente[g], k, 1 - morro(x, 11.4, 11.7, 11.8, 12))
          ergue(g, k * morro(x, ate * 1.1, ate * 1.1 + 0.3, ate * 1.1 + 1.4, ate * 1.1 + 1.9), t)
        }
        vai(3, 8, 0, 0, fSen)
        vai(4, 4, 0, -5, fDep); vai(5, 4, -5, 4, fDep); vai(6, 4, 5, 4, fDep)
        oito.forEach((o, n) => salta(o, k * morro(x, n * 1.1 + 0.8, n * 1.1 + 1, n * 1.1 + 1.2, n * 1.1 + 1.5), 2))
      },
    },
    {
      v: olha(p14, 0, 2, 12, 122, 92), g: quem([3, 6, (i) => p14(Math.cos(i * 1.57) * 41, 2 + Math.sin(i * 1.57) * 41, 1.2)]),
      vida(k, t) {
        const x = ciclo(t, 24)
        const u = p14(0, -16, 1.8)
        for (let i = 0; i < 4; i++) {
          const a = i * 1.57 + x * Math.PI * 2
          const p = p14(Math.cos(a) * 41, 2 + Math.sin(a) * 41, 1.2 + Math.abs(onda(t, 0.9, i * 0.2)) * 1.2)
          em(gente[3 + i], [mistura(gente[3 + i].position.x, p[0], k), mistura(gente[3 + i].position.z, p[1], k), mistura(gente[3 + i].position.y, p[2], k)])
          // passa pela urna, recebe votos e segue
          const perto = ciclo(i / 4 + x, 1, 0.25 + 0.06)
          ergue(3 + i, k * morro(perto, 0, 0.03, 0.08, 0.11), t)
          votoCai(votos[i], k, perto / 0.12, u, 24, 1)
        }
      },
    },
    {
      v: olha(p15, -4, 6, 14, 162, 104), g: quem([0, 2, (i) => p15(pares[i] - 6, -2, 7.6)], [7, 9, (i) => p15(pares[i] + 6, -6, 7.6)]),
      vida(k, t) {
        pares.forEach((d, i) => {
          const x = ciclo(t, 9) * 3 - i
          votoCai(votos[i], k, x / 0.5, p15(d, 20), 14, 0.9)
          const v = k * morro(x, 0.34, 0.44, 0.84, 0.98)
          ergue(i, v, t); ergue(7 + i, v, t)
          salta(gente[i], v, 1.6); salta(gente[7 + i], v, 1.6)
        })
      },
    },
    {
      v: olha(p16, 0, -4, 22, 138, 108), g: quem(so(2, p16(0, 12)), so(9, p16(34, 14)), so(14, p16(-40, 28)), so(15, p16(56, 30))),
      vida(k, t) {
        const x = entraNoLugar(2, 9, p16(0, 12), p16(-52, 22), p16(34, 14), k, t)
        em(mala, [mistura(mala.position.x, gente[2].position.x + 3, k), mistura(mala.position.z, gente[2].position.z + 9, k), gente[2].position.y])
        some(mala, k, morro(x, 0.1, 0.15, 0.32, 0.39))
        const p = gente[9].position
        em(viceP, [p.x + 9, p.z + 9, 0]); mostra(viceP, k * (1 - morro(x, 0.54, 0.6, 0.97, 1)))
        em(prefeita, p16(0, 32)); mostra(prefeita, k * morro(x, 0.6, 0.66, 0.92, 0.96))
        ;[14, 15].forEach((g) => ergue(g, k * morro(x, 0.66, 0.72, 0.84, 0.92), t))
      },
    },
    {
      v: olha(p17, 0, -4, 24, 138, 116), g: quem(so(3, p17(-14, 12)), so(7, p17(30, 10)), so(8, p17(46, 12))),
      vida(k, t) { entraNoLugar(3, 7, p17(-14, 12), p17(-60, 24), p17(30, 10), k, t); fala(gente[8], t, k * 0.4) },
    },
    {
      v: olha(p18, -5, 4, 18, 152, 116), g: quem(so(14, p18(-34, 47)), so(15, p18(-8, 47)), [16, 18, (i) => p18(2 + i * 21, 6)]),
      vida(k, t) {
        const x = entraNoLugar(15, 16, p18(-8, 47), p18(44, 52), p18(2, 6), k, t)
        pulsa(cadeirasDoPartido[1], k * 0.1 * morro(x, 0.34, 0.38, 0.4, 0.5))
        balancaBandeira(doPartido, t, k)
        fala(gente[14], t, k * 0.4)
      },
    },
    {
      v: olha(p19, 1, 2, 14, 150, 104), g: quem(so(0, p19(-22, -6)), [26, 29, (i) => roda(i)]),
      vida(k, t) {
        const x = ciclo(t, 10)
        for (let i = 0; i < 4; i++) {
          const a = 0.08 + i * 0.14
          const fora = p19(60, -30 + i * 20)
          passeia(gente[26 + i], k, x, [[0, fora], [a, fora], [a + 0.13, roda(i)], [0.95, roda(i)], [1, fora]])
          some(gente[26 + i], k, morro(x, 0, 0.05, 0.93, 0.98))
          ergue(0, k * morro(x, a - 0.05, a, a + 0.05, a + 0.1), t)
        }
        for (let i = 0; i < 4; i++) fala(gente[26 + i], t, k * morro(x, 0.68, 0.72, 0.9, 0.95) * vez(t, 4, 0.7, i), i)
        pulsa(semVoto, k * 0.12 * onda(t, 5))
      },
    },
    {
      v: olha(p20, -2, -8, 24, 154, 110), g: quem(so(0, p20(0, -12, 10.6)), [26, 29, (i) => p20(postos[i], 10)]),
      vida(k, t) {
        const x = ciclo(t, 8) * 4
        for (let i = 0; i < 4; i++) {
          const v = k * morro(x - i, 0.02, 0.2, 0.74, 0.96)
          mao(gente[26 + i], v); salta(gente[26 + i], v, 1.6); salta(simbolos[i], v, 4)
          simbolos[i].rotation.y += i === 2 ? k * t * 1.2 : 0
        }
        ergue(0, k * morro(ciclo(t, 2), 0.05, 0.2, 0.5, 0.7), t)
      },
    },
    {
      v: olha(p21, 0, 0, 18, 148, 104), g: quem(so(1, p21(-38, 0, 8.6)), so(2, p21(38, 0, 8.6)), [26, 28, (i) => p21(-54 + i * 16, 22)], [16, 18, (i) => p21(22 + i * 16, 22)]),
      vida(k, t) {
        const x = ciclo(t, 9)
        for (let i = 0; i < 6; i++) {
          const g = i < 3 ? 26 + i : 13 + i
          const a = 0.06 + i * 0.12
          some(gente[g], k, morro(x, a, a + 0.05, 0.94, 0.99))
          salta(gente[g], k * morro(x, a, a + 0.04, a + 0.05, a + 0.1), 5)
          ergue(i < 3 ? 1 : 2, k * morro(x, a - 0.04, a, a + 0.04, a + 0.09), t)
        }
      },
    },
    {
      v: olha(p22, 0, -4, 20, 136, 104), g: quem(so(0, p22(-34, 6, 9.6)), so(26, p22(16, 14)), so(27, p22(54, -2))),
      vida(k, t) {
        const x = entraNoLugar(26, 27, p22(16, 14), p22(46, 40), p22(54, -2), k, t)
        ergue(0, k * Math.max(morro(x, 0.06, 0.12, 0.2, 0.28), morro(x, 0.36, 0.42, 0.5, 0.58)), t)
      },
    },
    {
      v: olha(le, 0, -10, 26, 214, 120), g: quem([14, 19, (i) => le(-74 + i * 28, 14 + (i % 2) * 8)], so(0, le(4, 30))),
      vida(k, t) {
        const x = ciclo(t, 8) * 8
        ministerios.forEach((o, i) => { const v = k * morro(x - (i % 8), 0.02, 0.3, 0.7, 1.1); pulsa(o, 0.07 * v) })
        assuntos.forEach((o, i) => { const v = k * morro(x - i, 0.02, 0.3, 0.7, 1.1); salta(o, v, 6); pulsa(o, v * 0.5) })
        for (let i = 0; i < 6; i++) passeia(gente[14 + i], k, ciclo(t, 11, i * 0.17), [[0, le(-74 + i * 28, 22)], [0.3, le(vagas[i], -13)], [0.5, le(vagas[i], -13)], [0.8, le(-74 + i * 28, 22)], [1, le(-74 + i * 28, 22)]])
      },
    },
    lado(24), lado(25),
    {
      v: olha(le, 44, -4, 24, 126, 100), g: quem(so(0, le(4, 26)), [14, 17, (i) => le(54 + i * 11, 20 + (i % 2) * 7)]),
      vida(k, t) {
        // a lei muda: um prédio sai, outro chega
        const x = ciclo(t, 9)
        const chega = morro(x, 0.03, 0.14, 0.9, 0.98)
        salta(leiDosMinisterios, k * (1 - entre(x, 0, 0.14)), 24)
        some(leiDosMinisterios, k, chega)
        em(vale, le(34, 30, 20))
        carimba(vale, k, x, 0.2, 0.88)
        const troca = morro(x, 0.34, 0.5, 0.88, 0.98)
        const nasce = morro(x, 0.5, 0.66, 0.88, 0.98)
        ministerios[6].scale.y *= Math.max(0.004, 1 - k * troca)
        some(assuntos[6], k, 1 - entre(x, 0.32, 0.38) + entre(x, 0.94, 1))
        for (const i of [7, 8]) ministerios[i].scale.y *= Math.max(0.004, 1 - k * (1 - nasce))
        some(assuntos[7], k, morro(x, 0.64, 0.7, 0.86, 0.9))
        for (let i = 14; i < 18; i++) fala(gente[i], t, k * vez(t, 4, 1.2, i - 14), i)
      },
    },
    {
      v: olha(lt, 0, -2, 6, 222, 188), g: [],
      vida(k, t) {
        povo.forEach((m, i) => salta(m, k * Math.max(0, onda(t, 2.8, i / 7)), 2))
        nomesTapete.forEach((o, i) => pulsa(o, k * 0.1 * vez(t, 3, 2.4, i)))
      },
    },
    {
      v: olha(p28, -1, 6, 18, 160, 108), g: quem(so(0, p28(cinco[0], 10)), so(7, p28(cinco[1], 10)), so(26, p28(cinco[2], 10)), so(4, p28(cinco[3], 10)), so(3, p28(cinco[4], 10))),
      vida(k, t) {
        const x = ciclo(t, 7)
        // todas as pilhas crescem juntas e param na mesma altura
        iguais.forEach((o) => { o.scale.y *= mistura(1, Math.max(0.02, morro(x, 0.02, 0.4, 0.92, 0.99)), k) })
        ;[0, 7, 26, 4, 3].forEach((g, i) => { ergue(g, k * morro(x, 0.42 + i * 0.03, 0.48 + i * 0.03, 0.8, 0.88), t) })
      },
    },
    {
      v: olha(p29, 0, -6, 26, 146, 116), g: quem(so(3, p29(-24, 22)), so(4, p29(24, 22)), enche(p29, 14, 16, -58, 18), enche(p29, 17, 19, 36, 18)),
      vida(k, t) {
        const x = ciclo(t, 7)
        ;[3, 14, 15, 4, 17, 19].forEach((g, i) => mao(gente[g], k * morro(x, 0.08 + i * 0.04, 0.14 + i * 0.04, 0.86, 0.94)))
        em(vale, p29(7, 16, 19))
        carimba(vale, k, x, 0.48, 0.88)
        salta(decreto, k * morro(x, 0.44, 0.52, 0.56, 0.66), 3)
        valor.rotation.y += k * t * 1.3
        salta(valor, k * morro(x, 0.5, 0.58, 0.8, 0.9), 5)
      },
    },
    {
      v: olha(p30, 0, 2, 18, 156, 106), g: quem(so(5, p30(-42, 26)), so(6, p30(4, 26)), so(14, p30(28, 26)), so(15, p30(52, 26))),
      vida(k, t) {
        const x = ciclo(t, 9)
        quatroPilhas.forEach((o, i) => { const a = 0.04 + i * 0.14; o.scale.y *= mistura(1, Math.max(0.02, morro(x, a, a + 0.14, 0.92, 0.99)), k) })
        ;[5, 6, 14, 15].forEach((g, i) => ergue(g, k * morro(x, 0.16 + i * 0.14, 0.2 + i * 0.14, 0.28 + i * 0.14, 0.36 + i * 0.14), t))
      },
    },
    {
      v: olha(p31, -2, 2, 24, 158, 112), g: quem(so(25, p31(-42, 14)), so(14, p31(-8, 14)), so(18, p31(20, 14)), so(13, p31(48, 14))),
      vida(k, t) {
        const x = ciclo(t, 8)
        // mais uma moeda sobe, bate no teto e volta
        salarios.forEach((o, i) => pulsa(o, 0.03 * k * vez(t, 4, 2, i)))
        const p = p31(-42, -6, 0)
        const sobe = p[2] + mistura(14, TETO - 4, morro(x, 0.1, 0.36, 0.4, 0.6))
        const lado2 = 12 * entre(x, 0.38, 0.62)
        const q = p31(-42 + lado2, 4)
        em(moedas[0], [q[0], q[1], sobe]); mostra(moedas[0], k * morro(x, 0.04, 0.1, 0.62, 0.7), 1.2)
        ;[25, 14, 18, 13].forEach((g, i) => fala(gente[g], t, k * 0.6 * vez(t, 4, 2, i), i))
      },
    },
    {
      v: olha(p33, -2, -4, 22, 156, 110), g: quem(...grupos.flatMap(([d], n) => [[[10, 14, 26][n], [13, 17, 29][n], (i: number) => p33(d + [-9, 9, -3, 13][i], [6, 8, 18, 20][i])] as Trecho])),
      vida(k, t) {
        bandeiras.forEach((b) => balancaBandeira(b, t, k))
        grupos.forEach((_, n) => {
          const v = k * vez(t, 3, 2.6, n)
          pulsa(ideias[n], v * 0.28)
          flutua(ideias[n], t, k, 1.2, 4.2, n * 0.3)
          for (let i = 0; i < 4; i++) { const g = 10 + n * 4 + i; ergue(g, v * (i % 2 ? 1 : 0), t); fala(gente[g], t, v, i) }
        })
      },
    },
    {
      v: olha(p34, -3, 0, 20, 148, 106), g: quem(so(13, p34(-28, -14)), so(14, p34(-2, 20)), [26, 29, (i) => p34(14 + i * 13, 40 + (i % 2) * 6)]),
      vida(k, t) {
        balancaBandeira(doBalcao, t, k)
        const x = ciclo(t, 10)
        const [fora, mesa2, alto] = [p34(4, 34), p34(-28, 12), p34(36, -6, 6)]
        passeia(gente[14], k, x, [[0, fora], [0.06, fora], [0.22, mesa2], [0.4, mesa2], [0.6, alto], [0.94, alto], [1, fora]])
        some(gente[14], k, morro(x, 0, 0.05, 0.93, 0.98))
        em(vale, p34(-24, 0, 20)); carimba(vale, k, x, 0.28, 0.44, 0.9)
        salta(ficha, k * morro(x, 0.24, 0.28, 0.3, 0.36), 2)
        const p = gente[14].position
        em(cracha, [p.x, p.z, p.y + 16]); mostra(cracha, k * morro(x, 0.34, 0.4, 0.92, 0.97))
        ergue(13, k * morro(x, 0.2, 0.26, 0.36, 0.42), t)
        ergue(14, k * morro(x, 0.62, 0.68, 0.86, 0.92), t)
        for (let i = 26; i < 30; i++) mao(gente[i], k * morro(x, 0.66 + (i - 26) * 0.02, 0.7 + (i - 26) * 0.02, 0.86, 0.92))
      },
    },
    {
      v: olha(p35, -3, 0, 20, 158, 112), g: quem(so(14, p35(-34, 4)), so(16, p35(34, 4)), so(26, p35(-9, 34)), so(27, p35(9, 34))),
      vida(k, t) {
        dois.forEach((b) => balancaBandeira(b, t, k))
        const x = ciclo(t, 9)
        ;[-1, 1].forEach((q, i) => {
          passeia(gente[26 + i], k, x, [[0, p35(q * 9, 34)], [0.24 + i * 0.12, p35(q * 9, 34)], [0.44 + i * 0.12, p35(q * 22, 8)], [0.86, p35(q * 22, 8)], [0.98, p35(q * 9, 34)], [1, p35(q * 9, 34)]])
          ergue(26 + i, k * morro(x, 0.46 + i * 0.12, 0.52 + i * 0.12, 0.8, 0.86), t)
          fala(gente[14 + i * 2], t, k * vez(t, 2, 2.2, i), i)
        })
        linha.position.x += k * 7 * onda(t, 6)
      },
    },
    {
      v: olha(p36, -2, 2, 18, 136, 100), g: quem([10, 13, (i) => p36(-52 + (i % 2) * 14, 6 + Math.floor(i / 2) * 14)], [14, 17, (i) => p36(38 + (i % 2) * 14, 6 + Math.floor(i / 2) * 14)]),
      vida(k, t) {
        const x = ciclo(t, 9)
        const v = k * morro(x, 0.08, 0.32, 0.88, 0.99)
        juntas.forEach((b, i) => { balancaBandeira(b, t, k); const [dx, dy] = daqui([0, 0, 0])((i ? -1 : 1) * 18 * v, 0); b.position.x += dx; b.position.z += dy })
        for (let g = 10; g < 18; g++) { const [dx, dy] = daqui([0, 0, 0])((g < 14 ? 1 : -1) * 20 * v, 0); const p = gente[g].position; p.x += dx; p.z += dy; ergue(g, k * morro(x, 0.4 + (g - 10) * 0.015, 0.46 + (g - 10) * 0.015, 0.8, 0.88), t) }
        em(abraco, p36(-2, 6, 0.4)); mostra(abraco, k * morro(x, 0.3, 0.4, 0.86, 0.95))
        em(federacao, p36(-2, 44)); mostra(federacao, k * morro(x, 0.34, 0.42, 0.86, 0.94))
      },
    },
    {
      v: olha(p13, -1, -8, 16, 140, 86), g: quem(so(3, p13(-54, fSen))), q: 'q10',
      vida(k, t, s) {
        const c = certo(s, 'q10') * k
        flutua(pergunta, t, k, 2)
        const x = ciclo(t, 11) * 11
        const casa = (n: number): Ponto => p13(dAno(n), fSen, n ? 1.6 : 0)
        passeia(gente[3], c, x, [[0, casa(0)], [0.4, casa(0)], ...Array.from({ length: 8 }, (_, n) => [[(n + 1) * 1.1 - 0.2, casa(n + 1)], [(n + 1) * 1.1 + 0.3, casa(n + 1)]] as [number, Ponto][]).flat(), [10.7, casa(8)], [10.8, casa(0)]])
        some(gente[3], c, 1 - morro(x, 10.4, 10.7, 10.8, 11))
        acena(gente[3], 3, t, c)
      },
    },
    {
      v: olha(p20, -2, -8, 24, 154, 110), g: quem(so(0, p20(0, -12, 10.6)), [26, 29, (i) => p20(postos[i], 10)]),
      vida(k, t, s) {
        const c = certo(s, 'q11')
        flutua(pergunta, t, k, 2)
        some(gente[0], Math.min(1, k * 1.6), c)
        ergue(0, k * c, t)
        for (let i = 0; i < 4; i++) {
          const v = k * vez(t, 4, 1.6, i)
          fala(gente[26 + i], t, v * (1 - c), i)
          mao(gente[26 + i], c * v); salta(gente[26 + i], c * v, 2); salta(simbolos[i], v, 3)
        }
      },
    },
    { v: olha(la, -2, 8, 25, 174, 122), g: naPraca, maos: () => true, vida(k, t) { for (let g = 0; g < 7; g++) acena(gente[g], g, t, k) } },
  ], pisos)
}
