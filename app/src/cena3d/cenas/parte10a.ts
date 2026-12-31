import type { Object3D } from 'three'
import { certo, elenco, ergue as ergueMao, leva, olha, so, some, type La } from '../ajudas'
import { balao, em3, folhaDeFrente, interroga, quadroPlano, selo, type C2 } from '../cartazes'
import * as Cidade from '../cidade3d'
import { entre, type Ponto } from '../linha'
import { multidao } from '../multidao'
import type { Montador } from '../palco3d'
import { cartaz, clarao, em, Forma, T3 } from '../pecas3d'
import * as Poder from '../poderes3d'
import { carimba, daqui, mostra, roteiro, salta, type Momento } from '../roteiro'
import { ciclo, fala, flutua, mao, morro, onda, passeia, pulsa, respira, vez } from '../vivo'
import * as U from '../urna3d'

// Parte 10, trilha avançada: a parte técnica da urna, na ordem do caminho do voto.
const PASSO = 240
const lugar = (n: number): Ponto => { const r = Math.floor(n / 5); const c = r % 2 ? 4 - (n % 5) : n % 5; return [c * PASSO, r * PASSO, 0] }
const QUANTAS = 18
const [ENTRADA, ABRE, ATAQUE, COFRE, TESTES, LACRE, CHAVES, LIGA, PREPARO, DIA, VIAGEM, PAPEL, TECLADO, DENTRO, AUDITA, NUMEROS, CASAS, DUVIDAS] = Array.from({ length: QUANTAS }, (_, i) => i)
const GRANDES: Record<number, number> = { [ENTRADA]: 98, [LIGA]: 98, [NUMEROS]: 108, [CASAS]: 98 }
const QUADRO = Math.PI / 4
const LETRA = '"Nunito Sans", Nunito, system-ui, sans-serif'
const TINTA = '#1c335a'
const PAPEL_CERTO = [98, 87, 41, 9, 12] as const
const PAPEL_MEXIDO = [98, 87, 71, 9, 12] as const

const N = 26
const quem = elenco(N)

const fundo = (c: C2, cor = '#ffffff', H = 900) => { c.fillStyle = cor; c.fillRect(0, 0, 512, H) }
const borda = (c: C2, H: number) => { c.strokeStyle = '#33538a'; c.lineWidth = 12; c.strokeRect(6, 6, 500, H - 12) }
/** Uma palavra num papel: o "arquivo" do exemplo. */
const palavra = (texto: string, troca = -1) => (c: C2) => {
  fundo(c, '#fffdf6'); borda(c, 224); c.textBaseline = 'middle'; c.textAlign = 'center'; c.font = `800 150px ${LETRA}`
  const passo = 440 / texto.length
  ;[...texto].forEach((l, i) => {
    const x = 36 + passo * (i + 0.5)
    if (i === troca) { c.fillStyle = '#ffe08a'; c.fillRect(x - passo / 2 + 4, 26, passo - 8, 172) }
    c.fillStyle = TINTA; c.fillText(l, x, 120)
  })
}
/** O código do arquivo, desenhado como um mosaico de cores. Outro arquivo, outro mosaico. */
const mosaico = (semente: number) => (c: C2) => {
  fundo(c, '#ffffff', 512)
  let v = semente
  for (let i = 0; i < 36; i++) { v = (v * 1103515245 + 12345) % 2147483648; c.fillStyle = ['#2f6fb0', '#f6c43b', '#6d5aa8', '#7cc7e6', '#1c335a', '#ffffff'][Math.floor(v / 65536) % 6]; c.fillRect(20 + (i % 6) * 79, 20 + Math.floor(i / 6) * 79, 76, 76) }
  borda(c, 512)
}
const [CODIGO_A, CODIGO_B] = [4211, 90817]
/** Tabela simples de duas colunas. */
const tabelinha = (titulos: readonly [string, string], linhas: readonly (readonly [string, string])[], H: number) => (c: C2) => {
  fundo(c); c.fillStyle = '#33538a'; c.fillRect(0, 0, 512, H / (linhas.length + 1))
  const h = H / (linhas.length + 1)
  c.textAlign = 'center'; c.textBaseline = 'middle'
  c.font = `800 74px ${LETRA}`; c.fillStyle = '#ffffff'
  titulos.forEach((t, i) => c.fillText(t, 136 + i * 240, h * 0.54, 210))
  c.fillStyle = TINTA; c.font = `800 84px ${LETRA}`
  linhas.forEach((l, n) => { l.forEach((t, i) => c.fillText(t, 136 + i * 240, h * (n + 1.54), 210)); c.strokeStyle = '#c3cee0'; c.lineWidth = 5; c.beginPath(); c.moveTo(20, h * (n + 2)); c.lineTo(492, h * (n + 2)); c.stroke() })
  borda(c, H)
}

export const monta: Montador = ({ en }) => {
  const tx = (pt: string, ing: string) => (en ? ing : pt)
  // 0 e 1 mesários e equipe do TSE, 2 quem vota, 3 juiz, 4 a 9 quem fiscaliza, 10 a 15 quem testa, 16 a 25 público
  const { gente, tem, solto, soltos, arvores, pronta } = roteiro(N, { 0: T3.azul, 1: T3.lilas, 2: T3.tijolo, 3: Poder.TOGA })
  Poder.poeGola(gente[3])
  const ergue = (g: number, v: number, t: number) => ergueMao(gente, g, v, t)
  const L = Array.from({ length: QUANTAS }, (_, i) => daqui(lugar(i)))

  const pisos = L.map((_, i) => { const r = GRANDES[i] ?? 86; return tem(new Forma().cil(0, 0, -3, r, 3, T3.laje, r, 56).cil(0, 0, -9, r, 6, T3.laje2, r, 56).chao(), lugar(i)) })
  for (let i = 0; i < QUANTAS - 1; i++) {
    const [a, b] = [lugar(i), lugar(i + 1)]
    const [w, d] = a[1] === b[1] ? [PASSO, 26] : [26, PASSO]
    pisos.push(tem(new Forma().bloco(-w / 2, -d / 2, -3.4, w, d, 3, T3.calcada).bloco(-w / 2, -d / 2, -8.4, w, d, 5, T3.laje2).chao(), em3(a, b, 0.5)))
  }
  arvores(L.flatMap((l, i) => { const r = (GRANDES[i] ?? 86) - 8; return [-1, 1].map((q, j) => { const [x, y] = l(q * r * 0.94, -r * 0.3); return [x, y, 0.9 + ((i + j) % 3) * 0.14] as const }) }))

  const placa = (texto: string, largura: number, p: Ponto, m: number, ate = m) => tem(Poder.placa(texto, largura), p, [[m, ate]])
  const tapete = (p: Ponto, r: number, cor: string) => tem(new Forma().cil(0, 0, 0, r, 1.1, cor, r, 56).peca(false), p)
  const mesa = (p: Ponto, w: number, h = 8) => tem(Poder.bancada(w, h).peca(), p, [[-9]], { gira: QUADRO })
  const urna = (p: Ponto, tam: number, telas: readonly U.Tela[] = ['vota'], faixas: [number, number?][] = [[-9]]) => tem(U.urna3d(en, telas), p, faixas, { tam, gira: QUADRO })
  const quadro = (w: number, h: number, desenha: (c: C2) => void, p: Ponto, faixas: [number, number?][], tam = 1) => tem(quadroPlano(w, h, desenha), p, faixas, { tam, gira: QUADRO })
  const parede = (p: Ponto, w: number, h: number) => tem(new Forma().bloco(-w / 2, -2, 0, w, 4, h, T3.areia).bloco(-w / 2 - 1, -2.6, h, w + 2, 5.2, 2.4, T3.madeira).peca(), p, [[-9]], { gira: QUADRO })

  const marca = (cor: string, sim: boolean) => solto(cartaz(15, (c) => selo(c, cor, sim)))
  const bons = [0, 1, 2, 3].map(() => marca('#3d8b4d', true))
  const [vale, vale2, vale3] = bons
  const naoVale = marca('#c2492c', false)
  const alertas = [0, 1, 2].map(() => solto(U.alerta(18)))
  const duvida = solto(cartaz(20, (c) => { balao(c); interroga(c) }))
  const lupa = solto(Poder.lupa3d().peca())
  const folhas = [solto(folhaDeFrente()), solto(folhaDeFrente())]
  const midias = soltos(U.midia3d().peca(), 3)
  const lacres = soltos(U.lacre3d().peca(), 3)
  const votos = soltos(Cidade.cedula().peca(), 6)
  const semSinal = solto(U.semFio(30))
  const barrada = solto(cartaz(21, (c) => selo(c, '#c2492c', false)))
  const dedo = solto(U.digital(24))
  const cartao = solto(U.documento(26))
  const segredo = solto(U.cadeado(28))
  const chave = (cor: string) => new Forma().argola(0, 0, 0, 5, 1.7, cor, true).bloco(-1.3, -1.3, -19, 2.6, 2.6, 14.6, cor).bloco(1.3, -1.3, -19, 5, 2.6, 2.6, cor).bloco(1.3, -1.3, -14.4, 3.6, 2.6, 2.6, cor)
  const secreta = solto(chave(T3.ouro).peca())
  const publicas = soltos(chave(T3.azul).peca(), 2)
  for (const o of [lupa, secreta, ...publicas, ...votos, ...midias, ...lacres]) o.rotation.y = QUADRO
  const rabiscos = ['#c2492c', '#2f6fb0', '#3d8b4d'].map((cor, i) => solto(cartaz(17, (c) => {
    c.strokeStyle = cor; c.lineWidth = 17; c.lineCap = c.lineJoin = 'round'; c.beginPath(); c.moveTo(16, 74)
    for (let x = 1; x < 8; x++) c.quadraticCurveTo(16 + x * 28 - 20, x % 2 ? 16 : 112, 16 + x * 28, 62 + ((x * (i + 3)) % 5) * 6)
    c.stroke()
  }, 0.5)))
  const deFrente = <O extends Object3D>(o: O) => { o.rotation.y = QUADRO; return solto(o) }
  const fone = deFrente(U.celular3d((c) => { fundo(c); U.tabela(c, PAPEL_CERTO, en, { y: 150, passo: 138 }) }))
  const vai = (o: Object3D, k: number, x: number, de: Ponto, ate: Ponto, a: number, b: number, alto: number, tam = 1) => leva(o, k, x, de, ate, a, b, alto, tam)
  const chega = (o: Object3D, k: number, v: number, de: Ponto, alto: number) => {
    const { x, y, z } = o.position
    const p = em3(de, [x, z, y], v)
    em(o, em3([x, z, y], [p[0], p[1], p[2] + alto * Math.sin(Math.PI * v)], k))
  }

  // 0 e 54: programas, urna e resultado
  const a = L[ENTRADA]
  const tres = [-52, 0, 52] as const
  for (const d of tres) tapete(a(d, 6), 25, T3.branco)
  const doCaminho = [
    tem(U.computador3d(28, 19, (c) => U.programa(c, 7, 347)), a(-52, 0, 1), [[-9]], { gira: QUADRO }),
    urna(a(0, 2, 1), 0.86),
    tem(U.boletim3d(PAPEL_CERTO, en), a(52, 2, 1), [[-9]], { tam: 0.92 }),
  ]

  // 1: os programas abertos, sem internet
  const b = L[ABRE]
  for (const d of [-32, 32]) mesa(b(d, -10), 46)
  const abertos = [-32, 32].map((d, i) => tem(U.computador3d(40, 27, (c) => U.programa(c, i ? 8 : 9, 345)), b(d, -11, 9.2), [[-9]], { gira: QUADRO }))

  // 2 e 3: o ataque e o novo teste
  const c2 = L[ATAQUE]
  mesa(c2(0, -10), 50)
  const alvo = urna(c2(0, -10, 9.2), 1.2)
  placa(tx('Teste Público', 'Public Test'), 44, c2(4, 46), 2)
  placa(tx('Novo teste', 'New test'), 38, c2(4, 46), 3)

  // 4: assinar e guardar
  const d4 = L[COFRE]
  mesa(d4(-34, -2), 50)
  const cofre = tem(Cidade.cofre().peca(), d4(42, -12), [[-9]], { tam: 1.25, gira: QUADRO })
  const papelDoCofre = tem(folhaDeFrente(), d4(-34, -1, 9.2), [[4, 4]], { tam: 1.2 })
  placa(tx('Cofre do TSE', 'TSE safe'), 40, d4(42, 34), 4)

  // 5 a 13: o que os testes acharam
  const e5 = L[TESTES]
  mesa(e5(0, -10), 118)
  const testada = urna(e5(-32, -10, 9.2), 1.15, ['vota', 'certo'], [[5, 5], [8, 9], [13, 13]])
  ;['2009', '2012', '2016', '2017', '2019'].forEach((n, i) => placa(n, 32, e5(0, 42), [5, 6, 7, 9, 10][i], [5, 6, 8, 9, 10][i]))
  placa('2025', 32, e5(0, 42), 12)
  const radio = tem(new Forma().bloco(-10, -4, 0, 20, 8, 13, T3.madeira).disco(-4, 4.4, 6.5, 4, 1, T3.grafite).bloco(3, 4, 7, 5, 0.8, 3, T3.branco).bloco(7, -1, 13, 1, 1, 18, T3.grafite).peca(), e5(28, -8, 9.2), [[5, 5]], { gira: QUADRO, tam: 1.2 })
  const emOrdem = tem(U.caixaDeVidro(56, 20, 26), e5(4, -8, 9.2), [[6, 6]], { gira: QUADRO })
  const mexido = tem(U.boletim3d(PAPEL_MEXIDO, en, { marca: 2 }), e5(-26, -8, 9.2), [[7, 7]], { tam: 1.2 })
  const comCodigo = tem(U.boletim3d(PAPEL_CERTO, en, { qr: true }), e5(28, -8, 9.2), [[7, 7]], { tam: 1.05 })
  const caixaDeSom = tem(new Forma().bloco(-7, -5, 0, 14, 10, 20, T3.grafite).disco(0, 5.4, 6.6, 5, 1, T3.cinza).disco(0, 6, 6.6, 2.4, 1, T3.escuro).disco(0, 5.4, 15, 2.8, 1, T3.cinza).peca(), e5(4, -8, 9.2), [[8, 8]], { gira: QUADRO })
  const gravador = tem(new Forma().bloco(-13, -4, 0, 26, 8, 17, T3.tijolo).bloco(-10, 4, 5, 20, 0.6, 9, T3.branco).disco(-5, 5, 9.4, 3.4, 0.8, T3.escuro).disco(5, 5, 9.4, 3.4, 0.8, T3.escuro).disco(-5, 5.6, 9.4, 1.2, 0.8, T3.branco).disco(5, 5.6, 9.4, 1.2, 0.8, T3.branco).peca(), e5(40, -8, 9.2), [[8, 8]], { gira: QUADRO })
  const som = solto(cartaz(22, (c) => { c.strokeStyle = '#2f6fb0'; c.lineWidth = 20; c.lineCap = 'round'; for (const q of [50, 100, 150]) { c.beginPath(); c.arc(40, 128, q, -0.7, 0.7); c.stroke() } }))
  const avisoDeSom = solto(cartaz(22, (c) => {
    c.fillStyle = '#ffffff'; c.strokeStyle = '#33538a'; c.lineWidth = 14; c.beginPath(); c.roundRect(12, 12, 232, 232, 44); c.fill(); c.stroke()
    c.fillStyle = TINTA; c.beginPath(); c.moveTo(48, 102); c.lineTo(84, 102); c.lineTo(132, 62); c.lineTo(132, 194); c.lineTo(84, 154); c.lineTo(48, 154); c.fill()
    c.strokeStyle = TINTA; c.lineWidth = 16; c.lineCap = 'round'; for (const q of [38, 74]) { c.beginPath(); c.arc(138, 128, q, -0.8, 0.8); c.stroke() }
  }))
  const fones = deFrente(new Forma().argola(0, 0, 12.5, 4.4, 0.8, T3.escuro).bloco(-5.8, -2, 9.4, 2.4, 4, 4.6, T3.ouro).bloco(3.4, -2, 9.4, 2.4, 4, 4.6, T3.ouro).peca())
  const pecaAberta = tem(U.midia3d().peca(), e5(28, -8, 16), [[9, 9]], { tam: 2.4, gira: QUADRO })
  const doPreparo = tem(U.computador3d(36, 25, (c) => U.programa(c, 8, 355)), e5(-32, -11, 9.2), [[10, 10]], { gira: QUADRO })
  const inteira = urna(e5(32, -10, 9.2), 1.1, ['certo'], [[10, 10]])
  const doisAnos = ['2021', '2023'].map((n, i) => { placa(n, 32, e5([-32, 32][i], 42), 11); return urna(e5([-32, 32][i], -10, 9.2), 1.05, ['vota', 'certo'], [[11, 11]]) })
  const achados = [-38, 0, 38] as const
  const deLa = achados.map((d) => tem(U.computador3d(24, 17, (c) => U.programa(c, 6, 363)), e5(d, -11, 9.2), [[12, 12]], { gira: QUADRO }))
  const conserto = tem(U.computador3d(32, 22, (c) => U.programa(c, 7, 352)), e5(30, -11, 9.2), [[13, 13]], { gira: QUADRO })

  // 14 a 18: o lacre digital
  const f13 = L[LACRE]
  parede(f13(0, -24), 124, 74)
  const [CASA, CAPA] = en ? ['HOUSE', 'MOUSE'] : ['CASA', 'CAPA']
  const troca = en ? 0 : 2
  const papelA = quadro(42, 18.4, palavra(CASA), f13(-32, -20, 40), [[14, 15]], 1.1)
  const papelB = quadro(42, 18.4, palavra(CAPA, troca), f13(-32, -20, 40), [[15, 15]], 1.1)
  const codA = quadro(30, 30, mosaico(CODIGO_A), f13(34, -20, 40), [[14, 15]])
  const codB = quadro(30, 30, mosaico(CODIGO_B), f13(34, -20, 40), [[15, 15]])
  const daUrna = quadro(30, 30, mosaico(CODIGO_A), f13(-34, -20, 40), [[16, 16]])
  const publicada = tem(U.computador3d(46, 36, (c) => { fundo(c); [2207, CODIGO_A, 7771].forEach((s, i) => { c.save(); c.translate(20 + i * 162, 116); c.scale(0.29, 0.29); mosaico(s)(c); c.restore() }); c.fillStyle = '#33538a'; c.fillRect(0, 0, 512, 70); c.fillStyle = '#a9b8cf'; for (const y of [300, 340]) c.fillRect(30, y, 440, 18) }), f13(32, -16, 1), [[16, 16]], { gira: QUADRO })
  ;[tx('Programa da urna', 'Machine program'), tx('Lista do TSE', 'TSE list')].forEach((n, i) => placa(n, [45, 40][i], f13([-34, 38][i], 30), 16))
  const pares = ([[CASA, CODIGO_A, 53, -1], [CAPA, CODIGO_B, 21, troca]] as const).map(([p, s, z, i]) => [quadro(42, 18.4, palavra(p, i), f13(-32, -20, z), [[17, 18]]), quadro(26, 26, mosaico(s), f13(34, -20, z), [[17, 18]])])
  const oculto = quadro(26, 26, (c) => { fundo(c, '#dce6f4'); c.fillStyle = TINTA; c.font = `800 330px ${LETRA}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('?', 256, 276); borda(c, 512) }, f13(34, -19.4, 21), [[18, 18]])

  // 19 e 20: as duas chaves e as assinaturas
  const g18 = L[CHAVES]
  mesa(g18(0, -8), 84)
  const assinado = tem(folhaDeFrente(), g18(0, -7, 9.2), [[-9]], { tam: 1.5 })
  ;[tx('Chave secreta', 'Secret key'), tx('Chave pública', 'Public key')].forEach((n, i) => placa(n, 44, g18([-34, 36][i], 44), 19))

  // 21 a 24 e 53: cada peça confere a próxima
  const h20 = L[LIGA]
  const postos = [-51, -17, 17, 51] as const
  for (const d of postos) tem(Poder.pedestal(6, 15).peca(), h20(d, -12), [[-9]])
  const elos = [
    tem(U.chip3d().peca(), h20(-51, -12, 7), [[-9]], { tam: 1.15, gira: QUADRO }),
    tem(new Forma().bloco(-10, -7, 0, 20, 14, 2, T3.folha).bloco(-6, -4, 2, 7, 7, 2.4, T3.escuro).bloco(4, -4, 2, 3, 8, 1.6, T3.ouro).peca(), h20(-17, -12, 8), [[-9]], { tam: 1.2, gira: QUADRO }),
    tem(new Forma().cil(0, 0, 0, 9, 3, T3.cinza, 9, 26).cil(0, 0, 3, 6, 3, T3.tijolo, 6, 26).peca(), h20(17, -12, 7.6), [[-9]], { tam: 1.15, gira: QUADRO }),
    tem(U.computador3d(24, 17, (c) => U.programa(c, 6, 363)), h20(51, -12, 7.6), [[-9]], { gira: QUADRO }),
  ]
  ;['Chip', 'BIOS', tx('Partida', 'Start-up'), tx('Sistema', 'System')].forEach((n, i) => placa(n, 31, h20(postos[i] * 0.94, 22), 21, 23))
  const brilhos = [0, 1, 2, 3].map(() => solto(clarao(20, 0.32)))
  const naLiga = urna(h20(0, 40, 0), 1.05, ['apagada', 'certo', 'trava'], [[24, 24]])

  tem(Poder.bancada(44, 10).peca(), h20(0, -50), [[53, 53]], { gira: QUADRO })
  const naPergunta = urna(h20(0, -50, 11), 1.05, ['certo', 'trava', 'apagada'], [[53, 53]])

  // 25 a 27: preparar as urnas
  const i24 = L[PREPARO]
  mesa(i24(0, -14), 120)
  const fila = [-40, 0, 40] as const
  const prontas = fila.map((d) => urna(i24(d, -14, 9.2), 0.95, ['apagada', 'certo'], [[25, 25]]))
  tem((() => { const f = new Forma(); for (let i = 0; i < 100; i++) if (i % 17 !== 8) f.bloco(-49.5 + (i % 20) * 5, -10 + Math.floor(i / 20) * 5, 0, 3.8, 3.8, 3.4, '#e3dccb'); return f.peca() })(), i24(0, 24, 1), [[26, 26]], { gira: QUADRO })
  // 6 de cada 100: 8, 25, 42, 59, 76 e 93
  const sorteadas = [8, 25, 42, 59, 76, 93].map((i) => { const [x, y] = [-47.6 + (i % 20) * 5, -8.1 + Math.floor(i / 20) * 5]; const [dx, dy] = [x, 24 + y]; return tem(new Forma().bloco(-2, -2, 0, 4, 4, 6, T3.ouro).peca(), i24(dx, dy, 1), [[26, 26]], { gira: QUADRO }) })
  const conferida = tem(U.computador3d(36, 25, (c) => { fundo(c); c.save(); c.translate(30, 80); c.scale(0.4, 0.4); mosaico(CODIGO_A)(c); c.restore(); c.save(); c.translate(276, 80); c.scale(0.4, 0.4); mosaico(CODIGO_A)(c); c.restore() }), i24(0, -15, 9.2), [[26, 26]], { gira: QUADRO })
  const tabela = tem(U.computador3d(46, 40, tabelinha([tx('Urna', 'Machine'), tx('Seção', 'Place')], [['A', '1'], ['B', '2'], ['C', '3']], 445)), i24(-28, -15, 0), [[27, 27]], { gira: QUADRO })
  const estranho = solto(quadroPlano(20, 24, (c) => { fundo(c, '#fffdf6'); borda(c, 614); c.fillStyle = TINTA; c.font = `800 240px ${LETRA}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('D', 256, 240); c.fillStyle = '#a9b8cf'; for (const y of [420, 480, 540]) c.fillRect(80, y, 352, 24) }))
  estranho.rotation.y = QUADRO

  // 28 a 30: o dia da votação
  const j27 = L[DIA]
  mesa(j27(-26, -10), 56)
  const daMesa = urna(j27(-26, -10, 9.2), 1.15, ['certo', 'vota', 'fim'])
  const relogio = tem(cartaz(26, (c) => { c.fillStyle = '#ffffff'; c.strokeStyle = '#33538a'; c.lineWidth = 16; c.beginPath(); c.arc(128, 128, 112, 0, 7); c.fill(); c.stroke(); c.lineCap = 'round'; c.beginPath(); c.moveTo(128, 128); c.lineTo(128, 50); c.stroke(); c.lineWidth = 20; c.beginPath(); c.moveTo(128, 128); c.lineTo(98, 180); c.stroke() }), j27(34, -10, 35), [[28, 28]])
  placa('7h', 30, j27(34, -10, 15), 28)
  const tentativas = [0, 1, 2, 3].map((i) => tem(cartaz(11, (c) => { c.fillStyle = '#ffffff'; c.strokeStyle = '#33538a'; c.lineWidth = 22; c.beginPath(); c.arc(128, 128, 108, 0, 7); c.fill(); c.stroke(); c.fillStyle = '#1c335a'; c.font = `800 150px ${LETRA}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(String(i + 1), 128, 138) }), j27(16 + i * 13, -10, 20), [[29, 29]]))
  const biombo = tem(U.cabine3d().peca(), j27(-26, -14), [[30, 30]], { tam: 1.35, gira: QUADRO })
  tem(Poder.bancada(30, 7).peca(), j27(42, 2), [[30, 30]], { gira: QUADRO })
  const guardado = tem(U.celular3d((c) => fundo(c, '#2b3a57')), j27(36, 2, 8), [[30, 30]], { tam: 0.95, gira: QUADRO })
  tem(new Forma().bloco(-6, -3, 0, 12, 6, 8, T3.grafite).disco(0, 3.4, 4, 3, 1.4, T3.agua).bloco(-4, -2, 8, 4, 4, 1.6, T3.cinza).peca(), j27(50, 4, 8), [[30, 30]], { gira: QUADRO })
  placa(tx('Fora da cabine', 'Outside the booth'), 48, j27(34, 32), 30)

  // 31 a 33: a viagem do resultado
  const k30 = L[VIAGEM]
  const deLonge = [-30, 6, 40] as const
  const saidas = deLonge.map((f, i) => urna(k30(-54 + i * 4, f - 14), 0.62, ['fim'], [[32, 33]]))
  const sozinha = urna(k30(-46, -8), 1.15, ['fim'], [[31, 31]])
  mesa(k30(14, -8), 34)
  const passa = tem(U.computador3d(26, 18, (c) => { fundo(c); c.strokeStyle = '#33538a'; c.lineWidth = 26; c.strokeRect(150, 60, 212, 250); c.fillStyle = '#a9b8cf'; for (const y of [120, 180, 240]) c.fillRect(186, y, 140, 22) }), k30(14, -9, 9.2), [[31, 32]], { gira: QUADRO })
  const soma = tem(U.somador3d().peca(), k30(52, -16), [[32, 33]], { gira: QUADRO })
  const noAr = tem(U.computador3d(30, 21, (c) => { fundo(c); c.fillStyle = '#33538a'; c.fillRect(0, 0, 512, 56); for (let i = 0; i < 6; i++) { c.fillStyle = '#fff6dc'; c.fillRect(30 + (i % 3) * 160, 80 + Math.floor(i / 3) * 140, 130, 116); c.fillStyle = '#a9b8cf'; for (const q of [24, 54, 84]) c.fillRect(48 + (i % 3) * 160, 80 + Math.floor(i / 3) * 140 + q, 94, 12) } }), k30(14, -9, 9.2), [[33, 33]], { gira: QUADRO })

  // 34, 41 a 45: o boletim na parede
  const l33 = L[PAPEL]
  parede(l33(-26, -24), 58, 74)
  tem(U.boletim3d(PAPEL_CERTO, en, { titulo: tx('Boletim', 'Report'), qr: true, deita: 0 }), l33(-26, -20, 6), [[-9]], { tam: 1.55 })
  const selado = quadro(30, 30, mosaico(CODIGO_A), l33(36, -12, 30), [[34, 34]], 1.05)
  const cinco = tem(cartaz(26, (c) => { c.fillStyle = '#ffffff'; c.strokeStyle = '#33538a'; c.lineWidth = 16; c.beginPath(); c.arc(128, 128, 112, 0, 7); c.fill(); c.stroke(); c.lineCap = 'round'; c.beginPath(); c.moveTo(128, 128); c.lineTo(128, 50); c.stroke(); c.lineWidth = 20; c.beginPath(); c.moveTo(128, 128); c.lineTo(158, 180); c.stroke() }), l33(38, -12, 46), [[42, 42]])
  placa('17h', 32, l33(38, -12, 27), 42)
  const publicado = tem(U.computador3d(34, 33, (c) => { fundo(c); U.tabela(c, PAPEL_CERTO, en, { y: 62, passo: 92 }) }), l33(38, -14), [[44, 44]], { gira: QUADRO })
  const semApp = deFrente(U.celular3d((c) => { fundo(c, '#dce6f4', 1100); c.fillStyle = '#b4c4dc'; for (const y of [150, 330, 690]) for (const x of [60, 200, 340]) { c.beginPath(); c.roundRect(x, y, 112, 112, 24); c.fill() } }))
  const icone = solto(cartaz(15, (c) => {
    c.fillStyle = '#33538a'; c.beginPath(); c.roundRect(8, 8, 240, 240, 52); c.fill(); c.fillStyle = '#ffffff'; c.fillRect(66, 36, 124, 184)
    c.fillStyle = '#33538a'; for (const y of [58, 84, 110]) c.fillRect(84, y, 88, 12); for (const [x, y] of [[84, 138], [132, 138], [84, 180], [132, 180]]) c.fillRect(x, y, x > 100 && y > 150 ? 18 : 38, 30)
  }))
  const feixe = solto(cartaz(30, (c) => { c.strokeStyle = '#e0a100'; c.lineWidth = 16; for (const [x, y, p, q] of [[30, 30, 1, 1], [226, 30, -1, 1], [30, 226, 1, -1], [226, 226, -1, -1]]) { c.beginPath(); c.moveTo(x + p * 50, y); c.lineTo(x, y); c.lineTo(x, y + q * 50); c.stroke() } }))
  feixe.material.depthTest = false

  // 35: o teclado fala em código
  const m34 = L[TECLADO]
  const grande = urna(m34(-22, -8), 1.75)
  const codigos = [31, 977, 5051].map((s) => solto(quadroPlano(15, 15, mosaico(s))))
  for (const o of codigos) o.rotation.y = QUADRO
  const miolo = tem(U.chip3d().peca(), m34(46, -10, 14), [[-9]], { tam: 1.35, gira: QUADRO })
  tem(Poder.pedestal(13, 17).peca(), m34(46, -10))

  // 36 e 37: os votos misturados e o diário
  const n35 = L[DENTRO]
  const vidro = tem(U.caixaDeVidro(44, 30, 26), n35(34, -8), [[36, 36]], { gira: QUADRO })
  const misturados = [[-14, -8], [0, -8], [14, -8], [-14, 4], [0, 4], [14, 4]].map(([x, y], i) => tem(Cidade.cedula().peca(), n35(34 + x, -8 + y, 5 + (i % 2) * 8), [[36, 36]], { gira: QUADRO, tam: 1.2 }))
  const daVez = urna(n35(-44, -14), 1, ['vota'], [[36, 36]])
  const linhasDoDiario = ['08:00', '08:03', '08:07', '17:00']
  const diario = tem(U.computador3d(68, 48, (c) => { fundo(c, '#fffdf6'); c.fillStyle = '#33538a'; c.fillRect(0, 0, 512, 62) }), n35(8, -18), [[37, 37]], { gira: QUADRO })
  const anotacoes = linhasDoDiario.map((h, i) => tem(quadroPlano(62, 9, (c) => { fundo(c, '#fffdf6'); c.fillStyle = TINTA; c.font = `800 60px ${LETRA}`; c.textBaseline = 'middle'; c.fillText(h, 14, 40); c.fillStyle = ['#7cc7e6', '#93ca8d', '#93ca8d', '#f6c43b'][i]; c.fillRect(200, 18, [230, 280, 280, 200][i], 38) }), n35(8, -17.4, 41 - i * 9), [[37, 37]], { gira: QUADRO }))
  placa(tx('Exemplo', 'Example'), 32, n35(-30, 30), 37)

  // 38 a 40: as conferências do dia
  const o37 = L[AUDITA]
  mesa(o37(-14, -6), 74)
  const provada = urna(o37(-30, -6, 9.2), 1, ['vota', 'fim', 'apagada', 'certo'])
  const cedulas = [0, 1, 2, 3].map((i) => tem(new Forma().bloco(-5, -4, 0, 10, 8, 0.7, '#fffdf6').bloco(-3, -1.4, 0.7, 2.6, 3, 0.2, T3.azul).bloco(0.6, -1.4, 0.7, 2.6, 3, 0.2, T3.azul).peca(), o37(6, -4, 9.2 + i * 1.1), [[38, 38]], { tam: 1.2, gira: QUADRO }))
  const camera = () => new Forma().bloco(-0.7, -0.7, 0, 1.4, 1.4, 24, T3.grafite).bloco(-5, -3, 24, 10, 6, 7, T3.escuro).disco(0, 3.6, 27.5, 2.6, 2, T3.agua)
  const cameras = [29, 52].map((d, i) => tem(camera().peca(), o37(d, 10 - i * 6), [[38, 38]], { gira: QUADRO - 0.9 }))
  const dePe = tem(U.boletim3d(PAPEL_CERTO, en), o37(41, -20, 8), [[38, 38]], { tam: 1.05 })
  const leitor = tem(new Forma().bloco(-6, -5, 0, 12, 10, 2.8, T3.grafite).bloco(-3.6, -3, 2.8, 7.2, 6, 0.5, T3.lilas).peca(), o37(8, -4, 9.2), [[39, 39]], { gira: QUADRO })
  const duasListas = [0, 1].map((i) => quadro(26, 26, mosaico(CODIGO_A), o37([12, 46][i], -8, 26 + (i ? 0 : 6)), [[40, 40]]))

  // 46 a 48: os arquivos e os números
  const p43 = L[NUMEROS]
  const portal = tem(U.computador3d(66, 42, (c) => { fundo(c); c.fillStyle = '#33538a'; c.fillRect(0, 0, 512, 56); for (let i = 0; i < 8; i++) { const [x, y] = [30 + (i % 4) * 120, 82 + Math.floor(i / 4) * 124]; c.fillStyle = ['#ffd968', '#7cc7e6', '#c9bdf0', '#93ca8d'][i % 4]; c.beginPath(); c.roundRect(x, y, 92, 92, 12); c.fill(); c.fillStyle = '#ffffff'; for (const q of [24, 46, 68]) c.fillRect(x + 16, y + q - 6, 60, 10) } }), p43(0, -28), [[46, 46]], { gira: QUADRO })
  const roda = (n: number, w: number, passo: number): Ponto[] => { const p0 = daqui([0, 0, 0]); return Array.from({ length: n }, (_, i) => { const [c, r] = [i % w, Math.floor(i / w)]; const [x, y] = p0((c - (w - 1) / 2) * passo + (r % 2 ? passo / 4 : -passo / 4), r * passo * 0.86); return [x, y, 0] as const }) }
  const [px, py] = p43(0, -48)
  const eleitores = multidao(roda(159, 16, 8.6), 0.62, 5).map((m) => tem(m, [px, py, 1], [[47, 47]]))
  placa(tx('1 pessoa = 1 milhão', '1 person = 1 million'), 58, p43(0, 54), 47)
  const todas = [0, 1, 2, 3].map((g) => { const f = new Forma(); roda(56, 8, 13).forEach(([x, y], i) => { if (i % 4 === g) f.bloco(x - 4, y - 3, 0, 8, 6, 5, '#e3dccb').bloco(x - 3.2, y + 3, 1.4, 3.6, 0.4, 2.8, T3.azul).bloco(x + 0.8, y + 3, 1.4, 2.6, 0.4, 2.8, T3.escuro) }); return tem(f.peca(), [px, py, 1], [[48, 48]]) })
  placa(tx('1 urna = 10 mil', '1 machine = 10,000'), 52, p43(0, 54), 48)

  // 51: as leis e as decisões
  const q48 = L[CASAS]
  tem(Poder.congresso3d().peca(), q48(-38, -26), [[-9]], { gira: QUADRO, tam: 0.92 })
  tem(Poder.stf3d().peca(), q48(44, -26), [[-9]], { gira: QUADRO, tam: 0.92 })
  ;[tx('Congresso', 'Congress'), 'STF'].forEach((n, i) => placa(n, [40, 30][i], q48([-40, 42][i], 42), 51))

  // 49, 50 e 52: perguntas
  const r46 = L[DUVIDAS]
  const maior = urna(r46(-22, -10), 1.6, ['vota', 'certo'])
  const iguais = [0, 1, 2, 3, 4, 5].map((i) => tem(Cidade.cedula().peca(), r46(36 + (i % 3) * 11, 4 + Math.floor(i / 3) * 11, 4), [[50, 50], [52, 52]], { gira: QUADRO, tam: 1.1 }))
  const daSecao = tem(U.boletim3d(PAPEL_CERTO, en), r46(46, -22, 1), [[50, 50]], { tam: 1.25 })

  // ---- gestos ----
  const cena = (l: La, d = 0, f = 0, z = 24, w = 146, h = 106) => olha(l, d, f, z, w, h)
  const comemora = (de: number, ate: number, k: number, x: number, a0: number, t: number, b0 = 0.88) => { for (let i = de; i <= ate; i++) ergue(i, k * morro(x, a0 + (i - de) * 0.02, a0 + 0.05 + (i - de) * 0.02, b0, b0 + 0.07), t) }
  const digita = (o: U.Urna, k: number, t: number, dura = 0.9) => o.digita([3, 8, 1, 12][Math.floor(t / dura) % 4], k * morro((t / dura) % 1, 0.1, 0.25, 0.6, 0.85))
  const examina = (k: number, l: La, d: number, f: number, z: number, x: number, raio = 9, tam = 1.1) => { em(lupa, l(d + raio * onda(x, 0.4), f + 2 * onda(x, 0.27), z)); mostra(lupa, k, tam) }
  const mostraTela = (o: U.Urna, k: number, qual: U.Tela) => { if (k > 0.5) o.liga(qual) }
  const avisa = (o: Object3D, p: Ponto, k: number, t: number, tam = 1) => { em(o, p); mostra(o, k * (1 + 0.06 * onda(t, 1.2)), tam) }
  /** Achou, o TSE consertou: o aviso vira visto. */
  const conserta = (p: Ponto, k: number, x: number, t: number, a0 = 0.2, meio = 0.58) => { avisa(alertas[0], p, k * morro(x, a0, a0 + 0.06, meio, meio + 0.05), t, 1.05); em(vale, p); carimba(vale, k, x, meio + 0.04, 0.92, 1.15) }

  const naEntrada = { v: olha(a, 0, 2, 26, 158, 114), g: quem([4, 5, (i) => a(-66 + i * 24, 26 + i * 4)], so(2, a(-14, 26)), so(0, a(16, 24)), [16, 17, (i) => a(40 + i * 20, 26 + i * 4)]) }
  const umDeCada = (k: number, t: number) => doCaminho.forEach((o, n) => { const v = k * vez(t, 3, 3, n); pulsa(o, v * 0.07); salta(o, v, 3) })
  const noAtaque = { v: cena(c2, 0, 0, 23), g: quem([10, 13, (i) => c2(-56 + i * 12, 8 + (i % 2) * 9)], [0, 1, (i) => c2(44 + i * 13, 12 + i * 7)]) }
  const nosTestes = { v: cena(e5, 0, 0, 26, 146, 108), g: quem([10, 11, (i) => e5(-62 + i * 13, 14 + (i % 2) * 7)], [0, 1, (i) => e5(42 + i * 13, 16 + i * 6)]) }
  const naParede = { v: cena(f13, 0, -8, 38, 144, 106), g: quem([4, 6, (i) => f13(-58 + i * 14, 14 + (i % 2) * 7)]) }
  const naLigacao = (g = quem(), f = 0): Pick<Momento, 'v' | 'g'> => ({ v: cena(h20, -2, f, 20, 155, 106), g })
  const noPapel = { v: cena(l33, 0, -6, 34, 142, 116), g: quem([16, 17, (i) => l33(-8 + i * 15, 12 + i * 7)]) }
  const nasDuvidas = { v: cena(r46, 0, -4, 28, 144, 110), g: quem(so(2, r46(-26, 28))) }
  const acende = (i: number, k: number) => { em(brilhos[i], h20(postos[i], -12, 7)); mostra(brilhos[i], k) }

  return pronta([
    {
      ...naEntrada,
      vida(k, t) {
        umDeCada(k, t)
        const x = ciclo(t, 9) * 3
        const i = Math.floor(x)
        const p = em3(a(tres[i], 14, 21), a(tres[(i + 1) % 3], 14, 21), i < 2 ? entre(x - i, 0.8, 1) : 0)
        em(lupa, [p[0], p[1], p[2] + 2 * onda(t, 1.8)]); mostra(lupa, k * entre(x, 0, 0.15) * (1 - entre(x, 2.85, 3)), 1.15)
      },
    },
    {
      v: cena(b, 0, 0, 26, 148, 108), g: quem([4, 9, (i) => b(-56 + i * 21, 20 + (i % 2) * 7)]),
      vida(k, t) {
        const y = (ciclo(t, 9) * 2) % 1
        examina(k * morro(y, 0.06, 0.16, 0.84, 0.94), b, ciclo(t, 9) < 0.5 ? -32 : 32, 4, 36, y, 12, 1.15)
        abertos.forEach((o, i) => pulsa(o, k * 0.03 * vez(t, 2, 4.5, i)))
        em(semSinal, b(0, -24, 45)); mostra(semSinal, k, 0.9 + 0.05 * onda(t, 2.6)); em(barrada, b(8, -16, 41)); mostra(barrada, k)
        for (let i = 0; i < 6; i++) { const v = k * vez(t, 6, 1.5, i); fala(gente[4 + i], t, v * 0.8, i); ergue(4 + i, v, t) }
      },
    },
    {
      ...noAtaque,
      vida(k, t) {
        const x = ciclo(t, 9)
        const g = 10 + (Math.floor(t / 9) % 4)
        const casa: Ponto = [gente[g].position.x, gente[g].position.z, 0]
        passeia(gente[g], k, x, [[0, casa], [0.06, casa], [0.22, c2(-4, 16)], [0.86, c2(-4, 16)], [1, casa]])
        mao(gente[g], k * morro(x, 0.22, 0.28, 0.6, 0.68))
        digita(alvo, k * morro(x, 0.22, 0.28, 0.5, 0.56), t, 0.5)
        examina(k * morro(x, 0.26, 0.32, 0.54, 0.6), c2, 2, 4, 36, x * 2, 8)
        avisa(alertas[0], c2(0, -6, 36), k * morro(x, 0.6, 0.66, 0.86, 0.94), t)
        for (const n of [0, 1]) fala(gente[n], t, k * morro(x, 0.64, 0.7, 0.86, 0.94), n)
      },
    },
    {
      ...noAtaque,
      vida(k, t) {
        const x = ciclo(t, 9)
        // a mesma pessoa volta, repete o ataque, e ele não passa
        passeia(gente[13], k, x, [[0, c2(-20, 17)], [0.04, c2(-20, 17)], [0.18, c2(-4, 16)], [0.86, c2(-4, 16)], [1, c2(-20, 17)]])
        mao(gente[13], k * morro(x, 0.18, 0.24, 0.5, 0.56))
        digita(alvo, k * morro(x, 0.18, 0.24, 0.46, 0.52), t, 0.5)
        examina(k * morro(x, 0.24, 0.3, 0.52, 0.58), c2, 2, 4, 36, x * 2, 8)
        em(vale, c2(0, -4, 36)); carimba(vale, k, x, 0.6, 0.9, 1.25)
        for (const g of [0, 1, 13]) ergue(g, k * morro(x, 0.64, 0.7, 0.86, 0.93), t)
      },
    },
    {
      v: cena(d4), g: quem([4, 6, (i) => d4(-54 + i * 20, 20 + (i % 2) * 5)], so(0, d4(8, 14))),
      vida(k, t) {
        const x = ciclo(t, 10)
        const p = papelDoCofre.position
        rabiscos.forEach((o, i) => { em(o, [p.x + 4, p.z + 4, p.y + 5 + i * 5]); mostra(o, k * morro(x, 0.08 + i * 0.1, 0.13 + i * 0.1, 0.9, 0.96), 0.9); mao(gente[4 + i], k * morro(x, 0.05 + i * 0.1, 0.09 + i * 0.1, 0.15 + i * 0.1, 0.2 + i * 0.1)) })
        vai(midias[0], k * morro(x, 0.36, 0.42, 0.68, 0.74), x, d4(-14, 0, 12), d4(42, -8, 34), 0.46, 0.7, 20, 1.6)
        const m = midias[0].position
        em(lacres[0], [m.x + 2, m.z + 2, m.y + 3]); mostra(lacres[0], k * morro(x, 0.4, 0.45, 0.68, 0.74), 1.4)
        pulsa(cofre, k * 0.05 * morro(x, 0.7, 0.73, 0.75, 0.82))
        em(vale, d4(52, 4, 34)); carimba(vale, k, x, 0.76, 0.92, 1.1)
      },
    },
    {
      ...nosTestes,
      vida(k, t) {
        const x = ciclo(t, 9)
        // o sinal da tecla sai da urna e chega ao rádio; depois, vai protegido
        testada.digita(5, k * Math.max(morro(x, 0.03, 0.08, 0.18, 0.24), morro(x, 0.56, 0.6, 0.7, 0.76)))
        const v = entre(x, 0.08, 0.22)
        em(semSinal, em3(e5(-18, -2, 30), e5(24, -4, 38), v)); mostra(semSinal, k * morro(x, 0.06, 0.12, 0.4, 0.46), 0.6)
        salta(radio, k * morro(x, 0.2, 0.24, 0.28, 0.36), 2)
        avisa(alertas[0], e5(34, 0, 44), k * morro(x, 0.24, 0.3, 0.44, 0.5), t, 0.9)
        em(segredo, e5(-20, 0, 36)); mostra(segredo, k * morro(x, 0.52, 0.58, 0.92, 0.98))
        em(vale, e5(-6, 4, 42)); carimba(vale, k, x, 0.74, 0.92)
        ergue(10, k * morro(x, 0.24, 0.3, 0.42, 0.48), t); ergue(0, k * morro(x, 0.76, 0.8, 0.9, 0.96), t)
      },
    },
    {
      ...nosTestes,
      vida(k, t) {
        const x = ciclo(t, 10)
        // em fila na ordem; depois, bem misturados
        const m = morro(x, 0.5, 0.72, 0.94, 1)
        votos.forEach((o, i) => {
          const j = [3, 0, 5, 2, 4, 1][i]
          em(o, em3(e5(-18 + i * 9, -8, 14), e5(-16 + j * 8.4, -12 + (j % 2) * 9, 14 + ((j * 5) % 3) * 6 + onda(t, 2.4, i / 6)), m)); mostra(o, k, 1.05)
        })
        avisa(alertas[0], e5(4, 0, 48), k * morro(x, 0.14, 0.2, 0.44, 0.5), t, 0.95)
        em(segredo, e5(4, 0, 50)); mostra(segredo, k * morro(x, 0.66, 0.72, 0.92, 0.98), 0.9)
        pulsa(emOrdem, k * 0.02 * morro(x, 0.5, 0.54, 0.66, 0.74))
        ergue(10, k * morro(x, 0.14, 0.2, 0.42, 0.48), t); ergue(0, k * morro(x, 0.68, 0.74, 0.9, 0.96), t)
      },
    },
    {
      ...nosTestes,
      vida(k, t) {
        const x = ciclo(t, 10)
        some(mexido, k, 1 - 0.18 * morro(x, 0.5, 0.56, 0.94, 0.99)); some(comCodigo, k, morro(x, 0.5, 0.58, 0.94, 0.99))
        examina(k * morro(x, 0.06, 0.12, 0.3, 0.36), e5, -24, 4, 30, x * 2, 6)
        avisa(alertas[0], e5(-14, 2, 50), k * morro(x, 0.3, 0.36, 0.5, 0.56), t)
        em(naoVale, e5(-12, 2, 46)); carimba(naoVale, k, x, 0.72, 0.92)
        em(vale, e5(42, 2, 50)); carimba(vale, k, x, 0.62, 0.92)
        ergue(10, k * morro(x, 0.3, 0.36, 0.48, 0.54), t); ergue(0, k * morro(x, 0.64, 0.7, 0.9, 0.96), t)
      },
    },
    {
      ...nosTestes, g: quem([10, 11, (i) => e5(-62 + i * 13, 14 + (i % 2) * 7)], so(2, e5(-14, 14)), so(0, e5(54, 18))),
      vida(k, t) {
        const x = ciclo(t, 10)
        // o som sai alto e é gravado; depois, só toca no fone de quem precisa, com aviso
        const alto = k * morro(x, 0.04, 0.1, 0.4, 0.46)
        digita(testada, k * morro(x, 0.04, 0.08, 0.38, 0.44), t, 0.8); mao(gente[2], k * morro(x, 0.03, 0.07, 0.4, 0.46))
        const v = (t / 1.6) % 1
        em(som, e5(15 + v * 9, -4, 25)); mostra(som, alto * morro(v, 0, 0.2, 0.7, 1), 0.9 + v * 0.5)
        pulsa(caixaDeSom, alto * 0.05 * Math.max(0, onda(t, 0.8))); pulsa(gravador, alto * 0.05 * Math.max(0, onda(t, 0.8, 0.4)))
        avisa(alertas[0], e5(40, 0, 42), k * morro(x, 0.18, 0.24, 0.42, 0.48), t)
        const p = gente[2].position
        em(fones, [p.x, p.z, 0]); mostra(fones, k * morro(x, 0.5, 0.56, 0.94, 0.99))
        em(avisoDeSom, e5(-30, 0, 46)); mostra(avisoDeSom, k * morro(x, 0.56, 0.62, 0.93, 0.98))
        some(gravador, k, 1 - 0.25 * morro(x, 0.5, 0.56, 0.94, 0.99))
        em(naoVale, e5(42, 2, 30)); carimba(naoVale, k, x, 0.66, 0.92)
        ergue(10, k * morro(x, 0.2, 0.26, 0.42, 0.48), t); ergue(0, k * morro(x, 0.7, 0.76, 0.9, 0.96), t)
      },
    },
    {
      ...nosTestes,
      vida(k, t) {
        const x = ciclo(t, 10)
        // a chave abre a mídia; depois ela é trocada de lugar e a conferência volta a valer
        em(secreta, em3(e5(-2, 6, 40), e5(16, 2, 40), entre(x, 0.08, 0.2))); mostra(secreta, k * morro(x, 0.03, 0.09, 0.5, 0.56), 1.15)
        salta(pecaAberta, k * morro(x, 0.2, 0.24, 0.3, 0.38), 3)
        conserta(e5(34, 4, 46), k, x, t, 0.26, 0.56)
        mostraTela(testada, k, x > 0.6 && x < 0.95 ? 'certo' : 'vota')
        digita(testada, k * morro(x, 0.24, 0.3, 0.46, 0.52), t, 0.4)
        ergue(10, k * morro(x, 0.24, 0.3, 0.46, 0.52), t); ergue(0, k * morro(x, 0.62, 0.68, 0.9, 0.96), t)
      },
    },
    {
      ...nosTestes,
      vida(k, t) {
        const x = ciclo(t, 10)
        // o ataque para no computador do preparo: não chega à urna
        conserta(e5(-24, 2, 46), k, x, t, 0.12, 0.56)
        const v = entre(x, 0.26, 0.4)
        em(alertas[1], em3(e5(-14, -4, 30), e5(6, -4, 30), v)); mostra(alertas[1], k * morro(x, 0.24, 0.28, 0.42, 0.48), 0.6)
        em(naoVale, e5(8, 2, 30)); carimba(naoVale, k, x, 0.38, 0.54, 0.95)
        pulsa(doPreparo, k * 0.03 * morro(x, 0.1, 0.14, 0.18, 0.26)); pulsa(inteira, k * 0.04 * morro(x, 0.5, 0.56, 0.62, 0.7))
        ergue(10, k * morro(x, 0.12, 0.18, 0.4, 0.46), t); ergue(0, k * morro(x, 0.62, 0.68, 0.9, 0.96), t)
      },
    },
    {
      ...nosTestes,
      vida(k, t) {
        const x = ciclo(t, 9)
        doisAnos.forEach((o, i) => {
          avisa(alertas[i], e5([-32, 32][i] + 2, -4, 44), k * morro(x, 0.06 + i * 0.08, 0.12 + i * 0.08, 0.4 + i * 0.08, 0.46 + i * 0.08), t)
          em(bons[i], e5([-32, 32][i] + 2, -4, 44)); carimba(bons[i], k, x, 0.54 + i * 0.08, 0.92, 1.15)
          mostraTela(o, k, x > 0.54 + i * 0.08 && x < 0.95 ? 'certo' : 'vota')
        })
        for (const g of [10, 11]) ergue(g, k * morro(x, 0.1, 0.16, 0.4, 0.46), t)
        for (const g of [0, 1]) ergue(g, k * morro(x, 0.6, 0.66, 0.9, 0.96), t)
      },
    },
    {
      ...nosTestes,
      vida(k, t) {
        const x = ciclo(t, 11)
        // três achados: dois voltam ao teste, e o terceiro é explicado
        achados.forEach((d, i) => {
          avisa(alertas[i], e5(d + 3, -4, 40), k * morro(x, 0.03 + i * 0.05, 0.08 + i * 0.05, 0.34 + i * 0.16, 0.39 + i * 0.16), t, 0.9)
          em(bons[i], e5(d + 3, -4, 40)); carimba(bons[i], k, x, 0.4 + i * 0.16, 0.93)
          pulsa(deLa[i], k * 0.04 * morro(x, 0.28 + i * 0.16, 0.32 + i * 0.16, 0.36 + i * 0.16, 0.42 + i * 0.16))
        })
        const n = x < 0.42 ? 0 : 1
        examina(k * morro(x, 0.22, 0.28, 0.52, 0.56), e5, achados[n], 4, 28, x * 2, 5, 0.95)
        for (const g of [10, 11]) mao(gente[g], k * morro(x, 0.24, 0.3, 0.52, 0.58))
        for (const g of [0, 1]) fala(gente[g], t, k * morro(x, 0.58, 0.62, 0.76, 0.82), g)
      },
    },
    {
      ...nosTestes,
      vida(k, t) {
        const x = ciclo(t, 11)
        // acha, conserta, volta para conferir
        examina(k * Math.max(morro(x, 0.03, 0.08, 0.2, 0.25), morro(x, 0.62, 0.67, 0.78, 0.83)), e5, -28, 4, 36, x * 2, 7)
        avisa(alertas[0], e5(-22, 2, 46), k * morro(x, 0.2, 0.26, 0.36, 0.4), t)
        vai(folhas[0], k * morro(x, 0.34, 0.38, 0.5, 0.54), x, e5(-22, 4, 30), e5(30, -2, 24), 0.36, 0.5, 14, 0.8)
        pulsa(conserto, k * 0.06 * Math.max(0, onda(t, 0.8)) * morro(x, 0.48, 0.52, 0.6, 0.64))
        em(vale, e5(-22, 2, 46)); carimba(vale, k, x, 0.82, 0.95, 1.2)
        mostraTela(testada, k, x > 0.6 && x < 0.97 ? 'certo' : 'vota')
        ergue(10, k * Math.max(morro(x, 0.04, 0.08, 0.32, 0.36), morro(x, 0.64, 0.7, 0.92, 0.97)), t)
        for (const g of [0, 1]) mao(gente[g], k * morro(x, 0.46, 0.5, 0.58, 0.64))
      },
    },
    {
      ...naParede,
      vida(k, t) {
        const x = ciclo(t, 8)
        examina(k * morro(x, 0.04, 0.1, 0.34, 0.4), f13, -32, -12, 40, x * 1.6, 14, 1.2)
        votos.forEach((o, i) => vai(o, k * morro(x, 0.24 + i * 0.03, 0.28 + i * 0.03, 0.48 + i * 0.03, 0.52 + i * 0.03), x, f13(-14, -16, 34 + (i % 3) * 6), f13(30 + (i % 3) * 5, -16, 34 + (i % 2) * 9), 0.27 + i * 0.03, 0.49 + i * 0.03, 8, 0.8))
        some(codA, k, morro(x, 0.46, 0.6, 0.94, 1)); pulsa(papelA, k * 0.03 * morro(x, 0.08, 0.14, 0.24, 0.32))
        for (let g = 4; g < 7; g++) fala(gente[g], t, k * 0.6 * morro(x, 0.6, 0.66, 0.88, 0.94), g)
      },
    },
    {
      ...naParede,
      vida(k, t) {
        // trocou o arquivo, trocou o código
        const x = ciclo(t, 8)
        const v = morro(x, 0.34, 0.4, 0.9, 0.96)
        const w = morro(x, 0.46, 0.56, 0.94, 1)
        some(papelA, k, 1 - v); some(papelB, k, v); some(codA, k, 1 - w); some(codB, k, w)
        if (k < 0.5) papelB.visible = codB.visible = false
        em(rabiscos[0], f13(-32, -12, 48)); mostra(rabiscos[0], k * morro(x, 0.24, 0.3, 0.4, 0.46))
        for (let g = 4; g < 7; g++) ergue(g, k * morro(x, 0.6, 0.66, 0.84, 0.9), t)
      },
    },
    {
      ...naParede, g: quem([4, 5, (i) => f13(-6 + i * 14, 18 + i * 6)]),
      vida(k, t) {
        const x = ciclo(t, 8)
        const p = em3(f13(-32, -8, 38), f13(34, -6, 30), morro(x, 0.3, 0.42, 0.9, 1))
        em(lupa, [p[0], p[1], p[2] + 2 * onda(t, 1.8)]); mostra(lupa, k * morro(x, 0.04, 0.1, 0.6, 0.66), 1.25)
        em(vale, f13(-18, -10, 58)); carimba(vale, k, x, 0.62, 0.9, 1.2)
        em(vale2, f13(50, -6, 40)); carimba(vale2, k, x, 0.66, 0.9, 1.2)
        pulsa(daUrna, k * 0.04 * morro(x, 0.62, 0.66, 0.7, 0.78)); pulsa(publicada, k * 0.03 * morro(x, 0.62, 0.66, 0.7, 0.78))
        for (let g = 4; g < 7; g++) ergue(g, k * morro(x, 0.68, 0.74, 0.86, 0.92), t)
      },
    },
    {
      ...naParede, g: [],
      vida(k, t) {
        pares.forEach((l, i) => l.forEach((o, j) => pulsa(o, k * 0.06 * vez(t, 4, 1.6, i + j * 2))))
        const v = morro(ciclo(t, 6.4), 0.4, 0.5, 0.9, 1)
        em(lupa, f13(-26 + v * 62, -12, 36 + 15 * onda(t, 3.2))); mostra(lupa, k, 1.1)
      },
    },
    {
      ...naParede, q: 'q6', g: quem([16, 18, (i) => f13(-58 + i * 14, 14 + (i % 2) * 7)]),
      vida(k, t, s) {
        const c = certo(s, 'q6')
        some(oculto, k, 1 - c); some(pares[1][1], k, c); if (c < 0.02) pares[1][1].visible = k < 0.02
        pulsa(oculto, k * 0.05 * onda(t, 2)); pulsa(pares[1][0], k * 0.03 * onda(t, 2.6))
        for (let g = 16; g < 19; g++) respira(gente[g], g, t, k)
      },
    },
    {
      v: cena(g18, 0, 0, 24, 146, 106), g: quem(so(0, g18(-36, 18)), [16, 17, (i) => g18(38 + i * 16, 16 - i * 4)]),
      vida(k, t) {
        const x = ciclo(t, 10)
        em(secreta, em3(g18(-32, 10, 36), g18(-14, 6, 34), morro(x, 0.1, 0.2, 0.34, 0.44))); flutua(secreta, t, k, 0.8); mostra(secreta, k, 1.1)
        em(segredo, g18(-51, 6, 28)); mostra(segredo, k, 0.7)
        em(rabiscos[1], g18(2, 0, 18)); mostra(rabiscos[1], k * morro(x, 0.2, 0.28, 0.92, 0.97), 1.2)
        publicas.forEach((o, i) => { em(o, em3(g18(36 + i * 17, 10 - i * 4, 34), g18(18 + i * 9, 6, 36), morro(x, 0.46 + i * 0.06, 0.54 + i * 0.06, 0.7, 0.8))); flutua(o, t, k, 0.8, 4.6, i / 2); mostra(o, k) })
        em(vale, g18(12, 4, 40)); carimba(vale, k, x, 0.64, 0.9, 1.15)
        mao(gente[0], k * morro(x, 0.08, 0.14, 0.36, 0.44)); for (const g of [16, 17]) mao(gente[g], k * morro(x, 0.46, 0.52, 0.74, 0.8))
      },
    },
    {
      v: cena(g18, 0, 0, 24, 146, 106), g: quem(so(0, g18(-52, 6)), so(1, g18(-38, 16)), [4, 7, (i) => g18(6 + i * 16, 20 - i * 3)]),
      vida(k, t) {
        const x = ciclo(t, 9)
        ;[0, 4, 6].forEach((g, i) => {
          mao(gente[g], k * morro(x, 0.05 + i * 0.16, 0.1 + i * 0.16, 0.16 + i * 0.16, 0.22 + i * 0.16))
          em(rabiscos[i], g18(3, 0, 13 + i * 7)); mostra(rabiscos[i], k * morro(x, 0.1 + i * 0.16, 0.16 + i * 0.16, 0.92, 0.97), 1.1)
        })
        pulsa(assinado, k * 0.04 * morro(x, 0.56, 0.6, 0.64, 0.72))
        em(vale, g18(16, 2, 42)); carimba(vale, k, x, 0.62, 0.9, 1.15)
        for (const g of [0, 1, 4, 5, 6, 7]) ergue(g, k * morro(x, 0.66, 0.72, 0.86, 0.92), t)
      },
    },
    {
      ...naLigacao(),
      vida(k, t) {
        const x = ciclo(t, 6)
        const v = morro(x, 0.05, 0.16, 0.9, 0.98)
        acende(0, k * v * (1 + 0.06 * onda(t, 1.6))); acende(1, k * v * (1 + 0.06 * onda(t, 1.6, 0.3)))
        elos.forEach((o, i) => { if (i < 2) salta(o, k * v * (0.6 + 0.4 * onda(t, 2.6, i / 2)), 2); else some(o, k, 0.8) })
      },
    },
    {
      ...naLigacao(),
      vida(k, t) {
        const x = ciclo(t, 10) * 4 - 0.3
        // cada peça confere a próxima
        const i = Math.min(2, Math.max(0, Math.floor(x)))
        const y = x - i
        const p = em3(h20(postos[i], 0, 24), h20(postos[i + 1], 0, 24), entre(y, 0.08, 0.36))
        em(lupa, [p[0], p[1], p[2] + 1.6 * onda(t, 1.4)]); mostra(lupa, k * entre(x, -0.2, 0) * (1 - entre(x, 2.75, 2.95)))
        acende(0, k)
        for (let n = 0; n < 3; n++) { const v = morro(x, n + 0.6, n + 0.72, 3.55, 3.7); em(bons[n], h20(postos[n + 1] + 6, -2, 32)); mostra(bons[n], k * v, 1.05); acende(n + 1, k * v); salta(elos[n + 1], k * morro(x, n + 0.6, n + 0.7, n + 0.75, n + 0.95), 3) }
      },
    },
    {
      ...naLigacao(),
      vida(k, t) {
        const x = ciclo(t, 8)
        for (let i = 0; i < 4; i++) acende(i, k * 0.8)
        const v = entre(x, 0.12, 0.34)
        const p = em3(h20(51, -6, 34), h20(-51, -6, 34), v)
        em(duvida, [p[0], p[1], p[2] + 16 * Math.sin(Math.PI * v)]); mostra(duvida, k * morro(x, 0.04, 0.1, 0.42, 0.48))
        const w = entre(x, 0.52, 0.72)
        const q = em3(h20(-51, -6, 34), h20(51, -6, 34), w)
        em(vale, [q[0], q[1], q[2] + 16 * Math.sin(Math.PI * w)]); mostra(vale, k * morro(x, 0.46, 0.52, 0.92, 0.98), 1.2)
        salta(elos[0], k * morro(x, 0.4, 0.44, 0.48, 0.56), 3); salta(elos[3], k * morro(x, 0.72, 0.76, 0.8, 0.88), 3)
      },
    },
    {
      ...naLigacao(quem(), 12),
      vida(k, t) {
        const y = ciclo(t, 14) * 2
        const bom = y < 1
        const x = y % 1
        // programa assinado entra; sem assinatura, a urna trava e desliga
        const v = entre(x, 0.06, 0.28)
        const p = em3(h20(58, 50, 6), h20(16, 44, 22), v)
        const o = midias[bom ? 0 : 1]
        em(o, [p[0], p[1], p[2] + 12 * Math.sin(Math.PI * v)]); mostra(o, k * morro(x, 0.03, 0.09, 0.5, 0.56), 1.6)
        em(lacres[0], [p[0] + 2, p[1] + 2, p[2] + 3 + 12 * Math.sin(Math.PI * v)]); mostra(lacres[0], bom ? k * morro(x, 0.03, 0.09, 0.5, 0.56) : 0, 1.4)
        for (let i = 0; i < 4; i++) acende(i, k * (bom ? 0.85 : 0.85 * (1 - morro(x, 0.5, 0.54, 0.94, 0.99))))
        const s = bom ? vale : naoVale
        em(s, h20(24, 46, 28)); carimba(s, k, x, 0.36, 0.86, 1.15)
        mostraTela(naLiga, k, bom ? (x > 0.38 && x < 0.95 ? 'certo' : 'apagada') : x > 0.38 && x < 0.66 ? 'trava' : x > 0.66 ? 'apagada' : 'certo')
      },
    },
    {
      v: cena(i24, 0, 0, 24, 150, 106), g: quem(so(0, i24(-52, 12)), [4, 7, (i) => i24(-28 + i * 23, 20 + (i % 2) * 7)]),
      vida(k, t) {
        const x = ciclo(t, 10)
        fila.forEach((d, i) => {
          const a0 = 0.05 + i * 0.16
          vai(midias[i], k * morro(x, a0, a0 + 0.05, a0 + 0.22, a0 + 0.27), x, i24(-46, 14, 22), i24(d - 2, -12, 26), a0 + 0.02, a0 + 0.2, 14, 1.4)
          mostraTela(prontas[i], k, x > a0 + 0.2 && x < 0.96 ? 'certo' : 'apagada')
        })
        mao(gente[0], k * morro(x, 0.03, 0.08, 0.44, 0.5))
        comemora(4, 7, k, x, 0.64, t)
      },
    },
    {
      v: cena(i24, 0, 0, 22, 150, 106), g: quem([4, 5, (i) => i24(-52 + i * 14, -4 + i * 3)], [6, 7, (i) => i24(36 + i * 14, -1 - i * 3)]),
      vida(k, t) {
        const x = ciclo(t, 9)
        sorteadas.forEach((o, i) => salta(o, k * morro(x, 0.05 + i * 0.07, 0.1 + i * 0.07, 0.9, 0.97) * (0.8 + 0.2 * onda(t, 1.8, i / 6)), 7))
        em(vale, i24(24, -8, 38)); carimba(vale, k, x, 0.62, 0.9, 1.15)
        examina(k * morro(x, 0.42, 0.48, 0.58, 0.64), i24, 0, 0, 30, x * 2, 9)
        pulsa(conferida, k * 0.03 * morro(x, 0.6, 0.64, 0.68, 0.76))
        for (let g = 4; g < 8; g++) ergue(g, k * vez(t, 4, 2.2, g - 4), t)
      },
    },
    {
      v: cena(i24, 0, 0, 26, 148, 110), g: quem(so(3, i24(50, 14)), [4, 5, (i) => i24(-34 + i * 14, 16 + i * 6)]),
      vida(k, t) {
        const x = ciclo(t, 9)
        // o papel da urna D não está na tabela: fica parado até o juiz decidir
        const p = em3(i24(58, 34, 6), i24(28, -2, 26), entre(x, 0.05, 0.24))
        em(estranho, [p[0], p[1], p[2] + 10 * Math.sin(Math.PI * entre(x, 0.05, 0.24))]); mostra(estranho, k * morro(x, 0.03, 0.09, 0.93, 0.98))
        em(lupa, i24(-26, 0, 32 + 8 * onda(t, 2.2))); mostra(lupa, k * morro(x, 0.26, 0.31, 0.46, 0.51), 1.1)
        avisa(alertas[0], i24(40, 2, 44), k * morro(x, 0.5, 0.56, 0.92, 0.97), t)
        fala(gente[3], t, k * morro(x, 0.6, 0.66, 0.9, 0.96)); ergue(3, k * morro(x, 0.6, 0.66, 0.9, 0.96), t)
        pulsa(tabela, k * 0.02 * morro(x, 0.28, 0.32, 0.36, 0.44))
      },
    },
    {
      v: cena(j27, 0, 0, 26, 142, 106), g: quem(so(0, j27(-50, 14)), so(1, j27(4, 16))),
      vida(k, t) {
        const x = ciclo(t, 9)
        ;[-14, 0, 14].forEach((d, i) => { em(lacres[i], j27(-26 + d * 0.95, 2, 11)); mostra(lacres[i], k, 1.25 + 0.3 * morro(x, 0.06 + i * 0.12, 0.1 + i * 0.12, 0.14 + i * 0.12, 0.2 + i * 0.12)) })
        em(lupa, j27(-40 + 28 * entre(x, 0.08, 0.42), 8, 17)); mostra(lupa, k * morro(x, 0.03, 0.08, 0.44, 0.5))
        digita(daMesa, k * morro(x, 0.52, 0.56, 0.84, 0.9), t, 0.5); mao(gente[1], k * morro(x, 0.52, 0.58, 0.84, 0.9))
        em(vale, j27(-10, 4, 38)); carimba(vale, k, x, 0.84, 0.95)
        mostraTela(daMesa, k, x > 0.5 && x < 0.86 ? 'vota' : 'certo')
        pulsa(relogio, k * 0.04 * Math.max(0, onda(t, 2)))
      },
    },
    {
      v: cena(j27, 0, 0, 26, 142, 106), g: quem(so(2, j27(4, 18)), so(0, j27(-52, 14))),
      vida(k, t) {
        const x = ciclo(t, 11)
        // a digital não vai de primeira; tenta de novo. Sem digital, vale a data de nascimento
        em(dedo, j27(22, -6, 40 + 3 * onda(t, 1.6))); mostra(dedo, k * morro(x, 0.03, 0.08, 0.56, 0.62))
        tentativas.forEach((o, i) => pulsa(o, k * 0.35 * morro(x, 0.1 + i * 0.1, 0.14 + i * 0.1, 0.18 + i * 0.1, 0.22 + i * 0.1)))
        em(naoVale, j27(46, -4, 40)); carimba(naoVale, k, x, 0.14, 0.32)
        em(vale, j27(46, -4, 40)); carimba(vale, k, x, 0.42, 0.56)
        em(cartao, j27(28, -4, 42)); mostra(cartao, k * morro(x, 0.62, 0.68, 0.93, 0.98), 1.1)
        em(vale2, j27(50, 0, 36)); carimba(vale2, k, x, 0.76, 0.92)
        mostraTela(daMesa, k, (x > 0.42 && x < 0.6) || (x > 0.76 && x < 0.95) ? 'certo' : 'vota')
        mao(gente[2], k * morro(x, 0.05, 0.1, 0.5, 0.56)); fala(gente[0], t, k * morro(x, 0.62, 0.68, 0.76, 0.82))
      },
    },
    {
      v: cena(j27, 0, 0, 26, 146, 110), g: quem(so(2, j27(-26, 14))),
      vida(k, t) {
        const x = ciclo(t, 8)
        const n = x * 8 - 0.4
        const i = Math.min(3, Math.max(0, Math.floor(n)))
        daMesa.digita([4, 9, 1, 12][i], k * morro(n - i, 0.05, 0.2, 0.65, 0.9))
        mostraTela(daMesa, k, x > 0.54 && x < 0.95 ? 'fim' : 'vota')
        mao(gente[2], k * morro(x, 0.03, 0.08, 0.5, 0.58))
        em(naoVale, j27(46, 8, 28)); mostra(naoVale, k, 0.85 + 0.05 * onda(t, 2.4))
        pulsa(biombo, 0); pulsa(guardado, k * 0.03 * onda(t, 3))
      },
    },
    {
      v: cena(k30, 0, 0, 26, 148, 106), g: quem(so(0, k30(-20, 12))),
      vida(k, t) {
        const x = ciclo(t, 9)
        em(semSinal, k30(-46, -14, 46)); mostra(semSinal, k, 0.8); em(barrada, k30(-38, -8, 43)); mostra(barrada, k, 0.95 + 0.05 * onda(t, 2.2))
        // a mídia sai da urna, e uma pessoa a leva
        passeia(gente[0], k, x, [[0, k30(-26, 12)], [0.2, k30(-26, 12)], [0.6, k30(20, 14)], [0.86, k30(20, 14)], [1, k30(-26, 12)]])
        const g = gente[0].position
        const p = em3(k30(-40, 0, 16), [g.x + 4, g.z + 4, 22], entre(x, 0.08, 0.18))
        em(midias[0], em3(p, k30(16, -4, 20), entre(x, 0.62, 0.72))); mostra(midias[0], k * morro(x, 0.04, 0.09, 0.74, 0.8), 1.4)
        pulsa(sozinha, k * 0.04 * morro(x, 0.02, 0.05, 0.08, 0.14)); pulsa(passa, k * 0.05 * morro(x, 0.72, 0.76, 0.8, 0.88))
        mao(gente[0], k * morro(x, 0.14, 0.18, 0.66, 0.74))
      },
    },
    {
      v: cena(k30, 0, 0, 26, 150, 106), g: quem(so(0, k30(16, 18)), so(1, k30(36, 26))),
      vida(k, t) {
        const x = ciclo(t, 8)
        vai(folhas[0], k * morro(x, 0.05, 0.1, 0.84, 0.9), x, k30(16, -6, 16), k30(50, -6, 20), 0.1, 0.34, 8, 0.85)
        const p = folhas[0].position
        examina(k * morro(x, 0.34, 0.4, 0.54, 0.6), k30, 48, 4, 30, x * 2, 5, 1)
        em(vale, [p.x + 3, p.z + 3, p.y + 20]); carimba(vale, k, x, 0.56, 0.82); em(vale2, [p.x + 12, p.z + 1, p.y + 20]); carimba(vale2, k, x, 0.66, 0.82)
        saidas.forEach((o, i) => pulsa(o, k * 0.05 * vez(t, 3, 2.7, i))); pulsa(passa, k * 0.05 * morro(x, 0.02, 0.05, 0.08, 0.14))
      },
    },
    {
      v: cena(k30, 0, 0, 26, 150, 106), g: quem([16, 18, (i) => k30(-14 + i * 18, 26 + (i % 2) * 7)]),
      vida(k, t) {
        const x = ciclo(t, 10)
        // de cada seção chega um papel; a soma sai publicada
        midias.forEach((o, i) => vai(o, k * morro(x, 0.03 + i * 0.1, 0.08 + i * 0.1, 0.24 + i * 0.1, 0.3 + i * 0.1), x, k30(-50 + i * 4, deLonge[i] - 12, 14), k30(48, -8, 26), 0.05 + i * 0.1, 0.27 + i * 0.1, 24, 1.1))
        pulsa(soma, k * 0.04 * Math.max(0, onda(t, 0.9)) * morro(x, 0.3, 0.34, 0.58, 0.64))
        vai(folhas[0], k * morro(x, 0.56, 0.61, 0.74, 0.8), x, k30(44, -4, 20), k30(16, -2, 26), 0.6, 0.76, 6, 0.75)
        pulsa(noAr, k * 0.07 * morro(x, 0.74, 0.78, 0.82, 0.9))
        for (let g = 16; g < 19; g++) ergue(g, k * morro(x, 0.78, 0.84, 0.92, 0.98), t)
      },
    },
    {
      ...noPapel, g: [],
      vida(k, t) {
        const x = ciclo(t, 9)
        // a chave da urna assina, e o código do papel leva a assinatura
        em(secreta, em3(l33(12, 0, 52), l33(26, -4, 46), morro(x, 0.05, 0.18, 0.3, 0.42))); mostra(secreta, k * morro(x, 0.02, 0.08, 0.5, 0.56), 1.1)
        some(selado, k, morro(x, 0.18, 0.3, 0.94, 0.99))
        em(feixe, l33(-26, -14, 5)); mostra(feixe, k * morro(x, 0.42, 0.5, 0.9, 0.96) * (1 + 0.05 * onda(t, 1.2)), 0.86)
        em(vale, l33(-6, -10, 26)); carimba(vale, k, x, 0.6, 0.9, 1.2); em(vale2, l33(52, -8, 46)); carimba(vale2, k, x, 0.64, 0.9, 1.1)
      },
    },
    {
      v: cena(m34, 2, 0, 26, 146, 106), g: quem(so(2, m34(-22, 30))),
      vida(k, t) {
        const x = ciclo(t, 9) * 3
        const i = Math.floor(x)
        const y = x - i
        // três toques na mesma tecla: três códigos diferentes
        grande.digita(5, k * morro(y, 0.04, 0.1, 0.24, 0.32))
        mao(gente[2], k * morro(y, 0.02, 0.08, 0.26, 0.34))
        const v = entre(y, 0.2, 0.74)
        const p = em3(m34(-10, 2, 28), m34(44, 0, 34), v)
        em(codigos[i], [p[0], p[1], p[2] + 10 * Math.sin(Math.PI * v)]); mostra(codigos[i], k * morro(y, 0.16, 0.26, 0.86, 0.96), 1.15)
        em(segredo, m34(46, 2, 46)); mostra(segredo, k, 0.75 + 0.08 * morro(y, 0.74, 0.78, 0.82, 0.92)); pulsa(miolo, k * 0.05 * morro(y, 0.74, 0.78, 0.82, 0.92))
      },
    },
    {
      v: cena(n35, 0, 0, 24, 144, 106), g: quem([16, 20, (i) => n35(-62 + i * 14, 14 + (i % 2) * 8)]),
      vida(k, t) {
        const x = ciclo(t, 11)
        // cada pessoa vota na sua vez; os votos caem em lugares trocados
        votos.slice(0, 5).forEach((o, i) => {
          const [a0, j] = [0.05 + i * 0.12, [4, 1, 5, 0, 3][i]]
          const q = n35(34 + [-14, 0, 14][j % 3], -8 + (j > 2 ? 4 : -8), 13)
          vai(o, k * morro(x, a0, a0 + 0.04, a0 + 0.18, a0 + 0.22), x, n35(-40, -8, 24), q, a0 + 0.02, a0 + 0.17, 20, 1.1)
          ergue(16 + i, k * morro(x, a0 - 0.03, a0, a0 + 0.06, a0 + 0.12), t)
          some(misturados[j], k, morro(x, a0 + 0.16, a0 + 0.2, 0.95, 0.99))
        })
        some(misturados[2], k, morro(x, 0.03, 0.06, 0.95, 0.99))
        const m = k * morro(x, 0.74, 0.79, 0.88, 0.94)
        misturados.forEach((o, i) => { o.position.y += m * (1 + onda(t, 1.4, i / 6)) * 3 })
        pulsa(vidro, k * 0.02 * morro(x, 0.74, 0.77, 0.8, 0.86)); digita(daVez, k * morro(x, 0.02, 0.05, 0.6, 0.66), t, 1.3)
      },
    },
    {
      v: cena(n35, 2, -4, 30, 142, 108), g: quem(so(4, n35(30, 14)), so(5, n35(46, 20))),
      vida(k, t) {
        const x = ciclo(t, 9)
        anotacoes.forEach((o, i) => { some(o, k, morro(x, 0.05 + i * 0.14, 0.11 + i * 0.14, 0.94, 0.99)); pulsa(o, k * 0.05 * morro(x, 0.09 + i * 0.14, 0.12 + i * 0.14, 0.14 + i * 0.14, 0.19 + i * 0.14)) })
        em(lupa, n35(-2 + 26 * entre(x, 0.64, 0.8), -6, 42 - 28 * entre(x, 0.64, 0.86))); mostra(lupa, k * morro(x, 0.6, 0.66, 0.86, 0.92), 1.15)
        pulsa(diario, k * 0.01 * onda(t, 3))
        for (const g of [4, 5]) fala(gente[g], t, k * morro(x, 0.62, 0.68, 0.88, 0.94), g)
      },
    },
    {
      v: cena(o37, -1, 0, 24, 156, 110), g: quem(so(0, o37(-30, 14)), [4, 5, (i) => o37(-60 + i * 12, 24 + i * 7)], so(6, o37(2, 24))),
      vida(k, t) {
        const x = ciclo(t, 11)
        cedulas.forEach((o, i) => { const a0 = 0.05 + (3 - i) * 0.12; const v = 1 - entre(x, a0, a0 + 0.07) * (1 - entre(x, 0.95, 0.99)); chega(o, k, v, o37(-10, 6, 24), 6); some(o, k, 1 - morro(x, a0 + 0.09, a0 + 0.12, 0.95, 0.99)) })
        digita(provada, k * morro(x, 0.08, 0.13, 0.5, 0.55), t, 0.66); mao(gente[0], k * morro(x, 0.05, 0.1, 0.52, 0.58))
        some(dePe, k, morro(x, 0.56, 0.64, 0.95, 0.99)); mostraTela(provada, k, x > 0.54 && x < 0.95 ? 'fim' : 'vota')
        em(vale, o37(41, -10, 48)); carimba(vale, k, x, 0.74, 0.92, 1.1)
        cameras.forEach((o, i) => { o.rotation.y += k * 0.14 * onda(t, 5, i / 2) })
        comemora(4, 6, k, x, 0.76, t)
      },
    },
    {
      v: cena(o37, 0, 0, 26, 142, 106), g: quem(so(2, o37(20, 14)), [16, 18, (i) => o37(36 + i * 12, 12 - i * 8)], so(0, o37(-48, 14))),
      vida(k, t) {
        const x = ciclo(t, 9)
        em(dedo, o37(10, -2, 28 + 4 * onda(t, 1.8))); mostra(dedo, k * morro(x, 0.06, 0.12, 0.5, 0.56), 0.95)
        pulsa(leitor, k * 0.2 * morro(x, 0.18, 0.22, 0.26, 0.34)); mao(gente[2], k * morro(x, 0.06, 0.12, 0.5, 0.56))
        em(vale, o37(-22, 4, 36)); carimba(vale, k, x, 0.4, 0.9, 1.15)
        mostraTela(provada, k, x > 0.4 && x < 0.95 ? 'vota' : 'apagada'); digita(provada, k * morro(x, 0.52, 0.56, 0.86, 0.92), t, 0.7); mao(gente[0], k * morro(x, 0.5, 0.56, 0.86, 0.92))
      },
    },
    {
      v: cena(o37, 0, 0, 28, 142, 108), g: quem([4, 6, (i) => o37(-50 + i * 17, 16 + (i % 2) * 7)]),
      vida(k, t) {
        const x = ciclo(t, 8)
        mostraTela(provada, k, x > 0.62 && x < 0.95 ? 'certo' : 'apagada')
        const p = em3(o37(12, 0, 32), o37(46, 0, 28), morro(x, 0.3, 0.42, 0.9, 1))
        em(lupa, [p[0], p[1], p[2] + 2 * onda(t, 1.7)]); mostra(lupa, k * morro(x, 0.04, 0.1, 0.58, 0.64), 1.15)
        duasListas.forEach((o, i) => { pulsa(o, k * 0.05 * morro(x, 0.62, 0.66, 0.7, 0.78)); em(bons[i], o37([22, 56][i], 0, i ? 40 : 46)); carimba(bons[i], k, x, 0.62, 0.9, 1.05) })
        for (let g = 4; g < 7; g++) ergue(g, k * morro(x, 0.66, 0.72, 0.86, 0.92), t)
      },
    },
    {
      ...noPapel, g: quem(so(16, l33(6, 10)), so(17, l33(58, 14))),
      vida(k, t) {
        const x = ciclo(t, 7)
        // o aplicativo desce para o celular
        em(semApp, l33(32, -4, 22)); mostra(semApp, k, 1.4)
        const v = entre(x, 0.1, 0.36)
        em(icone, em3(l33(31, 8, 70), l33(31, 8, 37), v)); mostra(icone, k * morro(x, 0.03, 0.09, 0.92, 0.98), 0.75 + 0.12 * morro(x, 0.34, 0.38, 0.42, 0.5))
        em(vale, l33(48, 2, 40)); carimba(vale, k, x, 0.48, 0.9, 1.1)
        mao(gente[16], k); for (const g of [16, 17]) ergue(g, k * morro(x, 0.52, 0.58, 0.84, 0.9), t)
      },
    },
    {
      ...noPapel,
      vida(k, t) {
        const x = ciclo(t, 9)
        // celular na mão, a pessoa vai até a parede depois das 17h
        passeia(gente[16], k, x, [[0, l33(50, 24)], [0.3, l33(50, 24)], [0.66, l33(-2, 8)], [0.92, l33(-2, 8)], [1, l33(50, 24)]])
        const g = gente[16].position
        em(fone, [g.x - 3, g.z + 7, 20]); mostra(fone, k, 0.72 + 0.16 * morro(x, 0.05, 0.1, 0.2, 0.28)); mao(gente[16], k)
        passeia(gente[17], k, x, [[0, l33(62, 14)], [0.4, l33(62, 14)], [0.74, l33(14, 18)], [0.92, l33(14, 18)], [1, l33(62, 14)]])
        pulsa(cinco, k * 0.05 * Math.max(0, onda(t, 2)))
      },
    },
    {
      ...noPapel, g: quem(so(16, l33(-2, 10))),
      vida(k, t) {
        const x = ciclo(t, 9)
        em(feixe, l33(-26, -14, 5)); mostra(feixe, k * morro(x, 0.06, 0.14, 0.88, 0.94) * (1 + 0.06 * onda(t, 1.1)), 0.86)
        // o que está no papel aparece no celular
        em(semApp, l33(36, -4, 22)); mostra(semApp, k * (1 - morro(x, 0.42, 0.46, 0.93, 0.98)), 1.4)
        em(fone, l33(36, -4, 22)); mostra(fone, k * morro(x, 0.42, 0.46, 0.93, 0.98), 1.4)
        em(vale, l33(52, 0, 46)); carimba(vale, k, x, 0.56, 0.9, 1.1); mao(gente[16], k)
        ergue(16, k * morro(x, 0.62, 0.68, 0.86, 0.92), t)
      },
    },
    {
      ...noPapel, g: quem(so(16, l33(-2, 10)), so(17, l33(38, 22))),
      vida(k, t) {
        const x = ciclo(t, 9)
        em(fone, l33(8, -2, 24)); mostra(fone, k, 1.3)
        const p = em3(l33(8, 4, 26), l33(40, -6, 26), morro(x, 0.24, 0.36, 0.46, 0.58))
        em(lupa, [p[0], p[1], p[2] + 3 * onda(t, 1.7)]); mostra(lupa, k * morro(x, 0.05, 0.11, 0.56, 0.62), 1.1)
        em(vale, l33(8, -6, 48)); carimba(vale, k, x, 0.64, 0.92, 1.1); em(vale2, l33(52, -8, 42)); carimba(vale2, k, x, 0.68, 0.92, 1.1)
        pulsa(publicado, k * 0.03 * morro(x, 0.64, 0.68, 0.72, 0.8))
        for (const g of [16, 17]) ergue(g, k * morro(x, 0.7, 0.76, 0.9, 0.95), t)
      },
    },
    {
      ...noPapel, q: 'q16', g: quem([16, 18, (i) => l33(16 + i * 16, -16 + (i % 2) * 5)]),
      vida(k, t, s) {
        const c = certo(s, 'q16')
        em(duvida, l33(34, -18, 42)); flutua(duvida, t, k, 1.6); mostra(duvida, k * (1 - c), 1.3)
        em(vale, l33(-4, -10, 60)); mostra(vale, k * c, 1.5 + 0.05 * onda(t, 2))
        for (let g = 16; g < 19; g++) { respira(gente[g], g, t, k); ergue(g, k * c, t) }
      },
    },
    {
      v: cena(p43, 0, -6, 28, 152, 110), g: quem([16, 21, (i) => p43(-55 + i * 22, 20 + (i % 2) * 9)]),
      vida(k, t) {
        const x = ciclo(t, 9)
        // os arquivos descem do site para quem quiser
        midias.forEach((o, i) => { const a0 = 0.05 + i * 0.12; vai(o, k * morro(x, a0, a0 + 0.05, a0 + 0.42, a0 + 0.48), x, p43(-18 + i * 18, -20, 34), p43(-33 + i * 44, 28, 24), a0 + 0.02, a0 + 0.24, 6, 1.2) })
        for (const [i, g] of [17, 19, 21].entries()) ergue(g, k * morro(x, 0.2 + i * 0.12, 0.26 + i * 0.12, 0.5 + i * 0.12, 0.56 + i * 0.12), t)
        pulsa(portal, k * 0.02 * morro(x, 0.03, 0.06, 0.1, 0.18))
      },
    },
    {
      v: cena(p43, 0, 4, 14, 164, 112), g: [],
      vida(k, t) { eleitores.forEach((o, i) => salta(o, k * Math.max(0, onda(t, 3.4, i / 5)), 2.4)) },
    },
    {
      v: cena(p43, 0, 2, 14, 158, 112), g: [],
      vida(k, t) { todas.forEach((o, i) => salta(o, k * Math.max(0, onda(t, 3.4, i / 4)), 2.4)) },
    },
    {
      ...nasDuvidas,
      vida(k, t) {
        const x = ciclo(t, 8)
        const v = morro(x, 0.05, 0.3, 0.42, 0.62)
        em(semSinal, em3(r46(47, -22, 38), r46(22, -14, 40), v)); mostra(semSinal, k, 0.7 + 0.35 * v)
        em(barrada, r46(20, -4, 40)); carimba(barrada, k, x, 0.28, 0.92, 1.05)
        vai(midias[0], k * morro(x, 0.6, 0.66, 0.9, 0.96), x, r46(-14, 0, 14), r46(40, 12, 8), 0.64, 0.84, 14, 1.6)
        fala(gente[2], t, k * morro(x, 0.03, 0.08, 0.24, 0.3))
      },
    },
    {
      ...nasDuvidas,
      vida(k, t) {
        const x = ciclo(t, 9)
        // o voto fica igual aos outros; o boletim é que dá para conferir
        digita(maior, k * morro(x, 0.03, 0.07, 0.18, 0.22), t, 0.5); mao(gente[2], k * morro(x, 0.03, 0.08, 0.2, 0.26))
        vai(votos[0], k * morro(x, 0.18, 0.22, 0.38, 0.42), x, r46(-14, -2, 24), r46(47, 9, 8), 0.2, 0.36, 16, 1.1)
        iguais.forEach((o, i) => salta(o, k * morro(x, 0.36, 0.4, 0.44, 0.5) * (i % 2 ? 1 : 0.6), 5))
        em(lupa, r46(48, -12, 26 + 5 * onda(t, 1.9))); mostra(lupa, k * morro(x, 0.54, 0.6, 0.74, 0.8), 1.15)
        em(vale, r46(58, -12, 38)); carimba(vale, k, x, 0.76, 0.93, 1.1); pulsa(daSecao, k * 0.03 * morro(x, 0.76, 0.8, 0.84, 0.92))
      },
    },
    {
      v: cena(q48, 0, 2, 24, 156, 112), g: quem(so(3, q48(34, 18)), [4, 6, (i) => q48(-60 + i * 16, 16 + (i % 2) * 6)]),
      vida(k, t) {
        const x = ciclo(t, 10)
        vai(folhas[0], k * morro(x, 0.03, 0.1, 0.92, 0.99), x, q48(-44, 14, 16), q48(20, 10, 16), 0.3, 0.52, 14, 1.15)
        const p = folhas[0].position
        for (let g = 4; g < 7; g++) mao(gente[g], k * morro(x, 0.04 + (g - 4) * 0.03, 0.09 + (g - 4) * 0.03, 0.24, 0.3))
        em(lupa, [p.x + 8 + 5 * onda(x, 0.12), p.z + 8, p.y + 16]); mostra(lupa, k * morro(x, 0.52, 0.57, 0.68, 0.73), 0.9)
        fala(gente[3], t, k * morro(x, 0.54, 0.58, 0.7, 0.76))
        em(naoVale, [p.x + 7, p.z + 7, p.y + 10]); carimba(naoVale, k, x, 0.74, 0.9, 1.1)
      },
    },
    {
      ...nasDuvidas,
      vida(k, t) {
        em(segredo, r46(47, 6, 26)); flutua(segredo, t, k, 1); mostra(segredo, k)
        iguais.forEach((o, i) => { const [dx, dy] = daqui([0, 0, 0])(4 * onda(t, 4, i / 6), 3 * onda(t, 5, i / 4)); o.position.x += k * dx; o.position.z += k * dy })
        mostraTela(maior, k, 'certo'); respira(gente[2], 2, t, k)
      },
    },
    {
      ...naLigacao(quem([16, 17, (i) => h20(-54 + i * 15, -44)]), -8), q: 'q20',
      vida(k, t, s) {
        const c = certo(s, 'q20')
        for (let i = 0; i < 4; i++) acende(i, k * (1 - c) * (0.8 + 0.1 * onda(t, 2, i / 4)))
        em(midias[1], h20(33, -46, 14)); flutua(midias[1], t, k, 1); mostra(midias[1], k, 1.7)
        em(duvida, h20(54, -46, 20)); flutua(duvida, t, k, 1.6); mostra(duvida, k * (1 - c), 0.85)
        em(naoVale, h20(43, -42, 26)); mostra(naoVale, k * c, 1.2)
        mostraTela(naPergunta, k, c > 0.5 ? (ciclo(t, 5) < 0.6 ? 'trava' : 'apagada') : 'certo')
        for (const g of [16, 17]) respira(gente[g], g, t, k)
      },
    },
    {
      ...naEntrada, maos: () => true,
      vida(k, t) {
        umDeCada(k, t)
        ;[vale, vale2, vale3].forEach((o, i) => { em(o, a(tres[i] + 12, 10, 26)); mostra(o, k * (1 + 0.08 * onda(t, 2.6, i / 3))) })
        for (const g of [4, 5, 2, 0, 16, 17]) ergue(g, k, t)
      },
    },
  ], pisos)
}
