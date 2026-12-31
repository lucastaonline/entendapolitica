import { carrega } from '@/lib/dados'
import { arcos, certo, cruz, elenco, enche, ergue as ergueMao, leva, olha, reparte, so, some, votoCai, type La, type Trecho } from '../ajudas'
import { balao, em3, folhaDeFrente, interroga, livroDeFrente, numero, quadroPlano, deFrente, selo, visto, type C2 } from '../cartazes'
import * as Cidade from '../cidade3d'
import { entre, mistura, type Ponto } from '../linha'
import { multidao } from '../multidao'
import { encheMapa, noMapa, type Malha } from '../pais3d'
import type { Montador } from '../palco3d'
import { balancaBandeira, bandeiraDoPartido } from '../partidos3d'
import { anel, cartaz, em, Forma, grupo, ROUPAS, T3 } from '../pecas3d'
import * as Poder from '../poderes3d'
import { carimba, chegaEFica, daqui, mostra, roteiro, salta, type Momento } from '../roteiro'
import * as S from '../servicos3d'
import { ciclo, fala, flutua, mao, morro, onda, passeia, pulsa, vez } from '../vivo'

// Parte 5: o Congresso por dentro. Uma volta por salas redondas, ligadas por passarelas.
// O piso da Câmara é sempre areia e o do Senado é sempre lilás claro.
const PASSO = 240
const lugar = (n: number): Ponto => { const r = Math.floor(n / 5); const c = r % 2 ? 4 - (n % 5) : n % 5; return [c * PASSO, r * PASSO, 0] }
const [CASA, POVO, MAPAS, QUATRO, ESTADOS, OITO, ESCOLA, REVISA, COMISSOES, CCJ, CHEFES, PAUTA, JUNTAS, FALTA, PERGUNTA, DINHEIRO, CPI, APROVA, IMPEDE, RUA, BANCADA, FRENTE, LADOS, LIDER] = Array.from({ length: 24 }, (_, i) => i)
const GRANDES: Record<number, number> = { [CASA]: 108, [ESCOLA]: 112, [REVISA]: 104, [RUA]: 122 }
const CAMARA = '#f3dfae'
const SENADO = '#ddd3f2'
const QUADRO = Math.PI / 4

const N = 30
const quem = elenco(N)
/** Lista numerada, em pé. */
const lista = () => { const g = quadroPlano(34, 38, (c) => { c.fillStyle = '#ffffff'; c.fillRect(0, 0, 512, 580); c.strokeStyle = '#33538a'; c.lineWidth = 20; c.strokeRect(10, 10, 492, 552) }); g.position.y = 19; g.castShadow = true; return deFrente(g, 0.3) }
const fecha = (c: C2, x: number, y: number, r: number) => { c.strokeStyle = '#33538a'; c.lineWidth = 24; c.beginPath(); c.moveTo(x - r, y - r); c.lineTo(x + r, y + r); c.moveTo(x + r, y - r); c.lineTo(x - r, y + r); c.stroke() }

export const monta: Montador = ({ en }) => {
  const tx = (pt: string, ing: string) => (en ? ing : pt)
  // 0 preside a Câmara, 1 preside o Senado, 2 e 29 presidem o país, 3 toga, 4 ministro, 5 a 13 deputados, 14 a 22 senadores
  const { gente, tem, solto, soltos, arvores, pronta } = roteiro(N, { 0: T3.tijolo, 1: T3.azul, 2: T3.marinho, 3: Poder.TOGA, 4: T3.madeira, 29: '#6d5aa8' })
  Poder.poeFaixa(gente[2])
  Poder.poeFaixa(gente[29])
  Poder.poeGola(gente[3])
  const ergue = (g: number, v: number, t: number) => ergueMao(gente, g, v, t)
  const L = Array.from({ length: 24 }, (_, i) => daqui(lugar(i)))

  // salas e passarelas
  const pisos = L.map((_, i) => { const r = GRANDES[i] ?? 86; return tem(new Forma().cil(0, 0, -3, r, 3, T3.laje, r, 56).cil(0, 0, -9, r, 6, T3.laje2, r, 56).chao(), lugar(i)) })
  for (let i = 0; i < 23; i++) {
    const [a, b] = [lugar(i), lugar(i + 1)]
    const deitada = a[1] === b[1]
    const [w, d] = deitada ? [PASSO, 26] : [26, PASSO]
    pisos.push(tem(new Forma().bloco(-w / 2, -d / 2, -3.4, w, d, 3, T3.calcada).bloco(-w / 2, -d / 2, -8.4, w, d, 5, T3.laje2).chao(), em3(a, b, 0.5)))
  }
  arvores(L.flatMap((l, i) => { const r = (GRANDES[i] ?? 86) - 8; return [-1, 1].map((q, j) => { const [x, y] = l(q * r * 0.94, -r * 0.3); return [x, y, 0.9 + ((i + j) % 3) * 0.14] as const }) }))

  const placa = (texto: string, largura: number, p: Ponto, m: number, ate = m) => tem(Poder.placa(texto, largura), p, [[m, ate]])
  const tapete = (p: Ponto, r: number, cor: string) => tem(new Forma().cil(0, 0, 0, r, 1.1, cor, r, 56).peca(false), p)
  const degrau = (p: Ponto, h = 6, r = 9) => tem(Poder.pedestal(h, r).peca(), p)
  const mesa = (p: Ponto, w: number, h = 7) => tem(Poder.bancada(w, h).peca(), p, [[-9]], { gira: QUADRO })
  const cadeira = (p: Ponto, cor: string = T3.azul, tam = 1.15) => tem(Poder.cadeira3d(cor).peca(), p, [[-9]], { tam, gira: QUADRO })
  const papel = (p: Ponto, m: number, ate = m, tam = 1) => tem(folhaDeFrente(), p, [[m, ate]], { tam })
  const vale = solto(cartaz(15, (c) => selo(c, '#3d8b4d', true)))
  const vale2 = solto(cartaz(15, (c) => selo(c, '#3d8b4d', true)))
  const lupa = Poder.lupa3d().peca()
  lupa.rotation.y = QUADRO
  solto(lupa)
  const folhas = [0, 1, 2].map(() => solto(folhaDeFrente()))
  const votos = soltos(Cidade.cedula().peca(), 5)
  const moedas = soltos(Cidade.moeda().peca(), 6)
  const raio = daqui([0, 0, 0])

  // 0 e 1: o prédio
  const a = L[CASA]
  tem(new Forma().cil(0, 0, 0, 96, 0.8, T3.grama, 96, 56).peca(false), lugar(CASA))
  tem(Poder.congresso3d().peca(), a(0, -26), [[-9]], { tam: 1.5 })
  const nomes = [placa(tx('Senado', 'Senate'), 42, a(-42, 24, 16), 1), placa(tx('Câmara', 'Chamber'), 42, a(36, 40, 16), 1)]

  // 2 e 17: a Câmara cheia, uma cadeira para cada um dos 513
  const b = L[POVO]
  const [bx, by] = b(0, 8)
  tapete([bx, by, 0], 76, CAMARA)
  const raios = Array.from({ length: 11 }, (_, i) => 25 + i * 4.4)
  const filas = reparte(513, raios)
  const camara = multidao(arcos(filas, (i) => raios[i]), 0.36, 6).map((m) => tem(m, [bx, by, 1.1]))
  tem(Cidade.tribuna().peca(), [bx, by, 1.1], [[-9]], { tam: 0.8 })
  placa(tx('513 deputados', '513 deputies'), 58, [bx, by, 34], 2)
  const recado = solto(cartaz(16, (c) => { balao(c); c.fillStyle = '#33538a'; for (const x of [92, 128, 164]) { c.beginPath(); c.arc(x, 98, 13, 0, 7); c.fill() } }))
  const painel = tem(cartaz(64, (c) => { c.fillStyle = '#1c335a'; c.beginPath(); c.roundRect(4, 4, 248, 120, 18); c.fill(); for (let i = 0; i < 48; i++) { c.fillStyle = '#7f93b8'; c.beginPath(); c.arc(26 + (i % 12) * 18.6, 28 + Math.floor(i / 12) * 23, 6.4, 0, 7); c.fill() } }, 0.5), b(0, -58, 26), [[16, 16]])
  const aceso = tem(cartaz(64, (c) => { for (let i = 0; i < 48; i++) { c.fillStyle = '#ffd968'; c.beginPath(); c.arc(26 + (i % 12) * 18.6, 28 + Math.floor(i / 12) * 23, 6.8, 0, 7); c.fill() } }, 0.5), b(0, -57.5, 26), [[16, 16]])

  // 3, 6 e 38: um estado com mais gente e um com menos
  const c3 = L[MAPAS]
  const [sp, ac] = [c3(-30, -4), c3(44, 6)]
  const [formaSp, formaAc] = [tem(grupo(), sp), tem(grupo(), ac)]
  const [genteSp, genteAc] = [0, 0].map((_, i) => [0, 1, 2, 3, 4].map(() => tem(grupo(), i ? [ac[0], ac[1], 5] : [sp[0], sp[1], 5], [[3, 3]])))
  void carrega<Malha>('mapa-brasil.json').then((m) => {
    for (const [uf, g, levas, quantos, k] of [['SP', formaSp, genteSp, 70, 0.62], ['AC', formaAc, genteAc, 8, 0.36]] as const) {
      const e = m.ufs[uf]
      if (!e) continue
      encheMapa({ ufs: { [uf]: e } }, { [uf]: g }, noMapa([0, 0, 0], k), 5)
      const v = e.d.replace(/[A-Za-z]/g, ' ').trim().split(/\s+/).map(Number)
      const borda = Array.from({ length: Math.floor(v.length / 2) }, (_, i) => [v[i * 2], v[i * 2 + 1]])
      const dentro = (x: number, y: number) => borda.reduce((s, [x1, y1], i) => { const [x2, y2] = borda[(i + 1) % borda.length]; return y1 > y !== y2 > y && x < ((x2 - x1) * (y - y1)) / (y2 - y1) + x1 ? !s : s }, false)
      const folga = 2.4 / k
      const passo = 4.4 / k
      const pontos: [number, number][] = []
      for (let i = -14; i <= 14; i++) for (let j = -9; j <= 9; j++) { const [x, y] = [e.x + (i + (j % 2 ? 0.5 : 0)) * passo, e.y + j * passo * 0.8]; if ([[0, 0], [folga, 0], [-folga, 0], [0, folga * 0.6], [0, -folga * 0.6]].every(([p, q]) => dentro(x + p, y + q))) pontos.push([x - e.x, y - e.y]) }
      pontos.sort((p, q) => Math.hypot(p[0], p[1] * 1.4) - Math.hypot(q[0], q[1] * 1.4))
      const no = pontos.slice(0, quantos).map(([x, y]) => raio(x * k, y * k * 1.4))
      levas.forEach((l, i) => { const meus = no.filter((_, j) => Math.floor((j * levas.length) / no.length) === i); if (meus.length) l.add(...multidao(meus, 0.42, Math.min(3, meus.length), [ROUPAS[i], ROUPAS[(i + 2) % 7], ROUPAS[(i + 4) % 7]])) })
    }
  }, () => {})
  tem(Poder.placa(tx('São Paulo: 70', 'São Paulo: 70'), 52), c3(-30, 38), [[3, 3]])
  tem(Poder.placa(tx('Acre: 8', 'Acre: 8'), 34), c3(44, 38), [[3, 3]])
  const umaRegra = [0, 1].map((i) => tem(Poder.placa(['São Paulo: 3', 'Acre: 3'][i], [48, 34][i]), i ? c3(44, 38) : c3(-30, 38), [[6, 6], [37, 37]], { quando: (T, s) => (T > 30 ? certo(s, 'q9') : 1) }))
  const predios = [[-58, -26, 26], [-46, -34, 34], [-32, -36, 24], [-16, -34, 30], [-4, -28, 22]].map(([d, f, h], i) => { const o = new Forma().bloco(-5, -5, 0, 10, 10, h, [T3.areia, T3.azul, T3.branco, T3.lilas, T3.areia][i]); for (let z = 5; z < h - 4; z += 6) o.bloco(-3.6, 5, z, 7.2, 0.6, 3, T3.vidro); return tem(o.peca(), c3(d, f - 6)) })
  tem(S.casa3d().peca(), c3(40, -26), [[-9]], { tam: 0.7 })
  tem(S.casa3d(T3.branco, T3.azul).peca(), c3(58, -20), [[-9]], { tam: 0.7 })
  const pergunta = tem(cartaz(30, (c) => { balao(c); interroga(c) }), (T) => (T > 37.5 ? L[REVISA](0, -4, 22) : c3(4, 0, 20)), [[37, 38]], { quando: (T, s) => 1 - certo(s, T > 37.5 ? 'q10' : 'q9') })

  // 4: quatro anos, e todos trocam de uma vez
  const d4 = L[QUATRO]
  tapete(d4(0, 0), 74, CAMARA)
  const cinco = [-48, -24, 0, 24, 48] as const
  for (const d of cinco) cadeira(d4(d, -8, 1), T3.madeira)
  const anos4 = [1, 2, 3, 4].map((n) => tem(numero(n), d4(-45 + n * 18, 36, 1), [[4, 4]], { tam: 0.8, gira: QUADRO }))

  // 5: o Senado, com 27 trios
  const e5 = L[ESTADOS]
  const [ex, ey] = e5(0, 8)
  tapete([ex, ey, 0], 76, SENADO)
  const trios = arcos([7, 9, 11], (i) => 34 + i * 14).map(([x, y], i) => tem(multidao([0, 1, 2].map((n) => { const [p, q] = raio((n - 1) * 5.6, n === 1 ? -2 : 1.6); return [p, q, 0] as Ponto }), 0.6, 1, [ROUPAS[(i * 3) % 7]])[0], [ex + x, ey + y, 1.1]))
  tem(Cidade.tribuna().peca(), [ex, ey, 1.1], [[-9]], { tam: 0.8 })
  placa(tx('81 senadores', '81 senators'), 54, [ex, ey, 34], 5)
  const deTres = placa(tx('3 por estado', '3 per state'), 46, e5(0, 42, 4), 5)

  // 7: oito anos, e troca uma parte de cada vez
  const f7 = L[OITO]
  tapete(f7(0, 0), 76, SENADO)
  const tres = [-28, 0, 28] as const
  for (const d of tres) cadeira(f7(d, -10, 1), T3.azul, 1.3)
  const anos8 = Array.from({ length: 8 }, (_, i) => tem(numero(i + 1), f7(-59 + i * 16.4, 34, 1), [[7, 7]], { tam: 0.74, gira: QUADRO }))
  const quando = [tx('2026: entram 2', '2026: 2 come in'), tx('Na seguinte: entra 1', 'Next one: 1 comes in')].map((n, i) => solto(Poder.placa(n, i ? 66 : 56)))

  // 8 a 11: a regra do recreio
  const g8 = L[ESCOLA]
  tem(Cidade.escola().peca(), g8(0, -58), [[-9]], { tam: 1.05 })
  tapete(g8(-46, 18), 42, CAMARA)
  tapete(g8(48, 18), 40, SENADO)
  tem(Cidade.mesa().peca(), g8(48, 16, 1), [[-9]], { tam: 1.1 })
  tem(Cidade.urna().peca(), g8(-38, 30, 1), [[-9]], { tam: 0.6 })
  const mural = tem(S.quadroNegro().peca(), g8(0, -8), [[-9]], { tam: 1.3, gira: QUADRO })
  const turmas = [[14, -74], [5, -20]].map(([n, d], i) => multidao(Array.from({ length: n }, (_, j) => raio((j % 5) * 7 + (Math.floor(j / 5) % 2) * 3, Math.floor(j / 5) * -8)), 0.56, 3).map((m) => tem(m, g8(d, i ? -14 : -10), [[9, 9]])))
  placa(tx('Turma maior', 'Bigger class'), 38, g8(-60, 42), 9)
  placa(tx('Turma menor', 'Smaller class'), 40, g8(-16, 42), 9)
  placa(tx('Conselho', 'Council'), 34, g8(48, 48), 10, 11)
  const daTurma = placa(tx('Representantes', 'Representatives'), 46, g8(-46, 48), 11)
  const bolaDoRecreio = tem(Cidade.bola().peca(), g8(26, 34), [[8, 8]], { tam: 1.2 })
  const lapis = solto(new Forma().cil(0, 0, 3, 1.1, 12, T3.ouro, 1.1, 8).cil(0, 0, 0, 0.1, 3, T3.madeira, 1.1, 8).cil(0, 0, 15, 1.1, 2, T3.tijolo, 1.1, 8).peca())
  const marca = solto(cartaz(8, (c) => { c.fillStyle = '#c2492c'; c.beginPath(); c.arc(128, 128, 90, 0, 7); c.fill(); c.fillStyle = '#fff'; c.fillRect(78, 112, 100, 32) }))

  // 12 e 39: uma Casa revisa a outra
  const h = L[REVISA]
  const salas = [-46, 46].map((d, i) => { const [x, y] = h(d, 4); tapete([x, y, 0], 42, i ? SENADO : CAMARA); return multidao(arcos(i ? [5, 7, 9] : [9, 12, 15, 18], (j) => (i ? 18 + j * 9 : 16 + j * 6.4)), i ? 0.62 : 0.46, 3).map((m) => tem(m, [x, y, 1.1])) })
  placa(tx('Câmara', 'Chamber'), 38, h(-46, 44), 12)
  placa(tx('Senado', 'Senate'), 38, h(46, 44), 12)
  const nomesQ = [tx('Câmara', 'Chamber'), tx('Senado', 'Senate')].map((n, i) => tem(Poder.placa(n, 38), h(i ? 46 : -46, 44), [[38, 38]]))

  // 13, 15 e 18: as comissões
  const i13 = L[COMISSOES]
  const mesas = [-48, 0, 48] as const
  for (const d of mesas) tem(Cidade.mesa().peca(), i13(d, 16), [[-9]], { tam: 0.86 })
  const [px, py] = i13(0, -44)
  tapete([px, py, 0], 40, CAMARA)
  const plenario = multidao(arcos([11, 14, 17, 20], (i) => 16 + i * 6.4), 0.42, 4).map((m) => tem(m, [px, py, 1.1], [[13, 14], [17, 17]]))
  const temas = [cruz(), S.capelo(), Cidade.bola()].map((o, i) => tem(o.peca(), i13(mesas[i], 16, 9), [[14, 14]], { tam: [0.8, 0.85, 1.7][i], gira: i === 1 ? 0.3 : QUADRO }))
  ;[tx('Saúde', 'Health'), tx('Educação', 'Education'), tx('Esporte', 'Sports')].forEach((n, i) => placa(n, 32, i13(mesas[i], 46), 14))
  placa(tx('Comissões', 'Committees'), 42, i13(0, 46), 13)
  placa(tx('Plenário', 'Plenary'), 34, i13(0, -44, 14), 13)
  tem(Poder.placa(tx('Sem ir ao Plenário', 'Without going to the Plenary'), 60), i13(0, -44, 14), [[17, 17]])

  // 16: a CCJ
  const j15 = L[CCJ]
  tem(livroDeFrente(en), j15(-36, -8), [[-9]], { tam: 0.86 })
  mesa(j15(28, 0), 58)
  const projeto = papel(j15(28, 1, 8.4), 15, 15, 0.8)
  placa('CCJ', 26, j15(28, 22), 15)

  // 19: cada Casa escolhe quem preside
  const k18 = L[CHEFES]
  ;[-40, 40].forEach((d, i) => { tapete(k18(d, 6), 37, i ? SENADO : CAMARA); degrau(k18(d, -14, 1), 9, 10) })
  placa(tx('Câmara', 'Chamber'), 36, k18(-40, 42), 18)
  placa(tx('Senado', 'Senate'), 36, k18(40, 42), 18)
  const doisAnos = [-40, 40].map((d) => tem(Poder.placa(tx('2 anos', '2 years'), 30, T3.branco, '#1c335a'), k18(d, -14, 32), [[18, 18]]))

  // 20: a pauta
  const l19 = L[PAUTA]
  tapete(l19(0, 0), 74, CAMARA)
  degrau(l19(-42, 8, 1), 8, 10)
  tem(lista(), l19(16, -8, 1), [[-9]], { tam: 1.35 })
  const ordem = [1, 2, 3].map((n, i) => tem(numero(n), l19(5, -4 + i * 1.5, 41 - i * 14), [[19, 19]], { tam: 0.5, gira: QUADRO }))
  for (const o of ordem) o.children.forEach((q) => { q.rotation.x += Math.PI / 2 - 0.3 })
  placa(tx('Pauta', 'Agenda'), 30, l19(16, -10, 56), 19)

  // 21: as duas Casas juntas
  const m20 = L[JUNTAS]
  const metades = [-1, 1].map((q) => tem(new Forma().bloco(-27, -38, 0, 54, 76, 1.1, q < 0 ? CAMARA : SENADO).peca(false), m20(q * 27, 2), [[-9]], { gira: QUADRO }))
  tem(Cidade.tribuna().peca(), m20(0, -22, 1), [[-9]], { tam: 0.95 })
  placa(tx('Presidente do Senado', 'President of the Senate'), 58, m20(0, -22, 30), 20)

  // 22 e 23: quem assume se faltarem
  const n21 = L[FALTA]
  tem(Poder.planalto3d().peca(), n21(-30, -40), [[-9]], { tam: 0.95 })
  cadeira(n21(-40, 10), T3.marinho, 1.6)
  const vazia = solto(anel(17))
  const espera = [0, 24, 48] as const
  espera.forEach((d, i) => { degrau(n21(d, 6), 7 - i * 2, 9); tem(numero(i + 1), n21(d, 27), [[21, 22]], { tam: 0.72, gira: QUADRO }) })
  ;[tx('Câmara', 'Chamber'), tx('Senado', 'Senate'), 'STF'].forEach((n, i) => tem(Poder.placa(n, 23), n21(espera[i], 44), [[21, 22]]))

  // 24: o ministro responde
  const o22 = L[PERGUNTA]
  tapete(o22(0, 0), 74, CAMARA)
  mesa(o22(44, 12, 1), 26)
  placa(tx('Ministro', 'Minister'), 34, o22(44, 34), 23)
  const falas = [solto(cartaz(18, (c) => { balao(c); interroga(c) })), solto(cartaz(18, (c) => { balao(c); c.strokeStyle = '#6f9ad8'; c.lineWidth = 15; for (const [y, w] of [[62, 130], [99, 130], [136, 84]]) { c.beginPath(); c.moveTo(63, y); c.lineTo(63 + w, y); c.stroke() } }))]

  // 25: o orçamento
  const p23 = L[DINHEIRO]
  tem(Cidade.cofre().peca(), p23(-52, -14), [[-9]], { tam: 0.95 })
  const destinos = [[-6, -34], [48, -30], [58, 8]] as const
  ;[Cidade.escola(), Cidade.posto(), Cidade.onibus()].forEach((o, i) => tem(o.peca(), p23(destinos[i][0], destinos[i][1]), [[-9]], { tam: [0.62, 0.66, 0.7][i], gira: i === 2 ? -QUADRO : 0 }))
  const plano = papel(p23(2, 14), 24, 24, 1.15)
  placa(tx('Orçamento', 'Budget'), 40, p23(2, 34), 24)

  // 26: CPI
  const q24 = L[CPI]
  mesa(q24(38, -6), 40)
  const fato = papel(q24(38, -5, 8.4), 25, 25, 0.75)
  placa('CPI', 26, q24(38, 18), 25)
  const terco = tem(anel(17), q24(-48, 18, 0.3), [[25, 25]])

  // 27: o Senado aprova a escolha
  const r25 = L[APROVA]
  tapete(r25(-26, 12), 44, SENADO)
  tem(Poder.stf3d().peca(), r25(38, -36), [[-9]], { tam: 0.92 })
  placa(tx('Senado', 'Senate'), 34, r25(-26, 50), 26)

  // 28: impeachment
  const s26 = L[IMPEDE]
  ;[-42, 42].forEach((d, i) => tapete(s26(d, 8), 39, i ? SENADO : CAMARA))
  const balanca = tem(Poder.balanca3d(), s26(42, -12, 1), [[-9]], { tam: 1.05 })
  placa(tx('1. Câmara autoriza', '1. Chamber authorizes'), 56, s26(-37, 46), 27)
  placa(tx('2. Senado julga', '2. Senate judges'), 48, s26(37, 46), 27)

  // 29 a 32: as outras Casas de leis
  const t27 = L[RUA]
  tem(Cidade.estrada(210, 18).peca(), t27(0, 44), [[-9]], { gira: QUADRO })
  const casas = [[-66, Poder.assembleia3d()], [0, Poder.camaraMunicipal3d()], [66, Poder.assembleia3d()]] as const
  const deLeis = casas.map(([d, o]) => tem(o.peca(), t27(d, -8), [[-9]], { tam: 0.94, gira: QUADRO }))
  const nomesCasas = [tx('Estado', 'State'), tx('Cidade', 'City'), tx('Distrito Federal', 'Federal District')].map((n, i) => placa(n, [34, 32, 54][i], t27(casas[i][0], 24), 28))
  placa(tx('Assembleia Legislativa', 'Legislative Assembly'), 58, t27(-66, 24), 29)
  placa(tx('Câmara Municipal', 'City Council'), 50, t27(0, 24), 30)
  placa(tx('Câmara Legislativa', 'Legislative Chamber'), 54, t27(66, 24), 31)

  // 33 a 37: os grupos
  const u31 = L[BANCADA]
  const trincas = [-50, 0, 50] as const
  const doTime = tem(bandeiraDoPartido('circulo'), u31(-64, -18), [[-9]], { tam: 0.68 })
  const doEstado = tem(grupo(), u31(0, -26))
  void carrega<Malha>('mapa-brasil.json').then((m) => { if (m.ufs.BA) encheMapa({ ufs: { BA: m.ufs.BA } }, { BA: doEstado }, noMapa([0, 0, 0], 0.24), 3) }, () => {})
  const interesse = tem(Cidade.arvore(1.35).peca(), u31(50, -22))
  ;[tx('Mesmo partido', 'Same party'), tx('Mesmo estado', 'Same state'), tx('Mesmo interesse', 'Same interest')].forEach((n, i) => placa(n, 42, u31(trincas[i], 38), 32))
  const v32 = L[FRENTE]
  tem(Cidade.mesa().peca(), v32(0, 6), [[-9]], { tam: 1.35 })
  const tema = tem(Cidade.arvore(0.95).peca(), v32(0, 6, 10), [[-9]])
  const tresPartidos = (['circulo', 'quadrado', 'triangulo'] as const).map((q, i) => tem(bandeiraDoPartido(q), v32(-66 + i * 60, -26), [[-9]], { tam: 0.62 }))
  const w33 = L[LADOS]
  tem(Poder.planalto3d().peca(), w33(0, -44), [[-9]], { tam: 0.95 })
  tem(Poder.pedestal(8, 10).peca(), w33(0, -4))
  const dosLados = [0, 1].map((i) => tem(Poder.placa(i ? tx('Oposição', 'Opposition') : tx('Base do governo', 'Government base'), i ? 40 : 54), w33(i ? 44 : -38, 42), [[34, 35]]))
  const opina = [solto(cartaz(18, (c) => { balao(c); visto(c, 126, 98, 1, '#33538a') })), solto(cartaz(18, (c) => { balao(c); fecha(c, 128, 98, 34) }))]
  const x35 = L[LIDER]
  const equipes = [-54, -10] as const
  equipes.forEach((d) => degrau(x35(d + 6, -8), 7, 9))
  const dosLideres = (['circulo', 'quadrado'] as const).map((q, i) => tem(bandeiraDoPartido(q), x35(equipes[i] - 10, -24), [[-9]], { tam: 0.62 }))
  degrau(x35(48, -8), 7, 9)
  placa(tx('Líder', 'Leader'), 26, x35(-48, 8), 36)
  placa(tx('Líder', 'Leader'), 26, x35(-4, 8), 36)
  placa(tx('Líder do governo', 'Government leader'), 48, x35(46, 42), 36)

  // ---- quem está onde ----
  const roda = (l: La, d: number, f: number, r: number, i: number, n = 3, z = 0): Ponto => { const w = ((i + 0.5) / n) * Math.PI * 2 + 0.4; return l(d + Math.cos(w) * r, f + Math.sin(w) * r * 0.8, z) }
  const naMesa: Trecho[] = mesas.map((d, m) => [5 + m * 3, 7 + m * 3, (i) => roda(i13, d, 16, 21, i)])
  const escolaTurma: Ponto[] = [g8(-68, 14, 1), g8(-58, 20, 1), g8(-68, 26, 1), g8(-18, 20, 1)]
  const conselho = (i: number) => roda(g8, 48, 16, 27, i, 6, 1)
  const inicio: Momento = {
    v: olha(a, 0, -4, 34, 160, 138), g: quem([5, 8, (i) => a(-62 + i * 40, 46 + (i % 2) * 8)]),
    vida(k, t) {
      // as folhas saem prontas do prédio
      folhas.forEach((o, i) => { const x = ciclo(t, 9, i / 3); const v = entre(x, 0.08, 0.6); const p = em3(a(0, 6, 18), a(-52 + i * 52, 42, 0), v); em(o, [p[0], p[1], p[2] + Math.sin(Math.PI * v) * 20]); mostra(o, k * morro(x, 0.05, 0.14, 0.86, 0.98)) })
      for (let i = 5; i < 9; i++) ergue(i, k * vez(t, 4, 2.2, i - 5), t)
    },
  }
  const seis: Momento = {
    v: olha(c3, 2, -4, 18, 158, 110), g: quem([14, 16, (i) => c3(-46 + i * 16, -6 + (i % 2) * 7, 5)], [17, 19, (i) => c3(33 + i * 11, 4 + (i % 2) * 6, 5)]),
    vida(k, t) {
      const x = ciclo(t, 7) * 7
      for (let i = 0; i < 3; i++) for (const g of [14 + i, 17 + i]) { const v = k * morro(x, 0.3 + i, 0.5 + i, 5.6, 6.4); mao(gente[g], v); salta(gente[g], k * morro(x, 0.3 + i, 0.5 + i, 0.6 + i, 0.9 + i), 4) }
      umaRegra.forEach((o) => pulsa(o, k * 0.12 * morro(x, 3.2, 3.6, 4, 4.6)))
    },
  }
  const naRua = (n: number): Momento => ({
    v: olha(t27, casas[n][0] * 0.92, 4, 20, 104, 96), g: quem([5, 8, (i) => t27(casas[n][0] - 26 + i * 17, 26 + (i % 2) * 7)]),
    vida(k, t) {
      const x = ciclo(t, 8)
      const p = t27(casas[n][0], 14, 4)
      em(folhas[0], [p[0], p[1], p[2] + mistura(16, 24, entre(x, 0.1, 0.3))])
      mostra(folhas[0], k * morro(x, 0.1, 0.22, 0.88, 0.97), 1)
      for (let i = 5; i < 9; i++) mao(gente[i], k * morro(x, 0.28 + (i - 5) * 0.04, 0.34 + (i - 5) * 0.04, 0.8, 0.9))
      em(vale, [p[0] + 8, p[1] + 2, p[2] + 24]); carimba(vale, k, x, 0.5, 0.86)
      pulsa(deLeis[n], k * 0.03 * morro(x, 0.04, 0.12, 0.16, 0.28))
    },
  })
  const lados = (troca: boolean): Momento => ({
    v: olha(w33, 0, -4, 24, 176, 110), g: quem(so(2, w33(0, -4, 9.6)), enche(w33, 5, 8, -62, 12, 12), enche(w33, 14, 17, 28, 12, 12)),
    vida(k, t) {
      const x = ciclo(t, 11)
      if (!troca) {
        ;[-44, 44].forEach((d, i) => { em(opina[i], w33(d, 8, 22)); mostra(opina[i], k * vez(t, 2, 3, i)) })
        for (let i = 0; i < 4; i++) { fala(gente[5 + i], t, k * vez(t, 2, 3, 0), i); fala(gente[14 + i], t, k * vez(t, 2, 3, 1), i) }
        return
      }
      // muda quem governa, e os dois grupos trocam de lado
      const v = morro(x, 0.34, 0.54, 0.84, 0.99)
      const alto = w33(0, -4, 9.6)
      em(gente[2], [alto[0], alto[1], alto[2]]); some(gente[2], k, 1 - morro(x, 0.2, 0.3, 0.88, 0.97))
      gente[29].visible = true
      em(gente[29], alto); mostra(gente[29], k * morro(x, 0.28, 0.38, 0.82, 0.9))
      for (let i = 0; i < 8; i++) {
        const o = gente[i < 4 ? 5 + i : 10 + i]
        const lado = i < 4 ? 1 : -1
        const [dx, dy] = raio(lado * 90 * v, Math.sin(v * Math.PI) * lado * 14)
        o.position.x += k * dx; o.position.z += k * dy
        o.position.y += k * Math.abs(onda(t, 0.7, i * 0.2)) * 1.6 * Math.sin(v * Math.PI)
      }
      dosLados.forEach((o) => pulsa(o, k * 0.1 * morro(x, 0.5, 0.56, 0.62, 0.7)))
    },
  })
  const fila = (n: number): Momento => ({
    v: olha(n21, 6, -4, 20, 136, 104), g: quem(so(0, n21(0, 6, 8.6)), so(1, n21(24, 6, 6.6)), so(3, n21(48, 6, 4.6))),
    vida(k, t) {
      const lugarVago = n21(-40, 12)
      em(vazia, [lugarVago[0], lugarVago[1], 0.4])
      if (n === 21) {
        const x = ciclo(t, 9)
        mostra(vazia, k * (1 - morro(x, 0.3, 0.42, 0.9, 0.98)))
        passeia(gente[0], k, x, [[0, n21(0, 6, 8.6)], [0.16, n21(0, 6, 8.6)], [0.42, n21(-40, 14)], [0.8, n21(-40, 14)], [0.98, n21(0, 6, 8.6)], [1, n21(0, 6, 8.6)]])
        ergue(0, k * morro(x, 0.46, 0.52, 0.7, 0.78), t)
      } else {
        mostra(vazia, k)
        ;[1, 3].forEach((g, i) => { const v = k * vez(t, 2, 2.6, i); ergue(g, v, t); salta(gente[g], v, 3) })
      }
    },
  })

  return pronta([
    inicio,
    {
      ...inicio, v: olha(a, 0, 0, 30, 170, 128),
      vida(k, t) {
        nomes.forEach((o, i) => { const v = k * vez(t, 2, 2.8, i); pulsa(o, v * 0.18); salta(o, v, 3) })
        for (let i = 5; i < 9; i++) ergue(i, k * (vez(t, 2, 2.8, i < 7 ? 0 : 1)), t)
      },
    },
    {
      v: olha(b, 0, 2, 14, 158, 112), g: quem([23, 27, (i) => b(-24 + i * 12, 52 + (i % 2) * 6)], so(5, [bx, by, 6.4])),
      vida(k, t) {
        const x = ciclo(t, 8)
        camara.forEach((m, i) => salta(m, k * Math.max(0, onda(t, 2.6, i / 6)), 1.8))
        const quemFala = Math.floor(t / 8) % 5
        const de = gente[23 + quemFala].position
        chegaEFica(recado, k, x / 0.55, [de.x, de.z, 15], [bx, by, 21], 6, 1, 0.55)
        for (let i = 0; i < 5; i++) mao(gente[23 + i], k * (i === quemFala ? morro(x, 0, 0.08, 0.3, 0.4) : 0))
        ergue(5, k * morro(x, 0.52, 0.6, 0.86, 0.95), t)
      },
    },
    {
      v: olha(c3, 2, -4, 18, 158, 110), g: [],
      vida(k, t) {
        const x = ciclo(t, 8)
        for (let i = 0; i < 5; i++) { some(genteSp[i], k, morro(x, 0.04 + i * 0.09, 0.1 + i * 0.09, 0.93, 0.99)); some(genteAc[i], k, morro(x, 0.04 + i * 0.09, 0.1 + i * 0.09, 0.93, 0.99)) }
        predios.forEach((o, i) => pulsa(o, k * 0.05 * vez(t, 5, 1.6, i)))
      },
    },
    {
      v: olha(d4, 0, 2, 16, 146, 100), g: quem([5, 9, (i) => d4(cinco[i], -6, 1)]),
      vida(k, t) {
        const x = ciclo(t, 11)
        anos4.forEach((o, i) => { const v = k * morro(x, 0.04 + i * 0.09, 0.07 + i * 0.09, 0.09 + i * 0.09, 0.14 + i * 0.09); salta(o, v, 5) })
        const [sai, volta] = [entre(x, 0.42, 0.56), entre(x, 0.92, 0.99)]
        for (let i = 0; i < 5; i++) {
          const casa = d4(cinco[i], -6, 1)
          passeia(gente[5 + i], k, x, [[0, casa], [0.4, casa], [0.54, d4(cinco[i] + 34, -34, 1)], [0.9, d4(cinco[i] + 34, -34, 1)], [0.98, casa], [1, casa]])
          some(gente[5 + i], k, 1 - sai * (1 - volta))
          const novo = gente[14 + i]
          const p = em3(d4(cinco[i] - 30, 26, 1), casa, entre(x, 0.54, 0.68))
          novo.visible = true
          em(novo, p); mostra(novo, k * morro(x, 0.5, 0.58, 0.9, 0.96))
          ergue(14 + i, k * morro(x, 0.7, 0.75, 0.84, 0.9), t)
        }
      },
    },
    {
      v: olha(e5, 0, 0, 14, 156, 110), g: quem(so(14, [ex, ey, 6.4])),
      vida(k, t) {
        const x = ciclo(t, 13.5) * 27
        trios.forEach((o, i) => salta(o, k * morro(x - i, -0.2, 0.3, 0.7, 1.3), 6))
        pulsa(deTres, k * 0.07 * Math.max(0, onda(t, 3)))
        fala(gente[14], t, k * 0.6)
      },
    },
    seis,
    {
      v: olha(f7, 0, 2, 18, 148, 104), g: quem([14, 16, (i) => f7(tres[i], -8, 1)]),
      vida(k, t) {
        const x = ciclo(t, 14)
        const troca = (sai: number, entra: number, i: number, a0: number) => {
          const casa = f7(tres[i], -8, 1)
          passeia(gente[sai], k, x, [[0, casa], [a0, casa], [a0 + 0.1, f7(tres[i] + 26, -34, 1)], [0.95, f7(tres[i] + 26, -34, 1)], [1, casa]])
          some(gente[sai], k, 1 - morro(x, a0 + 0.02, a0 + 0.1, 0.96, 1))
          const o = gente[entra]
          o.visible = true
          em(o, em3(f7(tres[i] - 24, 18, 1), casa, entre(x, a0 + 0.1, a0 + 0.2))); mostra(o, k * morro(x, a0 + 0.08, a0 + 0.13, 0.93, 0.97))
          ergue(entra, k * morro(x, a0 + 0.2, a0 + 0.24, a0 + 0.32, a0 + 0.37), t)
        }
        troca(15, 17, 1, 0.08); troca(16, 18, 2, 0.08); troca(14, 19, 0, 0.54)
        quando.forEach((o, i) => { em(o, f7(0, -20, 30)); mostra(o, k * (i ? morro(x, 0.5, 0.54, 0.9, 0.95) : morro(x, 0.03, 0.07, 0.42, 0.47))) })
        anos8.forEach((o, i) => { const v = k * morro(x, 0.06 + i * 0.11, 0.08 + i * 0.11, 0.12 + i * 0.11, 0.16 + i * 0.11); salta(o, v, 5) })
      },
    },
    {
      v: olha(g8, 0, -8, 20, 176, 118), g: quem(so(4, g8(-24, 2)), [23, 26, (i) => g8(8 + i * 13, 22 + (i % 2) * 14)]),
      vida(k, t) {
        const x = ciclo(t, 8)
        const p = g8(2, -5, 7)
        em(folhas[0], [p[0], p[1], p[2] + 14 * (1 - entre(x, 0.06, 0.18))]); mostra(folhas[0], k * morro(x, 0.04, 0.1, 0.9, 0.98), 0.8)
        pulsa(mural, k * 0.05 * morro(x, 0.16, 0.2, 0.22, 0.3))
        ergue(4, k * morro(x, 0.04, 0.1, 0.34, 0.42), t)
        fala(gente[4], t, k * morro(x, 0.3, 0.36, 0.84, 0.92))
        const y = ciclo(t, 4) * 4
        const [i, j] = [Math.floor(y), (Math.floor(y) + 1) % 4]
        const [de, ate] = [gente[23 + i].position, gente[23 + j].position]
        const q = em3([de.x, de.z, 3], [ate.x, ate.z, 3], entre(y - i, 0.1, 0.9))
        em(bolaDoRecreio, [mistura(bolaDoRecreio.position.x, q[0], k), mistura(bolaDoRecreio.position.z, q[1], k), 1 + k * 13 * Math.sin(Math.PI * entre(y - i, 0.1, 0.9))])
        bolaDoRecreio.rotation.z = -k * t * 2
        for (let n = 0; n < 4; n++) salta(gente[23 + n], k * Math.max(0, onda(t, 1.4, n * 0.27)), 1.6)
      },
    },
    {
      v: olha(g8, -38, 4, 18, 122, 92), g: quem([23, 26, (i) => escolaTurma[i]]),
      vida(k, t) {
        const x = ciclo(t, 8) * 8
        const u = g8(-38, 30, 1)
        for (let i = 0; i < 4; i++) { const v = k * morro(x, 0.4 + i, 0.6 + i, 1.2 + i, 1.5 + i); mao(gente[23 + i], v); salta(gente[23 + i], v, 2); votoCai(votos[i], k, (x - 0.9 - i) / 1.1, u, 14, 0.8) }
        turmas.forEach((l, i) => l.forEach((m, n) => salta(m, k * Math.max(0, onda(t, 2.2, n / 3 + i * 0.2)), 1.6)))
      },
    },
    {
      v: olha(g8, 44, 2, 20, 122, 92), g: quem([14, 19, conselho]),
      vida(k, t) {
        const x = ciclo(t, 9)
        const p = g8(48, 14, 10)
        em(folhas[0], p); mostra(folhas[0], k, 0.9)
        const c = g8(48 + 10 * onda(x, 0.3), 26, 24)
        em(lupa, c); mostra(lupa, k * morro(x, 0.04, 0.12, 0.6, 0.68), 0.9)
        for (let i = 0; i < 6; i++) { fala(gente[14 + i], t, k * morro(x, 0.1, 0.16, 0.6, 0.66) * vez(t, 6, 0.9, i), i); mao(gente[14 + i], k * morro(x, 0.68 + i * 0.015, 0.74 + i * 0.015, 0.9, 0.97)) }
      },
    },
    {
      v: olha(g8, 0, 8, 24, 184, 110), g: quem([23, 26, (i) => escolaTurma[i]], [14, 19, conselho]),
      vida(k, t) {
        const x = ciclo(t, 10)
        const [de, ate] = [g8(48, 14, 10), g8(-46, 16, 6)]
        leva(folhas[0], k * morro(x, 0.01, 0.05, 0.92, 0.98), x, de, ate, 0.34, 0.54, 22, 0.95)
        const l = g8(52 + 5 * onda(x, 0.05), 20, 17)
        em(lapis, l); lapis.rotation.z = -0.5; mostra(lapis, k * morro(x, 0.08, 0.13, 0.27, 0.32), 1.3)
        const p = folhas[0].position
        em(marca, [p.x + 4, p.z + 4, p.y + 5]); mostra(marca, k * morro(x, 0.24, 0.3, 0.92, 0.97))
        for (let i = 0; i < 4; i++) mao(gente[23 + i], k * morro(x, 0.6 + i * 0.03, 0.66 + i * 0.03, 0.88, 0.95))
        em(vale, g8(-34, 22, 20)); carimba(vale, k, x, 0.7, 0.9)
        pulsa(daTurma, k * 0.12 * morro(x, 0.56, 0.62, 0.66, 0.74))
      },
    },
    {
      v: olha(h, 0, 4, 20, 172, 108), g: [],
      vida(k, t) {
        // vai da Câmara para o Senado; depois, outra começa no Senado
        const y = ciclo(t, 16) * 2
        const ida = y < 1
        const x = y % 1
        const [de, ate] = [h(-46, 12, 6), h(46, 12, 6)]
        const [q, w] = ida ? [de, ate] : [ate, de]
        leva(folhas[0], k * morro(x, 0.02, 0.08, 0.92, 0.99), x, q, w, 0.22, 0.44, 26, 1.1)
        const c = ida ? 46 : -46
        em(lupa, h(c + 12 * onda(x, 0.24), 26, 22)); mostra(lupa, k * morro(x, 0.46, 0.52, 0.72, 0.78), 1)
        em(vale, h(c + 9, 20, 20)); carimba(vale, k, x, 0.78, 0.92)
        salas[ida ? 0 : 1].forEach((m, i) => salta(m, k * morro(x, 0.05 + i * 0.03, 0.08 + i * 0.03, 0.12 + i * 0.03, 0.18 + i * 0.03), 4))
        salas[ida ? 1 : 0].forEach((m, i) => salta(m, k * morro(x, 0.74 + i * 0.03, 0.78 + i * 0.03, 0.82 + i * 0.03, 0.88 + i * 0.03), 4))
      },
    },
    {
      v: olha(i13, 0, -8, 20, 170, 114), g: quem(...naMesa),
      vida(k, t) {
        const x = ciclo(t, 9)
        const [p0, p1, p2] = [i13(-70, 46, 4), i13(0, 16, 12), i13(0, -34, 8)]
        const v = entre(x, 0.08, 0.26)
        const w = entre(x, 0.6, 0.82)
        const p = w ? em3(p1, p2, w) : em3(p0, p1, v)
        em(folhas[0], [p[0], p[1], p[2] + 18 * Math.sin(Math.PI * (w || v))]); mostra(folhas[0], k * morro(x, 0.02, 0.1, 0.92, 0.99), 0.85)
        for (let i = 0; i < 9; i++) fala(gente[5 + i], t, k * 0.8 * (i > 2 && i < 6 ? morro(x, 0.26, 0.3, 0.54, 0.6) : 0.4 * vez(t, 9, 0.8, i)), i)
        plenario.forEach((m, i) => salta(m, k * morro(x, 0.8 + i * 0.02, 0.84 + i * 0.02, 0.9, 0.98), 4))
      },
    },
    {
      v: olha(i13, 0, 10, 20, 172, 98), g: quem(...naMesa),
      vida(k, t) {
        temas.forEach((o, i) => { const v = k * vez(t, 3, 2.6, i); pulsa(o, v * 0.4); salta(o, v, 5); if (i === 1) o.rotation.y += k * 0.3 * onda(t, 6) })
        for (let i = 0; i < 9; i++) { const v = k * vez(t, 3, 2.6, Math.floor(i / 3)); fala(gente[5 + i], t, v, i); mao(gente[5 + i], i % 3 === 1 ? v : 0) }
      },
    },
    {
      v: olha(j15, 0, -2, 28, 134, 108), g: quem([5, 7, (i) => j15(8 + i * 20, -14)]),
      vida(k, t) {
        const x = ciclo(t, 9)
        const [no, livro] = [j15(28, 12, 26), j15(-30, 12, 42)]
        const v = morro(x, 0.28, 0.42, 0.52, 0.66)
        const c = em3(no, livro, v)
        em(lupa, [c[0] + 3 * onda(t, 1.8), c[1], c[2]]); mostra(lupa, k * morro(x, 0.05, 0.12, 0.7, 0.77), 1.15)
        em(vale, j15(38, 12, 22)); carimba(vale, k, x, 0.76, 0.93, 1.1)
        salta(projeto, k * morro(x, 0.74, 0.78, 0.8, 0.88), 3)
        for (let i = 0; i < 3; i++) fala(gente[5 + i], t, k * 0.8 * vez(t, 3, 1.5, i), i)
      },
    },
    {
      v: olha(b, 0, -6, 22, 158, 122), g: quem(so(0, [bx, by, 6.4])),
      vida(k, t) {
        const x = ciclo(t, 8)
        some(aceso, k, morro(x, 0.4, 0.56, 0.9, 0.98))
        pulsa(painel, k * 0.02 * morro(x, 0.5, 0.56, 0.6, 0.7))
        camara.forEach((m, i) => salta(m, k * morro(x, 0.18 + i * 0.05, 0.24 + i * 0.05, 0.3 + i * 0.05, 0.4 + i * 0.05), 5))
        fala(gente[0], t, k * morro(x, 0.02, 0.06, 0.14, 0.2))
        ergue(0, k * morro(x, 0.6, 0.66, 0.84, 0.92), t)
      },
    },
    {
      v: olha(i13, 0, -4, 22, 168, 112), g: quem(...naMesa),
      vida(k, t) {
        const x = ciclo(t, 9)
        const m = Math.floor(t / 9) % 3
        const [chega, sai] = [entre(x, 0.05, 0.2), entre(x, 0.7, 0.86)]
        const p = sai ? em3(i13(mesas[m], 16, 12), i13(mesas[m], 58, 4), sai) : em3(i13(mesas[m] - 24, 54, 4), i13(mesas[m], 16, 12), chega)
        em(folhas[0], [p[0], p[1], p[2] + 12 * Math.sin(Math.PI * (sai || chega))]); mostra(folhas[0], k * morro(x, 0.02, 0.08, 0.92, 0.99), 0.85)
        for (let i = 0; i < 3; i++) mao(gente[5 + m * 3 + i], k * morro(x, 0.3 + i * 0.04, 0.36 + i * 0.04, 0.62, 0.7))
        const f = folhas[0].position
        em(vale, [f.x + 5, f.z + 5, f.y + 8]); mostra(vale, k * morro(x, 0.46, 0.53, 0.92, 0.98), 0.9)
      },
    },
    {
      v: olha(k18, 0, -2, 20, 148, 104), g: quem(so(0, k18(-40, -14, 11.6)), so(1, k18(40, -14, 11.6)), [5, 8, (i) => k18(-60 + i * 13, 14 + (i % 2) * 9, 1)], [14, 17, (i) => k18(20 + i * 13, 14 + (i % 2) * 9, 1)]),
      vida(k, t) {
        const x = ciclo(t, 9)
        ;[0, 1].forEach((g) => {
          const d = g ? 40 : -40
          const a0 = g ? 0.16 : 0
          passeia(gente[g], k, x, [[0, k18(d, 4, 1)], [0.24 + a0, k18(d, 4, 1)], [0.36 + a0, k18(d, -14, 11.6)], [0.96, k18(d, -14, 11.6)], [1, k18(d, 4, 1)]])
          for (let i = 0; i < 4; i++) mao(gente[(g ? 14 : 5) + i], k * morro(x, 0.03 + a0 + i * 0.02, 0.08 + a0 + i * 0.02, 0.3 + a0, 0.38 + a0))
          ergue(g, k * morro(x, 0.4 + a0, 0.46 + a0, 0.84, 0.92), t)
          pulsa(doisAnos[g], k * 0.14 * morro(x, 0.44 + a0, 0.5 + a0, 0.54 + a0, 0.62 + a0))
        })
      },
    },
    {
      v: olha(l19, 4, -4, 28, 132, 108), g: quem(so(0, l19(-42, 8, 9.6))),
      vida(k, t) {
        const x = ciclo(t, 9)
        // cada proposta entra na sua linha
        folhas.forEach((o, i) => {
          const a0 = 0.08 + i * 0.18
          const v = entre(x, a0, a0 + 0.14)
          const p = em3(l19(46 + (i % 2) * 8, 6 + i * 12), l19(22, -3 + i * 1.5, 38 - i * 14), v)
          em(o, [p[0], p[1], p[2] + 12 * Math.sin(Math.PI * v)]); mostra(o, k * morro(x, a0 - 0.02, a0 + 0.03, 0.9, 0.98), 0.56)
          salta(ordem[i], k * morro(x, a0 + 0.12, a0 + 0.15, a0 + 0.17, a0 + 0.22), 2)
          ergue(0, k * morro(x, 0.02, 0.06, 0.6, 0.68), t)
        })
        fala(gente[0], t, k * morro(x, 0.62, 0.68, 0.86, 0.94))
      },
    },
    {
      v: olha(m20, 0, -2, 20, 144, 104), g: quem(so(1, m20(0, -22, 6.7)), [5, 10, (i) => m20(-42 + (i % 3) * 14, 6 + Math.floor(i / 3) * 14, 1)], [14, 19, (i) => m20(14 + (i % 3) * 14, 6 + Math.floor(i / 3) * 14, 1)]),
      vida(k, t) {
        const x = ciclo(t, 10)
        const longe = 1 - morro(x, 0.06, 0.3, 0.9, 0.99)
        metades.forEach((m, i) => { const [dx, dy] = raio((i ? 1 : -1) * 20 * longe, 0); m.position.x += k * dx; m.position.z += k * dy })
        for (let i = 0; i < 12; i++) { const o = gente[i < 6 ? 5 + i : 8 + i]; const [dx, dy] = raio((i < 6 ? -1 : 1) * 20 * longe, 0); o.position.x += k * dx; o.position.z += k * dy; mao(o, k * morro(x, 0.62 + (i % 6) * 0.01, 0.68 + (i % 6) * 0.01, 0.8, 0.88)) }
        ergue(1, k * morro(x, 0.34, 0.4, 0.56, 0.62), t)
        fala(gente[1], t, k * morro(x, 0.34, 0.4, 0.84, 0.9))
      },
    },
    fila(21), fila(22),
    {
      v: olha(o22, 0, 2, 22, 160, 102), g: quem(so(4, o22(44, 2, 1)), [5, 9, (i) => o22(-58 + (i % 3) * 18, -8 + Math.floor(i / 3) * 24 + (i % 2) * 6, 1)]),
      vida(k, t) {
        const x = ciclo(t, 6)
        const n = 5 + (Math.floor(t / 6) % 5)
        const p = gente[n].position
        em(falas[0], [p.x, p.z, p.y + 17]); mostra(falas[0], k * morro(x, 0.02, 0.1, 0.42, 0.5))
        mao(gente[n], k * morro(x, 0.02, 0.1, 0.42, 0.5))
        const q = gente[4].position
        em(falas[1], [q.x, q.z, q.y + 17]); mostra(falas[1], k * morro(x, 0.5, 0.58, 0.9, 0.98))
        fala(gente[4], t, k * morro(x, 0.5, 0.58, 0.9, 0.98))
      },
    },
    {
      v: olha(p23, 4, -8, 26, 176, 112), g: quem([5, 8, (i) => p23(-32 + i * 14 + (i > 1 ? 24 : 0), 24 + (i % 2) * 8)]),
      vida(k, t) {
        const x = ciclo(t, 9)
        for (let i = 0; i < 4; i++) mao(gente[5 + i], k * morro(x, 0.04 + i * 0.03, 0.1 + i * 0.03, 0.4, 0.48))
        em(vale, p23(12, 18, 14)); carimba(vale, k, x, 0.26, 0.86)
        salta(plano, k * morro(x, 0.22, 0.28, 0.3, 0.38), 3)
        // a mesma quantia sai para cada lugar
        moedas.forEach((o, i) => { const v = (x - 0.42 - Math.floor(i / 3) * 0.14) / 0.22; const [d, f] = destinos[i % 3]; const u = entre(v, 0, 1); const p = em3(p23(-52, -8, 28), p23(d, f, 24), u); em(o, [p[0], p[1], p[2] + 22 * Math.sin(Math.PI * u)]); mostra(o, k * morro(v, 0, 0.12, 0.88, 1), 1.3); o.rotation.y = t * 3 })
      },
    },
    {
      v: olha(q24, 0, 0, 20, 144, 100), g: quem([5, 13, (i) => q24(-56 + (i % 3) * 16, -20 + Math.floor(i / 3) * 19)]),
      vida(k, t) {
        const x = ciclo(t, 9)
        // três de cada nove pedem: um terço
        for (let i = 0; i < 9; i++) mao(gente[5 + i], k * (i > 5 ? morro(x, 0.05 + (i - 6) * 0.05, 0.12 + (i - 6) * 0.05, 0.86, 0.94) : 0))
        mostra(terco, k * morro(x, 0.2, 0.28, 0.86, 0.94))
        em(lupa, q24(38 + 11 * onda(x, 0.34), 10, 25)); mostra(lupa, k * morro(x, 0.4, 0.48, 0.92, 0.99), 1.1)
        salta(fato, k * morro(x, 0.36, 0.42, 0.44, 0.52), 4)
      },
    },
    {
      v: olha(r25, -2, -6, 24, 148, 112), g: quem(so(2, r25(-60, -14)), so(3, r25(-40, -14)), [14, 18, (i) => r25(-50 + i * 12, 14 + (i % 2) * 11, 1)]),
      vida(k, t) {
        const x = ciclo(t, 10)
        const [casa, meio, corte] = [r25(-40, -14), r25(-16, -6, 1), r25(24, 2)]
        passeia(gente[3], k, x, [[0, casa], [0.12, casa], [0.26, meio], [0.52, meio], [0.72, corte], [0.94, corte], [1, casa]])
        some(gente[3], k, 1 - morro(x, 0.92, 0.96, 0.98, 1))
        ergue(2, k * morro(x, 0.02, 0.07, 0.16, 0.22), t)
        for (let i = 0; i < 5; i++) mao(gente[14 + i], k * morro(x, 0.3 + i * 0.02, 0.35 + i * 0.02, 0.54, 0.62))
        em(vale, r25(-16, 0, 20)); carimba(vale, k, x, 0.42, 0.56)
        ergue(3, k * morro(x, 0.74, 0.79, 0.88, 0.93), t)
      },
    },
    {
      v: olha(s26, 0, 0, 24, 176, 108), g: quem(enche(s26, 5, 8, -62, 10, 13, 1), enche(s26, 14, 17, 22, 14, 13, 1)),
      vida(k, t) {
        const x = ciclo(t, 10)
        for (let i = 0; i < 4; i++) mao(gente[5 + i], k * morro(x, 0.04 + i * 0.03, 0.1 + i * 0.03, 0.32, 0.4))
        em(vale, s26(-34, 0, 24)); carimba(vale, k, x, 0.2, 0.36)
        leva(folhas[0], k * morro(x, 0.02, 0.08, 0.6, 0.66), x, s26(-42, 0, 6), s26(42, 2, 6), 0.4, 0.56, 22, 1)
        // a balança pesa os dois lados e o desenho não diz o resultado
        balanca.inclina(k * 0.2 * onda(x, 0.17) * morro(x, 0.6, 0.64, 0.88, 0.97))
        for (let i = 0; i < 4; i++) fala(gente[14 + i], t, k * morro(x, 0.6, 0.66, 0.88, 0.96) * vez(t, 4, 0.8, i), i)
      },
    },
    {
      v: olha(t27, 0, 0, 24, 230, 120), g: quem([5, 10, (i) => t27(-76 + i * 30, 30 + (i % 2) * 6)]),
      vida(k, t) {
        nomesCasas.forEach((o, i) => { const v = k * vez(t, 3, 2.4, i); pulsa(o, 0.16 * v); pulsa(deLeis[i], 0.05 * v); ergue(5 + i * 2, v, t); ergue(6 + i * 2, v, t) })
      },
    },
    naRua(0), naRua(1), naRua(2),
    {
      v: olha(u31, 0, 0, 24, 188, 108), g: quem(...trincas.map((d, m): Trecho => [5 + m * 3, 7 + m * 3, (i) => u31(d - 13 + i * 13, 10 + (i % 2) * 9)])),
      vida(k, t) {
        balancaBandeira(doTime, t, k)
        const v = [0, 1, 2].map((i) => k * vez(t, 3, 2.6, i))
        pulsa(doTime, v[0] * 0.12); pulsa(doEstado, v[1] * 0.18); salta(doEstado, v[1], 4); pulsa(interesse, v[2] * 0.14)
        for (let i = 0; i < 9; i++) { ergue(5 + i, i % 3 === 1 ? v[Math.floor(i / 3)] : 0, t); fala(gente[5 + i], t, v[Math.floor(i / 3)], i) }
      },
    },
    {
      v: olha(v32, 0, -2, 22, 162, 108), g: quem([5, 10, (i) => roda(v32, 0, 6, 36, i, 6)]),
      vida(k, t) {
        tresPartidos.forEach((o) => balancaBandeira(o, t, k))
        const x = ciclo(t, 10)
        for (let i = 0; i < 6; i++) {
          // cada dupla sai do lado da bandeira do seu partido e vai para a mesa
          const de = v32(-60 + (Math.floor(((i + 3) % 6) / 2)) * 60 + (i % 2) * 11, -14)
          const ate = roda(v32, 0, 6, 36, i, 6)
          passeia(gente[5 + i], k, x, [[0, de], [0.08, de], [0.32, ate], [0.88, ate], [1, de]])
          fala(gente[5 + i], t, k * morro(x, 0.36, 0.42, 0.8, 0.86) * vez(t, 6, 0.8, i), i)
        }
        pulsa(tema, k * 0.14 * morro(x, 0.34, 0.42, 0.78, 0.88))
        tema.rotation.y += k * t * 0.3
      },
    },
    lados(false), lados(true),
    {
      v: olha(x35, 0, -4, 24, 178, 108), g: quem(so(5, x35(-48, -8, 8.6)), so(6, x35(-60, 22)), so(7, x35(-46, 28)), so(8, x35(-4, -8, 8.6)), so(9, x35(-14, 22)), so(10, x35(2, 28)), so(2, x35(70, 14)), so(14, x35(34, 20))),
      vida(k, t) {
        dosLideres.forEach((o) => balancaBandeira(o, t, k))
        const x = ciclo(t, 10)
        ;[5, 8].forEach((g, i) => { const v = k * vez(t, 2, 2.5, i); ergue(g, v, t); fala(gente[g], t, v, i) })
        ;[6, 7, 9, 10].forEach((g, i) => mao(gente[g], k * 0.9 * vez(t, 2, 2.5, i < 2 ? 0 : 1)))
        // quem preside o país aponta, e a pessoa escolhida sobe
        ergue(2, k * morro(x, 0.04, 0.1, 0.24, 0.32), t)
        passeia(gente[14], k, x, [[0, x35(34, 20)], [0.2, x35(34, 20)], [0.42, x35(48, -8, 8.6)], [0.92, x35(48, -8, 8.6)], [1, x35(34, 20)]])
        ergue(14, k * morro(x, 0.46, 0.52, 0.8, 0.88), t)
      },
    },
    {
      v: olha(c3, 2, -4, 18, 158, 110), g: seis.g, q: 'q9',
      vida(k, t, s) {
        const c = certo(s, 'q9')
        flutua(pergunta, t, k, 2)
        for (let i = 14; i < 20; i++) { some(gente[i], k, c); salta(gente[i], c * k * Math.max(0, onda(t, 2.4, (i % 3) / 3)), 3) }
        predios.forEach((o, i) => pulsa(o, k * 0.04 * vez(t, 5, 1.6, i)))
      },
    },
    {
      v: olha(h, 0, 4, 20, 172, 108), g: [], q: 'q10',
      vida(k, t, s) {
        const c = certo(s, 'q10')
        flutua(pergunta, t, k, 2)
        const x = c > 0.02 ? ciclo(t, 9) : 0
        leva(folhas[0], k, c * x, h(-46, 12, 6), h(46, 12, 6), 0.08, 0.32, 26, 1.1)
        some(folhas[0], c, 1 - morro(x, 0.95, 0.99, 0.995, 1))
        const p = folhas[0].position
        em(vale2, [p.x + 6, p.z + 6, p.y + 14]); mostra(vale2, k * (1 - c), 0.9)
        em(lupa, h(46 + 12 * onda(x, 0.24), 26, 22)); mostra(lupa, k * c * morro(x, 0.36, 0.44, 0.7, 0.77), 1)
        em(vale, h(55, 20, 20)); carimba(vale, k * c, x, 0.78, 0.92)
        salas.forEach((l, i) => l.forEach((m, n) => salta(m, k * (i ? c * morro(x, 0.74 + n * 0.03, 0.78 + n * 0.03, 0.82 + n * 0.03, 0.88 + n * 0.03) : (1 - c) * Math.max(0, onda(t, 2.6, n / 3))), 3)))
        pulsa(nomesQ[1], k * c * 0.12 * morro(x, 0.34, 0.4, 0.44, 0.52))
      },
    },
    { v: olha(a, 0, 0, 30, 170, 128), g: quem([5, 10, (i) => a(-66 + i * 26, 46 + (i % 2) * 8)]), maos: () => true, vida(k, t) { for (let g = 5; g < 11; g++) ergue(g, k, t); folhas.forEach((o, i) => { const x = ciclo(t, 9, i / 3); const v = entre(x, 0.08, 0.6); const p = em3(a(0, 6, 18), a(-52 + i * 52, 40, 0), v); em(o, [p[0], p[1], p[2] + Math.sin(Math.PI * v) * 20]); mostra(o, k * morro(x, 0.05, 0.14, 0.86, 0.98)) }) } },
  ], pisos)
}
