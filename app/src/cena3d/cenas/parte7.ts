import type { Object3D } from 'three'
import { balao, bandeiraDoBrasil, folhaDeFrente, interroga, linhas, selo, type C2 } from '../cartazes'
import * as Cidade from '../cidade3d'
import { bandeirola, boletim3d, cabine, cadeado, celularComTitulo, chao2, computador, CORES_PARTIDO, elenco, folhinha, marca, megafone3d, outubro, pilha, relogio, so, telaCom, telaVazia, titulo3d, urnaEletronica } from '../eleicao3d'
import { entre, mistura, type Ponto } from '../linha'
import type { Montador } from '../palco3d'
import { anel, cartaz, em, Forma, T3 } from '../pecas3d'
import * as Poder from '../poderes3d'
import { carimba, daqui, meiaRoda, mostra, passaAnel, roteiro, salta } from '../roteiro'
import { acena, cede, ciclo, fala, flutua, mao, morro, onda, passeia, tremula, vez, voa } from '../vivo'

// Parte 7: Como funcionam as eleições. A praça do voto, a praça da contagem e o encontro dos partidos.
const VOTO: Ponto = [0, 0, 0]
const CONTA: Ponto = [255, -30, 0]
const FESTA: Ponto = [-20, 275, 0]
const la = daqui(VOTO)
const lc = daqui(CONTA)
const lp = daqui(FESTA)
const FRENTE = { gira: Math.PI / 4 }

const N = 24
const quem = elenco(N)

export const monta: Montador = ({ en }) => {
  const p = <A, B>(pt: A, ing: B) => (en ? ing : pt)
  const veste: Record<number, string> = {}
  for (let i = 20; i < 23; i++) veste[i] = Poder.TOGA
  const { gente, tem, solto, soltos, arvores, pronta } = roteiro(N, veste)
  for (let i = 20; i < 23; i++) Poder.poeGola(gente[i])

  const ilha = (x: number, y: number, w: number, d: number) => tem(new Forma().bloco(x, y, -3, w, d, 3, T3.laje).bloco(x, y, -9, w, d, 6, T3.laje2).chao(), VOTO)
  const pisos = [ilha(-98, -98, 200, 200), ilha(155, -130, 200, 200), ilha(-116, 179, 192, 192)]
  arvores([[-88, -86], [-6, -88, 1.2], [90, -30], [70, 90, 1.1], [-86, 6], [88, 88], [168, -118], [252, -120, 1.2], [340, -40], [168, 56, 1.1], [340, 56], [-106, 188], [62, 190, 1.1], [-106, 356], [62, 356]])

  const aro = solto(anel(30))
  const arinho = solto(anel(14))
  const vale = soltos(cartaz(17, (c) => selo(c, '#3d8b4d', true)), 2)
  const nega = solto(cartaz(17, (c) => selo(c, '#c2492c', false)))
  for (const s of [...vale, nega]) s.material.depthTest = false
  const papeis = soltos(folhaDeFrente(), 3)
  const votos = soltos(Cidade.cedula().peca(), 4)
  const falas = soltos(cartaz(18, (c) => { balao(c); linhas(c) }), 2)

  // a vez do povo
  const caixa = tem(Cidade.urna().peca(), (T) => (T < 0.5 ? la(0, 2) : la(36, -8)), [[0, 1]], { quando: (T) => mistura(1.1, 1.9, entre(T, 0.2, 0.9)), ...FRENTE })
  tem(Poder.pedestal(16, 11).peca(), la(0, -38), [[0, 0]])
  tem(Cidade.escola().peca(), la(-56, -22), [[1, 1]], { tam: 0.62 })
  const caixinha = tem(Cidade.urna().peca(), la(-48, 26), [[1, 1]], { tam: 0.5, ...FRENTE })

  // de dois em dois anos
  const nomes = (l: string[], onde: Ponto[], de: number, w: number[]) => l.map((t, i) => tem(Poder.placa(t, w[i]), onde[i], [[de, de]]))
  const pais = [Poder.planalto3d(), Poder.congresso3d(), Poder.palacioEstado3d()].map((f, i) => tem(f.peca(), la([-62, 0, 62][i], [-6, -30, -6][i]), [[2, 2]], { tam: 0.72 }))
  nomes([p('Presidente', 'President'), p('Senadores e deputados', 'Senators and deputies'), p('Governador', 'Governor')], [la(-62, 14, 0), la(0, -22, 30), la(62, 14, 0)], 2, [42, 58, 42])
  const ano = tem(folhinha(p('Eleição', 'Election'), '2026', 38), la(0, 38), [[2, 2]])
  const cidade = [Poder.prefeitura3d(), Poder.camaraMunicipal3d()].map((f, i) => tem(f.peca(), la([-46, 46][i], -14), [[3, 3]], { tam: 0.85 }))
  nomes([p('Prefeito', 'Mayor'), p('Vereadores', 'City councilors')], [la(-46, 12, 0), la(46, 12, 0)], 3, [38, 48])
  const ano2 = tem(folhinha(p('Eleição', 'Election'), '2028', 38), la(0, 34), [[3, 3]])
  const mes1 = tem(outubro(en, 4), la(-24, 6), [[4, 4]])
  const mes2 = tem(outubro(en, 25), la(-24, 6), [[5, 5]])
  const hora = tem(relogio(46), la(39, 4, 4), [[4, 4]])
  for (const d of [26, 53]) tem(Poder.pedestal(12, 10).peca(), la(d, 0), [[5, 5]])
  tem(Poder.placa(p('2º turno', 'Runoff'), 38), la(39.5, 20, 0), [[5, 5]])

  // quem vota
  const titulo = tem(titulo3d(en, 50), la(-30, 4), [[6, 6]])
  const fone = tem(celularComTitulo(en), la(34, 4), [[6, 6]])
  const cartao = soltos(titulo3d(en, 15), 2)
  const maquina = tem(urnaEletronica(en), (T) => (T < 8 ? la(0, -22) : T < 10.5 ? la(0, -14) : T < 12.5 ? la(0, -8) : T < 13.5 ? la(-42, -4) : la(0, -8)), [[7, 7], [10, 14]], { quando: (T) => (T < 8 ? 1 : T < 10.5 ? 0.85 : T < 12.5 ? 1.9 : T < 13.5 ? 1 : 1.25) })
  tem(Poder.placa(p('De 18 a 70 anos', 'Age 18 to 70'), 54), la(0, 50, 0), [[7, 7]])
  const livres = [p('16 e 17 anos', '16 and 17'), p('Mais de 70', 'Over 70'), p('Não sabe ler', 'Cannot read')].map((t, i) => tem(Poder.placa(t, 44), la([-47, 0, 47][i], 34, 0), [[8, 8]]))
  const talvez = tem(cartaz(26, (c) => { balao(c); interroga(c) }), la(0, -22, 18), [[8, 8]])
  tem(folhinha(p('dias', 'days'), '60', 36), la(-42, -8), [[9, 9]])
  tem(Poder.bancada(40).peca(), la(18, -6), [[9, 9]], FRENTE)
  const grana = tem(Cidade.moeda().peca(), la(48, 22, 5), [[9, 9]], { tam: 1.5, ...FRENTE })

  // o voto protegido
  tem(cabine().peca(), la(0, -4), [[10, 10]], { tam: 1.15, gira: Math.PI / 4 })
  const tranca = tem(cadeado(26), la(0, 4, 32), [[10, 10]])
  tranca.material.depthTest = false
  const desde = tem(folhinha(p('desde', 'since'), '1996', 32), la(50, 8), [[11, 11]])
  const tiras = tem(boletim3d(en), (T) => (T > 12.5 ? la(-12, 14) : la(50, 10)), [[12, 13]], { quando: (T) => (T > 12.5 ? 0.75 : 1) })
  const site = tem(computador((c) => desenhaSite(c), 58), la(34, -6), [[13, 13]])
  const lupa = tem(Poder.lupa3d().peca(), la(6, 14, 27), [[14, 14]], { tam: 1.1, ...FRENTE })

  // dois jeitos de contar
  const cor = (i: number) => CORES_PARTIDO[i]
  const altos = [6, 4, 3]
  const colunas = altos.map((n, i) => tem(pilha(cor([0, 1, 2][i]), n, 0, 6).peca(), lc([-34, 0, 34][i], 0), [[15, 15]], FRENTE))
  const vence = tem(anel(17), lc(-34, 0, 0.6), [[15, 15]])
  const lugar8 = (i: number): Ponto => lc(-49 + i * 14, -26)
  const cadeiras8 = Array.from({ length: 8 }, (_, i) => tem(Poder.cadeira3d(T3.marinho).peca(), lugar8(i), [[16, 17]], { tam: 0.86, gira: Math.PI / 4 }))
  const donos = [0, 0, 0, 0, 1, 1, 1, 2]
  const ficha = (n: number) => new Forma().cil(0, 0, 0, 4.6, 2.4, cor(n), 4.6, 24)
  const fichas8 = donos.map((d, i) => tem(ficha(d).peca(), [lugar8(i)[0], lugar8(i)[1], 5.4], [[16, 17]]))
  ;[4, 3, 1].map((n, i) => tem(pilha(cor(i), n, 0, 6).peca(), lc([-36, 0, 36][i], 12), [[16, 16]], FRENTE))
  const marcas3 = [0, 1, 2].map((i) => tem(marca(i, 15), (T) => (T > 16.5 ? lc([-40, 2, 40][i], 46, 0) : lc([-36, 0, 36][i], 30, 0)), [[16, 17]]))

  // segundo turno
  const donos2 = [Poder.planalto3d(), Poder.palacioEstado3d(), Poder.prefeitura3d()].map((f, i) => tem(f.peca(), lc([-60, 0, 60][i], [-4, -22, -4][i]), [[18, 18]], { tam: 0.74 }))
  ;[p('Presidente', 'President'), p('Governador', 'Governor'), p('Prefeito', 'Mayor'), p('+ de 200 mil eleitores', 'Over 200,000 voters')].map((t, i) => tem(Poder.placa(t, i === 3 ? 58 : 42), [lc(-60, 18, 0), lc(0, 4, 0), lc(60, 12, 0), lc(48, 42, 0)][i], [[18, 18]]))
  const fila = (n: number, i: number): Ponto => lc(-(n - 1) * 5.5 + i * 11, 4)
  const dez = Array.from({ length: 10 }, (_, i) => tem(new Forma().bloco(-4.6, -4.6, 0, 9.2, 9.2, 8, i < 6 ? cor(0) : i < 9 ? cor(1) : cor(2)).peca(), fila(10, i), [[19, 19]], FRENTE))
  const doze = Array.from({ length: 12 }, (_, i) => tem(new Forma().bloco(-4.6, -4.6, 0, 9.2, 9.2, 8, i < 5 ? cor(0) : i < 9 ? cor(1) : cor(2)).peca(), fila(12, i), [[20, 20]], FRENTE))
  tem(new Forma().bloco(-0.7, -8, 0, 1.4, 16, 17, T3.escuro).peca(), lc(0, 4), [[19, 20]], FRENTE)
  tem(Poder.placa(p('metade', 'half'), 30), lc(0, 5, 17), [[19, 20]])
  for (const d of [-40, 4]) tem(Poder.pedestal(8, 9).peca(), lc(d, -30), [[20, 20]])

  // a conta das cadeiras
  const lugar10 = (i: number): Ponto => lc(-63 + i * 14, -30)
  Array.from({ length: 10 }, (_, i) => tem(Poder.cadeira3d(T3.marinho).peca(), lugar10(i), [[21, 24]], { tam: 0.86, gira: Math.PI / 4 }))
  const donos10 = [0, 0, 0, 0, 1, 1, 2, 3, 2, 1]
  const fichas10 = donos10.map((d, i) => tem(ficha(d).peca(), [lugar10(i)[0], lugar10(i)[1], 5.4], [[i < 8 ? 22 : 23, 24]]))
  const partido = (n: number, f = 6): Ponto => lc(-51 + n * 34, f)
  const pilhas4 = [[4, 0.2], [2, 0.7], [1, 0.9], [1, 0.2]].map(([a, b], i) => tem(pilha(cor(i), a, b, 7).peca(), partido(i), [[21, 23]], FRENTE))
  tem(Poder.placa(p('100 votos = 1 cadeira', '100 votes = 1 seat'), 66), lc(0, 58, 0), [[21, 21]])
  const marcas4 = [0, 1, 2, 3].map((i) => tem(marca(i, 15), partido(i, 24), [[21, 23]]))
  const placar4 = ['4', '3', '2', '1'].map((n, i) => tem(marca(i, 27, n), partido(i, 14), [[24, 24]]))
  const vagas = [8, 9].map((i) => tem(anel(9), [lugar10(i)[0], lugar10(i)[1], 0.6], [[22, 22]]))

  // partidos e campanha
  ;[0, 1].map((n) => tem(bandeirola(n), (T) => (T < 25.5 ? lp([-34, 30][n], -20) : lp([-34, 26][n], -20)), [[25, 26]]))
  ;[0, 1].map((n) => tem(Cidade.mesa().peca(), lp([-34, 32][n], 8), [[25, 26]], { tam: 0.72 }))
  const abraco = tem(anel(66), lp(0, 4, 0.6), [[26, 26]])
  tem(folhinha(p('no mínimo', 'at least'), p('4 anos', '4 years'), 32), lp(0, 52), [[26, 26]])
  tem(Poder.tribunal3d().peca(), lp(26, -20), [[27, 28]])
  tem(Poder.placa(p('Justiça Eleitoral', 'Electoral Justice'), 54), lp(26, 8, 0), [[27, 27]])
  tem(folhinha(p('até agosto', 'by August'), '15', 36), lp(-46, -12), [[27, 27]])
  tem(folhinha(p('ou mais', 'or more'), p('8 anos', '8 years'), 36), lp(-46, -12), [[28, 28]])
  const ficha1 = tem(folhaDeFrente(), lp(-10, 30), [[28, 28]], { tam: 1.1 })
  const veto = tem(cartaz(17, (c) => selo(c, '#c2492c', false)), lp(-9, 31, 17), [[28, 28]])
  tem(folhinha(p('agosto', 'August'), '16', 36), lp(-46, -22), [[29, 29]])
  const mega = tem(megafone3d().peca(), lp(0, 2, 4), [[29, 29]], { tam: 1.25, ...FRENTE })
  const falso = tem(cartaz(26, (c) => { balao(c); linhas(c) }), lp(44, 2, 18), [[29, 29]])

  // branco e nulo
  const telinha = [urnaEletronica(en, telaCom(p('BRANCO', 'BLANK'))), urnaEletronica(en, telaCom('99', p('número errado', 'wrong number')))].map((u, i) => tem(u, la(0, -2), [[30 + i, 30 + i]], { tam: 2.1 }))
  const teclas = [[p('BRANCO', 'BLANK'), 30], [p('número', 'number'), 31]].map(([t, m], i) => tem(Poder.placa(t as string, 34, i ? T3.marinho : '#ffffff', i ? '#ffffff' : '#1c335a'), la(-2, 26, 0), [[m as number, m as number]]))
  const okei = tem(Poder.placa(p('CONFIRMA', 'CONFIRM'), 34, '#3d8b4d'), la(42, 26, 0), [[30, 31]])
  // votos válidos de um lado, brancos e nulos fora da conta
  const validos = [5, 3].map((n, i) => tem(pilha(cor(i), n, 0, 6).peca(), lc([-46, -20][i], 0), [[32, 34]], FRENTE))
  tem(new Forma().bloco(-30, -17, 0, 60, 34, 0.8, T3.branco).peca(), lc(-33, 2), [[32, 34]], FRENTE)
  const cru = (n: number, c: string) => { const f = new Forma(); for (let i = 0; i < n; i++) f.bloco(-6, -6, i * 6, 12, 12, 5.3, c); return f }
  const fora = [cru(2, '#ffffff'), cru(2, '#8f99aa')].map((f, i) => tem(f.peca(), lc([28, 52][i], 0), [[32, 32]], FRENTE))
  const foraMuitos = [cru(5, '#ffffff'), cru(6, '#8f99aa')].map((f, i) => tem(f.peca(), lc([28, 52][i], 0), [[33, 34]], FRENTE))
  ;[p('entram na conta', 'counted'), p('Branco', 'Blank'), p('Nulo', 'Null')].map((t, i) => tem(Poder.placa(t, [50, 24, 24][i]), lc([-33, 27, 53][i], 26, 0), [[32, 34]]))
  const vale3 = tem(cartaz(24, (c) => selo(c, '#3d8b4d', true)), lc(-46, 2, 34), [[33, 34]], { quando: (T, s) => (T > 33.5 ? Math.max(0, s.q10 ?? 0) : 1) })
  const pergunta = tem(cartaz(34, (c) => { balao(c); interroga(c) }), lc(2, 0, 12), [[34, 34]], { quando: (_, s) => 1 - Math.max(0, s.q10 ?? 0) })
  tem(anel(18), lc(-46, 0, 1), [[34, 34]], { quando: (_, s) => Math.max(0, s.q10 ?? 0) })

  tem(Cidade.mastro().peca(), VOTO, [[35]], { tam: 0.86 })
  const bandeira = tem(bandeiraDoBrasil(), la(0, 0, 50), [[35]], { tam: 0.86 })

  const roda = (i: number) => meiaRoda(la, 9, 44, i, 0.36)
  const pertoDaUrna = (i: number): Ponto => la(10 + (i % 5) * 13, 16 + Math.floor(i / 5) * 13 + (i % 2) * 3)
  const v = (q: Ponto, z: number, w: number, h: number) => [...chao2(q), z, w, h, 0] as const
  const aperta = (m: Object3D, k: number) => { m.position.z = -1.1 * k }
  /** Votos que saem da mão de cada pessoa e entram na caixa. */
  const votam = (k: number, t: number, quais: readonly number[], alvo: Ponto, dura: number, tam = 1) => {
    const x = ciclo(t, dura) * quais.length
    const i = Math.floor(x)
    const g = gente[quais[i]].position
    mao(gente[quais[i]], k * morro(x - i, 0, 0.15, 0.45, 0.7))
    voa(votos[0], (x - i - 0.18) / 0.62, [g.x, g.z, 15], alvo, 12, k * tam)
  }

  return { folga: true, ...pronta([
    { v: v(la(0, -4), 15, 132, 94), g: quem([0, 8, roda], so(9, la(0, -38, 17.6))), vida(k, t) { votam(k, t, [0, 2, 4, 6, 8, 1, 3, 5, 7], la(0, 2, 23), 13); mao(gente[9], k * vez(t, 2, 3, 0)); acena(gente[9], 9, t, k) } },
    {
      v: v(la(0, 0), 17, 190, 118), g: quem([0, 3, (i) => la(-64 + i * 11, 40 + (i % 2) * 4)], [4, 13, pertoDaUrna]),
      vida(k, t) { votam(k, t, [4, 7, 10, 13, 6], la(36, -8, 42), 8, 1.4); const x = ciclo(t, 8) * 4; const i = Math.floor(x); const g = gente[i].position; voa(votos[1], (x - i - 0.1) / 0.6, [g.x, g.z, 14], la(-48, 26, 11), 7, k * 0.5); salta(caixinha, k * morro(ciclo(t, 4), 0.1, 0.2, 0.3, 0.45), 1.4); salta(caixa, k * morro(ciclo(t, 4), 0.55, 0.65, 0.75, 0.9), 2) },
    },
    { v: v(la(0, 4), 16, 184, 112), g: quem([0, 7, (i) => la([-78, -66, -54, -30, 28, 52, 64, 76][i], 34 + (i % 2) * 7)]), vida(k, t) { ano.scale.multiplyScalar(1 + k * 0.05 * onda(t, 3)); const i = Math.floor(ciclo(t, 7.2) * 3); salta(pais[i], k * morro(ciclo(t, 2.4), 0.1, 0.3, 0.6, 0.9), 3); votamAlto(gente, t, k, 8) } },
    { v: v(la(0, 4), 16, 168, 108), g: quem([0, 7, (i) => la([-70, -58, -46, -30, 30, 46, 58, 70][i], 34 + (i % 2) * 7)]), vida(k, t) { ano2.scale.multiplyScalar(1 + k * 0.05 * onda(t, 3)); const i = Math.floor(ciclo(t, 4.8) * 2); salta(cidade[i], k * morro(ciclo(t, 2.4), 0.1, 0.3, 0.6, 0.9), 3); votamAlto(gente, t, k, 8) } },
    { v: v(la(2, 4), 32, 134, 92), g: quem([0, 6, (i) => la(-52 + i * 17, 36 + (i % 2) * 5)]), vida(k, t) { mes1.scale.multiplyScalar(1 + k * 0.03 * onda(t, 3.2)); hora.scale.multiplyScalar(1 + k * 0.03 * onda(t, 3.2, 0.5)); votamAlto(gente, t, k, 7) } },
    { v: v(la(0, 4), 32, 134, 92), g: quem([0, 1, (i) => la([26, 53][i], 0, 13.6)], [2, 6, (i) => la(-54 + i * 27, 38 + (i % 2) * 5)]), vida(k, t) { mes2.scale.multiplyScalar(1 + k * 0.03 * onda(t, 3.2)); for (const i of [0, 1]) { const x = k * vez(t, 2, 2.4, i); mao(gente[i], x); acena(gente[i], i, t, x); fala(gente[i], t, x, i) } } },
    { v: v(la(0, 2), 26, 126, 92), g: quem([0, 1, (i) => la([-50, 46][i], 34)]), vida(k, t) { const x = ciclo(t, 6); voa(cartao[0], (x - 0.15) / 0.5, la(-24, 10, 22), la(33, 8, 20), 14, k); salta(titulo, k * morro(x, 0.02, 0.1, 0.16, 0.26), 2.4); fone.scale.multiplyScalar(1 + k * 0.06 * morro(x, 0.6, 0.68, 0.76, 0.9)); mao(gente[1], k * morro(x, 0.6, 0.7, 0.9, 1)) } },
    {
      v: v(la(0, 2), 16, 144, 98), g: quem([0, 6, (i) => la(-54 + i * 18, 22 - Math.abs(i - 3) * 2)]),
      vida(k, t) { const x = ciclo(t, 10.5) * 7; const i = Math.floor(x); const g = gente[i].position; mao(gente[i], k * morro(x - i, 0, 0.15, 0.7, 0.95)); voa(cartao[0], (x - i) / 0.8, [g.x, g.z, 14], la(0, -18, 24), 12, k * 0.8); carimba(vale[0], k, x - i, 0.6, 0.9, 0.9); em(vale[0], la(0, -16, 32)) },
    },
    {
      v: v(la(0, 2), 16, 156, 100), g: quem([0, 5, (i) => la([-56, -44, -6, 6, 44, 56][i], 8)]),
      vida(k, t) { flutua(talvez, t, k, 2); livres.forEach((o, i) => { const x = k * vez(t, 3, 2.6, i); o.scale.multiplyScalar(1 + x * 0.12); mao(gente[i * 2], x); acena(gente[i * 2], i, t, x) }) },
    },
    {
      v: v(la(2, 4), 17, 150, 98), g: quem(so(0, la(-10, 24)), so(20, la(18, -16))),
      vida(k, t) {
        const x = ciclo(t, 11)
        const [a, b] = [x < 0.5 ? x * 2 : (x - 0.5) * 2, x < 0.5]
        voa(papeis[0], (a - 0.06) / 0.3, la(-8, 22, 12), la(18, -6, 8), 10, k * 0.8)
        const s = b ? vale[0] : nega
        em(s, la(18, -4, 22)); carimba(s, k, a, 0.42, 0.88)
        cede(grana, k); em(votos[3], la(0, 0))
        if (!b) { const y = entre(a, 0.6, 0.82); em(grana, [mistura(la(-6, 24)[0], la(30, -4)[0], y), mistura(la(-6, 24)[1], la(30, -4)[1], y), 9 + Math.sin(y * Math.PI) * 12]); mostra(grana, k * morro(a, 0.54, 0.6, 0.88, 0.96) + (1 - k), 1.5) }
        fala(gente[20], t, k * morro(a, 0.3, 0.38, 0.5, 0.58), 20)
      },
    },
    { v: v(la(0, 0), 17, 116, 84), g: quem(so(0, la(0, 4)), so(1, la(-44, 14)), so(2, la(-38, 28)), so(3, la(42, 16)), so(4, la(36, 30))), vida(k, t) { flutua(tranca, t, k, 1.6); aperta(maquina.numeros, k * vez(t, 2, 1.2, 0)); for (const i of [1, 3]) { const x = k * vez(t, 2, 2.6, (i - 1) / 2); fala(gente[i], t, x, i) } } },
    { v: v(la(4, 0), 25, 126, 88), g: quem(so(0, la(-54, 16)), so(1, la(-44, 28))), vida(k, t) { const x = ciclo(t, 4.8); aperta(maquina.numeros, k * (morro(x, 0.1, 0.14, 0.18, 0.22) + morro(x, 0.28, 0.32, 0.36, 0.4))); aperta(maquina.confirma, k * morro(x, 0.6, 0.65, 0.72, 0.78)); em(vale[0], la(-16, 0, 50)); carimba(vale[0], k, x, 0.7, 0.9, 0.9); salta(desde, k * morro(x, 0.7, 0.76, 0.8, 0.88), 2) } },
    {
      v: v(la(6, 0), 34, 126, 100), g: quem(so(0, la(-54, 16)), so(1, la(-44, 28))),
      vida(k, t) { const x = ciclo(t, 6); const y = k * morro(x, 0.04, 0.4, 0.86, 0.96); maquina.papel.visible = y > 0.01; maquina.papel.scale.y = Math.max(0.001, y); maquina.papel.position.y = 25.2 + 13 * y; tiras.scale.multiplyScalar(1 + k * 0.05 * morro(x, 0.42, 0.5, 0.6, 0.7)) },
    },
    {
      v: v(la(2, 2), 21, 142, 96), g: quem([0, 4, (i) => la(8 + i * 13, 26 + (i % 2) * 7)]),
      vida(k, t) { const x = ciclo(t, 6); voa(papeis[1], (x - 0.05) / 0.36, la(-12, 14, 14), la(34, -4, 26), 12, k * 0.9); site.scale.multiplyScalar(1 + k * 0.04 * morro(x, 0.38, 0.44, 0.5, 0.6)); em(vale[0], la(46, 0, 34)); carimba(vale[0], k, x, 0.5, 0.92); for (let i = 0; i < 5; i++) mao(gente[i], k * morro(x, 0.52 + i * 0.05, 0.6 + i * 0.05, 0.88, 0.96)) },
    },
    {
      v: v(la(0, 0), 20, 118, 86), g: quem([0, 5, (i) => la([-42, -30, -36, 38, 28, 44][i], [2, 16, 30, 2, 20, 32][i])]),
      vida(k, t) { lupa.position.x += k * 9 * onda(t, 5); lupa.position.z -= k * 9 * onda(t, 5); lupa.position.y += k * 3 * onda(t, 2.5); for (let i = 0; i < 6; i++) fala(gente[i], t, k * vez(t, 6, 1.4, i), i) },
    },

    {
      v: v(lc(0, 0), 25, 122, 92), g: quem([0, 2, (i) => lc([-34, 0, 34][i], 0, altos[i] * 6)], [3, 9, (i) => lc(-48 + i * 16, 34 + (i % 2) * 6)]), maos: (i) => i === 0,
      vida(k, t) { const x = ciclo(t, 6); const y = mistura(1, 0.12 + 0.88 * morro(x, 0.05, 0.45, 0.94, 1), k); colunas.forEach((c, i) => { c.scale.y *= y; gente[i].position.y = altos[i] * 6 * y }); vence.scale.multiplyScalar(1 + k * 0.08 * morro(x, 0.5, 0.58, 0.8, 0.9)); acena(gente[0], 0, t, k) },
    },
    {
      v: v(lc(0, 2), 18, 134, 94), g: quem(),
      vida(k, t) { const x = ciclo(t, 9); fichas8.forEach((f, i) => { const y = entre(x, 0.05 + i * 0.07, 0.16 + i * 0.07); const d = lc([-36, 0, 36][donos[i]], 12, 26); const j = k * (1 - y) * (1 - entre(x, 0.94, 1)); f.position.x = mistura(f.position.x, d[0], j); f.position.z = mistura(f.position.z, d[1], j); f.position.y = mistura(f.position.y, 22, j) + k * Math.sin(Math.PI * y) * 7 }); salta(marcas3[donos[Math.min(7, Math.floor(Math.max(0, x - 0.05) / 0.075))]], k * 0.4, 2) },
    },
    {
      v: v(lc(0, 8), 14, 134, 94), g: quem([0, 3, (i) => lc(-40, [0, 10, 20, 30][i])], [4, 6, (i) => lc(2, [0, 12, 24][i])], [7, 8, (i) => lc(40, [4, 22][i])]),
      vida(k, t) {
        const x = ciclo(t, 8)
        ;[[0, 0], [4, 4], [7, 7], [1, 1], [5, 5]].forEach(([g, c], i) => { const q = lugar8(c); const o: Ponto = [gente[g].position.x, gente[g].position.z, 0]; const a = 0.04 + i * 0.11; passeia(gente[g], k, x, [[0, o], [a, o], [a + 0.16, [q[0], q[1], 7]], [0.94, [q[0], q[1], 7]], [1, o]]) })
        for (const c of cadeiras8) void c
      },
    },
    { v: v(lc(0, 2), 17, 190, 116), g: quem([0, 5, (i) => lc(-66 + i * 18, 52 + (i % 2) * 5)]), vida(k, t) { const i = Math.floor(ciclo(t, 7.2) * 3); salta(donos2[i], k * morro(ciclo(t, 2.4), 0.1, 0.3, 0.6, 0.9), 3); votamAlto(gente, t, k, 6) } },
    {
      v: v(lc(0, 2), 14, 132, 88), g: quem(so(0, lc(-28, -22)), so(1, lc(28, -22)), so(2, lc(50, -22))), maos: (i) => i === 0,
      vida(k, t) { const x = ciclo(t, 6.5); dez.forEach((b, i) => { if (i < 6) { const y = mistura(1, morro(x, 0.05 + i * 0.08, 0.11 + i * 0.08, 0.93, 1), k); b.scale.multiplyScalar(Math.max(0.001, y)) } }); acena(gente[0], 0, t, k); salta(gente[0], k * Math.abs(onda(t, 1.2)) * morro(x, 0.56, 0.62, 0.85, 0.92), 3) },
    },
    {
      v: v(lc(0, -2), 16, 146, 94), g: quem(so(0, lc(-40, -30, 9.6)), so(1, lc(4, -30, 9.6)), so(2, lc(48, -24))), maos: (i) => i < 2,
      vida(k, t) { const x = ciclo(t, 7); for (const i of [0, 1]) acena(gente[i], i, t, k); passeia(gente[2], k, x, [[0, lc(48, -24)], [0.3, lc(48, -24)], [0.6, lc(66, 0)], [0.9, lc(66, 0)], [1, lc(48, -24)]]); doze.forEach((b, i) => { if (i > 8) b.scale.multiplyScalar(mistura(1, 1 - 0.55 * morro(x, 0.3, 0.45, 0.88, 0.98), k)) }) },
    },

    { v: v(lc(0, 2), 19, 160, 106), g: quem(), vida(k, t) { pilhas4.forEach((o, i) => salta(o, k * vez(t, 4, 1.6, i), 3)); marcas4.forEach((o, i) => salta(o, k * vez(t, 4, 1.6, i), 1.5)) } },
    {
      v: v(lc(0, 0), 17, 158, 102), g: quem(),
      vida(k, t) { const x = ciclo(t, 9); fichas10.forEach((f, i) => { if (i > 7) return; const y = entre(x, 0.04 + i * 0.08, 0.15 + i * 0.08); const d = partido(donos10[i]); const j = k * (1 - y) * (1 - entre(x, 0.94, 1)); f.position.x = mistura(f.position.x, d[0], j); f.position.z = mistura(f.position.z, d[1], j); f.position.y = mistura(f.position.y, 24, j) + k * Math.sin(Math.PI * y) * 7 }); vagas.forEach((a) => a.scale.multiplyScalar(1 + k * 0.1 * onda(t, 2))) },
    },
    {
      v: v(lc(0, 0), 17, 158, 102), g: quem(),
      vida(k, t) { const x = ciclo(t, 6); [8, 9].forEach((i, n) => { const f = fichas10[i]; const y = entre(x, 0.12 + n * 0.32, 0.36 + n * 0.32); const d = partido(donos10[i]); const j = k * (1 - y) * (1 - entre(x, 0.94, 1)); f.position.x = mistura(f.position.x, d[0], j); f.position.z = mistura(f.position.z, d[1], j); f.position.y = mistura(f.position.y, 22, j) + k * Math.sin(Math.PI * y) * 10; salta(marcas4[donos10[i]], k * morro(x, 0.04 + n * 0.32, 0.1 + n * 0.32, 0.16 + n * 0.32, 0.24 + n * 0.32), 3) }) },
    },
    { v: v(lc(0, 0), 17, 158, 102), g: quem(), vida(k, t) { placar4.forEach((o, i) => { const x = k * vez(t, 4, 1.5, i); salta(o, x, 3); fichas10.forEach((f, n) => { if (donos10[n] === i) salta(f, x, 5) }) }) } },

    { v: v(lp(0, 0), 20, 134, 94), g: quem([0, 9, (i) => { const n = i < 5 ? 0 : 1; const a = ((i % 5) / 5) * 6.283 + 0.4; const o = lp([-34, 32][n], 8); return [o[0] + Math.cos(a) * 19, o[1] + Math.sin(a) * 19, 0] }]), vida(k, t) { for (let i = 0; i < 10; i++) fala(gente[i], t, k * vez(t, 10, 1, i), i); const x = ciclo(t, 5); mao(gente[1], k * morro(x, 0.1, 0.2, 0.4, 0.5)); mao(gente[6], k * morro(x, 0.55, 0.65, 0.85, 0.95)) } },
    { v: v(lp(0, 6), 20, 146, 104), vida(k, t) { abraco.scale.multiplyScalar(1 + k * 0.04 * onda(t, 2.6)); votamAlto(gente, t, k, 10) } },
    {
      v: v(lp(-4, 0), 20, 134, 94), g: quem(so(0, lp(-24, 30)), so(1, lp(-36, 38)), so(20, lp(6, 28))),
      vida(k, t) { const x = ciclo(t, 6); voa(papeis[0], (x - 0.05) / 0.4, lp(-22, 28, 13), lp(46, 22, 13), 14, k * 0.9); mao(gente[0], k * morro(x, 0, 0.06, 0.2, 0.3)); em(vale[0], lp(52, 24, 20)); carimba(vale[0], k, x, 0.5, 0.9, 0.9); fala(gente[20], t, k * morro(x, 0.44, 0.5, 0.8, 0.9), 2) },
    },
    { v: v(lp(-4, 0), 20, 134, 94), g: quem(so(0, lp(-28, 32)), [20, 22, (i) => lp(26 + i * 14, 22 + (i % 2) * 4)]), vida(k, t) { const x = ciclo(t, 6); for (let i = 20; i < 23; i++) mao(gente[i], k * morro(x, 0.05 + (i - 20) * 0.08, 0.12 + (i - 20) * 0.08, 0.6, 0.7)); cede(veto, k); em(nega, lp(-9, 31, 17)); carimba(nega, k, x, 0.4, 0.94); salta(ficha1, k * morro(x, 0.38, 0.42, 0.44, 0.5), -1.4) } },
    {
      v: v(lp(0, 4), 19, 138, 94), g: quem(so(0, lp(-18, 10)), [1, 7, (i) => lp(-34 + i * 13, 34 + (i % 2) * 7)]),
      vida(k, t) { const x = ciclo(t, 6); mega.rotation.z = k * 0.05 * onda(t, 0.7) * morro(x, 0, 0.05, 0.4, 0.46); fala(gente[0], t, k * morro(x, 0, 0.05, 0.4, 0.46), 0); em(falas[0], lp(8, 8, 26)); carimba(falas[0], k, x, 0.05, 0.4); flutua(falso, t, k, 1); em(nega, lp(46, 4, 24)); carimba(nega, k, x, 0.52, 0.94, 1.1) },
    },

    { v: v(la(6, 0), 27, 130, 92), g: quem(so(0, la(-40, 28))), vida(k, t) { const x = ciclo(t, 4.6); const [a, b] = [morro(x, 0.1, 0.16, 0.26, 0.32), morro(x, 0.5, 0.56, 0.66, 0.72)]; aperta(telinha[0].branco, k * a); aperta(telinha[0].confirma, k * b); teclas[0].scale.multiplyScalar(1 + k * 0.16 * a); okei.scale.multiplyScalar(1 + k * 0.16 * b); mao(gente[0], k * Math.max(a, b)) } },
    { v: v(la(6, 0), 27, 130, 92), g: quem(so(0, la(-40, 28))), vida(k, t) { const x = ciclo(t, 4.6); const [a, b] = [morro(x, 0.06, 0.1, 0.14, 0.18) + morro(x, 0.24, 0.28, 0.32, 0.36), morro(x, 0.54, 0.6, 0.7, 0.76)]; aperta(telinha[1].numeros, k * a); aperta(telinha[1].confirma, k * b); teclas[1].scale.multiplyScalar(1 + k * 0.16 * a); okei.scale.multiplyScalar(1 + k * 0.16 * b); mao(gente[0], k * Math.max(a, b)) } },
    { v: v(lc(0, 4), 18, 152, 100), g: quem(so(0, lc(-46, 0, 30)), so(1, lc(-20, 0, 18))), vida(k, t) { const i = passaAnel(arinho, k, t, [lc(-46, 0, 1), lc(-20, 0, 1)], 1.8); salta(validos[i], k * 0.6 * vez(t, 2, 1.8, i), 1.6); fora.forEach((o) => o.scale.multiplyScalar(1 - k * 0.06 * (1 + onda(t, 3.6)))) } },
    { v: v(lc(0, 4), 21, 146, 100), maos: (i) => i === 0, vida(k, t) { acena(gente[0], 0, t, k); vale3.scale.multiplyScalar(1 + k * 0.08 * onda(t, 2.4)); foraMuitos.forEach((o, i) => { o.scale.y *= mistura(1, 0.4 + 0.6 * morro(ciclo(t, 6), 0.05 + i * 0.05, 0.35 + i * 0.05, 0.94, 1), k) }) } },
    { v: v(lc(0, 4), 21, 146, 100), q: 'q10', vida(k, t, s) { flutua(pergunta, t, k, 2); const c = k * Math.max(0, s.q10 ?? 0); salta(vale3, c * (0.5 + 0.5 * onda(t, 2.4)), 2); acena(gente[0], 0, t, c); em(aro, lc(0, 0)) } },
    { v: [0, 2, 30, 226, 168, 0], g: quem([0, 13, (i) => { const a = (i / 14) * 6.283; return la(Math.cos(a) * 38, 6 + Math.sin(a) * 30) }]), maos: () => true, vida(k, t) { for (let i = 0; i < 14; i++) acena(gente[i], i, t, k); tremula(bandeira.children[0] as Parameters<typeof tremula>[0], t, k, 40) } },
  ], pisos) }
}
void telaVazia

type Gente = Parameters<typeof mao>[0][]
/** Um a um, cada pessoa levanta a mão. */
function votamAlto(gente: Gente, t: number, k: number, n: number) {
  for (let i = 0; i < n; i++) { const x = k * vez(t, n, 1, i); mao(gente[i], x); acena(gente[i], i, t, x) }
}
function desenhaSite(c: C2) {
  c.fillStyle = '#33538a'; c.fillRect(0, 0, 512, 62)
  c.fillStyle = '#fff'; c.textAlign = 'left'; c.textBaseline = 'middle'; c.font = '800 38px "Nunito Sans", Nunito, system-ui, sans-serif'; c.fillText('TSE', 26, 33)
  for (let i = 0; i < 3; i++) {
    const x = 40 + i * 152
    c.fillStyle = '#fffdf3'; c.fillRect(x, 92, 120, 176); c.strokeStyle = '#b9ae88'; c.lineWidth = 6; c.strokeRect(x, 92, 120, 176)
    for (let j = 0; j < 4; j++) { c.fillStyle = [T3.azul, T3.ouro, T3.lilas][j % 3]; c.fillRect(x + 14, 114 + j * 38, 18, 18); c.fillStyle = '#8f99aa'; c.fillRect(x + 42, 118 + j * 38, 62 - ((i + j) % 3) * 12, 10) }
  }
}
