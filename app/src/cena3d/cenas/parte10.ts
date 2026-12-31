import type { Object3D } from 'three'
import { arcos, certo, elenco, ergue as ergueMao, leva, olha, reparte, so, some, type La } from '../ajudas'
import { balao, em3, folhaDeFrente, interroga, livroDeFrente, numero, selo, type C2 } from '../cartazes'
import * as Cidade from '../cidade3d'
import { entre, mistura, type Ponto } from '../linha'
import { multidao } from '../multidao'
import type { Montador } from '../palco3d'
import { cartaz, clarao, em, Forma, luz, T3 } from '../pecas3d'
import * as Poder from '../poderes3d'
import { carimba, chegaEFica, daqui, mostra, roteiro, salta, type Momento } from '../roteiro'
import { ciclo, fala, flutua, mao, morro, onda, passeia, pulsa, respira, vez } from '../vivo'
import * as U from '../urna3d'

// Parte 10: a urna eletrônica. O voto passa por uma volta de paradas: antes da eleição, no dia e depois.
const PASSO = 240
const lugar = (n: number): Ponto => { const r = Math.floor(n / 5); const c = r % 2 ? 4 - (n % 5) : n % 5; return [c * PASSO, r * PASSO, 0] }
const QUANTAS = 19
const [ENTRADA, MAQUINA, SALA, ATAQUE, COFRE, PREPARO, ZERO, MESA, CABINE, PAREDE, REDE, SITE, CAMADAS, TESTE, BOLETIM, COMPARA, IMPRIME, CASAS, CAMARA] = Array.from({ length: QUANTAS }, (_, i) => i)
const GRANDES: Record<number, number> = { [ENTRADA]: 104, [CAMADAS]: 98, [CASAS]: 98, [CAMARA]: 112 }
const QUADRO = Math.PI / 4
// números do exemplo inventado do simulador
const ZEROS = [0, 0, 0, 0, 0] as const
const PAPEL = [98, 87, 41, 9, 12] as const
const NO_SITE = [98, 78, 41, 9, 12] as const
const FORRO = '#fffdf6'

const N = 26
const quem = elenco(N)

/** Página com uma fileira de papéis, como a lista de resultados. */
const lista = (c: C2, colunas: number, filas: number, H: number) => {
  c.fillStyle = '#ffffff'; c.fillRect(0, 0, 512, H); c.fillStyle = '#33538a'; c.fillRect(0, 0, 512, 50)
  const [w, h] = [512 / colunas, (H - 56) / filas]
  for (let i = 0; i < colunas * filas; i++) {
    const [x, y, l, a] = [(i % colunas) * w + w * 0.12, 56 + Math.floor(i / colunas) * h + h * 0.1, w * 0.76, h * 0.8]
    c.fillStyle = '#fff6dc'; c.fillRect(x, y, l, a); c.strokeStyle = '#33538a'; c.lineWidth = 6; c.strokeRect(x, y, l, a)
    c.fillStyle = '#a9b8cf'; for (const q of [0.24, 0.46, 0.68]) c.fillRect(x + l * 0.18, y + a * q, l * 0.64, a * 0.1)
  }
}
const branca = (c: C2) => { c.fillStyle = '#ffffff'; c.fillRect(0, 0, 512, 900) }

export const monta: Montador = ({ en }) => {
  const tx = (pt: string, ing: string) => (en ? ing : pt)
  // 0 e 1 mesários, 2 quem vota, 3 a 5 togas, 6 a 13 quem confere, 14 a 19 quem testa ou espera na fila, 20 a 25 público
  const { gente, tem, solto, soltos, arvores, pronta } = roteiro(N, { 0: T3.azul, 1: T3.lilas, 2: T3.tijolo, 3: Poder.TOGA, 4: Poder.TOGA, 5: Poder.TOGA })
  for (const g of [3, 4, 5]) Poder.poeGola(gente[g])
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
  const mesa = (p: Ponto, w: number, h = 7) => tem(Poder.bancada(w, h).peca(), p, [[-9]], { gira: QUADRO })
  const urna = (p: Ponto, tam: number, telas: readonly U.Tela[] = ['vota']) => tem(U.urna3d(en, telas), p, [[-9]], { tam, gira: QUADRO })
  /** Número da etapa, sempre no mesmo canto. */
  const etapa = (st: number, n: number, m: number) => tem(numero(n), L[st](-49, 40, 0.4), [[m, m]], { tam: 0.92, gira: QUADRO })
  const marca = (cor: string, sim: boolean) => solto(cartaz(15, (c) => selo(c, cor, sim)))
  const [vale, vale2, vale3] = [1, 2, 3].map(() => marca('#3d8b4d', true))
  const naoVale = marca('#c2492c', false)
  const alerta = solto(U.alerta(18))
  const duvida = solto(cartaz(20, (c) => { balao(c); interroga(c) }))
  const lupa = solto(Poder.lupa3d().peca())
  const folhas = [solto(folhaDeFrente())]
  const midias = soltos(U.midia3d().peca(), 3)
  const lacres = soltos(U.lacre3d().peca(), 3)
  const voto = solto(Cidade.cedula().peca())
  for (const o of [lupa, voto, ...midias, ...lacres]) o.rotation.y = QUADRO
  const rabiscos = ['#c2492c', '#2f6fb0', '#3d8b4d'].map((cor, i) => solto(cartaz(17, (c) => {
    c.strokeStyle = cor; c.lineWidth = 17; c.lineCap = c.lineJoin = 'round'; c.beginPath(); c.moveTo(16, 74)
    for (let x = 1; x < 8; x++) c.quadraticCurveTo(16 + x * 28 - 20, x % 2 ? 16 : 112, 16 + x * 28, 62 + ((x * (i + 3)) % 5) * 6)
    c.stroke()
  }, 0.5)))
  /** Leva um papel e o faz sumir no fim da volta. */
  const vai = (o: Object3D, k: number, x: number, de: Ponto, ate: Ponto, a: number, b: number, alto: number, tam = 1) => leva(o, k, x, de, ate, a, b, alto, tam)
  /** Peça que já tem lugar e chega até ele vinda de outro ponto. */
  const chega = (o: Object3D, k: number, v: number, de: Ponto, alto: number) => {
    const { x, y, z } = o.position
    const p = em3(de, [x, z, y], v)
    em(o, em3([x, z, y], [p[0], p[1], p[2] + alto * Math.sin(Math.PI * v)], k))
  }

  // 0, 1 e 38: antes, no dia e depois
  const a = L[ENTRADA]
  const tres = [-54, 0, 54] as const
  for (const d of tres) tapete(a(d, 6), 25, T3.branco)
  const doCaminho = [
    tem(U.computador3d(28, 19, (c) => U.programa(c, 7, 347)), a(-54, 0, 1), [[-9]], { gira: QUADRO }),
    urna(a(0, 2, 1), 0.86),
    tem(U.boletim3d(PAPEL, en), a(54, 2, 1), [[-9]], { tam: 0.92 }),
  ]
  ;[tx('Antes', 'Before'), tx('No dia', 'On the day'), tx('Depois', 'After')].forEach((n, i) => tem(Poder.placa(n, i === 1 ? 34 : 30), a(tres[i], 42), [[0, 1], [38, 38]]))

  // 2 a 6 e 23: a urna bem grande
  const b = L[MAQUINA]
  const grande = urna(b(0, -8), 2.35, ['vota', 'fim', 'certo', 'trava', 'apagada'])
  const rede = tem(U.semFio(38), b(-34, -34, 44), [[3, 3], [23, 23]])
  const barrada = tem(cartaz(24, (c) => selo(c, '#c2492c', false)), b(-25, -26, 40), [[3, 3], [23, 23]], { quando: (T, s) => (T > 12 ? certo(s, 'q5') : 1) })
  const chip = tem(U.chip3d().peca(), b(44, 24), [[4, 4]], { tam: 1.5, gira: QUADRO })
  const brilhoDoChip = solto(clarao(17, 0.3))
  const partes = [tx('Tela', 'Screen'), tx('Teclado', 'Keypad')].map((n, i) => placa(n, [28, 38][i], b([-23, 23][i], 30), 5))
  tem(Cidade.poste().peca(), b(-58, -4), [[6, 6]], { tam: 1.3, gira: QUADRO + 0.6 })
  const claro = tem(luz(20, 0.5), b(-52, 6, 0.5), [[6, 6]])
  const bateria = tem(U.pilhaCheia(34), b(44, -10, 44), [[6, 6]])

  // 7: os programas abertos
  const c7 = L[SALA]
  for (const d of [-32, 32]) mesa(c7(d, -10), 46, 8)
  const abertos = [-32, 32].map((d, i) => tem(U.computador3d(40, 27, (c) => U.programa(c, i ? 8 : 9, 345)), c7(d, -11, 9.2), [[-9]], { gira: QUADRO }))
  etapa(SALA, 1, 7)
  placa(tx('Sala do TSE', 'TSE room'), 42, c7(4, 50), 7)

  // 8 e 22: gente de fora tenta atacar a urna
  const d8 = L[ATAQUE]
  mesa(d8(0, -10), 50, 8)
  const alvo = urna(d8(0, -10, 9.2), 1.2)
  etapa(ATAQUE, 2, 8)
  placa(tx('Teste Público', 'Public Test'), 44, d8(4, 46), 8)

  // 9: assinar e guardar no cofre
  const e9 = L[COFRE]
  mesa(e9(-34, -2), 50, 8)
  const cofre = tem(Cidade.cofre().peca(), e9(42, -12), [[-9]], { tam: 1.25, gira: QUADRO })
  const papelDoCofre = tem(folhaDeFrente(), e9(-34, -1, 9.2), [[9, 9]], { tam: 1.2 })
  etapa(COFRE, 3, 9)
  placa(tx('Cofre do TSE', 'TSE safe'), 42, e9(38, 34), 9)

  // 10: cada urna recebe os programas e os lacres
  const f10 = L[PREPARO]
  mesa(f10(0, -8), 134, 8)
  const filaDeUrnas = [-44, 0, 44] as const
  const prontas = filaDeUrnas.map((d) => urna(f10(d, -8, 9.2), 0.98, ['apagada', 'certo']))
  etapa(PREPARO, 4, 10)

  // 11: o papel com zeros
  const g11 = L[ZERO]
  mesa(g11(-30, -10), 46, 8)
  const urnaZero = urna(g11(-30, -10, 9.2), 1.05, ['certo'])
  const zeros = tem(U.boletim3d(ZEROS, en, { titulo: tx('Zero votos', 'Zero votes') }), g11(26, -8, 1), [[11, 11]], { tam: 1.55 })
  etapa(ZERO, 5, 11)
  placa(tx('Antes das 8h', 'Before 8 a.m.'), 42, g11(26, 42), 11)

  // 12: documento, foto e digital
  const h12 = L[MESA]
  mesa(h12(18, -6), 62, 8)
  const leitor = tem(new Forma().bloco(-5, -4, 0, 10, 8, 2.4, T3.grafite).bloco(-3, -2.4, 2.4, 6, 4.8, 0.4, T3.lilas).peca(), h12(38, -4, 9.2), [[-9]], { gira: QUADRO })
  const cartao = solto(U.documento(26))
  const dedo = solto(U.digital(24))
  etapa(MESA, 6, 12)

  // 13: a cabine
  const i13 = L[CABINE]
  tem(U.cabine3d().peca(), i13(-24, -14), [[-9]], { tam: 1.25, gira: QUADRO })
  mesa(i13(-24, -12), 46, 9)
  const naCabine = urna(i13(-24, -11, 10.2), 1.02, ['vota', 'fim'])
  const guarda = tem(U.caixaDeVidro(30, 22, 20), i13(42, 2), [[-9]], { gira: QUADRO })
  const guardados = [[-9, -5, 2], [0, -5, 2], [9, -5, 2], [-9, 4, 2], [0, 4, 2], [9, 4, 2], [-5, 0, 8.4], [4, -1, 8.4]].map(([x, y, z]) => tem(Cidade.cedula().peca(), i13(42 + x, 2 + y, z + 3), [[-9]], { gira: QUADRO }))
  etapa(CABINE, 7, 13)
  placa(tx('Votos sem nome', 'Votes with no name'), 46, i13(38, 38), 13)

  // 14: o resultado na parede
  const j14 = L[PAREDE]
  tem(new Forma().bloco(-34, -2, 0, 68, 4, 54, T3.areia).bloco(-35, -2.6, 54, 70, 5.2, 2.4, T3.madeira).peca(), j14(26, -20), [[-9]], { gira: QUADRO })
  mesa(j14(-42, -8), 40, 8)
  const urnaFim = urna(j14(-42, -8, 9.2), 0.95, ['fim'])
  const naParede = tem(U.boletim3d(PAPEL, en, { deita: 0 }), j14(26, -16, 9), [[14, 14]], { tam: 1.35 })
  etapa(PAREDE, 8, 14)

  // 15: a viagem e a soma
  const k15 = L[REDE]
  const deLonge = [-34, 2, 38] as const
  const urnasDaRede = deLonge.map((f, i) => urna(k15(-56 + i * 4, f - 14), 0.62, ['fim']))
  mesa(k15(-6, -6), 30, 7)
  const passa = tem(U.computador3d(24, 17, (c) => { branca(c); c.strokeStyle = '#33538a'; c.lineWidth = 26; c.strokeRect(150, 60, 212, 250); c.fillStyle = '#a9b8cf'; for (const y of [120, 180, 240]) c.fillRect(186, y, 140, 22) }), k15(-6, -7, 8.2), [[-9]], { gira: QUADRO })
  const soma = tem(U.somador3d().peca(), k15(48, -14), [[-9]], { tam: 1.05, gira: QUADRO })
  const fio = new Forma()
  for (let x = 12; x < 36; x += 6) fio.bloco(x, -1, 0, 3.6, 2, 0.8, T3.azul)
  tem(fio.peca(false), k15(-6, -8), [[-9]], { gira: QUADRO })
  const contas = Array.from({ length: 9 }, (_, i) => tem(Cidade.cedula().peca(), k15(36 + (i % 3) * 9, 16 + Math.floor(i / 3) * 8, 3), [[15, 15]], { gira: QUADRO, tam: 0.9 }))
  tem(numero(9), k15(-24, 42, 0.4), [[15, 15]], { tam: 0.92, gira: QUADRO })

  // 16: tudo publicado
  const l16 = L[SITE]
  const site = tem(U.computador3d(70, 44, (c) => lista(c, 5, 2, 322)), l16(4, -26), [[-9]], { gira: QUADRO })
  const papelNaMao = solto(U.boletim3d(PAPEL, en))
  const fone = solto(U.celular3d((c) => { branca(c); U.tabela(c, PAPEL, en, { y: 150, passo: 138 }) }))
  fone.rotation.y = QUADRO
  etapa(SITE, 10, 16)

  // 17 a 20: as proteções
  const m17 = L[CAMADAS]
  tem(Poder.pedestal(7, 24).peca(), m17(0, -8), [[17, 17]])
  const protegida = tem(U.urna3d(en, ['certo']), m17(0, -8, 8.6), [[17, 17]], { tam: 1.05, gira: QUADRO })
  const voltas = [34, 46, 58, 70].map((r, i) => tem(new Forma().cil(0, 0, 0, r, 0.6 + (3 - i) * 0.5, [T3.ouro, T3.branco, T3.areia, T3.laje2][i], r, 56).peca(false), m17(0, -4), [[17, 17]]))
  const colunas = [-48, 0, 48] as const
  for (const d of colunas) tem(Poder.pedestal(5, 19).peca(), m17(d, 2), [[18, 18]])
  const provas = [
    tem(U.midia3d().peca(), m17(-48, 2, 13), [[18, 18]], { tam: 2, gira: QUADRO }),
    tem(U.semFio(34), m17(0, 2, 12), [[18, 18]]),
    tem(U.urna3d(en, ['apagada']), m17(48, 2, 6.6), [[18, 18]], { tam: 0.78, gira: QUADRO }),
  ]
  ;[tx('Programas', 'Programs'), tx('Sem rede', 'No network'), tx('Lacres', 'Seals')].forEach((n, i) => placa(n, [40, 38, 28][i], m17(colunas[i], 34), 18))
  const doisPapeis = [ZEROS, PAPEL].map((v, i) => tem(U.boletim3d(v, en), m17(i ? 36 : -36, -8, 1), [[19, 19]], { tam: 1.5 }))
  ;[tx('No começo', 'At the start'), tx('No fim', 'At the end')].forEach((n, i) => placa(n, 40, m17(i ? 36 : -36, 24), 19))
  const checa = tem(U.somador3d().peca(), m17(-34, -12), [[20, 20]], { gira: QUADRO })
  const publica = tem(U.computador3d(44, 30, (c) => lista(c, 3, 2, 349)), m17(36, -14), [[20, 20]], { gira: QUADRO })

  // 21: o teste no dia
  const n21 = L[TESTE]
  mesa(n21(-8, -6), 74, 8)
  const testada = urna(n21(-24, -6, 9.2), 1, ['vota', 'fim'])
  const cedulas = [0, 1, 2, 3].map((i) => tem(new Forma().bloco(-5, -4, 0, 10, 8, 0.7, FORRO).bloco(-3, -1.4, 0.7, 2.6, 3, 0.2, T3.azul).bloco(0.6, -1.4, 0.7, 2.6, 3, 0.2, T3.azul).peca(), n21(12, -4, 9.2 + i * 1.1), [[21, 21]], { tam: 1.2, gira: QUADRO }))
  const resultado = tem(U.boletim3d(PAPEL, en), n21(46, -14, 1), [[21, 21]], { tam: 1.25 })

  // 24 a 27: o boletim de urna
  const o24 = L[BOLETIM]
  tem(new Forma().bloco(-30, -2, 0, 60, 4, 72, T3.areia).bloco(-31, -2.6, 72, 62, 5.2, 2.4, T3.madeira).peca(), o24(12, -24), [[-9]], { gira: QUADRO })
  const boletim = tem(U.boletim3d(PAPEL, en, { titulo: tx('Boletim', 'Report'), qr: true, deita: 0 }), o24(12, -20, 6), [[-9]], { tam: 1.55 })
  mesa(o24(-48, -8), 36, 8)
  const urnaDoFim = urna(o24(-48, -8, 9.2), 0.86, ['vota', 'fim'])
  const moldura = (largura: number, desenha: (c: C2) => void, alto = 1) => { const s = solto(cartaz(largura, (c) => { c.strokeStyle = '#e0a100'; desenha(c) }, alto)); s.material.depthTest = false; return s }
  const foco = moldura(37, (c) => { c.lineWidth = 9; c.beginPath(); c.roundRect(6, 6, 244, 47, 12); c.stroke() }, 0.23)
  const feixe = moldura(30, (c) => { c.lineWidth = 16; for (const [x, y, p, q] of [[30, 30, 1, 1], [226, 30, -1, 1], [30, 226, 1, -1], [226, 226, -1, -1]]) { c.beginPath(); c.moveTo(x + p * 50, y); c.lineTo(x, y); c.lineTo(x, y + q * 50); c.stroke() } })
  const noFone = tem(U.celular3d((c) => { branca(c); U.tabela(c, PAPEL, en, { y: 150, passo: 138 }) }), o24(50, 14, 2), [[27, 27]], { tam: 2, gira: QUADRO })

  // 28: comparar o papel com o site
  const p28 = L[COMPARA]
  const comparado = tem(U.boletim3d(PAPEL, en, { marca: 1 }), p28(-38, -10, 1), [[-9]], { tam: 1.75 })
  const publicado = tem(U.computador3d(50, 47, (c) => { branca(c); U.tabela(c, NO_SITE, en, { y: 60, passo: 90, marca: 1 }) }), p28(36, -10), [[-9]], { gira: QUADRO })
  ;[tx('Papel', 'Paper'), tx('Site', 'Website')].forEach((n, i) => placa(n, [28, 32][i], p28([-38, 36][i], 26), 28))
  placa(tx('Exemplo inventado', 'Made-up example'), 54, p28(0, 50), 28)

  // 29 e 30: o voto impresso em 2002, e o registro digital
  const q29 = L[IMPRIME]
  mesa(q29(-14, -8), 76, 8)
  const comPapel = urna(q29(-32, -8, 9.2), 1, ['vota', 'fim'])
  const visor = tem(U.caixaDeVidro(20, 12, 30), q29(8, -8, 9.2), [[29, 29]], { gira: QUADRO })
  const tira = tem(new Forma().bloco(-6, -0.3, 0, 12, 0.6, 16, FORRO).bloco(-4, 0.3, 11, 8, 0.2, 1.4, T3.azul).bloco(-4, 0.3, 7.6, 8, 0.2, 1.4, T3.cinza).bloco(-4, 0.3, 4.2, 5, 0.2, 1.4, T3.cinza).peca(), q29(8, -8, 11), [[29, 29]], { gira: QUADRO })
  const digitais = [0, 1, 2, 3, 4, 5].map((i) => tem(new Forma().bloco(-4, -4, 0, 8, 8, 8, T3.agua).peca(), q29(34 + (i % 3) * 11, 6 + Math.floor(i / 3) * 11, 1), [[30, 30]], { gira: QUADRO }))
  placa('2002', 26, q29(-14, 34), 29)
  placa('2003', 26, q29(-14, 34), 30)

  // 31 a 33 e 36: o Congresso e o STF
  const r31 = L[CASAS]
  tem(Poder.congresso3d().peca(), r31(-44, -26), [[-9]], { gira: QUADRO, tam: 0.92 })
  tem(Poder.stf3d().peca(), r31(44, -26), [[-9]], { gira: QUADRO, tam: 0.92 })
  ;[tx('Congresso', 'Congress'), 'STF'].forEach((n, i) => tem(Poder.placa(n, [42, 22][i]), r31([-44, 44][i], 40), [[31, 33], [36, 36]]))
  const datas = [['2009', '2013'], ['2015', '2020']].flatMap((l, m) => l.map((n, i) => placa(n, 26, r31([-44, 44][i], 57), 31 + m)))
  const regra = tem(livroDeFrente(en), r31(0, 0), [[36, 36]], { tam: 0.62 })
  const segredo = tem(U.cadeado(34), r31(0, 2, 6), [[33, 33]])

  // 34, 35 e 37: a votação na Câmara, uma cadeira para cada um dos 513
  const s34 = L[CAMARA]
  const [sx, sy] = s34(0, 10)
  tapete([sx, sy, 0], 90, '#f3dfae')
  const raios = Array.from({ length: 11 }, (_, i) => 30 + i * 5)
  // em ordem de leque, para cada grupo ficar junto e dar para comparar de olho
  const giro = ([x, y]: Ponto) => { const w = Math.atan2(x + y, x - y); return w > Math.PI / 2 ? w - Math.PI * 2 : w }
  const cadeiras = arcos(reparte(513, raios), (i) => raios[i]).sort((p, q) => giro(p) - giro(q))
  const grupoDe = (de: number, ate: number, cor: string, n: number, f: [number, number][], quando?: (T: number, s: Record<string, number>) => number) => Array.from({ length: n }, (_, i) => {
    const corte = (j: number) => de + Math.floor(((ate - de) * j) / n)
    return tem(multidao(cadeiras.slice(corte(i), corte(i + 1)), 0.42, 1, [cor])[0], [sx, sy, 1.1], f, { quando })
  })
  const naPergunta = (T: number, s: Record<string, number>) => (T > 36.4 ? certo(s, 'q9') : 1)
  const [SIM, NAO, CINZA] = ['#f6c43b', '#ae98de', '#aab4c4']
  const sim = grupoDe(0, 229, SIM, 6, [[34, 35], [37, 37]])
  const nao = grupoDe(229, 447, NAO, 6, [[34, 34]])
  grupoDe(447, 448, '#ffffff', 1, [[34, 34]])
  grupoDe(448, 513, CINZA, 1, [[34, 34]])
  const faltam = grupoDe(229, 308, '#ffffff', 4, [[35, 35], [37, 37]], naPergunta)
  grupoDe(229, 308, CINZA, 1, [[37, 37]], (_, s) => 1 - certo(s, 'q9'))
  grupoDe(308, 513, CINZA, 1, [[35, 35], [37, 37]])
  const contou = [placa(tx('229 “sim”', '229 “yes”'), 40, s34(-60, 52), 34), placa(tx('218 “não”', '218 “no”'), 40, s34(60, 52), 34)]
  const precisava = tem(Poder.placa(tx('Precisava de 308', 'Needed 308'), 54), s34(20, 56), [[35, 35], [37, 37]], { quando: naPergunta })
  tem(Poder.placa(tx('229 “sim”', '229 “yes”'), 40), s34(-60, 52), [[35, 35], [37, 37]])
  // o que foi votado: a urna de sempre com o papel ao lado
  const naMesa: [number, number][] = [[34, 35], [37, 37]]
  tem(new Forma().bloco(-26, -8, 0, 52, 16, 4, T3.madeira).peca(), s34(2, 27, 1), naMesa, { gira: QUADRO })
  tem(U.urna3d(en, ['fim']), s34(-7, 27, 5), naMesa, { tam: 0.8, gira: QUADRO })
  const juntos = [
    tem(U.caixaDeVidro(14, 8, 20), s34(19, 27, 5), naMesa, { gira: QUADRO }),
    tem(new Forma().bloco(-4.5, -0.3, 0, 9, 0.6, 13, FORRO).bloco(-3, 0.3, 9, 6, 0.2, 1.3, T3.azul).bloco(-3, 0.3, 6, 6, 0.2, 1.3, T3.cinza).bloco(-3, 0.3, 3, 4, 0.2, 1.3, T3.cinza).peca(), s34(19, 27, 7), naMesa, { gira: QUADRO }),
  ]

  // ---- gestos ----
  const cena = (l: La, d = 0, f = 0, z = 22, w = 148, h = 104) => olha(l, d, f, z, w, h)
  const maos = (de: number, ate: number, k: number, x: number, a0: number, b0: number) => { for (let i = de; i <= ate; i++) mao(gente[i], k * morro(x, a0 + (i - de) * 0.03, a0 + 0.06 + (i - de) * 0.03, b0, b0 + 0.08)) }
  const comemora = (de: number, ate: number, k: number, x: number, a0: number, t: number, b0 = 0.88) => { for (let i = de; i <= ate; i++) ergue(i, k * morro(x, a0 + (i - de) * 0.02, a0 + 0.05 + (i - de) * 0.02, b0, b0 + 0.07), t) }
  const digita = (o: U.Urna, k: number, t: number, dura = 0.9) => o.digita([3, 8, 1, 12][Math.floor(t / dura) % 4], k * morro((t / dura) % 1, 0.1, 0.25, 0.6, 0.85))
  /** Lupa que passeia em volta de um ponto. */
  const examina = (k: number, l: La, d: number, f: number, z: number, x: number, raio = 9, tam = 1.1) => { em(lupa, l(d + raio * onda(x, 0.4), f + 2 * onda(x, 0.27), z)); mostra(lupa, k, tam) }
  const troca = (o: U.Urna, k: number, qual: U.Tela) => { if (k > 0.5) o.liga(qual) }

  const naEntrada = { v: olha(a, -2, 2, 24, 186, 120), g: quem([6, 7, (i) => a(-66 + i * 24, 26 + i * 4)], so(2, a(-15, 26)), so(0, a(16, 24)), [20, 21, (i) => a(42 + i * 24, 26 + i * 4)]) }
  const umDeCada = (k: number, t: number) => doCaminho.forEach((o, n) => { const v = k * vez(t, 3, 3, n); pulsa(o, v * 0.07); salta(o, v, 3) })
  // o Congresso cria a regra; o STF confere e decide que ela não vale
  const leis = (m: 0 | 1): Momento => ({
    v: cena(r31, -2, 8, 22, 180, 122), g: quem([3, 5, (i) => r31(28 + i * 16, 16 + (i % 2) * 6)], [6, 8, (i) => r31(-60 + i * 16, 16 + (i % 2) * 6)]),
    vida(k, t) {
      const x = ciclo(t, 10)
      vai(folhas[0], k * morro(x, 0.03, 0.1, 0.92, 0.99), x, r31(-44, 14, 16), r31(20, 10, 16), 0.3, 0.52, 14, 1.15)
      maos(6, 8, k, x, 0.04, 0.26)
      const p = folhas[0].position
      em(lupa, [p.x + 8 + 5 * onda(x, 0.12), p.z + 8, p.y + 16]); mostra(lupa, k * morro(x, 0.52, 0.57, 0.68, 0.73), 0.9)
      for (let i = 0; i < 3; i++) fala(gente[3 + i], t, k * morro(x, 0.54, 0.58, 0.68, 0.72), i)
      em(naoVale, [p.x + 7, p.z + 7, p.y + 10]); carimba(naoVale, k, x, 0.74, 0.9, 1.1)
      datas.slice(m * 2, m * 2 + 2).forEach((o, i) => pulsa(o, k * 0.14 * morro(x, i ? 0.74 : 0.06, i ? 0.79 : 0.11, i ? 0.84 : 0.18, i ? 0.92 : 0.28)))
    },
  })
  const noBoletim = { v: olha(o24, 0, -4, 34, 142, 118), g: quem(so(0, o24(-54, 16)), so(1, o24(-38, 22)), [6, 8, (i) => o24(-8 + i * 18, 14 + (i % 2) * 8)]) }
  const noAtaque = { v: cena(d8, 0, 0, 22, 146, 106), g: quem([14, 17, (i) => d8(-56 + i * 12, 8 + (i % 2) * 9)], [6, 7, (i) => d8(46 + i * 13, 12 + i * 7)]) }
  const naCamara = { v: olha(s34, -2, -4, 16, 216, 134), g: [] }

  return pronta([
    {
      ...naEntrada,
      vida(k, t) {
        umDeCada(k, t)
        // o voto passa pelas três paradas
        const x = ciclo(t, 9)
        const [v, p] = x < 0.5 ? [entre(x, 0.18, 0.42), em3(a(-54, 14, 7), a(0, 18, 7), entre(x, 0.18, 0.42))] : [entre(x, 0.56, 0.8), em3(a(0, 18, 7), a(54, 14, 7), entre(x, 0.56, 0.8))]
        em(voto, [p[0], p[1], p[2] + 15 * Math.sin(Math.PI * v)]); mostra(voto, k * morro(x, 0.04, 0.12, 0.88, 0.97), 1.2)
      },
    },
    {
      ...naEntrada,
      vida(k, t) {
        umDeCada(k, t)
        const x = ciclo(t, 9) * 3
        const i = Math.floor(x)
        const p = em3(a(tres[i], 14, 21), a(tres[(i + 1) % 3], 14, 21), i < 2 ? entre(x - i, 0.8, 1) : 0)
        em(lupa, [p[0], p[1], p[2] + 2 * onda(t, 1.8)]); mostra(lupa, k * entre(x, 0, 0.15) * (1 - entre(x, 2.85, 3)), 1.15)
        ;[[6, 7], [2, 0], [20, 21]].forEach((l, n) => l.forEach((g, j) => fala(gente[g], t, k * vez(t, 3, 3, n), j)))
      },
    },
    {
      v: olha(b, 0, -4, 26, 136, 104), g: quem([20, 21, (i) => b(-56 + i * 13, 24 + i * 7)], [6, 7, (i) => b(44 + i * 13, 31 - i * 7)], so(2, b(0, 40))),
      vida(k, t) {
        const x = ciclo(t, 8)
        const n = x * 8 - 0.6
        const i = Math.min(3, Math.max(0, Math.floor(n)))
        grande.digita([2, 5, 7, 12][i], k * morro(n - i, 0.05, 0.2, 0.6, 0.85))
        troca(grande, k, x > 0.56 && x < 0.95 ? 'fim' : 'vota')
        mao(gente[2], k * morro(x, 0.05, 0.1, 0.5, 0.56))
        for (const g of [20, 21, 6, 7]) ergue(g, k * morro(x, 0.6, 0.66, 0.84, 0.92), t)
      },
    },
    {
      v: olha(b, -4, -8, 30, 138, 110), g: quem([20, 21, (i) => b(34 + i * 13, 30 + i * 6)]),
      vida(k, t) {
        const x = ciclo(t, 6)
        // o sinal vem de longe, bate e volta
        const v = morro(x, 0.05, 0.3, 0.42, 0.62)
        em(rede, em3(b(-34, -34, 44), b(-22, -28, 48), k * v)); some(rede, k, 0.6 + 0.4 * v)
        some(barrada, k, morro(x, 0.28, 0.36, 0.9, 0.98))
        salta(grande, k * morro(x, 0.3, 0.34, 0.36, 0.44), 1.2)
        for (const g of [20, 21]) fala(gente[g], t, k * 0.5, g)
      },
    },
    {
      v: olha(b, 2, -2, 28, 144, 110), g: [],
      vida(k, t) {
        const y = ciclo(t, 14) * 2
        const bom = y < 1
        const x = y % 1
        const o = midias[bom ? 0 : 1]
        const v = entre(x, 0.06, 0.28)
        const p = em3(b(66, 44, 6), b(44, 24, 12), v)
        em(o, [p[0], p[1], p[2] + 12 * Math.sin(Math.PI * v)]); mostra(o, k * morro(x, 0.03, 0.09, 0.86, 0.93), 1.7)
        em(brilhoDoChip, b(44, 24, 6)); mostra(brilhoDoChip, k * (0.7 + 0.2 * onda(t, 0.9)) * morro(x, 0.28, 0.34, 0.5, 0.56))
        const s = bom ? vale : naoVale
        em(s, b(50, 28, 20)); carimba(s, k, x, 0.52, 0.84, 1.15)
        troca(grande, k, x < 0.54 || x > 0.94 ? 'apagada' : bom ? 'certo' : x < 0.78 ? 'trava' : 'apagada')
        pulsa(chip, k * 0.08 * morro(x, 0.28, 0.32, 0.36, 0.44))
      },
    },
    {
      v: olha(b, 0, -2, 26, 128, 104), g: quem(so(2, b(0, 46))),
      vida(k, t) {
        const x = ciclo(t, 7)
        partes.forEach((o, i) => pulsa(o, k * vez(t, 2, 3.5, i) * 0.18))
        digita(grande, k * morro(x, 0.5, 0.56, 0.92, 0.98), t, 0.8)
        mao(gente[2], k * morro(x, 0.5, 0.56, 0.9, 0.98))
      },
    },
    {
      v: olha(b, -4, -8, 28, 146, 110), g: quem([20, 21, (i) => b(36 + i * 14, 28 + i * 6)]),
      vida(k, t) {
        const x = ciclo(t, 8)
        // a luz da rua acaba, e a urna continua ligada
        const semLuz = morro(x, 0.26, 0.3, 0.9, 0.96)
        some(claro, k, 1 - semLuz)
        pulsa(bateria, k * (0.12 * Math.max(0, onda(t, 1.6)) * semLuz - 0.35 * (1 - semLuz)))
        digita(grande, k * semLuz, t)
      },
    },
    {
      v: cena(c7), g: quem([6, 11, (i) => c7(-56 + i * 21, 20 + (i % 2) * 7)]),
      vida(k, t) {
        const y = (ciclo(t, 9) * 2) % 1
        examina(k * morro(y, 0.06, 0.16, 0.84, 0.94), c7, ciclo(t, 9) < 0.5 ? -32 : 32, 4, 36, y, 12, 1.15)
        abertos.forEach((o, i) => pulsa(o, k * 0.03 * vez(t, 2, 4.5, i)))
        for (let i = 0; i < 6; i++) { const v = k * vez(t, 6, 1.5, i); fala(gente[6 + i], t, v * 0.8, i); ergue(6 + i, v, t) }
      },
    },
    {
      ...noAtaque,
      vida(k, t) {
        const x = ciclo(t, 9)
        const g = 14 + (Math.floor(t / 9) % 4)
        const casa: Ponto = [gente[g].position.x, gente[g].position.z, 0]
        passeia(gente[g], k, x, [[0, casa], [0.06, casa], [0.22, d8(-4, 16)], [0.86, d8(-4, 16)], [1, casa]])
        mao(gente[g], k * morro(x, 0.22, 0.28, 0.6, 0.68))
        digita(alvo, k * morro(x, 0.22, 0.28, 0.5, 0.56), t, 0.5)
        examina(k * morro(x, 0.26, 0.32, 0.54, 0.6), d8, 2, 4, 36, x * 2, 8)
        em(alerta, d8(0, -6, 36)); mostra(alerta, k * morro(x, 0.6, 0.66, 0.86, 0.94) * (1 + 0.06 * onda(t, 1.2)))
        for (const n of [6, 7]) fala(gente[n], t, k * morro(x, 0.64, 0.7, 0.86, 0.94), n)
      },
    },
    {
      v: cena(e9), g: quem([6, 8, (i) => e9(-54 + i * 20, 20 + (i % 2) * 5)], so(0, e9(16, 14))),
      vida(k, t) {
        const x = ciclo(t, 10)
        const p = papelDoCofre.position
        rabiscos.forEach((o, i) => {
          em(o, [p.x + 4, p.z + 4, p.y + 5 + i * 5]); mostra(o, k * morro(x, 0.08 + i * 0.1, 0.13 + i * 0.1, 0.9, 0.96), 0.9)
          mao(gente[6 + i], k * morro(x, 0.05 + i * 0.1, 0.09 + i * 0.1, 0.15 + i * 0.1, 0.2 + i * 0.1))
        })
        vai(midias[0], k * morro(x, 0.36, 0.42, 0.68, 0.74), x, e9(-14, 0, 12), e9(42, -8, 34), 0.46, 0.7, 20, 1.6)
        pulsa(cofre, k * 0.05 * morro(x, 0.7, 0.73, 0.75, 0.82))
        em(vale, e9(52, 4, 34)); carimba(vale, k, x, 0.76, 0.92, 1.1)
      },
    },
    {
      v: cena(f10, 0, 2, 22, 152, 106), g: quem([6, 9, (i) => f10(-22 + i * 23, 22 + (i % 2) * 7)]),
      vida(k, t) {
        const x = ciclo(t, 11)
        filaDeUrnas.forEach((d, i) => {
          const a0 = 0.04 + i * 0.14
          chegaEFica(midias[i], k, (x - a0) / 0.26, f10(d, 14, 52), f10(d - 4, -14, 26), 0, 1.4, 0.7)
          troca(prontas[i], k, x > a0 + 0.2 && x < 0.96 ? 'certo' : 'apagada')
          em(lacres[i], em3(f10(d, 14, 20), f10(d + 2, 6, 10), entre(x, a0 + 0.3, a0 + 0.38))); mostra(lacres[i], k * morro(x, a0 + 0.28, a0 + 0.34, 0.94, 0.99), 1.7)
        })
        comemora(6, 9, k, x, 0.78, t)
      },
    },
    {
      v: cena(g11, 0, -2, 26, 144, 108), g: quem(so(0, g11(-46, 16)), so(1, g11(-30, 24)), [14, 15, (i) => g11(-8 + i * 13, 28 - i * 4)]),
      vida(k, t) {
        const x = ciclo(t, 10)
        const v = entre(x, 0.04, 0.2) * (1 - entre(x, 0.94, 0.99))
        chega(zeros, k, v, g11(-30, -14, 22), 14); some(zeros, k, 0.24 + 0.76 * v)
        ;[0, 1].forEach((g, i) => {
          em(rabiscos[i], g11(17 + i * 17, 0, 5)); mostra(rabiscos[i], k * morro(x, 0.36 + i * 0.12, 0.42 + i * 0.12, 0.92, 0.96))
          mao(gente[g], k * morro(x, 0.34 + i * 0.12, 0.38 + i * 0.12, 0.46 + i * 0.12, 0.52 + i * 0.12))
        })
        comemora(14, 15, k, x, 0.66, t)
        pulsa(urnaZero, k * 0.04 * morro(x, 0.01, 0.05, 0.08, 0.16))
      },
    },
    {
      v: cena(h12, 0, 0, 22, 144, 104), g: quem(so(0, h12(6, -22)), so(1, h12(32, -22)), so(2, h12(-16, 14)), [14, 17, (i) => h12(-34 - i * 9, 6 - i * 9)]),
      vida(k, t) {
        const x = ciclo(t, 11)
        passeia(gente[2], k, x, [[0, h12(-16, 14)], [0.4, h12(-16, 14)], [0.52, h12(34, 14)], [0.9, h12(34, 14)], [1, h12(-16, 14)]])
        // o documento é conferido; depois, a digital
        em(cartao, em3(h12(-16, 14, 18), h12(8, -2, 22), entre(x, 0.06, 0.18))); mostra(cartao, k * morro(x, 0.03, 0.1, 0.42, 0.48))
        em(vale, h12(22, 2, 34)); carimba(vale, k, x, 0.3, 0.42)
        fala(gente[0], t, k * morro(x, 0.18, 0.22, 0.34, 0.4))
        em(dedo, h12(38, -2, 20 + 3 * morro(x, 0.52, 0.58, 0.6, 0.66))); mostra(dedo, k * morro(x, 0.52, 0.58, 0.88, 0.94))
        em(vale2, h12(50, 2, 34)); carimba(vale2, k, x, 0.7, 0.88)
        mao(gente[2], k * morro(x, 0.52, 0.57, 0.84, 0.9))
        pulsa(leitor, k * 0.14 * morro(x, 0.54, 0.58, 0.62, 0.7))
        for (let i = 14; i < 18; i++) respira(gente[i], i, t, k)
      },
    },
    {
      v: cena(i13, 0, -4, 24, 144, 108), g: quem(so(2, i13(-40, 12))),
      vida(k, t) {
        const x = ciclo(t, 9)
        const n = x * 9 - 0.4
        const i = Math.min(2, Math.max(0, Math.floor(n)))
        naCabine.digita([4, 9, 12][i], k * morro(n - i, 0.05, 0.2, 0.65, 0.9))
        troca(naCabine, k, x > 0.36 && x < 0.95 ? 'fim' : 'vota')
        mao(gente[2], k * morro(x, 0.03, 0.08, 0.34, 0.4))
        // o voto sai da urna e se mistura com os outros, todos iguais
        vai(voto, k * morro(x, 0.38, 0.43, 0.9, 0.97), x, i13(-20, -8, 24), i13(42, 2, 16), 0.4, 0.62, 22)
        const m = k * morro(x, 0.6, 0.66, 0.86, 0.94)
        guardados.forEach((o, g) => { const [dx, dy] = daqui([0, 0, 0])(5 * onda(t, 2.4, g / 8), 3 * onda(t, 3.1, g / 5)); o.position.x += m * dx; o.position.z += m * dy; o.position.y += m * (1 + onda(t, 1.7, g / 6)) * 1.4 })
        pulsa(guarda, k * 0.02 * morro(x, 0.6, 0.63, 0.65, 0.72))
      },
    },
    {
      v: cena(j14, 0, -6, 26, 148, 112), g: quem(so(0, j14(-22, 14)), so(1, j14(-52, 16)), [20, 22, (i) => j14(14 + i * 17, 18 + (i % 2) * 8)]),
      vida(k, t) {
        const x = ciclo(t, 10)
        const v = entre(x, 0.06, 0.38) * (1 - entre(x, 0.95, 0.99))
        chega(naParede, k, v, j14(-42, -12, 20), 14); some(naParede, k, 0.3 + 0.7 * v)
        passeia(gente[0], k, x, [[0, j14(-26, 14)], [0.12, j14(-26, 14)], [0.36, j14(-2, 8)], [0.7, j14(-2, 8)], [0.98, j14(-26, 14)], [1, j14(-26, 14)]])
        for (let i = 0; i < 3; i++) { ergue(20 + i, k * morro(x, 0.52 + i * 0.08, 0.57 + i * 0.08, 0.66 + i * 0.08, 0.72 + i * 0.08), t); fala(gente[20 + i], t, k * 0.5 * morro(x, 0.5, 0.55, 0.86, 0.92), i) }
        pulsa(urnaFim, k * 0.05 * morro(x, 0.01, 0.04, 0.07, 0.14))
      },
    },
    {
      v: cena(k15, 0, 0, 24, 152, 108), g: quem(so(1, k15(-6, 18)), [6, 7, (i) => k15(16 + i * 12, 34 + i * 3)]),
      vida(k, t) {
        const x = ciclo(t, 12) * 3
        const i = Math.floor(x)
        const y = x - i
        // a mídia sai da urna, o computador envia o arquivo assinado, e a soma cresce
        vai(midias[0], k * morro(y, 0.02, 0.08, 0.3, 0.36), y, k15(-56 + i * 4, deLonge[i] - 14, 16), k15(-10, -8, 22), 0.06, 0.3, 18, 1.3)
        vai(folhas[0], k * morro(y, 0.36, 0.42, 0.74, 0.8), y, k15(6, -6, 12), k15(42, -10, 18), 0.42, 0.62, 10, 0.75)
        const p = folhas[0].position
        em(vale, [p.x + 5, p.z + 5, p.y + 12]); mostra(vale, k * morro(y, 0.6, 0.66, 0.74, 0.8), 0.85)
        pulsa(urnasDaRede[i], k * 0.08 * morro(y, 0.01, 0.05, 0.08, 0.16)); pulsa(passa, k * 0.05 * morro(y, 0.3, 0.34, 0.38, 0.46)); pulsa(soma, k * 0.03 * morro(y, 0.68, 0.72, 0.76, 0.84))
        contas.forEach((o, n) => { const a0 = Math.floor(n / 3) + 0.74 + (n % 3) * 0.04; some(o, k, entre(x, a0, a0 + 0.06) * (1 - entre(x, 2.93, 2.99))) })
        for (const g of [6, 7]) fala(gente[g], t, k * 0.5, g)
      },
    },
    {
      v: cena(l16, 0, -4, 28, 148, 112), g: quem([20, 24, (i) => l16(-46 + i * 22, 24 + (i % 2) * 8)]),
      vida(k, t) {
        const x = ciclo(t, 9)
        const p = l16(-36, 12, 16)
        em(papelNaMao, [p[0], p[1], p[2] + onda(t, 3)]); mostra(papelNaMao, k * morro(x, 0.02, 0.1, 0.92, 0.98), 0.66)
        // o arquivo desce do site para o celular, e o papel é igual
        vai(folhas[0], k * morro(x, 0.1, 0.16, 0.3, 0.36), x, l16(4, -18, 32), l16(38, 12, 16), 0.12, 0.32, 6, 0.7)
        em(fone, l16(38, 12, 16)); mostra(fone, k * morro(x, 0.3, 0.36, 0.92, 0.98), 1.25)
        em(vale, l16(-26, 16, 34)); carimba(vale, k, x, 0.6, 0.88)
        em(vale2, l16(48, 16, 34)); carimba(vale2, k, x, 0.64, 0.88)
        comemora(20, 24, k, x, 0.68, t, 0.86)
        pulsa(site, k * 0.02 * morro(x, 0.04, 0.08, 0.1, 0.18))
      },
    },
    {
      v: cena(m17, 0, 0, 20, 160, 110), g: quem([6, 13, (i) => { const w = Math.PI * (0.02 + i * 0.137); return m17(Math.cos(w) * 64, 4 + Math.sin(w) * 44, 1) }]),
      vida(k, t) {
        const x = ciclo(t, 10)
        voltas.forEach((o, i) => salta(o, k * morro(x, 0.08 + i * 0.1, 0.14 + i * 0.1, 0.2 + i * 0.1, 0.32 + i * 0.1), 4))
        for (let i = 0; i < 8; i++) ergue(6 + i, k * vez(t, 8, 1.25, i), t)
        flutua(protegida, t, k, 0.8)
      },
    },
    {
      v: cena(m17, -2, 0, 24, 174, 112), g: [],
      vida(k, t) {
        const v = [0, 1, 2].map((i) => vez(t, 3, 2.8, i))
        provas.forEach((o, i) => { pulsa(o, k * v[i] * 0.1); salta(o, k * v[i], 2) })
        em(vale, m17(-38, 8, 26)); mostra(vale, k, 1.1 + 0.2 * v[0])
        em(naoVale, m17(9, 8, 16)); mostra(naoVale, k, 1.1 + 0.2 * v[1])
        em(lacres[0], m17(48, 14, 9)); mostra(lacres[0], k, 1.7 + 0.4 * v[2])
      },
    },
    {
      v: cena(m17, 0, -4, 28, 150, 108), g: quem([20, 21, (i) => m17(-8 + i * 15, 16 + i * 6)]),
      vida(k, t) {
        doisPapeis.forEach((o, i) => { const v = k * vez(t, 2, 3.2, i); pulsa(o, v * 0.06); salta(o, v, 3) })
        const p = em3(m17(-36, 2, 30), m17(36, 2, 30), morro(ciclo(t, 6.4), 0.42, 0.52, 0.92, 1))
        em(lupa, [p[0] + 3 * onda(t, 1.9), p[1], p[2] + 3 * onda(t, 2.6)]); mostra(lupa, k, 1.15)
      },
    },
    {
      v: cena(m17, 0, -2, 28, 146, 106), g: quem([20, 23, (i) => m17(14 + i * 14, 18 + (i % 2) * 7)]),
      vida(k, t) {
        const x = ciclo(t, 9)
        // primeiro confere, depois publica
        const kf = k * morro(x, 0.03, 0.08, 0.74, 0.8)
        if (x < 0.5) vai(folhas[0], kf, x, m17(-66, 26, 4), m17(-34, 10, 14), 0.06, 0.2, 10)
        else vai(folhas[0], kf, x, m17(-34, 10, 14), m17(36, -4, 24), 0.52, 0.74, 18)
        const p = folhas[0].position
        examina(k * morro(x, 0.2, 0.26, 0.38, 0.43), m17, -32, 16, 34, x * 2.4, 6, 1)
        em(vale, [p.x + 6, p.z + 6, p.y + 14]); mostra(vale, k * morro(x, 0.42, 0.48, 0.74, 0.8))
        pulsa(checa, k * 0.04 * morro(x, 0.38, 0.42, 0.44, 0.52)); pulsa(publica, k * 0.06 * morro(x, 0.74, 0.78, 0.8, 0.88))
        comemora(20, 23, k, x, 0.78, t)
      },
    },
    {
      v: cena(n21, 0, 0, 24, 148, 108), g: quem(so(0, n21(-24, 14)), [6, 9, (i) => n21(-62 + i * 13 + (i > 1 ? 44 : 0), 30 + (i % 2) * 7)], [20, 22, (i) => n21([-60, -2, 14][i], -26)]),
      vida(k, t) {
        const x = ciclo(t, 11)
        // cada voto de papel é digitado na urna; no fim, as duas contas são comparadas
        cedulas.forEach((o, i) => { const a0 = 0.05 + (3 - i) * 0.12; const v = 1 - entre(x, a0, a0 + 0.07) * (1 - entre(x, 0.95, 0.99)); chega(o, k, v, n21(-4, 6, 24), 6); some(o, k, 1 - morro(x, a0 + 0.09, a0 + 0.12, 0.95, 0.99)) })
        digita(testada, k * morro(x, 0.08, 0.13, 0.5, 0.55), t, 0.66)
        mao(gente[0], k * morro(x, 0.05, 0.1, 0.52, 0.58))
        some(resultado, k, morro(x, 0.56, 0.64, 0.95, 0.99))
        troca(testada, k, x > 0.54 && x < 0.95 ? 'fim' : 'vota')
        em(vale, n21(58, -4, 38)); carimba(vale, k, x, 0.74, 0.92, 1.1)
        comemora(6, 9, k, x, 0.76, t)
      },
    },
    {
      ...noAtaque,
      vida(k, t) {
        const x = ciclo(t, 8)
        examina(k * morro(x, 0.03, 0.1, 0.46, 0.52), d8, 0, 4, 35, x * 2, 13, 1.2)
        em(alerta, d8(8, -4, 34)); mostra(alerta, k * morro(x, 0.44, 0.5, 0.9, 0.97) * (1 + 0.06 * onda(t, 1.2)), 1.15)
        comemora(14, 17, k, x, 0.5, t, 0.84)
        for (const g of [6, 7]) fala(gente[g], t, k * morro(x, 0.52, 0.58, 0.88, 0.95), g)
      },
    },
    {
      v: olha(b, -4, -8, 35, 158, 138), g: quem([20, 23, (i) => b(-58 + i * 36, 34 + (i % 2) * 6)]), q: 'q5',
      vida(k, t, s) {
        const c = certo(s, 'q5')
        em(duvida, b(30, -22, 48)); flutua(duvida, t, k, 1.6); mostra(duvida, k * (1 - c), 1.3)
        pulsa(rede, k * 0.05 * onda(t, 2.4)); some(rede, k, 1 - 0.25 * c)
        pulsa(barrada, k * 0.04 * onda(t, 2.1))
        troca(grande, k, c > 0.5 ? 'certo' : 'vota')
        for (let g = 20; g < 24; g++) respira(gente[g], g, t, k)
      },
    },
    {
      ...noBoletim, g: quem(so(0, o24(-54, 16)), so(1, o24(-38, 22)), so(2, o24(-14, 20))),
      vida(k, t) {
        const x = ciclo(t, 10)
        // a última pessoa vai embora, e a urna imprime
        passeia(gente[2], k, x, [[0, o24(-24, 12)], [0.08, o24(-24, 12)], [0.3, o24(50, 34)], [0.97, o24(50, 34)], [1, o24(-24, 12)]])
        some(gente[2], k, 1 - morro(x, 0.24, 0.3, 0.98, 1))
        troca(urnaDoFim, k, x > 0.26 && x < 0.95 ? 'fim' : 'vota')
        const v = entre(x, 0.36, 0.6) * (1 - entre(x, 0.95, 0.99))
        chega(boletim, k, v, o24(-48, -12, 20), 12); some(boletim, k, (0.2 + 0.8 * v) * morro(x, 0.32, 0.36, 0.97, 1))
        comemora(0, 1, k, x, 0.7, t)
      },
    },
    {
      ...noBoletim,
      vida(k, t) {
        troca(urnaDoFim, k, 'fim')
        const x = ciclo(t, 9)
        ;[0, 1, 6].forEach((g, i) => {
          mao(gente[g], k * morro(x, 0.04 + i * 0.1, 0.08 + i * 0.1, 0.14 + i * 0.1, 0.2 + i * 0.1))
          em(rabiscos[i], o24(i ? 27.5 : -3.5, -15, [10, 14, 7][i])); mostra(rabiscos[i], k * morro(x, 0.1 + i * 0.1, 0.15 + i * 0.1, 0.92, 0.97), 0.66)
        })
        comemora(7, 8, k, x, 0.5, t, 0.84)
        for (const g of [6, 7, 8]) fala(gente[g], t, k * 0.6 * morro(x, 0.5, 0.56, 0.84, 0.92), g)
      },
    },
    {
      ...noBoletim,
      vida(k, t) {
        troca(urnaDoFim, k, 'fim')
        const x = ciclo(t, 10) * 5
        const i = Math.floor(x)
        const p = o24(12, -16)
        const alto = (n: number) => 6 + 62 * (1 - (172 + n * 94) / 853) - 4.2
        em(foco, [p[0], p[1], mistura(alto(i), alto(Math.min(4, i + 1)), entre(x - i, 0.8, 1))]); mostra(foco, k * entre(x, 0, 0.15) * (1 - entre(x, 4.85, 5)))
        for (const g of [6, 7, 8]) fala(gente[g], t, k * vez(t, 3, 2, g - 6), g)
      },
    },
    {
      ...noBoletim, g: quem(so(0, o24(-54, 16)), so(1, o24(-38, 22)), so(6, o24(36, 26))),
      vida(k, t) {
        troca(urnaDoFim, k, 'fim')
        const x = ciclo(t, 8)
        em(feixe, o24(12, -14, 5)); mostra(feixe, k * morro(x, 0.05, 0.12, 0.84, 0.92) * (1 + 0.06 * onda(t, 1.1)), 0.86)
        vai(folhas[0], k * morro(x, 0.14, 0.2, 0.36, 0.42), x, o24(12, -14, 12), o24(52, 12, 16), 0.18, 0.4, 6, 0.6)
        some(noFone, k, 0.72 + 0.28 * morro(x, 0.36, 0.46, 0.92, 0.99))
        em(vale, o24(58, 18, 34)); carimba(vale, k, x, 0.52, 0.88)
        mao(gente[6], k * morro(x, 0.04, 0.1, 0.84, 0.92))
      },
    },
    {
      v: cena(p28, 0, -2, 28, 152, 116), g: [],
      vida(k, t) {
        const x = ciclo(t, 9)
        const p = em3(p28(-32, 0, 34), p28(44, 0, 40), morro(x, 0.26, 0.4, 0.94, 1))
        em(lupa, [p[0], p[1], p[2] + 1.4 * onda(t, 1.9)]); mostra(lupa, k * morro(x, 0.03, 0.09, 0.56, 0.62), 1.25)
        em(alerta, p28(2, 4, 34)); mostra(alerta, k * morro(x, 0.6, 0.66, 0.92, 0.98) * (1 + 0.06 * onda(t, 1.2)), 1.1)
        pulsa(comparado, k * 0.03 * morro(x, 0.06, 0.12, 0.2, 0.28)); pulsa(publicado, k * 0.03 * morro(x, 0.4, 0.46, 0.52, 0.6))
      },
    },
    {
      v: cena(q29, 0, 0, 26, 142, 108), g: quem(so(2, q29(-32, 14)), [20, 22, (i) => q29(30 + i * 14, 8 + (i % 2) * 9)]),
      vida(k, t) {
        const x = ciclo(t, 8)
        digita(comPapel, k * morro(x, 0.03, 0.06, 0.3, 0.34), t, 0.6)
        troca(comPapel, k, x > 0.34 && x < 0.95 ? 'fim' : 'vota')
        mao(gente[2], k * morro(x, 0.03, 0.08, 0.3, 0.36))
        // o papel sobe atrás do vidro e fica guardado
        tira.position.y += k * (-10 * (1 - entre(x, 0.34, 0.5)) - 12 * entre(x, 0.8, 0.92)); some(tira, k, morro(x, 0.34, 0.44, 0.86, 0.94))
        em(lupa, q29(12, 2, 32)); mostra(lupa, k * morro(x, 0.52, 0.58, 0.74, 0.8))
        pulsa(visor, k * 0.03 * morro(x, 0.5, 0.54, 0.56, 0.64))
        for (let i = 0; i < 3; i++) fala(gente[20 + i], t, k * 0.5 * vez(t, 3, 1.6, i), i)
      },
    },
    {
      v: cena(q29, 0, 0, 26, 142, 108), g: quem(so(2, q29(-32, 14))),
      vida(k, t) {
        const x = ciclo(t, 9)
        digita(comPapel, k * morro(x, 0.03, 0.06, 0.8, 0.84), t, 0.6)
        digitais.forEach((o, i) => { const a0 = 0.06 + i * 0.13; chega(o, k, entre(x, a0, a0 + 0.13), q29(-24, -6, 24), 18); some(o, k, morro(x, a0, a0 + 0.04, 0.95, 0.99)) })
        mao(gente[2], k * 0.8 * morro(x, 0.03, 0.08, 0.8, 0.88))
      },
    },
    leis(0), leis(1),
    {
      v: cena(r31, -2, 8, 22, 180, 122), g: quem([3, 5, (i) => r31(28 + i * 16, 16 + (i % 2) * 6)]),
      vida(k, t) {
        flutua(segredo, t, k, 1.2)
        pulsa(segredo, k * 0.06 * Math.max(0, onda(t, 2.6)))
        for (let i = 0; i < 3; i++) { const v = k * vez(t, 3, 2, i); fala(gente[3 + i], t, v, i); ergue(3 + i, v, t) }
      },
    },
    {
      ...naCamara,
      vida(k, t) {
        const x = ciclo(t, 9)
        ;[sim, nao].forEach((l, j) => l.forEach((m, i) => { const a0 = (j ? 0.38 : 0.03) + i * 0.05; some(m, k, morro(x, a0, a0 + 0.05, 0.95, 0.99)) }))
        juntos.forEach((o) => pulsa(o, k * 0.08 * Math.max(0, onda(t, 3.2))))
        contou.forEach((o, i) => pulsa(o, k * 0.13 * morro(x, i ? 0.68 : 0.32, i ? 0.72 : 0.36, i ? 0.78 : 0.4, i ? 0.86 : 0.48)))
      },
    },
    {
      ...naCamara,
      vida(k, t) {
        const x = ciclo(t, 9)
        sim.forEach((m, i) => salta(m, k * morro(x, 0.05 + i * 0.03, 0.09 + i * 0.03, 0.12 + i * 0.03, 0.18 + i * 0.03), 4))
        faltam.forEach((m, i) => salta(m, k * morro(x, 0.34 + i * 0.05, 0.4 + i * 0.05, 0.5 + i * 0.05, 0.6 + i * 0.05), 7))
        pulsa(precisava, k * 0.1 * morro(x, 0.5, 0.58, 0.66, 0.76))
      },
    },
    {
      v: cena(r31, -2, 3, 25, 176, 118), g: quem([3, 5, (i) => r31(30 + i * 15, 16 + (i % 2) * 6)], [6, 8, (i) => r31(-60 + i * 15, 16 + (i % 2) * 6)]),
      vida(k, t) {
        const x = ciclo(t, 9)
        vai(folhas[0], k * morro(x, 0.04, 0.1, 0.92, 0.99), x, r31(-44, 14, 18), r31(-4, 16, 12), 0.24, 0.42, 14, 0.9)
        maos(6, 8, k, x, 0.04, 0.22)
        const p = em3(r31(4, 22, 26), r31(6, 12, 44), morro(x, 0.6, 0.7, 0.82, 0.9))
        em(lupa, [p[0] + 3 * onda(t, 1.8), p[1], p[2]]); mostra(lupa, k * morro(x, 0.44, 0.5, 0.88, 0.95))
        for (let i = 0; i < 3; i++) fala(gente[3 + i], t, k * morro(x, 0.46, 0.52, 0.84, 0.9), i)
        pulsa(regra, k * 0.04 * morro(x, 0.66, 0.7, 0.74, 0.82))
      },
    },
    {
      ...naCamara, q: 'q9',
      vida(k, t, s) {
        const c = certo(s, 'q9')
        em(duvida, [sx, sy, 20]); flutua(duvida, t, k, 1.6); mostra(duvida, k * (1 - c), 1.4)
        sim.forEach((m, i) => salta(m, k * 0.8 * Math.max(0, onda(t, 3.2, i / 6)), 2))
        faltam.forEach((m, i) => salta(m, k * c * Math.max(0, onda(t, 2.6, i / 4)), 4))
      },
    },
    {
      ...naEntrada, maos: () => true,
      vida(k, t) {
        umDeCada(k, t)
        ;[vale, vale2, vale3].forEach((o, i) => { em(o, a(tres[i] + 12, 10, 26)); mostra(o, k * (1 + 0.08 * onda(t, 2.6, i / 3))) })
        for (const g of [6, 7, 2, 0, 20, 21]) ergue(g, k, t)
      },
    },
  ], pisos)
}
