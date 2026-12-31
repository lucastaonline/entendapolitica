import { arcos, certo, elenco, ergue as ergueMao, leva, olha, reparte, so, some, votoCai } from '../ajudas'
import { balao, bandeiraDoBrasil, em3, folhaDeFrente, interroga, livroDeFrente, numero, quadroPlano, deFrente, selo, type C2 } from '../cartazes'
import * as Cidade from '../cidade3d'
import { entre, type Ponto } from '../linha'
import { multidao } from '../multidao'
import type { Montador } from '../palco3d'
import { anel, cartaz, em, Forma, grupo, ROUPAS, T3 } from '../pecas3d'
import * as Poder from '../poderes3d'
import { carimba, daqui, mostra, roteiro, salta, type Momento } from '../roteiro'
import * as S from '../servicos3d'
import { ciclo, fala, flutua, fonte, jorra, mao, morro, onda, passeia, pulsa, vez } from '../vivo'

// Parte 6: o caminho de uma lei. As paradas ficam em volta de uma estrada só, da ideia à lei publicada.
const PASSO = 240
const lugar = (n: number): Ponto => { const r = Math.floor(n / 5); const c = r % 2 ? 4 - (n % 5) : n % 5; return [c * PASSO, r * PASSO, 0] }
const [PARQUE, PROJETO, COMISSAO, PLENARIO, REVISA, MESA, JUNTOS, DIARIO, COMUM, COMPLEMENTAR, LIVRO, PRESSA, ACORDO, DETALHE, TURMA, VOTOS, ASSINA, CHEGA, FICHA, PEDRA, DINHEIRO, EMENDA] = Array.from({ length: 22 }, (_, i) => i)
const GRANDES: Record<number, number> = { [REVISA]: 104, [VOTOS]: 118, [PEDRA]: 122, [CHEGA]: 96, [DINHEIRO]: 98 }
const CAMARA = '#f3dfae'
const SENADO = '#ddd3f2'
const APAGADA = '#aab4c4'
const QUADRO = Math.PI / 4

const N = 30
const quem = elenco(N)
const risca = (c: C2, x: number, y: number, w: number) => { c.beginPath(); c.moveTo(x, y); c.lineTo(x + w, y); c.stroke() }
/** Página de jornal, com título, foto e colunas. */
const jornal = (titulo: string) => {
  const g = quadroPlano(20, 26, (c) => {
    c.fillStyle = '#fffdf6'; c.fillRect(0, 0, 512, 666); c.strokeStyle = '#33538a'; c.lineWidth = 12; c.strokeRect(6, 6, 500, 654)
    c.fillStyle = '#1c335a'; c.fillRect(6, 6, 500, 130)
    c.fillStyle = '#ffffff'; c.font = '800 56px system-ui, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(titulo, 256, 74, 450)
    c.strokeStyle = '#8fa3c4'; c.lineWidth = 16; c.lineCap = 'round'
    for (let y = 200; y < 620; y += 54) { risca(c, 50, y, 176); risca(c, 286, y, 176) }
  })
  g.position.y = 13; g.castShadow = true
  return deFrente(g, 0.3)
}
/** Folha de assinaturas: só linhas, para as assinaturas entrarem. */
const abaixoAssinado = () => { const g = quadroPlano(30, 38, (c) => { c.fillStyle = '#ffffff'; c.fillRect(0, 0, 512, 650); c.strokeStyle = '#33538a'; c.lineWidth = 16; c.strokeRect(8, 8, 496, 634); c.fillStyle = '#ffd968'; c.fillRect(8, 8, 496, 84); c.strokeStyle = '#c3cee0'; c.lineWidth = 6; for (let y = 170; y < 620; y += 86) risca(c, 50, y, 412) }); g.position.y = 19; g.castShadow = true; return deFrente(g, 0.3) }
const rabisco = (i: number) => cartaz(18, (c) => { c.strokeStyle = ['#c2492c', '#2f6fb0', '#3d8b4d', '#6d5aa8', '#8a5a2b'][i]; c.lineWidth = 16; c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath(); c.moveTo(16, 74); for (let x = 1; x < 8; x++) c.quadraticCurveTo(16 + x * 28 - 20, x % 2 ? 16 : 116, 16 + x * 28, 62 + ((x * (i + 3)) % 5) * 6); c.stroke() }, 0.5)
const bebedouro = () => new Forma().cil(0, 0, 0, 5, 1.4, T3.branco, 5, 24).cil(0, 0, 1.4, 1.8, 7, T3.azul, 1.8, 16).cil(0, 0, 8.4, 2.4, 2.4, T3.branco, 5, 24).cil(0, 0, 10.4, 3.8, 0.5, T3.agua, 3.8, 24)
const barreira = () => new Forma().bloco(-1.6, -1.6, 0, 3.2, 3.2, 13, T3.grafite).bloco(0, -0.9, 9.6, 26, 1.8, 3, T3.branco).bloco(4, -1.1, 9.5, 5, 2.2, 3.2, T3.tijolo).bloco(14, -1.1, 9.5, 5, 2.2, 3.2, T3.tijolo)

export const monta: Montador = ({ en }) => {
  const tx = (pt: string, ing: string) => (en ? ing : pt)
  // 0 preside o país, 1 a 3 togas, 4 teve a ideia, 5 a 13 deputados, 14 a 22 senadores, 23 a 29 cidadãos
  const { gente, tem, solto, soltos, arvores, pronta } = roteiro(N, { 0: T3.marinho, 1: Poder.TOGA, 2: Poder.TOGA, 3: Poder.TOGA, 4: T3.tijolo })
  Poder.poeFaixa(gente[0])
  for (const g of [1, 2, 3]) Poder.poeGola(gente[g])
  const ergue = (g: number, v: number, t: number) => ergueMao(gente, g, v, t)
  const L = Array.from({ length: 22 }, (_, i) => daqui(lugar(i)))

  // paradas e estrada
  const pisos = L.map((_, i) => { const r = GRANDES[i] ?? 86; return tem(new Forma().cil(0, 0, -3, r, 3, T3.laje, r, 56).cil(0, 0, -9, r, 6, T3.laje2, r, 56).chao(), lugar(i)) })
  for (let i = 0; i < 21; i++) {
    const [a, b] = [lugar(i), lugar(i + 1)]
    const deitada = a[1] === b[1]
    const f = new Forma()
    const caixa = (x: number, y: number, z: number, w: number, d: number, h: number, c: string) => (deitada ? f.bloco(x, y, z, w, d, h, c) : f.bloco(y, x, z, d, w, h, c))
    caixa(-PASSO / 2, -13, -8.4, PASSO, 26, 5, T3.laje2)
    caixa(-PASSO / 2, -13, -3.4, PASSO, 26, 3, T3.calcada)
    for (let x = -36; x <= 36; x += 18) caixa(x - 5, -1.4, -0.4, 10, 2.8, 0.4, T3.ouro)
    pisos.push(tem(f.chao(), em3(a, b, 0.5)))
  }
  arvores(L.flatMap((l, i) => { const r = (GRANDES[i] ?? 86) - 8; return [-1, 1].map((q, j) => { const [x, y] = l(q * r * 0.94, -r * 0.3); return [x, y, 0.9 + ((i + j) % 3) * 0.14] as const }) }))

  const placa = (texto: string, largura: number, p: Ponto, m: number, ate = m) => tem(Poder.placa(texto, largura), p, [[m, ate]])
  const tapete = (p: Ponto, r: number, cor: string) => tem(new Forma().cil(0, 0, 0, r, 1.1, cor, r, 56).peca(false), p)
  const mesa = (p: Ponto, w: number, h = 7) => tem(Poder.bancada(w, h).peca(), p, [[-9]], { gira: QUADRO })
  const papel = (p: Ponto, m: number, ate = m, tam = 1) => tem(folhaDeFrente(), p, [[m, ate]], { tam })
  const ficha = (n: number, p: Ponto, m: number, ate = m, tam = 0.74) => tem(numero(n), p, [[m, ate]], { tam, gira: QUADRO })
  const vale = solto(cartaz(15, (c) => selo(c, '#3d8b4d', true)))
  const vale2 = solto(cartaz(15, (c) => selo(c, '#3d8b4d', true)))
  const naoVale = solto(cartaz(15, (c) => selo(c, '#c2492c', false)))
  const lupa = Poder.lupa3d().peca()
  lupa.rotation.y = QUADRO
  solto(lupa)
  const folhas = [0, 1, 2].map(() => solto(folhaDeFrente()))
  const cedulas = soltos(Cidade.cedula().peca(), 5)
  const moedas = soltos(Cidade.moeda().peca(), 9)
  const lapis = solto(new Forma().cil(0, 0, 3, 1.1, 12, T3.azul, 1.1, 8).cil(0, 0, 0, 0.1, 3, T3.madeira, 1.1, 8).peca())
  const lampada = solto(cartaz(20, (c) => { balao(c); c.fillStyle = '#ffd968'; c.beginPath(); c.arc(128, 84, 40, 0, 7); c.fill(); c.fillStyle = '#33538a'; c.fillRect(110, 124, 36, 11); c.fillRect(114, 139, 28, 9) }))
  const marca = solto(new Forma().bloco(-4.2, -0.4, 0, 8.4, 0.8, 1.6, '#c2492c').peca())

  // 0, 1 e 46: o parquinho sem e com bebedouro
  const a = L[PARQUE]
  tem(Cidade.praca().peca(), a(8, -16), [[-9]], { tam: 1.5 })
  const agua = tem(bebedouro().peca(), a(-38, 22), [[1, 1], [46, 46]], { tam: 1.5 })
  const jato = tem(fonte(6), a(-38, 22, 15), [[46, 46]])
  const falta = tem(cartaz(22, (c) => { balao(c); interroga(c) }), a(-30, 14, 26), [[1, 1]])
  const trilho = [0, 1, 2, 3, 4].map((i) => tem(anel(5), a(-58 + i * 26, 40 + Math.sin(i * 1.4) * 5, 0.4), [[0, 0]]))

  // 2: o texto do projeto
  const b = L[PROJETO]
  mesa(b(0, 8), 44)
  const texto = tem(folhaDeFrente(), b(0, 8, 8.4), [[2, 2]], { tam: 1.5 })
  placa(tx('Projeto de lei', 'Bill'), 44, b(0, 30), 2)

  // 3: a comissão
  const c3 = L[COMISSAO]
  tem(Cidade.mesa().peca(), c3(0, 6), [[-9]], { tam: 1.5 })
  placa(tx('Comissão', 'Committee'), 38, c3(0, 46), 3)

  // 4: o Plenário
  const d4 = L[PLENARIO]
  const [dx, dy] = d4(0, 8)
  tapete([dx, dy, 0], 76, CAMARA)
  const plenario = multidao(arcos([18, 23, 28, 33, 38], (i) => 28 + i * 9), 0.62, 6).map((m) => tem(m, [dx, dy, 1.1]))
  tem(Cidade.tribuna().peca(), [dx, dy, 1.1], [[-9]], { tam: 0.8 })
  placa(tx('Plenário da Câmara', 'Chamber Plenary'), 60, [dx, dy, 32], 4)

  // 5 e 30: a outra Casa
  const e5 = L[REVISA]
  const salas = [-46, 46].map((d, i) => { const [x, y] = e5(d, 4); tapete([x, y, 0], 42, i ? SENADO : CAMARA); return multidao(arcos(i ? [5, 7, 9] : [9, 12, 15, 18], (j) => (i ? 18 + j * 9 : 16 + j * 6.4)), i ? 0.62 : 0.46, 3).map((m) => tem(m, [x, y, 1.1])) })
  for (const m of [5, 30]) { placa(tx('Câmara', 'Chamber'), 38, e5(-46, 44), m); placa(tx('Senado', 'Senate'), 38, e5(46, 44), m) }

  // 6, 23 a 26, 31 e 45: a mesa do presidente
  const f6 = L[MESA]
  tem(Poder.planalto3d().peca(), f6(0, -42), [[-9]], { tam: 1.15 })
  mesa(f6(-14, 6), 40)
  const naMesa = f6(-3, 7, 8.4)
  const recebido = tem(folhaDeFrente(), naMesa, [[6, 6], [23, 26], [31, 31], [45, 45]], { tam: 0.95 })
  for (let i = 0; i < 15; i++) tem(new Forma().bloco(-3.4, -1.1, 0, 6.8, 2.2, 6.4, T3.branco).bloco(-3.4, -1.2, 4.8, 6.8, 2.4, 1.8, T3.azul).peca(), f6(26 + (i % 5) * 8.4, 2 + Math.floor(i / 5) * 1.6, 23 - Math.floor(i / 5) * 8.4), [[6, 6], [25, 25], [45, 45]], { gira: QUADRO })
  const passou = Array.from({ length: 15 }, (_, i) => tem(new Forma().bloco(-2.3, 0, 0.8, 4.6, 0.7, 3.4, '#3d8b4d').peca(), f6(26 + (i % 5) * 8.4, 3.3 + Math.floor(i / 5) * 1.6, 23 - Math.floor(i / 5) * 8.4), [[6, 6], [25, 25], [45, 45]], { gira: QUADRO, quando: (T, s) => (T > 44.5 ? certo(s, 'q11') : 1) }))
  tem(Poder.placa(tx('15 dias úteis', '15 business days'), 44), f6(43, 12), [[6, 6], [25, 25], [45, 45]])
  const espera = tem(cartaz(26, (c) => { balao(c); interroga(c) }), f6(-25, -4, 26), [[45, 45]], { quando: (_, s) => 1 - certo(s, 'q11') })
  tem(livroDeFrente(en), f6(40, 0), [[26, 26]], { tam: 0.62 })
  const todos = [0, 1, 2, 3, 4].map((i) => f6(26 + i * 9, 26 + (i % 2) * 6))

  // 7 e 27: o veto, com as duas Casas juntas
  const g7 = L[JUNTOS]
  for (const q of [-1, 1]) tem(new Forma().bloco(-29, -38, 0, 58, 76, 1.1, q < 0 ? CAMARA : SENADO).peca(false), g7(q * 29, 2), [[-9]], { gira: QUADRO })
  tem(Poder.pedestal(9, 11).peca(), g7(0, -22, 1))
  const vetado = papel(g7(0, -21, 11), 7, 7, 0.95)
  const vetado2 = papel(g7(0, -21, 11), 27, 27, 0.95)
  const metas = [placa(tx('257 deputados', '257 deputies'), 48, g7(-32, 46), 27), placa(tx('41 senadores', '41 senators'), 44, g7(32, 46), 27)]

  // 8: o jornal
  const h8 = L[DIARIO]
  tem(new Forma().bloco(-26, -10, 0, 52, 20, 26, T3.azul).bloco(-28, -12, 26, 56, 24, 3, T3.marinho).bloco(-20, 10, 9, 40, 0.8, 12, T3.vidro).bloco(-22, 10, 6, 44, 6, 2, T3.branco).peca(), h8(-24, -24), [[-9]], { gira: QUADRO })
  const grande = tem(jornal(tx('Diário Oficial', 'Official Gazette')), h8(20, -2), [[8, 8]], { tam: 1.15 })
  const paginas = [0, 1, 2].map(() => solto(jornal(tx('Diário Oficial', 'Official Gazette'))))
  placa(tx('45 dias depois', '45 days later'), 48, h8(30, 60), 8)

  // 9 a 14: os tipos de proposta
  const i9 = L[COMUM]
  const temas = [Cidade.escola(), Cidade.onibus(), Cidade.arvore(1.7)].map((o, i) => tem(o.peca(), i9([-52, 0, 48][i], -26), [[-9]], { tam: [0.62, 0.7, 1][i], gira: i === 1 ? QUADRO : 0 }))
  placa(tx('Projeto de lei', 'Bill'), 44, i9(0, 42), 9)
  const j10 = L[COMPLEMENTAR]
  tem(livroDeFrente(en), j10(-42, -10), [[-9]], { tam: 0.8 })
  tapete(j10(24, 4), 48, CAMARA)
  const pedida = papel(j10(24, -16, 1), 10, 10, 1.1)
  placa(tx('Lei complementar', 'Complementary law'), 54, j10(10, 48), 10)
  const k11 = L[LIVRO]
  const constituicao = tem(livroDeFrente(en), k11(0, -14), [[11, 11]], { tam: 1.3 })
  const voltas = [placa(tx('Câmara: 2 vezes', 'Chamber: twice'), 48, k11(-41, 45), 11), placa(tx('Senado: 2 vezes', 'Senate: twice'), 46, k11(41, 45), 11)]
  const l12 = L[PRESSA]
  tem(Poder.pedestal(8, 11).peca(), l12(-40, 4))
  const urgente = tem(cartaz(20, (c) => { c.fillStyle = '#ffd968'; c.strokeStyle = '#33538a'; c.lineWidth = 12; c.lineJoin = 'round'; c.beginPath(); c.arc(128, 128, 112, 0, 7); c.fill(); c.stroke(); c.beginPath(); c.moveTo(128, 62); c.lineTo(128, 132); c.lineTo(174, 160); c.lineWidth = 20; c.lineCap = 'round'; c.stroke() }), l12(-40, -10, 34), [[12, 12]])
  tem(Poder.congresso3d().peca(), l12(36, -22), [[-9]], { tam: 0.86 })
  placa(tx('Congresso', 'Congress'), 38, l12(36, 32), 12)
  const m13 = L[ACORDO]
  tem(Poder.congresso3d().peca(), m13(0, -46), [[-9]], { tam: 0.86 })
  mesa(m13(0, 12), 34)
  const [nossa, deFora] = [tem(bandeiraDoBrasil(), m13(-54, -8), [[-9]], { tam: 0.72 }), tem(grupo(new Forma().cil(0, 0, 0, 3.4, 1.6, T3.branco, 4.2, 20).cil(0, 0, 1.6, 0.8, 14, T3.cinza, 0.8, 10).peca(), em(S.globo().peca(), [0, 0, 26])), m13(52, -8))]
  const acordo = papel(m13(0, 13, 8.4), 13, 13, 0.85)
  const n14 = L[DETALHE]
  const leiPronta = tem(folhaDeFrente(), n14(-34, -8), [[14, 14]], { tam: 1.7 })
  const passos = [1, 2, 3].map((n, i) => ficha(n, n14(4 + i * 24, 2), 14))
  placa(tx('Lei', 'Law'), 24, n14(-34, 18), 14)
  placa(tx('Decreto', 'Decree'), 34, n14(28, 24), 14)

  // 15 a 18: a turma de 30
  const o15 = L[TURMA]
  tem(S.quadroNegro().peca(), o15(0, -58), [[-9]], { tam: 2.1, gira: QUADRO })
  const carteiras = Array.from({ length: 30 }, (_, i) => o15(-54 + (i % 6) * 21.6, -28 + Math.floor(i / 6) * 17))
  const cadeiras = new Forma()
  for (const [x, y] of carteiras) { const [p, q] = [x - lugar(TURMA)[0], y - lugar(TURMA)[1]]; cadeiras.cil(p, q, 0, 4.6, 3.4, T3.madeira, 4.6, 16) }
  tem(cadeiras.peca(), lugar(TURMA))
  const sobe = ([x, y]: Ponto): Ponto => [x, y, 3.4]
  const alunos = (de: number, ate: number, cor: string | null, f: [number, number][]) => multidao(carteiras.slice(de, ate).map((p) => { const [x, y, z] = sobe(p); return [x - lugar(TURMA)[0], y - lugar(TURMA)[1], z] }), 0.8, cor ? 1 : 5, cor ? [cor] : ROUPAS).map((m) => tem(m, lugar(TURMA), f))
  const turma = alunos(0, 30, null, [[15, 15]])
  const sims = [alunos(0, 11, T3.ouro, [[16, 16]]), alunos(0, 16, T3.ouro, [[17, 17]]), alunos(0, 18, T3.ouro, [[18, 18]])]
  const naos = [alunos(11, 20, T3.lilas, [[16, 16]]), alunos(16, 22, T3.lilas, [[17, 17]]), alunos(18, 25, T3.lilas, [[18, 18]])]
  const dizNaTurma = [[tx('11 “sim”', '11 “yes”'), tx('9 “não”', '9 “no”')], [tx('16 “sim”', '16 “yes”'), ''], [tx('18 “sim”', '18 “yes”'), '']].map((l, i) => l.filter(Boolean).map((s, j) => tem(Poder.placa(s, 34, j ? T3.lilas : T3.ouro, j ? '#ffffff' : '#1c335a'), o15(j ? 24 : i ? 0 : -24, 60), [[16 + i, 16 + i]])))
  const quantos = tem(cartaz(26, (c) => { balao(c); interroga(c) }), o15(34, -40, 34), [[15, 15]])

  // 19 a 22 e 44: as cadeiras da Câmara e do Senado, contadas uma a uma
  const p19 = L[VOTOS]
  const casas = ([[-34, 513, Array.from({ length: 11 }, (_, i) => 20 + i * 4.6), 0.36, CAMARA, 72], [66, 81, [17, 24, 31, 38], 0.52, SENADO, 44]] as const).map(([d, total, raios, tam, cor, r]) => {
    const [x, y] = p19(d, 14)
    tapete([x, y, 0], r, cor)
    const l = arcos(reparte(total, raios), (i) => raios[i])
    // da esquerda para a direita, para o pedaço aceso ter um tamanho fácil de comparar
    const giro = ([p, q]: Ponto) => { const [w, h] = [(p - q) * Math.SQRT1_2, (p + q) * Math.SQRT1_2]; return Math.atan2(-h, -w) }
    l.sort((p, q) => giro(p) - giro(q))
    return { l, tam, onde: [x, y, 1.1] as Ponto }
  })
  const pinta = (casa: number, de: number, ate: number, cor: string, f: [number, number][]) => multidao(casas[casa].l.slice(de, ate), casas[casa].tam, 1, [cor]).map((m) => tem(m, casas[casa].onde, f, { quando: (T, s) => (T > 43 ? certo(s, 'q10') : 1) }))
  for (const [i, s] of [tx('Câmara', 'Chamber'), tx('Senado', 'Senate')].entries()) tem(Poder.placa(s, 40), p19(i ? 66 : -34, i ? -26 : -44, 14), [[19, 22], [44, 44]])
  const conta = [
    { m: 19, sim: [151, 26], nao: [300, 50] }, { m: 20, sim: [257, 41], nao: [257, 41] },
    { m: 21, sim: [257, 41], nao: [257, 41] }, { m: 22, sim: [308, 49], nao: [308, 49] },
  ].map(({ m, sim, nao }) => {
    const f: [number, number][] = m === 22 ? [[22, 22], [44, 44]] : [[m, m]]
    return [0, 1].flatMap((h) => {
      const acesas = pinta(h, 0, sim[h], m === 20 ? T3.azul : T3.ouro, f)
      if (nao[h] > sim[h]) pinta(h, sim[h], nao[h], T3.lilas, f)
      pinta(h, nao[h], casas[h].l.length, APAGADA, f)
      return acesas
    })
  })
  const nomesVotos = [
    [19, tx('151 “sim” de 300', '151 “yes” of 300'), tx('26 “sim” de 50', '26 “yes” of 50')], [20, tx('257 presentes', '257 present'), tx('41 presentes', '41 present')],
    [21, tx('257 “sim”', '257 “yes”'), tx('41 “sim”', '41 “yes”')], [22, tx('308 “sim”', '308 “yes”'), tx('49 “sim”', '49 “yes”')],
  ].map(([m, x, y]) => [x, y].map((s, i) => tem(Poder.placa(String(s), i ? 42 : 52), p19(i ? 66 : -34, i ? 48 : 62), m === 22 ? [[22, 22], [44, 44]] : [[+m, +m]], { quando: (T, k) => (T > 43 ? certo(k, 'q10') : 1) })))
  for (const h of [0, 1]) for (const m of multidao(casas[h].l, casas[h].tam, 1, [APAGADA])) tem(m, casas[h].onde, [[44, 44]], { quando: (_, s) => 1 - certo(s, 'q10') })
  const quantosPec = tem(cartaz(30, (c) => { balao(c); interroga(c) }), p19(-34, 26, 16), [[44, 44]], { quando: (_, s) => 1 - certo(s, 'q10') })

  // 28 e 33: as assinaturas
  const q28 = L[ASSINA]
  const lista = tem(abaixoAssinado(), q28(0, -12), [[-9]], { tam: 1.3 })
  const riscos = [0, 1, 2, 3, 4].map((i) => solto(rabisco(i)))
  const pilhas = [-46, 46].map((d, j) => { const f = new Forma(); for (let i = 0; i < 9; i++) f.bloco(-8 + ((i * 3) % 4) * 0.4, -10 + ((i * 5) % 3) * 0.4, i * 1.7, 16, 20, 1.5, i % 2 ? '#fffdf6' : '#dfe7f4'); return tem(f.peca(), q28(d, -18 + j * 2)) })
  placa(tx('1% dos eleitores', '1% of voters'), 48, q28(-30, 56), 33)
  placa(tx('5 estados ou mais', '5 states or more'), 50, q28(32, 56), 33)

  // 29: chega à Câmara
  const r29 = L[CHEGA]
  tem(Poder.congresso3d().peca(), r29(6, -44), [[-9]], { tam: 1.2 })
  mesa(r29(20, 10), 40)
  const montao = tem((() => { const f = new Forma(); for (let i = 0; i < 12; i++) f.bloco(-9 + ((i * 3) % 4) * 0.4, -7 + ((i * 5) % 3) * 0.4, i * 1.3, 18, 14, 1.15, i % 2 ? '#fffdf6' : '#dfe7f4'); return f.peca() })(), r29(8, 10, 8.4), [[29, 29]], { gira: QUADRO })
  const doGrupo = papel(r29(32, 11, 8.4), 29, 29, 0.8)

  // 32: a ficha limpa
  const s32 = L[FICHA]
  tem(Cidade.tribuna().peca(), s32(42, -10), [[-9]], { tam: 1.1 })
  placa(tx('Candidatos', 'Candidates'), 40, s32(46, 32), 32)
  const cancela = tem(barreira().peca(), s32(-8, 0), [[-9]], { gira: QUADRO, tam: 1.1 })
  const condena = tem(folhaDeFrente(), s32(-50, -26), [[32, 32]], { tam: 0.8 })

  // 34 a 38: o que é de pedra
  const t34 = L[PEDRA]
  const pedra = (d: number, f: number, r: number, h: number) => tem(new Forma().cil(0, 0, 0, r + 3, 3, '#8e99ab', r + 1.5, 9).cil(0, 0, 3, r + 1, h - 3, '#b9c2cf', r - 1, 9).peca(), t34(d, f))
  pedra(0, -4, 25, 16)
  const centro = tem(livroDeFrente(en), t34(0, -4, 16), [[34, 34]], { tam: 1.05 })
  const quatro = [[-76, -32], [76, -32], [-64, 50], [64, 50]] as const
  quatro.forEach(([d, f]) => pedra(d, f, 24, 11))
  const urna = tem(Cidade.urna().peca(), t34(-76, -32, 11), [[-9]], { tam: 0.78 })
  const tresPoderes = [Poder.planalto3d(), Poder.congresso3d(), Poder.stf3d()].map((o, i) => tem(o.peca(), t34(76 + (i - 1) * 17, -34 + (i === 1 ? -7 : 5), 11), [[-9]], { tam: 0.34 }))
  const passaro = tem(cartaz(26, (c) => { c.strokeStyle = '#33538a'; c.lineWidth = 9; c.lineJoin = 'round'; c.fillStyle = '#ffffff'; c.beginPath(); c.moveTo(24, 96); c.quadraticCurveTo(70, 78, 100, 96); c.quadraticCurveTo(96, 30, 150, 14); c.quadraticCurveTo(168, 60, 160, 88); c.quadraticCurveTo(192, 66, 222, 82); c.lineTo(242, 92); c.lineTo(220, 100); c.quadraticCurveTo(196, 150, 128, 146); c.quadraticCurveTo(66, 140, 24, 96); c.fill(); c.stroke(); c.fillStyle = '#33538a'; c.beginPath(); c.arc(214, 88, 6, 0, 7); c.fill() }, 0.65), t34(-64, 46, 38), [[37, 37]])
  const niveis = [0, 1, 2].map((i) => tem(new Forma().cil(0, 0, 0, [20, 14, 8][i], 6, [T3.folha, T3.azul, T3.ouro][i], [20, 14, 8][i], 28).peca(), t34(64, 50, 11 + i * 6)))
  const donos = [tx('País', 'Country'), tx('Estados e DF', 'States and DF'), tx('Cidades', 'Cities')].map((s, i) => tem(Poder.placa(s, [26, 42, 28][i]), t34([96, 100, 97][i], 62, 9 + (2 - i) * 11), [[38, 38]], { tam: 0.72 }))
  const martelo = solto(new Forma().bloco(-5, -3, 8, 10, 6, 6, T3.grafite).cil(0, 0, -7, 1.1, 15, T3.madeira, 1.1, 10).peca())

  // 39 a 41: o orçamento
  const u39 = L[DINHEIRO]
  tem(Cidade.cofre().peca(), u39(-58, -20), [[-9]], { tam: 1 })
  tem(Poder.congresso3d().peca(), u39(38, -40), [[39, 40]], { tam: 0.95 })
  const plano = tem(folhaDeFrente(), u39(-22, 10), [[39, 39]], { tam: 1.3 })
  const regras = tem(folhaDeFrente(), u39(-10, 4), [[40, 40]], { tam: 1.9 })
  const ordem = [1, 2, 3].map((n, i) => ficha(n, u39(16 + i * 20, 16), 40, 40, 0.68))
  placa(tx('Até 15 de abril', 'By April 15'), 46, u39(-10, 36), 40)
  const destinos = [[0, -34], [54, -30], [58, 12]] as const
  ;[Cidade.posto(), Cidade.escola(), Cidade.estrada(56, 20)].forEach((o, i) => tem(o.peca(), u39(destinos[i][0], destinos[i][1]), [[41, 41]], { tam: [0.72, 0.66, 0.8][i] }))
  placa(tx('Até 31 de agosto', 'By August 31'), 50, u39(-24, 42), 41)
  const conteudo = tem(folhaDeFrente(), u39(-24, 8), [[41, 41]], { tam: 1.15 })

  // 42 e 43: as emendas
  const v42 = L[EMENDA]
  tem(Cidade.posto().peca(), v42(44, -24), [[-9]], { tam: 0.86 })
  tem(Cidade.estrada(52, 18).peca(), v42(42, 24))
  const maquina = tem(Cidade.rolo().peca(), v42(42, 24, 1.3), [[42, 42]])
  tem(Cidade.cofre().peca(), v42(-50, -28), [[43, 43]], { tam: 0.9 })
  const pedidos = [0, 1].map(() => solto(folhaDeFrente()))
  const pontos = [v42(44, -14, 28), v42(42, 26, 14)]

  // ---- quem está onde ----
  const roda = (l: ReturnType<typeof daqui>, d: number, f: number, r: number, i: number, n: number, z = 0): Ponto => { const w = ((i + 0.5) / n) * Math.PI * 2 + 0.4; return l(d + Math.cos(w) * r, f + Math.sin(w) * r * 0.8, z) }
  const naComissao = (i: number) => roda(c3, 0, 6, 34, i, 7)
  const juntos = [[5, 10, (i: number) => g7(-46 + (i % 3) * 15, 4 + Math.floor(i / 3) * 15, 1)], [14, 19, (i: number) => g7(16 + (i % 3) * 15, 4 + Math.floor(i / 3) * 15, 1)]] as const
  const presidente = f6(-25, -4)
  const contaAcesa = (n: number, k: number, x: number) => conta[n].forEach((m, i) => salta(m, k * morro(x, 0.14 + i * 0.1, 0.2 + i * 0.1, 0.26 + i * 0.1, 0.36 + i * 0.1), 5))
  const dizVotos = (n: number, k: number, x: number) => nomesVotos[n].forEach((o, i) => pulsa(o, k * 0.12 * morro(x, 0.24 + i * 0.1, 0.3 + i * 0.1, 0.34 + i * 0.1, 0.44 + i * 0.1)))
  const cadeirasDaCasa = (n: number): Momento => ({ v: olha(p19, -3, -2, 18, 226, 134), g: [], vida(k, t) { const x = ciclo(t, 7); contaAcesa(n, k, x); dizVotos(n, k, x) } })
  const naTurma = (n: number): Momento => ({
    v: olha(o15, 0, 0, 16, 152, 116), g: [],
    vida(k, t) {
      const x = ciclo(t, 7)
      sims[n].forEach((m) => salta(m, k * morro(x, 0.08, 0.14, 0.2, 0.3), 5))
      naos[n].forEach((m) => salta(m, k * morro(x, 0.4, 0.46, 0.52, 0.62), 5))
      dizNaTurma[n].forEach((o, i) => pulsa(o, k * 0.14 * morro(x, 0.1 + i * 0.32, 0.16 + i * 0.32, 0.22 + i * 0.32, 0.32 + i * 0.32)))
    },
  })
  const assinaEVira = (k: number, x: number, t: number) => {
    const p = f6(3 + 4 * onda(x * 3.2, 1), 14, 13)
    em(lapis, p); lapis.rotation.z = -0.5; mostra(lapis, k * morro(x, 0.12, 0.18, 0.4, 0.46), 1.2)
    mao(gente[0], k * morro(x, 0.1, 0.16, 0.42, 0.5))
    em(vale, f6(6, 12, 25)); carimba(vale, k, x, 0.46, 0.9, 1.15)
    salta(recebido, k * morro(x, 0.44, 0.5, 0.52, 0.6), 4)
    ergue(0, k * morro(x, 0.54, 0.6, 0.84, 0.92), t)
  }
  const contaDias = (k: number, x: number) => passou.forEach((o, i) => some(o, k, morro(x, 0.06 + i * 0.034, 0.075 + i * 0.034, 0.93, 0.98)))
  const parque: Momento['g'] = quem(so(4, a(-54, 26)), [23, 26, (i) => a(4 + i * 17, 28 + (i % 2) * 9)])
  const brinca = (k: number, t: number) => { for (let i = 23; i < 27; i++) salta(gente[i], k * Math.max(0, onda(t, 1.5, i * 0.27)), 1.8) }

  return pronta([
    {
      v: olha(a, 0, 0, 20, 152, 112), g: parque,
      vida(k, t) {
        brinca(k, t)
        flutua(lampada, t, 0)
        const p = gente[4].position
        em(lampada, [p.x, p.z, p.y + 19 + onda(t, 4)]); mostra(lampada, k)
        const x = ciclo(t, 6) * 6
        trilho.forEach((o, i) => some(o, k, morro(x, i * 0.6, i * 0.6 + 0.4, 5.2, 5.8)))
        ergue(4, k * vez(t, 2, 3, 0), t)
      },
    },
    {
      v: olha(a, -18, 6, 18, 116, 92), g: parque,
      vida(k, t) {
        brinca(k, t)
        const x = ciclo(t, 8)
        some(falta, k, morro(x, 0.02, 0.1, 0.38, 0.46))
        const p = gente[4].position
        em(lampada, [p.x, p.z, p.y + 19]); mostra(lampada, k * morro(x, 0.44, 0.52, 0.92, 0.99))
        ergue(4, k * morro(x, 0.5, 0.56, 0.84, 0.92), t)
        some(agua, k, morro(x, 0.5, 0.6, 0.92, 0.99))
      },
    },
    {
      v: olha(b, 0, 0, 20, 128, 100), g: quem(so(5, b(-50, 0)), so(14, b(-34, 18)), so(0, b(50, 0)), so(23, b(34, 20)), so(4, b(-24, -10))),
      vida(k, t) {
        const x = ciclo(t, 10)
        ;[5, 14, 0, 23].forEach((g, i) => { const v = k * morro(x, 0.4 + i * 0.12, 0.46 + i * 0.12, 0.5 + i * 0.12, 0.58 + i * 0.12); ergue(g, v, t); salta(gente[g], v, 3) })
        const p = b(-6 + 12 * ciclo(x, 0.08), 16, 16 + 10 * (1 - entre(x, 0.04, 0.34)))
        em(lapis, p); lapis.rotation.z = -0.5; mostra(lapis, k * morro(x, 0.02, 0.06, 0.32, 0.38), 1.4)
        pulsa(texto, k * 0.1 * morro(x, 0.32, 0.36, 0.38, 0.46))
      },
    },
    {
      v: olha(c3, 0, 4, 18, 130, 98), g: quem([5, 11, naComissao]),
      vida(k, t) {
        const x = ciclo(t, 9)
        em(folhas[0], c3(0, 6, 15)); mostra(folhas[0], k, 1)
        em(lupa, c3(9 * onda(x, 0.26), 18, 30)); mostra(lupa, k * morro(x, 0.03, 0.1, 0.42, 0.5), 1)
        for (let i = 0; i < 7; i++) { fala(gente[5 + i], t, k * morro(x, 0.06, 0.12, 0.44, 0.5) * vez(t, 7, 0.7, i), i); mao(gente[5 + i], k * morro(x, 0.54 + i * 0.02, 0.6 + i * 0.02, 0.88, 0.95)) }
        em(vale, c3(12, 16, 30)); carimba(vale, k, x, 0.72, 0.92)
      },
    },
    {
      v: olha(d4, 0, 2, 16, 156, 110), g: quem(so(5, [dx, dy, 6.4])),
      vida(k, t) {
        const x = ciclo(t, 8)
        plenario.forEach((m, i) => salta(m, k * morro(x, 0.2 + i * 0.06, 0.26 + i * 0.06, 0.34 + i * 0.06, 0.44 + i * 0.06), 6))
        fala(gente[5], t, k * morro(x, 0.02, 0.06, 0.16, 0.22))
        em(folhas[0], [dx + 8, dy + 8, 8]); mostra(folhas[0], k, 0.7)
        em(vale, d4(0, 14, 36)); carimba(vale, k, x, 0.72, 0.92)
      },
    },
    {
      v: olha(e5, -3, 4, 20, 188, 112), g: [],
      vida(k, t) {
        const x = ciclo(t, 13)
        const [de, ate] = [e5(-46, 12, 6), e5(46, 12, 6)]
        const volta = entre(x, 0.62, 0.8)
        const q = em3(de, ate, entre(x, 0.08, 0.26) * (1 - volta))
        const ar = Math.sin(Math.PI * entre(x, 0.08, 0.26)) + Math.sin(Math.PI * volta)
        em(folhas[0], [q[0], q[1], q[2] + 24 * ar]); mostra(folhas[0], k * morro(x, 0.01, 0.05, 0.95, 0.99), 1.1)
        // o Senado mexe no texto, e o papel volta para a Câmara decidir
        em(lapis, e5(48 + 5 * onda(x, 0.05), 20, 17)); lapis.rotation.z = -0.5; mostra(lapis, k * morro(x, 0.32, 0.37, 0.52, 0.57), 1.4)
        em(marca, [q[0] + 4, q[1] + 4, q[2] + 24 * ar + 6]); marca.rotation.y = QUADRO; mostra(marca, k * morro(x, 0.46, 0.52, 0.95, 0.99), 1.1)
        salas[0].forEach((m, i) => salta(m, k * morro(x, 0.8 + i * 0.02, 0.84 + i * 0.02, 0.88 + i * 0.02, 0.94), 4))
        salas[1].forEach((m, i) => salta(m, k * morro(x, 0.28 + i * 0.02, 0.32 + i * 0.02, 0.36 + i * 0.02, 0.42), 4))
        em(vale, e5(-37, 20, 20)); carimba(vale, k, x, 0.86, 0.93)
      },
    },
    {
      v: olha(f6, 6, -8, 24, 142, 108), g: quem(so(0, presidente)),
      vida(k, t) {
        const x = ciclo(t, 12)
        contaDias(k, x)
        const y = ciclo(t, 6) * 2
        const p = f6(-3, 2, 28)
        em(vale, [p[0] + 6, p[1] + 6, p[2]]); mostra(vale, k * morro(y, 0.1, 0.24, 0.8, 0.95))
        em(naoVale, [p[0] + 6, p[1] + 6, p[2]]); mostra(naoVale, k * morro(y, 1.1, 1.24, 1.8, 1.95))
        mao(gente[0], k * vez(t, 2, 3, 0))
      },
    },
    {
      v: olha(g7, -1, 0, 18, 154, 106), g: quem(...juntos),
      vida(k, t) {
        const x = ciclo(t, 10)
        const p = g7(9, -16, 25)
        em(naoVale, p); mostra(naoVale, k, 0.95 + 0.1 * morro(x, 0.04, 0.1, 0.14, 0.22))
        for (let i = 0; i < 12; i++) { const g = i < 6 ? 5 + i : 8 + i; mao(gente[g], k * morro(x, 0.4 + (i % 6) * 0.03, 0.46 + (i % 6) * 0.03, 0.82, 0.9)); fala(gente[g], t, k * morro(x, 0.06, 0.12, 0.3, 0.36) * vez(t, 12, 0.5, i), i) }
        pulsa(vetado, k * 0.06 * vez(t, 2, 2.5, 0))
      },
    },
    {
      v: olha(h8, 0, 6, 20, 150, 112), g: quem([23, 27, (i) => h8(-6 + i * 14, 24 + (i % 2) * 8)]),
      vida(k, t) {
        const x = ciclo(t, 8)
        paginas.forEach((o, i) => { const g = gente[23 + i * 2].position; const v = entre(x, 0.1 + i * 0.14, 0.32 + i * 0.14); const p = em3(h8(-24, -8, 8), [g.x + 4, g.z + 4, 6], v); em(o, [p[0], p[1], p[2] + 16 * Math.sin(Math.PI * v)]); mostra(o, k * morro(x, 0.08 + i * 0.14, 0.14 + i * 0.14, 0.92, 0.98), 0.52); mao(gente[23 + i * 2], k * morro(x, 0.3 + i * 0.14, 0.36 + i * 0.14, 0.86, 0.94)) })
        flutua(grande, t, k, 1.2)
      },
    },
    {
      v: olha(i9, 0, -4, 20, 146, 100), g: quem([5, 8, (i) => i9(-30 + i * 20, 18 + (i % 2) * 6)]),
      vida(k, t) {
        const n = Math.floor(t / 2.8) % 3
        temas.forEach((o, i) => { const v = k * vez(t, 3, 2.8, i); pulsa(o, v * 0.1); salta(o, v, 3); em(folhas[i], i9([-52, 0, 48][i], -4, 8)); mostra(folhas[i], v, 0.95) })
        for (let i = 0; i < 4; i++) mao(gente[5 + i], k * vez(t, 3, 2.8, n))
      },
    },
    {
      v: olha(j10, -4, -4, 22, 146, 108), g: quem([5, 13, (i) => j10(0 + (i % 5) * 12, 8 + Math.floor(i / 5) * 14, 1)]),
      vida(k, t) {
        const x = ciclo(t, 8)
        // cinco de nove: mais da metade
        for (let i = 0; i < 9; i++) mao(gente[5 + i], k * (i < 5 ? morro(x, 0.1 + i * 0.05, 0.16 + i * 0.05, 0.86, 0.94) : 0))
        em(vale, j10(34, -8, 24)); carimba(vale, k, x, 0.46, 0.92, 1.1)
        pulsa(pedida, k * 0.08 * morro(x, 0.42, 0.48, 0.5, 0.58))
      },
    },
    {
      v: olha(k11, -4, -2, 28, 170, 118), g: quem([5, 7, (i) => k11(-56 + i * 14, 14 + (i % 2) * 6)], [14, 16, (i) => k11(28 + i * 14, 14 + (i % 2) * 6)]),
      vida(k, t) {
        const x = ciclo(t, 12) * 4
        // Câmara, Câmara, Senado, Senado: quatro votações, e a página entra no livro
        for (let i = 0; i < 3; i++) { mao(gente[5 + i], k * (morro(x, 0.1, 0.2, 0.55, 0.68) + morro(x, 0.8, 0.9, 1.25, 1.38))); mao(gente[14 + i], k * (morro(x, 1.55, 1.65, 2, 2.13) + morro(x, 2.25, 2.35, 2.7, 2.83))) }
        voltas.forEach((o, i) => pulsa(o, k * 0.12 * (morro(x, 0.1 + i * 1.45, 0.2 + i * 1.45, 0.3 + i * 1.45, 0.5 + i * 1.45) + morro(x, 0.8 + i * 1.45, 0.9 + i * 1.45, 1 + i * 1.45, 1.2 + i * 1.45))))
        const v = entre(x, 2.95, 3.4)
        leva(folhas[0], k * morro(x, 0, 0.1, 3.4, 3.55), v, k11(0, 24, 4), k11(4, 2, 18), 0, 1, 14, 1)
        pulsa(constituicao, k * 0.06 * morro(x, 3.4, 3.5, 3.6, 3.85))
      },
    },
    {
      v: olha(l12, 0, -4, 24, 144, 104), g: quem(so(0, l12(-40, 4, 10.6)), so(5, l12(22, 6)), so(6, l12(50, 6))),
      vida(k, t) {
        const x = ciclo(t, 10)
        pulsa(urgente, k * 0.1 * Math.max(0, onda(t, 1.6)))
        ergue(0, k * morro(x, 0.04, 0.1, 0.3, 0.38), t)
        leva(folhas[0], k * morro(x, 0.04, 0.12, 0.92, 0.99), x, l12(-24, 14, 6), l12(36, 8, 8), 0.46, 0.62, 22, 1.1)
        em(vale, l12(-16, 18, 24)); mostra(vale, k * morro(x, 0.12, 0.18, 0.4, 0.46), 0.9)
        for (const g of [5, 6]) mao(gente[g], k * morro(x, 0.66, 0.72, 0.88, 0.95))
        em(vale2, l12(44, 14, 26)); carimba(vale2, k, x, 0.76, 0.92)
      },
    },
    {
      v: olha(m13, 0, -8, 24, 142, 106), g: quem(so(5, m13(-22, 4)), so(14, m13(-36, 14)), so(23, m13(24, 4))),
      vida(k, t) {
        const x = ciclo(t, 8)
        deFora.children[1].rotation.y = t * 0.35 * k
        flutua(nossa, t, k, 0.5)
        ;[5, 14].forEach((g, i) => mao(gente[g], k * morro(x, 0.1 + i * 0.05, 0.16 + i * 0.05, 0.4, 0.48)))
        em(vale, m13(8, 16, 22)); carimba(vale, k, x, 0.32, 0.9)
        salta(acordo, k * morro(x, 0.28, 0.34, 0.36, 0.44), 3)
        ergue(23, k * morro(x, 0.5, 0.56, 0.8, 0.88), t); ergue(5, k * morro(x, 0.5, 0.56, 0.8, 0.88), t)
      },
    },
    {
      v: olha(n14, 0, 4, 20, 140, 104), g: quem(so(0, n14(-8, -12)), [23, 25, (i) => n14(4 + i * 24, 48)]),
      vida(k, t) {
        const x = ciclo(t, 8)
        ergue(0, k * morro(x, 0.02, 0.08, 0.2, 0.28), t)
        passos.forEach((o, i) => { const v = k * morro(x, 0.16 + i * 0.2, 0.22 + i * 0.2, 0.28 + i * 0.2, 0.38 + i * 0.2); salta(o, v, 6); ergue(23 + i, v, t) })
        pulsa(leiPronta, k * 0.04 * morro(x, 0.04, 0.1, 0.12, 0.2))
      },
    },
    {
      v: olha(o15, 0, 0, 16, 152, 116), g: [],
      vida(k, t) { turma.forEach((m, i) => salta(m, k * Math.max(0, onda(t, 2.8, i / 5)), 2.6)); flutua(quantos, t, k, 2) },
    },
    naTurma(0), naTurma(1), naTurma(2),
    cadeirasDaCasa(0), cadeirasDaCasa(1), cadeirasDaCasa(2), cadeirasDaCasa(3),
    {
      v: olha(f6, 0, -8, 26, 134, 106), g: quem(so(0, presidente)),
      vida(k, t) { assinaEVira(k, ciclo(t, 8), t) },
    },
    {
      v: olha(f6, 0, -8, 26, 134, 106), g: quem(so(0, presidente)),
      vida(k, t) {
        // uma vez barra tudo; na outra, só um pedaço
        const y = ciclo(t, 12) * 2
        const x = y % 1
        em(naoVale, f6(6, 12, 25)); carimba(naoVale, y < 1 ? k : 0, x, 0.24, 0.88, 1.15)
        const p = f6(-3, 10, 14)
        em(marca, p); marca.rotation.y = QUADRO; mostra(marca, y < 1 ? 0 : k * morro(x, 0.24, 0.32, 0.88, 0.95), 1.5)
        mao(gente[0], k * morro(x, 0.1, 0.16, 0.36, 0.44))
      },
    },
    {
      v: olha(f6, 6, -8, 24, 142, 108), g: quem(so(0, presidente)),
      vida(k, t) {
        const x = ciclo(t, 12)
        contaDias(k, x)
        em(vale, f6(6, 12, 25)); carimba(vale, k, x, 0.66, 0.9, 1.15)
      },
    },
    {
      v: olha(f6, 6, -4, 24, 142, 108), g: quem(so(0, presidente), [23, 27, (i) => todos[i]]),
      vida(k, t) {
        const [i, j] = [vez(t, 2, 3.2, 0), vez(t, 2, 3.2, 1)]
        em(naoVale, f6(6, 12, 25)); mostra(naoVale, k)
        em(lupa, f6(44, 12, 26)); mostra(lupa, k * i, 0.8)
        for (let g = 23; g < 28; g++) { fala(gente[g], t, k * j, g); mao(gente[g], k * j * (g % 2)) }
      },
    },
    {
      v: olha(g7, -1, 0, 18, 154, 106), g: quem(...juntos),
      vida(k, t) {
        const x = ciclo(t, 10)
        em(naoVale, g7(9, -16, 25)); mostra(naoVale, k * (1 - morro(x, 0.6, 0.68, 0.94, 0.99)))
        for (let i = 0; i < 12; i++) mao(gente[i < 6 ? 5 + i : 8 + i], k * (i % 6 < 4 ? morro(x, 0.1 + (i % 6) * 0.05, 0.16 + (i % 6) * 0.05, 0.88, 0.95) : 0))
        metas.forEach((o, i) => pulsa(o, k * 0.12 * morro(x, 0.36 + i * 0.08, 0.42 + i * 0.08, 0.46 + i * 0.08, 0.54 + i * 0.08)))
        salta(vetado2, k * morro(x, 0.6, 0.66, 0.68, 0.76), 4)
      },
    },
    {
      v: olha(q28, 0, 0, 24, 140, 108), g: quem([23, 29, (i) => q28(-54 + i * 18, 22 + (i % 2) * 9)]),
      vida(k, t) {
        const x = ciclo(t, 10)
        riscos.forEach((o, i) => { em(o, q28(0, -4 + i * 1.5, 41 - i * 6.4)); mostra(o, k * morro(x, 0.08 + i * 0.13, 0.15 + i * 0.13, 0.9, 0.97), 1.25); ergue(24 + i, k * morro(x, 0.04 + i * 0.13, 0.09 + i * 0.13, 0.15 + i * 0.13, 0.22 + i * 0.13), t) })
        pilhas.forEach((o, i) => pulsa(o, k * 0.06 * vez(t, 2, 2.5, i)))
      },
    },
    {
      v: olha(r29, 0, -8, 24, 150, 112), g: quem([5, 9, (i) => r29(-2 + i * 12, -8 - (i % 2) * 6)], [23, 24, (i) => r29(-54 + i * 15, 26)]),
      vida(k, t) {
        const x = ciclo(t, 9)
        const v = entre(x, 0.03, 0.22)
        const p = em3(r29(-46, 22, 4), r29(8, 10, 8.4), v)
        montao.position.x += k * (p[0] - r29(8, 10)[0]); montao.position.z += k * (p[1] - r29(8, 10)[1]); montao.position.y += k * (p[2] - 8.4 + 12 * Math.sin(Math.PI * v))
        some(montao, k, morro(x, 0, 0.04, 0.95, 0.99))
        for (let i = 0; i < 5; i++) { const w = k * morro(x, 0.34 + i * 0.09, 0.39 + i * 0.09, 0.43 + i * 0.09, 0.5 + i * 0.09); mao(gente[5 + i], w); salta(gente[5 + i], w, 3) }
        em(lapis, r29(34 + 4 * onda(x, 0.09), 16, 13)); lapis.rotation.z = -0.5; mostra(lapis, k * morro(x, 0.32, 0.37, 0.82, 0.88), 1.2)
        pulsa(doGrupo, k * 0.1 * morro(x, 0.82, 0.86, 0.88, 0.95))
      },
    },
    {
      v: olha(e5, -3, 4, 20, 188, 112), g: [],
      vida(k, t) {
        const x = ciclo(t, 10)
        leva(folhas[0], k * morro(x, 0.01, 0.06, 0.94, 0.99), x, e5(-46, 12, 6), e5(46, 12, 6), 0.4, 0.58, 24, 1.1)
        salas.forEach((l, i) => l.forEach((m, n) => salta(m, k * morro(x, 0.1 + i * 0.52 + n * 0.03, 0.14 + i * 0.52 + n * 0.03, 0.18 + i * 0.52 + n * 0.03, 0.24 + i * 0.52 + n * 0.03), 4)))
        em(vale, e5(-37, 20, 20)); carimba(vale, k, x, 0.24, 0.86)
        em(vale2, e5(55, 20, 20)); carimba(vale2, k, x, 0.76, 0.9)
      },
    },
    {
      v: olha(f6, 0, -8, 26, 134, 106), g: quem(so(0, presidente), [23, 26, (i) => f6(23 + i * 10, 8 + (i % 2) * 12)]),
      vida(k, t) { const x = ciclo(t, 8); assinaEVira(k, x, t); for (let g = 23; g < 27; g++) { ergue(g, k * morro(x, 0.54, 0.6, 0.86, 0.94), t); salta(gente[g], k * morro(x, 0.5, 0.56, 0.86, 0.94) * Math.max(0, onda(t, 1.2, g * 0.2)), 3) } },
    },
    {
      v: olha(s32, -5, 2, 20, 170, 108), g: quem([1, 3, (i) => s32(-66 + i * 14, -12)], so(24, s32(-28, 16)), so(25, s32(-44, 24)), so(26, s32(42, -10, 6.6))),
      vida(k, t) {
        const x = ciclo(t, 11)
        // quem não tem impedimento passa; quem foi condenado nesses casos fica
        const abre = morro(x, 0.1, 0.18, 0.4, 0.48)
        cancela.rotation.z = k * abre * 1.1
        passeia(gente[24], k, x, [[0, s32(-28, 16)], [0.16, s32(-28, 16)], [0.38, s32(24, 16)], [0.94, s32(24, 16)], [1, s32(-28, 16)]])
        some(gente[24], k, 1 - morro(x, 0.9, 0.95, 0.98, 1))
        ergue(24, k * morro(x, 0.4, 0.46, 0.6, 0.68), t)
        passeia(gente[25], k, x, [[0, s32(-44, 24)], [0.5, s32(-44, 24)], [0.62, s32(-24, 14)], [0.8, s32(-24, 14)], [0.92, s32(-44, 24)], [1, s32(-44, 24)]])
        const p = gente[25].position
        em(naoVale, [p.x, p.z, p.y + 21]); mostra(naoVale, k * morro(x, 0.6, 0.67, 0.92, 0.98), 0.85)
        for (let g = 1; g < 4; g++) fala(gente[g], t, k * vez(t, 3, 1.4, g - 1), g)
        pulsa(condena, k * 0.08 * morro(x, 0.5, 0.56, 0.6, 0.68))
      },
    },
    {
      v: olha(q28, 0, 5, 24, 150, 116), g: quem([23, 29, (i) => q28(-54 + i * 18, 24 + (i % 2) * 8)]),
      vida(k, t) {
        const x = ciclo(t, 9)
        riscos.forEach((o, i) => { em(o, q28(0, -4 + i * 1.5, 41 - i * 6.4)); mostra(o, k, 1.25 + 0.2 * morro(x, 0.1 + i * 0.1, 0.16 + i * 0.1, 0.2 + i * 0.1, 0.28 + i * 0.1)) })
        for (let i = 0; i < 7; i++) ergue(23 + i, k * morro(x, 0.1 + i * 0.07, 0.16 + i * 0.07, 0.22 + i * 0.07, 0.3 + i * 0.07), t)
        pulsa(lista, k * 0.03 * morro(x, 0.7, 0.78, 0.82, 0.92))
      },
    },
    {
      v: olha(t34, -4, -2, 24, 196, 124), g: quem(so(23, t34(-44, 14)), so(24, t34(42, 14))),
      vida(k, t) {
        // a ferramenta bate na pedra e volta: o livro não sai do lugar
        const x = ciclo(t, 2.6)
        const bate = morro(x, 0.2, 0.42, 0.46, 0.7)
        em(martelo, t34(-38 + 14 * bate, 8, 16 + 4 * bate)); martelo.rotation.z = -1.1 * bate; mostra(martelo, k, 1.05)
        pulsa(centro, k * 0.012 * morro(x, 0.42, 0.45, 0.47, 0.6))
        mao(gente[23], k)
      },
    },
    {
      v: olha(t34, -64, -26, 24, 104, 92), g: quem([23, 26, (i) => t34(-108 + i * 21, i % 3 ? 2 : -14)]),
      vida(k, t) {
        const x = ciclo(t, 8) * 4
        for (let i = 0; i < 4; i++) { const v = k * morro(x - i, 0, 0.2, 0.6, 0.9); mao(gente[23 + i], v); votoCai(cedulas[i], k, x - i, t34(-76, -32, 11), 18, 0.85) }
        pulsa(urna, k * 0.02 * Math.max(0, onda(t, 2)))
      },
    },
    {
      v: olha(t34, 64, -28, 24, 108, 92), g: quem(so(0, t34(46, 0)), so(5, t34(70, 4)), so(1, t34(94, 0))),
      vida(k, t) { tresPoderes.forEach((o, i) => { const v = k * vez(t, 3, 2.6, i); pulsa(o, v * 0.2); ergue([0, 5, 1][i], v, t) }) },
    },
    {
      v: olha(t34, -56, 44, 26, 104, 92), g: quem(so(23, t34(-64, 52, 11)), so(24, t34(-28, 60)), so(25, t34(-98, 58))),
      vida(k, t) { flutua(passaro, t, k, 4, 5); const p = t34(-64 + onda(t, 7) * 7, 46); passaro.position.x += k * (p[0] - t34(-64, 46)[0]); passaro.position.z += k * (p[1] - t34(-64, 46)[1]); ergue(23, k, t); ergue(24, k * vez(t, 2, 2.4, 0), t); ergue(25, k * vez(t, 2, 2.4, 1), t) },
    },
    {
      v: olha(t34, 69, 48, 24, 126, 98), g: quem(so(23, t34(30, 60)), so(24, t34(42, 74))),
      vida(k, t) { niveis.forEach((o, i) => { const v = k * vez(t, 3, 2.6, 2 - i); pulsa(o, v * 0.08); pulsa(donos[2 - i], v * 0.16) }); ergue(23, k * vez(t, 2, 3, 0), t) },
    },
    {
      v: olha(u39, -4, -6, 26, 172, 116), g: quem(so(0, u39(-40, 20)), [5, 8, (i) => u39(18 + i * 14, 6 + (i % 2) * 8)]),
      vida(k, t) {
        const x = ciclo(t, 11)
        const v = entre(x, 0.24, 0.42)
        const [q0, q1] = [u39(-22, 10), u39(34, 22)]
        const p = em3(q0, q1, v)
        plano.position.x += k * (p[0] - q0[0]); plano.position.z += k * (p[1] - q0[1]); plano.position.y += k * 16 * Math.sin(Math.PI * v)
        some(plano, k, morro(x, 0, 0.04, 0.95, 0.99))
        ergue(0, k * morro(x, 0.03, 0.08, 0.2, 0.27), t)
        em(lapis, u39(36 + 5 * onda(x, 0.07), 32, 14)); lapis.rotation.z = -0.5; mostra(lapis, k * morro(x, 0.44, 0.49, 0.62, 0.67), 1.4)
        for (let i = 0; i < 4; i++) mao(gente[5 + i], k * morro(x, 0.64 + i * 0.02, 0.69 + i * 0.02, 0.86, 0.93))
        em(vale, u39(46, 28, 28)); carimba(vale, k, x, 0.76, 0.92)
      },
    },
    {
      v: olha(u39, -4, -4, 26, 168, 114), g: quem(so(0, u39(-44, 18))),
      vida(k, t) {
        const x = ciclo(t, 7)
        ordem.forEach((o, i) => { const v = k * morro(x, 0.14 + i * 0.2, 0.2 + i * 0.2, 0.26 + i * 0.2, 0.36 + i * 0.2); salta(o, v, 6) })
        pulsa(regras, k * 0.03 * morro(x, 0.04, 0.08, 0.1, 0.18))
        ergue(0, k * morro(x, 0.02, 0.08, 0.7, 0.8), t)
      },
    },
    {
      v: olha(u39, -2, -8, 24, 172, 114), g: quem(so(0, u39(-46, 14))),
      vida(k, t) {
        const x = ciclo(t, 7)
        moedas.forEach((o, i) => { const v = (x - 0.1 - Math.floor(i / 3) * 0.18) / 0.3; const [d, f] = destinos[i % 3]; const w = entre(v, 0, 1); const p = em3(u39(-58, -12, 28), u39(d, f, 22), w); em(o, [p[0], p[1], p[2] + 22 * Math.sin(Math.PI * w)]); mostra(o, k * morro(v, 0, 0.12, 0.88, 1), 1.3); o.rotation.y = t * 3 })
        pulsa(conteudo, k * 0.03 * Math.max(0, onda(t, 3.5)))
      },
    },
    {
      v: olha(v42, 0, -2, 22, 142, 104), g: quem([5, 6, (i) => v42(-52 + i * 16, -4 + i * 4)], [14, 15, (i) => v42(-50 + i * 16, 20 + i * 4)]),
      vida(k, t) {
        const x = ciclo(t, 9)
        pedidos.forEach((o, i) => { const g = gente[[6, 15][i]].position; const v = entre(x, 0.12 + i * 0.36, 0.3 + i * 0.36); const p = em3([g.x + 5, g.z + 5, 6], pontos[i], v); em(o, [p[0], p[1], p[2] + 14 * Math.sin(Math.PI * v)]); mostra(o, k * morro(x, 0.03 + i * 0.36, 0.09 + i * 0.36, 0.9, 0.97), 0.7); ergue([6, 15][i], k * morro(x, 0.04 + i * 0.36, 0.1 + i * 0.36, 0.28 + i * 0.36, 0.36 + i * 0.36), t) })
        const [q, w] = [v42(42 + 14 * onda(t, 9), 24), v42(42, 24)]
        maquina.position.x += k * (q[0] - w[0]) * 0.7; maquina.position.z += k * (q[1] - w[1]) * 0.7
      },
    },
    {
      v: olha(v42, 0, -4, 24, 144, 108), g: quem([23, 25, (i) => v42(16 + i * 17, 2 + (i % 2) * 4)]),
      vida(k, t) {
        const x = ciclo(t, 6)
        moedas.slice(0, 6).forEach((o, i) => { const v = (x - 0.06 - Math.floor(i / 2) * 0.2) / 0.34; const w = entre(v, 0, 1); const p = em3(v42(-50, -18, 26), pontos[i % 2], w); em(o, [p[0], p[1], p[2] + 18 * Math.sin(Math.PI * w)]); mostra(o, k * morro(v, 0, 0.12, 0.88, 1), 1.3); o.rotation.y = t * 3 })
        for (let g = 23; g < 26; g++) ergue(g, k * vez(t, 3, 2, g - 23), t)
      },
    },
    {
      v: olha(p19, -3, -2, 18, 226, 134), g: [], q: 'q10',
      vida(k, t, s) { flutua(quantosPec, t, k, 2); contaAcesa(3, k * certo(s, 'q10'), ciclo(t, 7)) },
    },
    {
      v: olha(f6, 6, -8, 24, 142, 108), g: quem(so(0, presidente)), q: 'q11',
      vida(k, t, s) { const c = certo(s, 'q11'); flutua(espera, t, k, 1.6); em(vale, f6(6, 12, 25)); mostra(vale, k * c, 1.15 + 0.06 * onda(t, 3)) },
    },
    {
      v: olha(a, -6, 2, 18, 132, 100), g: quem(so(4, a(-54, 26)), so(23, a(-26, 32)), [24, 27, (i) => a(-6 + i * 17, 28 + (i % 2) * 9)]), maos: (i) => i === 4,
      vida(k, t) { jorra(jato, t, k, 2.6, 5); for (let i = 24; i < 28; i++) { salta(gente[i], k * Math.max(0, onda(t, 1.4, i * 0.27)), 2.4); ergue(i, k * vez(t, 4, 1.6, i - 24), t) } ergue(4, k, t) },
    },
  ], pisos)
}
