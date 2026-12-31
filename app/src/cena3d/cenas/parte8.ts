import { balao, bandeiraDoBrasil, folhaDeFrente, interroga, linhas, livroDeFrente, selo } from '../cartazes'
import * as Cidade from '../cidade3d'
import { bolinhas, chao2, computador, elenco, folhinha, jornal3d, microfone, placar3d, pratoVazio, so, trilha3d } from '../eleicao3d'
import { entre, mistura, type Ponto } from '../linha'
import type { Montador } from '../palco3d'
import { anel, cartaz, em, Forma, T3 } from '../pecas3d'
import * as Poder from '../poderes3d'
import { carimba, daqui, meiaRoda, mostra, passaAnel, roteiro, salta } from '../roteiro'
import { acena, cede, ciclo, fala, flutua, mao, morro, onda, passeia, tremula, vez, voa } from '../vivo'

// Parte 8: Justiça e quem fiscaliza. O campo e a escola, o lado dos tribunais e o lado do Congresso.
const CAMPO: Ponto = [0, 0, 0]
const TRIB: Ponto = [255, -30, 0]
const CONG: Ponto = [-20, 285, 0]
const la = daqui(CAMPO)
const lt = daqui(TRIB)
const lc = daqui(CONG)
const FRENTE = { gira: Math.PI / 4 }

const N = 26
const quem = elenco(N)

export const monta: Montador = ({ en }) => {
  const p = <A, B>(pt: A, ing: B) => (en ? ing : pt)
  // 0 a 10: pessoas; 11: juiz de futebol; 12 e 13: policiais; 14 a 24: ministros e juízes, de toga; 25: quem ocupa o cargo
  const veste: Record<number, string> = { 11: T3.escuro, 12: T3.marinho, 13: T3.marinho, 25: T3.grafite }
  for (let i = 14; i < 25; i++) veste[i] = Poder.TOGA
  const { gente, tem, solto, soltos, arvores, pronta } = roteiro(N, veste)
  for (let i = 14; i < 25; i++) Poder.poeGola(gente[i])

  const ilha = (x: number, y: number, w: number, d: number) => tem(new Forma().bloco(x, y, -3, w, d, 3, T3.laje).bloco(x, y, -9, w, d, 6, T3.laje2).chao(), CAMPO)
  const pisos = [ilha(-98, -98, 200, 200), ilha(155, -130, 200, 200), ilha(-120, 185, 200, 200)]
  arvores([[-88, -86], [-6, -90, 1.2], [90, -40], [80, 90, 1.1], [-88, 0], [168, -118], [262, -120, 1.2], [342, -50], [168, 56, 1.1], [342, 58], [-108, 196], [-10, 196, 1.2], [68, 196], [-108, 372], [68, 372, 1.1]])

  const aro = solto(anel(22))
  const solo = solto(anel(9))
  const duv = solto(cartaz(24, (c) => { balao(c); interroga(c) }))
  duv.material.depthTest = false
  const sim = soltos(cartaz(17, (c) => selo(c, '#3d8b4d', true)), 2)
  const nao = solto(cartaz(17, (c) => selo(c, '#c2492c', false)))
  for (const s of [...sim, nao]) s.material.depthTest = false
  const papel = soltos(folhaDeFrente(), 2)
  const falas = soltos(cartaz(18, (c) => { balao(c); linhas(c) }), 2)
  const moedas = soltos(Cidade.moeda().peca(), 4)
  const placa = (t: string, w: number, onde: Ponto, de: number, ate = de) => tem(Poder.placa(t, w), onde, [[de, ate]])

  // o juiz do jogo
  tem(Poder.quadra(118, 76).peca(), CAMPO, [[0, 0]], { gira: Math.PI / 4 })
  const bolaDoJogo = tem(Cidade.bola().peca(), la(14, 4), [[0, 0]], { tam: 1.3 })
  const cartao = tem(new Forma().bloco(-2.2, -0.4, 0, 4.4, 0.8, 6.4, T3.ouro).peca(), la(-2.6, -4, 19), [[0, 0]], FRENTE)
  const lupa1 = tem(Poder.lupa3d().peca(), la(-32, 8, 27), [[1, 1]], FRENTE)
  tem(folhaDeFrente(), la(-32, 2), [[1, 1]], { tam: 1.4 })
  tem(Poder.balanca3d(), la(34, 0), [[1, 1]], { tam: 0.9 })

  // juízes e tribunais
  tem(Poder.tribunal3d().peca(), lt(0, -36), [[2, 2], [15, 15]], { tam: 0.86 })
  tem(Poder.bancada(30, 8).peca(), lt(0, 0), [[2, 2], [15, 15]], FRENTE)
  tem(Poder.stf3d().peca(), lt(0, -18), [[3, 3]])
  const livrao = tem(livroDeFrente(en), lt(0, 26), [[3, 3]], { tam: 0.95 })
  const lugar = (i: number): Ponto => { const a = Math.PI * (1.06 - (1.12 * i) / 10); return lt(Math.cos(a) * 54, 6 - Math.sin(a) * 42) }
  Array.from({ length: 11 }, (_, i) => tem(Poder.cadeira3d(T3.azul).peca(), lugar(i), [[4, 4]], { tam: 0.8, gira: Math.PI / 4 }))
  const mini = [Poder.planalto3d(), Poder.congresso3d()].map((f, i) => tem(f.peca(), lt([-44, 42][i], 44), [[4, 4]], { tam: 0.46 }))
  placa(p('Presidente', 'President'), 34, lt(-44, 60, 0), 4)
  placa(p('Senado', 'Senate'), 28, lt(42, 60, 0), 4)
  const outros = [0, 1, 2].map((i) => tem(Poder.tribunal3d().peca(), lt([-62, 0, 62][i], [-4, -24, -4][i]), [[5, 5]], { tam: 0.72 }))
  ;[p('Trabalho', 'Labor'), p('Eleitoral', 'Electoral'), p('Cada estado', 'Each state')].forEach((t, i) => placa(t, 40, lt([-62, 0, 62][i], [18, -2, 18][i], 0), 5))

  // fiscais
  tem(Cidade.tribuna().peca(), lt(-14, 2), [[6, 6]])
  tem(Poder.tribunal3d().peca(), lt(46, -26), [[6, 6]], { tam: 0.62 })
  tem(Poder.bancada(24, 7).peca(), lt(46, 6), [[6, 6]], FRENTE)
  const gratis = tem(cartaz(26, (c) => { c.fillStyle = '#fff'; c.strokeStyle = '#33538a'; c.lineWidth = 12; c.beginPath(); c.arc(128, 128, 108, 0, 7); c.fill(); c.stroke(); c.fillStyle = T3.ouro; c.beginPath(); c.arc(128, 128, 62, 0, 7); c.fill(); c.lineWidth = 9; c.stroke(); c.lineWidth = 20; c.beginPath(); c.moveTo(56, 200); c.lineTo(200, 56); c.stroke() }), lt(38, -2, 14), [[7, 7]])
  tem(Poder.pedestal(3, 26).peca(), lt(-4, 8), [[7, 7]])
  tem(Cidade.cofre().peca(), lt(-32, -6), [[8, 8]], { ...FRENTE, tam: 1.1 })
  const notas = [0, 1, 2].map((i) => tem(folhaDeFrente(), lt(10 + i * 18, 6 + (i % 2) * 3), [[8, 8]], { tam: 1.1 }))
  const lupa2 = tem(Poder.lupa3d().peca(), lt(10, 18, 25), [[8, 8]], FRENTE)
  const pegada = () => new Forma().bola(0, 0, 0.6, 2, T3.escuro, 0.3).bola(0.4, 3.1, 0.5, 1.3, T3.escuro, 0.3)
  Array.from({ length: 6 }, (_, i) => tem(pegada().peca(false), lt(-36 + i * 13, 8 + (i % 2) * 7), [[9, 9]], { tam: 1.5, gira: Math.PI * 0.75 }))
  const lupa3 = tem(Poder.lupa3d().peca(), lt(-20, 12, 22), [[9, 9]], { tam: 0.9, ...FRENTE })
  placa(p('Polícia Federal', 'Federal Police'), 44, lt(-26, -22, 24), 9)
  placa(p('Polícia Civil', 'Civil Police'), 40, lt(30, -22, 24), 9)
  tem(Poder.planalto3d().peca(), lt(0, -16), [[10, 10]])
  const lupa4 = tem(Poder.lupa3d().peca(), lt(-20, 14, 26), [[10, 10]], { tam: 1.15, ...FRENTE })
  placa('CGU', 24, lt(22, 24, 0), 10)

  // a merenda de Vila Feliz
  tem(Cidade.escola().peca(), la(0, -36), [[11, 12]], { tam: 0.95 })
  ;[-28, 28].map((d) => tem(Cidade.mesa().peca(), la(d, 14), [[11, 11]], { tam: 1.05 }))
  const lugarPrato = (i: number) => { const a = ((i % 3) / 3) * 6.283 + 0.6; const o = la(i < 3 ? -28 : 28, 14); return [o[0] + Math.cos(a) * 10, o[1] + Math.sin(a) * 10, 7.7] as Ponto }
  const pratos = Array.from({ length: 6 }, (_, i) => tem((i < 4 ? Cidade.prato() : pratoVazio()).peca(), lugarPrato(i), [[11, 11]], { tam: 0.95 }))
  tem(Cidade.mesa().peca(), la(0, 16), [[12, 12]], { tam: 1.25 })
  const aviso = tem(cartaz(26, (c) => { balao(c); linhas(c) }), la(0, 6, 20), [[12, 12]])
  tem(Poder.bancada(54, 7).peca(), lt(0, 0), [[13, 13]], FRENTE)
  const compra = [0, 1, 2].map((i) => tem(folhaDeFrente(), lt(-18 + i * 18, 0, 8), [[13, 13]]))
  const lupa5 = tem(Poder.lupa3d().peca(), lt(-18, 8, 28), [[13, 13]], { tam: 0.9, ...FRENTE })
  placa(p('Tribunal de Contas', 'Court of Accounts'), 56, lt(0, 26, 0), 13)
  tem(Poder.tribunal3d().peca(), lt(46, -14), [[14, 14]], { tam: 0.7 })
  placa(p('Polícia', 'Police'), 28, lt(-48, 34, 0), 14)
  placa(p('Ministério Público', 'Prosecutors'), 50, lt(-2, 42, 0), 14)
  placa(p('Justiça', 'Court'), 26, lt(48, 14, 0), 14)
  placa(p('acusa', 'accuses'), 24, lt(-42, 34, 0), 15)
  placa(p('defende', 'defends'), 26, lt(42, 36, 0), 15)

  // o caminho até o fim
  const passo = (i: number, f = 6): Ponto => lt(-48 + i * 24, f)
  tem(trilha3d(5, 24).peca(), lt(0, 6), [[16, 16]], FRENTE)
  tem(trilha3d(5, 24).peca(), lt(0, 6), [[36, 36]], FRENTE)
  placa(p('fim do processo', 'end of the case'), 48, lt(36, 32, 0), 16)
  const duvida = tem(cartaz(24, (c) => { balao(c); interroga(c) }), lt(-22, 6, 18), [[16, 16]])
  placa(p('Investigado', 'Under investigation'), 46, passo(1, 22), 34)
  placa(p('Condenado, sem recurso', 'Convicted, no appeals left'), 62, lt(44, 34, 0), 34)
  tem(Poder.balanca3d(), lt(0, -28), [[16, 16], [36, 36]], { tam: 0.8 })

  // CPI
  tem(Poder.congresso3d().peca(), lc(0, -38), [[17, 17], [19, 20], [40, 40]], { tam: 0.9 })
  tem(Cidade.mesa().peca(), lc(0, 16), [[17, 17]], { tam: 1.3 })
  const lupa6 = tem(Poder.lupa3d().peca(), lc(0, 16, 26), [[17, 17]], { tam: 0.8, ...FRENTE })
  const tercos = (x: number, col: number, lin: number, w: number, de: number, cheios: number) => [0, 1, 2].map((i) => [tem(bolinhas(col, lin, false, w), lc(x + (i - 1) * (w + 1.4), -4), [[de, de]]), i < cheios ? tem(bolinhas(col, lin, true, w), lc(x + (i - 1) * (w + 1.4), -3.4), [[de, de]]) : null] as const)
  const assina = [tercos(-34, 9, 19, 17, 18, 1), tercos(38, 3, 9, 12, 18, 1)]
  placa(p('171 deputados', '171 deputies'), 44, lc(-34, 18, 0), 18)
  placa(p('27 senadores', '27 senators'), 42, lc(38, 18, 0), 18)
  tem(folhinha(p('prazo', 'deadline'), '✓', 34), lc(34, 12), [[19, 19]])
  tem(folhaDeFrente(), lc(-20, 14), [[19, 19]], { tam: 1.7 })
  const lupa7 = tem(Poder.lupa3d().peca(), lc(-19, 24, 30), [[19, 19]], { tam: 1.1, ...FRENTE })
  tem(Poder.bancada(34, 7).peca(), lc(-26, 6), [[20, 20], [40, 40]], FRENTE)
  placa('CPI', 20, lc(-26, 24, 0), 20)
  placa('CPI', 20, lc(-26, 24, 0), 38)
  placa(p('Ministério Público', 'Prosecutors'), 50, lc(38, 38, 0), 20)
  const relato = tem(folhaDeFrente(), lc(-26, 8, 8), [[20, 20], [40, 40]])

  // impeachment
  tem(Poder.planalto3d().peca(), lc(0, -20), [[21, 21]])
  const livro2 = tem(livroDeFrente(en), lc(34, 22), [[21, 21]], { tam: 0.8 })
  tem(Poder.congresso3d().peca(), lc(12, -26), [[22, 22]], { tam: 0.95 })
  tem(Poder.pedestal(9, 10).peca(), lc(20, 14), [[22, 22]])
  const denuncia = tem(folhaDeFrente(), lc(-30, 22, 5), [[22, 22]])
  const painel = [tercos(0, 9, 19, 23, 23, 2), tercos(0, 3, 9, 16, 25, 2)]
  placa(p('342 a favor', '342 in favor'), 46, lc(-12, 18, 0), 23)
  placa(p('54 a favor', '54 in favor'), 42, lc(-10, 18, 0), 25)
  tem(Poder.pedestal(8, 13).peca(), lc(0, 0), [[24, 24]])
  tem(folhinha(p('até', 'up to'), p('180 dias', '180 days'), 38), lc(-42, -4), [[24, 24]])
  placa(p('Presidente', 'President'), 34, lc(44, 30, 0), 24)
  placa(p('Vice', 'Vice president'), p(20, 40), lc(0, 16, 0), 24)
  tem(Poder.cadeira3d(T3.azul).peca(), lc(-26, 2), [[26, 26]], { tam: 1.7, gira: Math.PI / 4 })
  const oito = tem(folhinha(p('sem função', 'no office'), p('8 anos', '8 years'), 40), lc(34, -2), [[26, 26]])

  // 1992 e 2016: o mesmo desenho, com os números de cada caso
  const casos = [[27, 1992, 'Fernando Collor', 441, 38, 513], [28, 1992, 'Fernando Collor', 0, 0, 81], [29, 1992, 'Fernando Collor', 76, 3, 81], [30, 2016, 'Dilma Rousseff', 367, 137, 513], [31, 2016, 'Dilma Rousseff', 61, 20, 81], [32, 2016, 'Dilma Rousseff', 0, 0, 81]] as const
  const placares = casos.map(([m, ano, nome, s, n, tot]) => {
    tem(folhinha(p('ano', 'year'), String(ano), 32), lc(-50, -8), [[m, m]])
    placa(nome, 50, lc(-30, 40, 0), m)
    placa(tot < 100 ? p('Senado', 'Senate') : p('Câmara', 'Chamber'), 34, lc(30, 34, 0), m)
    if (!s) return m === 28 ? tem(Poder.cadeira3d(T3.azul).peca(), lc(28, 2), [[m, m]], { tam: 1.7, gira: Math.PI / 4 }) : tem(folhinha(p('sem aplicar', 'not applied'), p('8 anos', '8 years'), 42), lc(28, 0), [[m, m]])
    return tem(placar3d(s, n, tot, en, 66), lc(28, 0), [[m, m]])
  })

  // cassação e defesa
  ;[-30, 30].map((d) => tem(Poder.cadeira3d(d < 0 ? T3.azul : T3.marinho).peca(), lc(d, 6), [[33, 33]], { tam: 1.5, gira: Math.PI / 4 }))
  placa(p('Deputado', 'Deputy'), 34, lc(-30, 26, 0), 33)
  placa(p('Senador', 'Senator'), 32, lc(30, 26, 0), 33)
  const sacola = tem(new Forma().bola(0, 0, 6, 7, T3.madeira, 0.95).cil(0, 0, 11, 2, 3, T3.madeira, 3.2, 14).cil(0, 0, 11.4, 2.5, 1, T3.ouro, 2.5, 14).peca(), lc(0, 14), [[34, 34]], { tam: 1.1 })
  tem(Cidade.tribuna().peca(), lc(0, 24), [[35, 35]], { tam: 0.9 })

  // todo mundo fiscaliza
  const portal = tem(computador((c) => { c.fillStyle = '#33538a'; c.fillRect(0, 0, 512, 60); [120, 190, 90, 150].forEach((h, i) => { c.fillStyle = [T3.azul, T3.ouro, T3.lilas, T3.folha][i]; c.fillRect(52 + i * 108, 278 - h, 76, h) }) }, 74), la(4, -8), [[37, 37]])
  tem(Poder.bancada(34, 8).peca(), la(-8, -4), [[38, 38]], FRENTE)
  const pedido = tem(cartaz(28, (c) => { balao(c); interroga(c) }), la(-44, 10, 18), [[38, 38]])
  const vinte = tem(folhinha(p('até', 'up to'), p('20 dias', '20 days'), 34), la(27, 2), [[38, 38]])
  const dez = tem(folhinha(p('às vezes', 'sometimes'), '+ 10', 26), la(56, 10), [[38, 38]])
  const jornal = tem(jornal3d(38), la(-20, -4), [[39, 39]])
  const mic = tem(microfone().peca(), la(18, 16, 8), [[39, 39]], { tam: 1.2 })

  // pergunta e fim
  const pergunta = tem(cartaz(34, (c) => { balao(c); interroga(c) }), lc(6, 2, 14), [[40, 40]], { quando: (_, s) => 1 - Math.max(0, s.q10 ?? 0) })
  tem(Poder.placa(p('Ministério Público', 'Prosecutors'), 50), lc(38, 38, 0), [[40, 40]], { quando: (_, s) => Math.max(0, s.q10 ?? 0) })
  const certo = tem(anel(15), lc(38, 14, 0.6), [[40, 40]], { quando: (_, s) => Math.max(0, s.q10 ?? 0) })
  tem(Cidade.mastro().peca(), CAMPO, [[41]], { tam: 0.86 })
  const bandeira = tem(bandeiraDoBrasil(), la(0, 0, 50), [[41]], { tam: 0.86 })

  const v = (q: Ponto, z: number, w: number, h: number) => [...chao2(q), z, w, h, 0] as const
  const olha = (o: Parameters<typeof salta>[0], t: number, k: number, largo = 9, dura = 5) => { const d = largo * onda(t, dura); o.position.x += k * d * Math.SQRT1_2; o.position.z -= k * d * Math.SQRT1_2; o.position.y += k * 1.6 * onda(t, dura / 2) }
  const conversa = (k: number, t: number, quais: readonly number[], dura = 1.8) => quais.forEach((g, i) => fala(gente[g], t, k * vez(t, quais.length, dura, i), i))
  /** Os dois votos do painel vão enchendo, um terço por vez. */
  const enche = (l: ReturnType<typeof tercos>, k: number, x: number) => l.forEach(([, c], i) => { if (c) c.scale.multiplyScalar(Math.max(0.001, mistura(1, morro(x, 0.06 + i * 0.2, 0.2 + i * 0.2, 0.93, 1), k))) })
  const caso = (i: number) => ({
    v: v(lc(0, 2), 22, 144, 98), g: quem(so(25, lc(-30, 18))),
    vida(k: number, t: number) { placares[i].scale.multiplyScalar(1 + k * 0.03 * onda(t, 3.2)); mao(gente[25], 0) },
  })

  return { folga: true, ...pronta([
    {
      v: v(la(0, 0), 14, 136, 92), g: quem(so(11, la(-6, -6)), so(0, la(-34, 10)), so(1, la(30, 8)), so(2, la(44, -14)), so(3, la(-44, -14))), maos: (i) => i === 11,
      vida(k, t) { const x = ciclo(t, 6); passeia(bolaDoJogo, k, x, [[0, la(14, 4)], [0.16, la(28, 12)], [0.4, la(-28, 12)], [0.6, la(28, 12)], [0.8, la(14, 4)], [1, la(14, 4)]]); salta(gente[1], k * morro(x, 0.1, 0.15, 0.18, 0.24), 3); salta(gente[0], k * morro(x, 0.36, 0.4, 0.44, 0.5), 3); const c = mistura(1, morro(x, 0.62, 0.7, 0.92, 0.98), k); cartao.scale.multiplyScalar(Math.max(0.001, c)); cartao.position.y += k * 2 * onda(t, 1.4) },
    },
    { v: v(la(0, 2), 19, 146, 98), g: quem(so(0, la(-56, 14)), so(1, la(-48, 26)), so(14, la(58, 14)), so(15, la(48, 26))), vida(k, t) { olha(lupa1, t, k, 6); conversa(k, t, [0, 14, 1, 15]) } },

    { v: v(lt(0, 0), 17, 130, 94), g: quem(so(14, lt(0, -8)), so(0, lt(-32, 20)), so(1, lt(32, 20))), vida(k, t) { conversa(k, t, [0, 1, 14], 2.2); for (const [i, n] of [[0, 0], [1, 1]]) mao(gente[i], k * 0.7 * vez(t, 3, 2.2, n)) } },
    { v: v(lt(0, 0), 23, 132, 98), g: quem(), vida(k, t) { livrao.scale.multiplyScalar(1 + k * 0.05 * onda(t, 3)); em(aro, lt(0, 26, 0.6)); mostra(aro, k * (0.9 + 0.1 * onda(t, 3))) } },
    {
      v: v(lt(0, 12), 13, 156, 104), g: quem([14, 24, (i) => { const q = lugar(i); return [q[0], q[1], i === 10 ? 0 : 5] as Ponto }]),
      vida(k, t) {
        const x = ciclo(t, 9)
        const fim: Ponto = [lugar(10)[0], lugar(10)[1], 5]
        passeia(gente[24], k, x, [[0, lt(-44, 34)], [0.16, lt(-44, 34)], [0.42, lt(40, 34)], [0.58, lt(40, 34)], [0.78, fim], [0.96, fim], [1, lt(-44, 34)]])
        em(sim[0], lt(42, 42, 24)); carimba(sim[0], k, x, 0.44, 0.6, 0.8)
        salta(mini[0], k * morro(x, 0.02, 0.06, 0.1, 0.16), 2); salta(mini[1], k * morro(x, 0.4, 0.44, 0.48, 0.56), 2)
      },
    },
    { v: v(lt(0, 0), 18, 188, 112), g: quem([14, 16, (i) => lt([-62, 0, 62][i], [30, 12, 30][i])]), vida(k, t) { outros.forEach((o, i) => { const x = k * vez(t, 3, 2.4, i); salta(o, x, 3); fala(gente[14 + i], t, x, i) }) } },

    {
      v: v(lt(8, 2), 17, 142, 96), g: quem(so(0, lt(-14, 2, 6)), [1, 5, (i) => lt(-44 + i * 11, 26 + (i % 2) * 7)], so(14, lt(46, -2))),
      vida(k, t) { const x = ciclo(t, 6); voa(papel[0], (x - 0.1) / 0.36, lt(-10, 6, 18), lt(46, 6, 9), 14, k * 0.85); fala(gente[0], t, k * morro(x, 0.5, 0.56, 0.9, 0.96), 0); mao(gente[0], k * morro(x, 0.04, 0.1, 0.24, 0.3)); em(falas[0], lt(-14, 4, 26)); carimba(falas[0], k, x, 0.52, 0.92) },
    },
    { v: v(lt(4, 2), 16, 118, 84), g: quem(so(0, lt(-14, 8, 3)), so(1, lt(6, 8, 3))), vida(k, t) { conversa(k, t, [0, 1], 2.4); em(falas[0], lt(-14, 9, 22)); mostra(falas[0], k * vez(t, 2, 2.4, 0)); em(falas[1], lt(6, 9, 22)); mostra(falas[1], k * vez(t, 2, 2.4, 1)); gratis.scale.multiplyScalar(1 + k * 0.06 * onda(t, 3)) } },
    { v: v(lt(4, 2), 17, 126, 88), g: quem(so(0, lt(-4, 30)), so(1, lt(58, 26))), vida(k, t) { const x = ciclo(t, 6) * 3; const i = Math.floor(x); passeia(lupa2, k, ciclo(t, 6), [[0, lt(10, 18, 25)], [0.33, lt(28, 20, 25)], [0.66, lt(46, 18, 25)], [0.95, lt(46, 18, 25)], [1, lt(10, 18, 25)]]); salta(notas[i], k * morro(x - i, 0.2, 0.4, 0.6, 0.8), 2); voa(moedas[0], x - i, lt(-32, 8, 26), lt(10 + i * 18, 8, 16), 10, k * 1.2) } },
    { v: v(lt(0, 0), 15, 132, 88), g: quem(so(12, lt(-26, -20)), so(13, lt(30, -20))), vida(k, t) { passeia(lupa3, k, ciclo(t, 8), [[0, lt(-20, 12, 22)], [0.45, lt(32, 14, 22)], [0.55, lt(32, 14, 22)], [1, lt(-20, 12, 22)]]); conversa(k, t, [12, 13], 2.4) } },
    { v: v(lt(0, 0), 17, 124, 88), g: quem(so(0, lt(4, 28)), so(1, lt(44, 26))), vida(k, t) { olha(lupa4, t, k, 16, 7); conversa(k, t, [0, 1], 2.6) } },

    {
      v: v(la(0, 0), 15, 136, 94), g: quem([0, 5, (i) => { const q = lugarPrato(i); const o = la(i < 3 ? -28 : 28, 14); return [o[0] + (q[0] - o[0]) * 2.3, o[1] + (q[1] - o[1]) * 2.3, 0] }]),
      vida(k, t) { const x = ciclo(t, 7); pratos.forEach((o, i) => { if (i === 3 || i === 1) o.scale.multiplyScalar(Math.max(0.001, 1 - k * morro(x, 0.2 + i * 0.12, 0.3 + i * 0.12, 0.9, 1))) }); for (const i of [4, 5]) mao(gente[i], k * vez(t, 2, 2.2, i - 4)) },
    },
    { v: v(la(0, 0), 17, 136, 94), g: quem([0, 6, (i) => { const a = (i / 7) * 6.283; const o = la(0, 16); return [o[0] + Math.cos(a) * 28, o[1] + Math.sin(a) * 28, 0] }]), vida(k, t) { flutua(aviso, t, k, 2); conversa(k, t, [0, 3, 5, 1], 1.7); mao(gente[3], k * vez(t, 4, 1.7, 1)) } },
    { v: v(lt(0, 2), 17, 116, 84), g: quem(so(0, lt(-40, 6)), so(1, lt(40, 6))), vida(k, t) { const x = ciclo(t, 6) * 3; const i = Math.floor(x); passeia(lupa5, k, ciclo(t, 6), [[0, lt(-18, 8, 28)], [0.33, lt(0, 8, 28)], [0.66, lt(18, 8, 28)], [0.95, lt(18, 8, 28)], [1, lt(-18, 8, 28)]]); salta(compra[i], k * morro(x - i, 0.2, 0.4, 0.6, 0.8), 2); conversa(k, t, [0, 1], 3) } },
    {
      v: v(lt(0, 4), 16, 144, 96), g: quem([12, 13, (i) => lt(-56 + i * 13, 12)], so(0, lt(-2, 16))),
      vida(k, t) { const x = ciclo(t, 7); voa(papel[0], (x - 0.05) / 0.3, lt(-44, 14, 13), lt(-4, 18, 13), 10, k * 0.8); voa(papel[1], (x - 0.48) / 0.32, lt(2, 16, 13), lt(44, 6, 13), 10, k * 0.8); mao(gente[13], k * morro(x, 0, 0.05, 0.16, 0.24)); mao(gente[0], k * morro(x, 0.42, 0.48, 0.58, 0.66)) },
    },
    { v: v(lt(0, 0), 17, 134, 94), g: quem(so(14, lt(0, -8)), so(0, lt(-42, 16)), so(1, lt(34, 14)), so(2, lt(48, 18))), vida(k, t) { conversa(k, t, [0, 1, 14], 2.4); mao(gente[0], k * 0.7 * vez(t, 3, 2.4, 0)); mao(gente[1], k * 0.7 * vez(t, 3, 2.4, 1)); em(falas[0], lt(-42, 17, 18)); mostra(falas[0], k * vez(t, 3, 2.4, 0)); em(falas[1], lt(34, 15, 18)); mostra(falas[1], k * vez(t, 3, 2.4, 1)) } },
    { v: v(lt(0, 0), 16, 138, 92), g: quem(so(2, passo(1, 6))), vida(k, t) { flutua(duvida, t, k, 2); passaAnel(solo, k, t, [0, 1, 2, 3, 4].map((n) => [passo(n)[0], passo(n)[1], 1.8] as Ponto), 1.3) } },

    { v: v(lc(0, 0), 18, 140, 98), g: quem([0, 7, (i) => { const a = (i / 8) * 6.283 + 0.2; const o = lc(0, 16); return [o[0] + Math.cos(a) * 29, o[1] + Math.sin(a) * 29, 0] }]), vida(k, t) { conversa(k, t, [0, 4, 2, 6], 1.7); lupa6.position.x += k * 5 * onda(t, 5); lupa6.position.z += k * 5 * onda(t, 5, 0.25) } },
    { v: v(lc(2, 2), 19, 150, 98), g: quem(), vida(k, t) { const x = ciclo(t, 6); enche(assina[0], k, x); enche(assina[1], k, Math.max(0, x - 0.16)) } },
    { v: v(lc(2, 0), 19, 132, 94), g: quem(so(0, lc(-48, 22)), so(1, lc(8, 28))), vida(k, t) { olha(lupa7, t, k, 7); conversa(k, t, [0, 1], 2.4) } },
    {
      v: v(lc(4, 2), 18, 146, 98), g: quem([0, 2, (i) => lc(-38 + i * 12, -4)], so(9, lc(38, 14))),
      vida(k, t) { const x = ciclo(t, 6); cede(relato, k); voa(papel[0], (x - 0.12) / 0.44, lc(-26, 8, 9), lc(36, 16, 13), 16, k); if (x < 0.12) { em(papel[0], lc(-26, 8, 8)); mostra(papel[0], k) } else if (x > 0.56) { em(papel[0], lc(32, 18, 8)); mostra(papel[0], k * (1 - entre(x, 0.92, 1)) * 0.9) } mao(gente[1], k * morro(x, 0.04, 0.12, 0.24, 0.32)); mao(gente[9], k * morro(x, 0.46, 0.54, 0.7, 0.8)) },
    },

    { v: v(lc(0, 0), 20, 130, 96), g: quem(so(25, lc(-14, 24))), vida(k, t) { livro2.scale.multiplyScalar(1 + k * 0.05 * onda(t, 3)) } },
    {
      v: v(lc(0, 0), 19, 138, 96), g: quem(so(0, lc(-42, 24)), so(1, lc(20, 14, 10.6))),
      vida(k, t) { const x = ciclo(t, 7); cede(denuncia, k); voa(papel[0], (x - 0.06) / 0.3, lc(-36, 24, 12), lc(12, 20, 12), 12, k); if (x > 0.36) { em(papel[0], lc(10, 22, 6)); mostra(papel[0], k * (1 - entre(x, 0.93, 1))) } mao(gente[0], k * morro(x, 0, 0.06, 0.16, 0.24)); em(duv, lc(20, 16, 28)); mostra(duv, k * morro(x, 0.44, 0.52, 0.9, 0.97)) },
    },
    { v: v(lc(0, 0), 26, 132, 96), g: quem(), vida(k, t) { enche(painel[0], k, ciclo(t, 6)) } },
    { v: v(lc(2, 2), 17, 142, 94), g: quem(so(25, lc(46, 10)), so(1, lc(0, 0, 9.6))), maos: (i) => i === 1, vida(k, t) { const x = ciclo(t, 8); passeia(gente[25], k, x, [[0, lc(22, 8)], [0.3, lc(46, 10)], [0.94, lc(46, 10)], [1, lc(22, 8)]]); acena(gente[1], 1, t, k) } },
    { v: v(lc(0, 0), 26, 132, 96), g: quem(), vida(k, t) { enche(painel[1], k, ciclo(t, 6)) } },
    { v: v(lc(2, 0), 18, 130, 92), g: quem(so(25, lc(4, 18))), vida(k, t) { const x = ciclo(t, 8); passeia(gente[25], k, x, [[0, lc(-26, 14)], [0.12, lc(-26, 14)], [0.36, lc(4, 18)], [0.94, lc(4, 18)], [1, lc(-26, 14)]]); oito.scale.multiplyScalar(1 + k * 0.04 * onda(t, 3)) } },

    caso(0), caso(1), caso(2), caso(3), caso(4), caso(5),

    { v: v(lc(0, 2), 16, 128, 90), g: quem(so(0, lc(-10, 18)), so(1, lc(50, 18))), vida(k, t) { const x = ciclo(t, 9); passeia(gente[0], k, x, [[0, lc(-30, 16)], [0.14, lc(-30, 16)], [0.34, lc(-10, 18)], [0.94, lc(-10, 18)], [1, lc(-30, 16)]]); passeia(gente[1], k, x, [[0, lc(30, 16)], [0.2, lc(30, 16)], [0.4, lc(50, 18)], [0.94, lc(50, 18)], [1, lc(30, 16)]]) } },
    { v: v(lc(0, 6), 13, 104, 74), g: quem(so(0, lc(-28, 14)), so(1, lc(28, 14))), vida(k, t) { const x = ciclo(t, 6); passeia(sacola, k, x, [[0, lc(-16, 14)], [0.2, lc(-16, 14)], [0.55, lc(16, 14)], [0.92, lc(16, 14)], [1, lc(-16, 14)]]); for (let i = 0; i < 3; i++) { em(moedas[i], lc(-4 + i * 4, 15, 20 + i * 2)); mostra(moedas[i], k * morro(x, 0.22 + i * 0.05, 0.3 + i * 0.05, 0.44 + i * 0.05, 0.54 + i * 0.05), 0.9) } mao(gente[0], k * morro(x, 0.05, 0.14, 0.3, 0.4)); mao(gente[1], k * morro(x, 0.4, 0.5, 0.7, 0.8)); em(nao, lc(0, 16, 26)); carimba(nao, k, x, 0.62, 0.92) } },
    { v: v(lc(0, 4), 15, 138, 92), g: quem(so(0, lc(0, 24, 5.4)), [1, 10, (i) => meiaRoda(lc, 10, 46, i, 0.1)]), vida(k, t) { const x = ciclo(t, 7); fala(gente[0], t, k * morro(x, 0.02, 0.08, 0.5, 0.56), 0); em(falas[0], lc(0, 26, 24)); mostra(falas[0], k * morro(x, 0.04, 0.12, 0.5, 0.58)); for (let i = 1; i < 11; i++) mao(gente[i], k * (i % 3 ? 1 : 0) * morro(x, 0.62 + i * 0.012, 0.68 + i * 0.012, 0.9, 0.98)) } },
    { v: v(lt(0, 6), 14, 144, 96), g: quem(so(0, passo(1)), so(1, passo(4))), vida(k, t) { passaAnel(solo, k, t, [[...chao2(passo(1)), 1.8] as Ponto, [...chao2(passo(4)), 1.8] as Ponto], 2.6) } },

    { v: v(la(4, 0), 24, 122, 92), g: quem([0, 3, (i) => la(-42 + i * 28, 26 + (i % 2) * 6)]), vida(k, t) { portal.scale.multiplyScalar(1 + k * 0.03 * onda(t, 3)); conversa(k, t, [0, 2, 1, 3], 1.6) } },
    { v: v(la(6, 2), 17, 142, 92), g: quem(so(0, la(-44, 10)), so(1, la(-8, -12))), vida(k, t) { const x = ciclo(t, 7); flutua(pedido, t, k, 1.6); mao(gente[0], k * morro(x, 0.02, 0.08, 0.24, 0.3)); voa(papel[0], (x - 0.44) / 0.3, la(-8, 0, 12), la(-40, 12, 12), 12, k * 0.8); vinte.scale.multiplyScalar(1 + k * 0.08 * morro(x, 0.24, 0.3, 0.38, 0.46)); dez.scale.multiplyScalar(1 + k * 0.08 * morro(x, 0.34, 0.4, 0.48, 0.56)) } },
    { v: v(la(0, 2), 21, 122, 90), g: quem(so(0, la(12, 16)), so(1, la(28, 16)), [2, 4, (i) => la(-44 + i * 20, 32)]), vida(k, t) { conversa(k, t, [1, 0], 2); passeia(mic, k, ciclo(t, 4), [[0, la(18, 16, 8)], [0.45, la(18, 16, 8)], [0.5, la(22, 16, 8)], [0.95, la(22, 16, 8)], [1, la(18, 16, 8)]]); jornal.scale.multiplyScalar(1 + k * 0.03 * onda(t, 3)) } },
    {
      v: v(lc(4, 2), 18, 146, 98), q: 'q10', g: quem([0, 2, (i) => lc(-38 + i * 12, -4)], so(9, lc(38, 14))),
      vida(k, t, s) { const c = Math.max(0, s.q10 ?? 0); flutua(pergunta, t, k, 2); conversa(k * (1 - c), t, [0, 1, 2], 1.6); const x = ciclo(t, 5); if (c > 0) { relato.scale.multiplyScalar(1 - k * c * 0.99); voa(papel[0], (x - 0.05) / 0.5, lc(-26, 8, 9), lc(36, 16, 13), 16, k * c) } certo.scale.multiplyScalar(1 + k * 0.06 * onda(t, 2.4)) },
    },
    { v: [0, 2, 30, 226, 168, 0], g: quem([0, 13, (i) => { const a = (i / 14) * 6.283; return la(Math.cos(a) * 38, 6 + Math.sin(a) * 30) }]), maos: () => true, vida(k, t) { for (let i = 0; i < 14; i++) acena(gente[i], i, t, k); tremula(bandeira.children[0] as Parameters<typeof tremula>[0], t, k, 40) } },
  ], pisos) }
}
