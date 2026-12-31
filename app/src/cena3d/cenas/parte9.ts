import { balao, bandeiraDoBrasil, folhaDeFrente, interroga, linhas, selo } from '../cartazes'
import * as Cidade from '../cidade3d'
import { bandeirola, botoesNaTela, cabine, cadeado, celular3d, chao2, computador, CORES_PARTIDO, elenco, folhinha, ideia, jornal3d, marca, mensagem, pilha, poeMochila, so, titulo3d, umEmCem, urnaEletronica } from '../eleicao3d'
import { entre, mistura, type Ponto } from '../linha'
import type { Montador } from '../palco3d'
import { anel, cartaz, em, Forma, T3 } from '../pecas3d'
import * as Poder from '../poderes3d'
import { carimba, daqui, meiaRoda, mostra, roteiro, salta } from '../roteiro'
import { acena, ciclo, fala, flutua, mao, morro, onda, passeia, tremula, vez, voa } from '../vivo'

// Parte 9: Como participar. A praça, o lado do Congresso e a escola.
const PRACA: Ponto = [0, 0, 0]
const CONG: Ponto = [255, -30, 0]
const ESC: Ponto = [-20, 285, 0]
const la = daqui(PRACA)
const lc = daqui(CONG)
const le = daqui(ESC)
const FRENTE = { gira: Math.PI / 4 }

const N = 24
const quem = elenco(N)
/** Ana e Léo, os dois amigos da história do grêmio. */
const ANA = 20
const LEO = 21

export const monta: Montador = ({ en }) => {
  const p = <A, B>(pt: A, ing: B) => (en ? ing : pt)
  // 10 a 21: estudantes, com mochila
  const { gente, tem, solto, soltos, arvores, pronta } = roteiro(N, { [ANA]: T3.tijolo, [LEO]: T3.lilas })
  for (let i = 10; i < 22; i++) poeMochila(gente[i], [T3.marinho, T3.folha, T3.madeira][i % 3])

  const ilha = (x: number, y: number, w: number, d: number) => tem(new Forma().bloco(x, y, -3, w, d, 3, T3.laje).bloco(x, y, -9, w, d, 6, T3.laje2).chao(), PRACA)
  const pisos = [ilha(-98, -98, 200, 200), ilha(155, -130, 200, 200), ilha(-120, 185, 200, 200)]
  arvores([[-88, -86], [-6, -90, 1.2], [90, -40], [80, 90, 1.1], [-88, 0], [168, -118], [262, -120, 1.2], [342, -50], [168, 56, 1.1], [342, 58], [-108, 196], [-10, 196, 1.2], [68, 196], [-108, 372], [68, 372, 1.1]])

  const sim = soltos(cartaz(17, (c) => selo(c, '#3d8b4d', true)), 3)
  const nao = solto(cartaz(17, (c) => selo(c, '#c2492c', false)))
  for (const s of [...sim, nao]) s.material.depthTest = false
  const duvida = solto(cartaz(24, (c) => { balao(c); interroga(c) }))
  const papel = soltos(folhaDeFrente(), 3)
  const votos = soltos(Cidade.cedula().peca(), 2)
  const placa = (t: string, w: number, onde: Ponto, de: number, ate = de) => tem(Poder.placa(t, w), onde, [[de, ate]])
  const balaoCom = (o: Ponto, m: number, w = 24) => tem(cartaz(w, (c) => { balao(c); linhas(c) }), o, [[m, m]])

  // participar o ano todo
  const jeitos = [tem(ideia(24), la(-44, -2, 18), [[0, 0]]), tem(cartaz(24, (c) => { balao(c); interroga(c) }), la(-15, 6, 18), [[0, 0]]), balaoCom(la(15, 6, 18), 0), tem(Poder.lupa3d().peca(), la(50, 6, 26), [[0, 0]], { tam: 0.8, ...FRENTE })]
  tem(Cidade.escola().peca(), la(0, -26), [[1, 1]])

  // antes da eleição
  tem(titulo3d(en, 46), la(-32, -2), [[4, 4]], { tam: 0.92 })
  const urna = tem(urnaEletronica(en), la(36, -4), [[4, 4]])
  const anos = [p('15 anos', 'Age 15'), p('16 anos', 'Age 16')].map((t, i) => tem(Poder.placa(t, 34), la([-32, 36][i], 24, 0), [[4, 4]]))
  const fichas = [-32, 32].map((d) => tem(folhaDeFrente(), la(d, 4), [[2, 2]], { tam: 1.7 }))
  const lupa1 = tem(Poder.lupa3d().peca(), la(-31, 14, 30), [[2, 2]], { tam: 1.1, ...FRENTE })
  const fontes = [tem(jornal3d(30), la(-40, 0), [[3, 3]]), tem(computador((c) => desenhaVotos(c), 52), la(32, -6), [[3, 3]])]
  tem(Poder.bancada(36, 8).peca(), la(-22, -4), [[5, 5]], FRENTE)
  placa(p('Justiça Eleitoral', 'Electoral Justice'), 54, la(-22, 32, 0), 5)
  const prazo = tem(folhinha(p('dias antes', 'days before'), '150', 40), la(38, 2), [[5, 5]])

  // Congresso
  const casaS = tem(Poder.congresso3d().peca(), lc(24, -28), [[6, 7], [18, 18]], { tam: 0.86 })
  const luz1 = tem(ideia(28), lc(-44, 12, 18), [[6, 6]])
  placa(p('mais de 12 anos', 'over 12'), 46, lc(-38, 44, 0), 6)
  const apoio = tem(pilha(CORES_PARTIDO[0], 8, 0, 5).peca(), lc(-36, 10), [[7, 7]], { ...FRENTE, tam: 1.1 })
  placa(p('20 mil apoios', '20,000 supporters'), 48, lc(-36, 30, 0), 7)
  const quatro = tem(folhinha(p('em', 'within'), p('4 meses', '4 months'), 34), lc(6, 22), [[7, 7]])
  const opina = tem(celular3d(botoesNaTela(p('O que você acha?', 'What do you think?'), [p('Concordo', 'I agree'), p('Discordo', 'I disagree'), p('Comentar', 'Comment')]), 30), lc(-22, 8), [[8, 8]])
  tem(Poder.congresso3d().peca(), lc(38, -20), [[8, 8]], { tam: 0.7 })
  tem(Cidade.mesa().peca(), lc(0, -2), [[9, 9]], { tam: 1.25 })
  tem(Poder.congresso3d().peca(), lc(0, -52), [[9, 9]], { tam: 0.8 })
  const pede = tem(umEmCem(46), lc(-28, -2), [[10, 10]])
  const lei = tem(folhaDeFrente(), lc(36, 2), [[10, 10]], { tam: 2.1 })
  placa(p('1 em cada 100', '1 in every 100'), 44, lc(-28, 20, 0), 10)

  // perguntar, reclamar, pedir
  const fala5 = tem(celular3d(botoesNaTela('Fala.BR', p(['Reclamar', 'Sugerir', 'Elogiar', 'Pedir', 'Denunciar'], ['Complain', 'Suggest', 'Praise', 'Request', 'Report'])), 34), la(0, -4), [[11, 11]])
  tem(Poder.bancada(40, 8).peca(), la(14, -4), [[12, 12]], FRENTE)
  const pedido = tem(cartaz(26, (c) => { balao(c); interroga(c) }), la(-28, 12, 18), [[12, 12]])
  tem(Cidade.escola().peca(), le(0, -40), [[13, 13], [15, 15]], { tam: 0.9 })
  tem(Cidade.mesa().peca(), le(0, 14), [[13, 14]], { tam: 1.35 })
  tem(Cidade.posto().peca(), le(0, -40), [[14, 14]], { tam: 0.95 })
  const lugarNaMesa = (i: number, n: number, r = 31): Ponto => { const a = ((i + 0.5) / n) * 6.283; const o = le(0, 14); return [o[0] + Math.cos(a) * r, o[1] + Math.sin(a) * r, 0] }
  const metade = Array.from({ length: 5 }, (_, i) => tem(new Forma().cil(0, 0, 0, 6, 0.7, T3.ouro, 6, 28).peca(), lugarNaMesa(i, 10), [[14, 14]]))
  placa(p('quem usa o SUS', 'health care users'), 46, le(0, 58, 0), 14)

  // crianças e jovens
  const votacao = tem(Cidade.urna().peca(), le(16, 10), [[15, 15]], { ...FRENTE, tam: 1.1 })
  placa(p('Grêmio', 'Student union'), p(30, 42), le(16, 32, 0), 15)
  const gibi = tem(computador((c) => desenhaGibi(c), 70), le(2, -8), [[16, 16]])
  const virtual = tem(urnaEletronica(en), le(8, -6), [[17, 17]], { tam: 1.7 })
  const inventados = [0, 1, 2].map((i) => tem(marca(i, 16), le(-45 + i * 17, 30, 2), [[17, 17]]))
  tem(Cidade.tribuna().peca(), lc(34, 14), [[18, 18]], { tam: 0.8 })
  Array.from({ length: 7 }, (_, i) => tem(Poder.cadeira3d(T3.azul).peca(), meiaRoda(lc, 7, 40, i, 0.05, 0), [[19, 19]], { tam: 0.85, gira: Math.PI / 4 }))
  tem(Poder.congresso3d().peca(), lc(0, -52), [[19, 19]], { tam: 0.8 })
  placa(p('uma semana no Senado', 'one week in the Senate'), 60, lc(0, 36, 0), 19)

  // Ana e Léo
  ;[0, 1].map((n) => tem(bandeirola(n), le([-56, 40][n], -8), [[20, 22]]))
  ;[20, 21, 22].flatMap((m) => [placa(p('Ana: Chapa 1', 'Ana: Ticket 1'), 40, le(-26, 36, 0), m), placa(p('Léo: Chapa 2', 'Léo: Ticket 2'), 40, le(26, 36, 0), m)])
  const falaA = balaoCom(le(-24, 6, 19), 21, 26)
  const falaL = balaoCom(le(24, 6, 19), 22, 26)
  tem(cabine().peca(), le(-18, -4), [[23, 23]], { tam: 1.05, gira: Math.PI / 4 })
  const caixa = tem(Cidade.urna().peca(), le(26, 0), [[23, 23]], FRENTE)
  const tranca = tem(cadeado(22), le(-18, 4, 29), [[23, 23]])
  tranca.material.depthTest = false
  tem(Poder.quadra(118, 72).peca(), le(0, 6), [[24, 24]], { gira: Math.PI / 4 })
  const bola = tem(Cidade.bola().peca(), le(0, 12), [[24, 24]], { tam: 1.4 })
  ;[6, 4].map((n, i) => tem(pilha(CORES_PARTIDO[i], n, 0, 4).peca(), le(-8 + i * 16, -34), [[24, 24]], FRENTE))
  const dif = [0, 1].map((n) => tem(marca(n, 22), le([-15, 15][n], 6, 18), [[25, 25]]))

  // antes de compartilhar
  const fone = tem(celular3d(mensagem(false), 32), la(-8, 0), [[26, 26]])
  const lupa2 = tem(Poder.lupa3d().peca(), la(-20, 10, 50), [[26, 26]], { tam: 1.05, ...FRENTE })
  tem(jornal3d(46), la(-4, -2), [[27, 27]])
  const marcador = tem(new Forma().bloco(-26, -0.6, -1.6, 52, 1.2, 3.2, T3.ouro).peca(false), la(-3, 5, 8), [[27, 27]], FRENTE)
  const tres = [-40, 0, 40].map((d, i) => tem(i === 1 ? computador((c) => desenhaNoticia(c), 44) : jornal3d(27), la(d, i === 1 ? -8 : 2), [[28, 28]]))
  const susto = tem(celular3d(mensagem(true), 32), la(0, -2), [[29, 29], [31, 31], [33, 33]])
  const confere = tem(computador((c) => desenhaConfere(c), 72), la(2, -6), [[30, 30]])
  placa('Fato ou Boato', 44, la(-24, 34, 0), 30)
  placa('Comprove', 34, la(26, 34, 0), 30)

  // perguntas e fim
  const q1 = tem(cartaz(32, (c) => { balao(c); interroga(c) }), la(38, 6, 12), [[32, 33]], { quando: (T, s) => 1 - Math.max(0, (T < 32.5 ? s.q8 : s.q9) ?? 0) })
  tem(titulo3d(en, 50), la(-20, 0), [[32, 32]])
  const quinze = tem(folhinha(p('já dá', 'you can'), p('15 anos', 'at 15'), 38), la(36, 2), [[32, 32]], { quando: (_, s) => Math.max(0, s.q8 ?? 0) })
  const lupa3 = tem(Poder.lupa3d().peca(), la(36, 8, 28), [[33, 33]], { tam: 1.2, ...FRENTE, quando: (_, s) => Math.max(0, s.q9 ?? 0) })
  tem(Cidade.mastro().peca(), PRACA, [[34]], { tam: 0.86 })
  const bandeira = tem(bandeiraDoBrasil(), la(0, 0, 50), [[34]], { tam: 0.86 })
  const alto = solto(anel(16))

  const v = (q: Ponto, z: number, w: number, h: number) => [...chao2(q), z, w, h, 0] as const
  const conversa = (k: number, t: number, quais: readonly number[], dura = 1.8) => quais.forEach((g, i) => fala(gente[g], t, k * vez(t, quais.length, dura, i), i))
  const maos = (k: number, t: number, quais: readonly number[], dura = 1.2) => quais.forEach((g, i) => { const x = k * vez(t, quais.length, dura, i); mao(gente[g], x); acena(gente[g], i, t, x) })
  const depois = quem(so(ANA, le(-26, 6)), so(LEO, le(26, 6)))

  return { folga: true, ...pronta([
    { v: v(la(2, 2), 20, 140, 96), g: quem([0, 3, (i) => la(-44 + i * 29.4, [-4, 4, 4, 4][i])], [10, 13, (i) => la(-40 + i * 27, 34 + (i % 2) * 5)]), vida(k, t) { jeitos.forEach((o, i) => { const x = k * vez(t, 4, 1.8, i); salta(o, x, 3); mao(gente[i], x) }) } },
    { v: v(la(0, 2), 15, 130, 92), g: quem([10, 19, (i) => la(-54 + i * 12, 22 + (i % 3) * 7)]), vida(k, t) { maos(k, t, [10, 13, 16, 19, 12, 15, 18], 1.1) } },

    { v: v(la(0, 2), 19, 124, 90), g: quem(so(0, la(0, 28)), so(1, la(-48, 24)), so(2, la(48, 24))), vida(k, t) { passeia(lupa1, k, ciclo(t, 7), [[0, la(-31, 14, 30)], [0.4, la(-31, 14, 30)], [0.52, la(33, 14, 30)], [0.9, la(33, 14, 30)], [1, la(-31, 14, 30)]]); const x = ciclo(t, 7); salta(fichas[0], k * morro(x, 0.08, 0.16, 0.24, 0.34), 1.6); salta(fichas[1], k * morro(x, 0.56, 0.64, 0.72, 0.82), 1.6) } },
    { v: v(la(-2, 2), 19, 128, 92), g: quem(so(0, la(-8, 26)), so(1, la(6, 32))), vida(k, t) { fontes.forEach((o, i) => o.scale.multiplyScalar(1 + k * 0.06 * vez(t, 2, 2.4, i))); conversa(k, t, [0, 1], 2.4) } },
    { v: v(la(2, 2), 19, 140, 94), g: quem(so(10, la(-62, 14)), so(11, la(62, 14))), vida(k, t) { const x = ciclo(t, 6); anos[0].scale.multiplyScalar(1 + k * 0.1 * morro(x, 0.06, 0.12, 0.3, 0.4)); mao(gente[10], k * morro(x, 0.06, 0.12, 0.3, 0.4)); anos[1].scale.multiplyScalar(1 + k * 0.1 * morro(x, 0.52, 0.58, 0.8, 0.9)); mao(gente[11], k * morro(x, 0.52, 0.58, 0.8, 0.9)); urna.confirma.position.z -= k * morro(x, 0.62, 0.66, 0.7, 0.74) } },
    { v: v(la(2, 2), 18, 136, 92), g: quem(so(10, la(-50, 10)), so(0, la(-22, -13))), vida(k, t) { const x = ciclo(t, 6); voa(papel[0], (x - 0.08) / 0.32, la(-48, 12, 12), la(-24, 0, 10), 10, k * 0.8); mao(gente[10], k * morro(x, 0, 0.08, 0.2, 0.3)); em(sim[0], la(-22, 0, 19)); carimba(sim[0], k, x, 0.42, 0.9, 0.9); prazo.scale.multiplyScalar(1 + k * 0.05 * onda(t, 3)) } },

    { v: v(lc(0, 0), 19, 144, 98), g: quem(so(10, lc(-44, 10)), so(0, lc(-24, 24))), vida(k, t) { const x = ciclo(t, 6); flutua(luz1, t, k, 1.6); mao(gente[10], k * morro(x, 0.04, 0.12, 0.3, 0.4)); voa(papel[0], (x - 0.18) / 0.44, lc(-38, 12, 16), lc(24, -6, 14), 16, k * 0.9); salta(casaS, k * morro(x, 0.6, 0.66, 0.7, 0.8), 1.6) } },
    { v: v(lc(0, 0), 21, 144, 98), g: quem([0, 4, (i) => lc(-58 + i * 11, 48 + (i % 2) * 4)]), vida(k, t) { const x = ciclo(t, 7); apoio.scale.y *= mistura(1, 0.1 + 0.9 * morro(x, 0.04, 0.5, 0.94, 1), k); for (let i = 0; i < 5; i++) mao(gente[i], k * morro(x, 0.04 + i * 0.09, 0.1 + i * 0.09, 0.9, 0.97)); quatro.scale.multiplyScalar(1 + k * 0.06 * morro(x, 0.5, 0.56, 0.62, 0.7)); voa(papel[0], (x - 0.6) / 0.26, lc(-30, 10, 36), lc(22, -10, 16), 12, k * 0.9) } },
    { v: v(lc(2, 0), 25, 128, 92), g: quem(so(0, lc(-52, 18)), so(10, lc(8, 22))), vida(k, t) { opina.scale.multiplyScalar(1 + k * 0.03 * onda(t, 3)); maos(k, t, [0, 10], 2.2) } },
    { v: v(lc(0, 0), 16, 140, 96), g: quem([0, 9, (i) => { const a = ((i + 0.5) / 10) * 6.283; const o = lc(0, -2); return [o[0] + Math.cos(a) * 30, o[1] + Math.sin(a) * 30, 0] }]), vida(k, t) { conversa(k, t, [0, 5, 3, 8, 1], 1.7) } },
    { v: v(lc(2, 0), 25, 128, 94), g: quem(so(0, lc(8, 26)), so(1, lc(22, 28)), so(2, lc(52, 26))), vida(k, t) { pede.scale.multiplyScalar(1 + k * 0.03 * onda(t, 3)); const x = ciclo(t, 5) * 3; const i = Math.floor(x); mao(gente[i], k * morro(x - i, 0.1, 0.25, 0.7, 0.9)); salta(lei, k * morro(x - i, 0.3, 0.4, 0.5, 0.65), 1.4) } },

    { v: v(la(0, 0), 32, 116, 92), g: quem(so(0, la(-34, 14)), so(1, la(32, 14)), so(10, la(44, 4))), vida(k, t) { fala5.scale.multiplyScalar(1 + k * 0.02 * onda(t, 3)); conversa(k, t, [0, 1, 10], 1.8) } },
    { v: v(la(0, 2), 17, 122, 86), g: quem(so(0, la(-28, 12)), so(1, la(14, -14))), vida(k, t) { const x = ciclo(t, 6); flutua(pedido, t, k * (1 - morro(x, 0.4, 0.44, 0.94, 1)), 1.6); voa(papel[0], (x - 0.3) / 0.34, la(12, 0, 12), la(-24, 14, 12), 12, k * 0.85); mao(gente[1], k * morro(x, 0.22, 0.3, 0.42, 0.5)); mao(gente[0], k * morro(x, 0.54, 0.62, 0.86, 0.94)) } },
    { v: v(le(0, 2), 17, 142, 98), g: quem([0, 5, (i) => lugarNaMesa(i, 9)], [10, 12, (i) => lugarNaMesa(i + 6, 9)]), vida(k, t) { conversa(k, t, [0, 11, 3, 10, 5], 1.7); mao(gente[11], k * vez(t, 5, 1.7, 1)) } },
    { v: v(le(0, 6), 16, 144, 100), g: quem([0, 9, (i) => { const q = lugarNaMesa(i, 10); return [q[0], q[1], i < 5 ? 0.7 : 0] as Ponto }]), vida(k, t) { metade.forEach((o) => o.scale.multiplyScalar(1 + k * 0.08 * onda(t, 2.6))); conversa(k, t, [0, 6, 2, 8, 4], 1.7) } },

    {
      v: v(le(-2, 2), 17, 136, 96), g: quem([10, 16, (i) => le(-58 + i * 9.6, 18 + (i % 2) * 5)]),
      vida(k, t) { const x = ciclo(t, 8.4) * 6; const i = Math.floor(x); const g = gente[10 + i].position; mao(gente[10 + i], k * morro(x - i, 0, 0.15, 0.4, 0.6)); voa(votos[0], (x - i - 0.15) / 0.6, [g.x, g.z, 14], le(16, 10, 25), 11, k); salta(votacao, k * morro(x - i, 0.72, 0.78, 0.82, 0.95), 1.4) },
    },
    { v: v(le(2, 0), 24, 122, 92), g: quem([10, 14, (i) => le(-36 + i * 18, 26 + (i % 2) * 6)]), vida(k, t) { gibi.scale.multiplyScalar(1 + k * 0.025 * onda(t, 3)); maos(k, t, [10, 12, 14, 11, 13], 1.4) } },
    { v: v(le(0, 0), 22, 136, 94), g: quem([10, 13, (i) => le(8 + i * 13, 28 + (i % 2) * 6)]), vida(k, t) { inventados.forEach((o, i) => salta(o, k * vez(t, 3, 1.6, i), 3)); virtual.confirma.position.z -= k * morro(ciclo(t, 4.8), 0.6, 0.66, 0.72, 0.8); mao(gente[13], k * morro(ciclo(t, 4.8), 0.5, 0.6, 0.76, 0.86)) } },
    { v: v(lc(4, 0), 18, 144, 98), g: quem(so(10, lc(34, 14, 4.8)), [11, 14, (i) => lc(-56 + i * 12, 14 + (i % 2) * 7)]), vida(k, t) { const x = ciclo(t, 6); for (let i = 0; i < 3; i++) voa(papel[i], (x - i * 0.12) / 0.42, lc(-52 + i * 12, 16, 13), lc(20, -8, 14), 16, k * 0.8); fala(gente[10], t, k * morro(x, 0.62, 0.68, 0.94, 0.99), 0); mao(gente[10], k * 0.7 * morro(x, 0.62, 0.68, 0.94, 0.99)) } },
    { v: v(lc(0, 0), 16, 142, 96), g: quem([10, 16, (i) => meiaRoda(lc, 7, 40, i, 0.05, 5)]), vida(k, t) { maos(k, t, [10, 12, 14, 16, 11, 13, 15], 1.2) } },

    { v: v(le(-2, 2), 19, 142, 98), g: depois, maos: () => true, vida(k, t) { acena(gente[ANA], 0, t, k); acena(gente[LEO], 2, t, k) } },
    { v: v(le(-2, 2), 21, 142, 100), g: depois, vida(k, t) { fala(gente[ANA], t, k, 0); flutua(falaA, t, k, 1.4) } },
    { v: v(le(-2, 2), 21, 142, 100), g: depois, vida(k, t) { fala(gente[LEO], t, k, 1); flutua(falaL, t, k, 1.4) } },
    { v: v(le(2, 0), 19, 122, 88), g: quem(so(ANA, le(-18, 4)), so(LEO, le(6, 22))), vida(k, t) { const x = ciclo(t, 5); flutua(tranca, t, k, 1.4); mao(gente[ANA], k * morro(x, 0.1, 0.2, 0.4, 0.5)); voa(votos[0], (x - 0.24) / 0.4, le(-14, 6, 14), le(26, 0, 23), 14, k); salta(caixa, k * morro(x, 0.66, 0.7, 0.74, 0.86), 1.6) } },
    { v: v(le(0, 0), 14, 134, 92), g: quem(so(ANA, le(-26, 12)), so(LEO, le(26, 12)), so(12, le(-12, 28)), so(15, le(14, -8))), vida(k, t) { const x = ciclo(t, 4.8); passeia(bola, k, x, [[0, le(0, 12)], [0.22, le(20, 14)], [0.5, le(-20, 14)], [0.76, le(20, 14)], [1, le(0, 12)]]); salta(gente[LEO], k * (morro(x, 0.16, 0.2, 0.24, 0.32) + morro(x, 0.7, 0.74, 0.78, 0.86)), 3); salta(gente[ANA], k * morro(x, 0.44, 0.48, 0.52, 0.6), 3) } },
    { v: v(le(0, 2), 17, 108, 78), g: quem(so(ANA, le(-15, 6)), so(LEO, le(15, 6)), [10, 15, (i) => le(-46 + i * 18, 32 + (i % 2) * 5)]), vida(k, t) { dif.forEach((o, i) => { flutua(o, t, k, 1.6, 3, i * 0.5) }); conversa(k, t, [ANA, LEO], 2) } },

    { v: v(la(0, 0), 31, 114, 88), g: quem(so(0, la(28, 14))), vida(k, t) { const d = 14 * (0.5 - 0.5 * Math.cos((t / 5) * 6.283)); lupa2.position.x += k * d * Math.SQRT1_2; lupa2.position.z -= k * d * Math.SQRT1_2; fone.scale.multiplyScalar(1); mao(gente[0], k * morro(ciclo(t, 5), 0.4, 0.5, 0.8, 0.9)) } },
    { v: v(la(0, 0), 29, 116, 88), g: quem(so(0, la(36, 14))), vida(k, t) { const x = ciclo(t, 6); const y = mistura(0, morro(x, 0.0, 0.02, 0.96, 1), k) * (1 - entre(x, 0.06, 0.78)); marcador.position.y += 44 * y; em(sim[0], la(24, 8, 40)); carimba(sim[0], k, x, 0.8, 0.94) } },
    { v: v(la(0, 2), 19, 134, 94), g: quem(so(0, la(-18, 30)), so(1, la(20, 30))), vida(k, t) { const x = ciclo(t, 6); tres.forEach((o, i) => { salta(o, k * morro(x, 0.05 + i * 0.2, 0.1 + i * 0.2, 0.14 + i * 0.2, 0.24 + i * 0.2), 2); em(sim[i], la([-34, 8, 46][i], 8, 34)); carimba(sim[i], k, x, 0.12 + i * 0.2, 0.93, 0.8) }) } },
    { v: v(la(0, 0), 31, 114, 88), g: quem(so(0, la(-34, 14)), [1, 3, (i) => la(34 + i * 9, 6 + i * 7)]), vida(k, t) { const x = ciclo(t, 5); susto.rotation.z += k * 0.035 * onda(t, 0.4) * morro(x, 0.05, 0.1, 0.34, 0.42); em(nao, la(20, 6, 44)); carimba(nao, k, x, 0.5, 0.92, 1.1) } },
    { v: v(la(2, 0), 24, 126, 92), g: quem(so(0, la(-50, 14)), so(1, la(54, 14))), vida(k, t) { confere.scale.multiplyScalar(1 + k * 0.025 * onda(t, 3)); maos(k, t, [0, 1], 2.2) } },
    { v: v(la(0, 0), 31, 114, 88), g: quem(so(0, la(-34, 14)), [1, 3, (i) => la(34 + i * 9, 6 + i * 7)]), vida(k, t) { const x = ciclo(t, 5); em(duvida, la(-34, 15, 18)); mostra(duvida, k * morro(x, 0.04, 0.12, 0.92, 0.98)); mao(gente[0], 0); em(nao, la(20, 6, 44)); carimba(nao, k, x, 0.4, 0.92, 1.1) } },
    { v: v(la(4, 0), 21, 126, 90), q: 'q8', g: quem(so(10, la(-52, 16)), so(11, la(12, 26))), vida(k, t, s) { flutua(q1, t, k, 2); quinze.scale.multiplyScalar(1 + k * Math.max(0, s.q8 ?? 0) * 0.06 * onda(t, 2.6)) } },
    { v: v(la(8, 0), 31, 122, 90), q: 'q9', g: quem(so(0, la(-34, 14))), vida(k, t, s) { flutua(q1, t, k, 2); const c = k * Math.max(0, s.q9 ?? 0); lupa3.position.y += c * 2 * onda(t, 3); em(nao, la(20, 6, 44)); mostra(nao, c); em(alto, la(0, 0)) } },
    { v: [0, 2, 30, 226, 168, 0], g: quem([0, 13, (i) => { const a = (i / 14) * 6.283; return la(Math.cos(a) * 38, 6 + Math.sin(a) * 30) }]), maos: () => true, vida(k, t) { for (let i = 0; i < 14; i++) acena(gente[i], i, t, k); tremula(bandeira.children[0] as Parameters<typeof tremula>[0], t, k, 40) } },
  ], pisos) }
}

type C2 = CanvasRenderingContext2D
const barra = (c: C2) => { c.fillStyle = '#33538a'; c.fillRect(0, 0, 512, 56) }
function desenhaVotos(c: C2) {
  barra(c)
  for (let i = 0; i < 4; i++) { c.fillStyle = '#9aa4b5'; c.fillRect(110, 88 + i * 52, 300 - (i % 3) * 50, 20); c.fillStyle = i % 2 ? T3.ouro : T3.azul; c.beginPath(); c.arc(68, 98 + i * 52, 18, 0, 7); c.fill() }
}
function desenhaNoticia(c: C2) {
  barra(c)
  c.fillStyle = T3.azul; c.fillRect(36, 84, 196, 180)
  c.fillStyle = '#9aa4b5'; for (let i = 0; i < 5; i++) c.fillRect(258, 88 + i * 38, 216 - (i % 2) * 50, 18)
}
function desenhaGibi(c: C2) {
  barra(c)
  const cores = [T3.ouro, T3.azul, T3.folha, T3.lilas]
  for (let i = 0; i < 4; i++) {
    const [x, y] = [32 + (i % 2) * 232, 74 + Math.floor(i / 2) * 114]
    c.fillStyle = cores[i]; c.fillRect(x, y, 216, 102); c.strokeStyle = '#1c335a'; c.lineWidth = 7; c.strokeRect(x, y, 216, 102)
    c.fillStyle = '#fff'; c.beginPath(); c.ellipse(x + 146, y + 32, 52, 22, 0, 0, 7); c.fill()
    c.fillStyle = '#5c3a26'; c.beginPath(); c.arc(x + 54, y + 48, 18, 0, 7); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.roundRect(x + 32, y + 66, 44, 36, 12); c.fill()
  }
}
function desenhaConfere(c: C2) {
  barra(c)
  for (let i = 0; i < 3; i++) {
    const y = 78 + i * 76
    c.fillStyle = '#fff'; c.fillRect(32, y, 448, 62)
    const certo = i !== 1
    c.fillStyle = certo ? '#3d8b4d' : '#c2492c'; c.beginPath(); c.arc(76, y + 31, 23, 0, 7); c.fill()
    c.strokeStyle = '#fff'; c.lineWidth = 7; c.beginPath()
    if (certo) { c.moveTo(65, y + 31); c.lineTo(74, y + 40); c.lineTo(88, y + 22) } else { c.moveTo(67, y + 22); c.lineTo(85, y + 40); c.moveTo(85, y + 22); c.lineTo(67, y + 40) }
    c.stroke()
    c.fillStyle = '#9aa4b5'; c.fillRect(122, y + 14, 320 - i * 50, 13); c.fillRect(122, y + 36, 240, 13)
  }
}
