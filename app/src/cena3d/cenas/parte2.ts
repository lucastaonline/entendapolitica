import type { Object3D } from 'three'
import { balao, bandeiraDoBrasil, folhaDeFrente, interroga, linhas, livroDeFrente, selo, type C2 } from '../cartazes'
import * as Cidade from '../cidade3d'
import { caminho, entre, mistura, type Ponto } from '../linha'
import type { Montador } from '../palco3d'
import { anel, cartaz, em, Forma, T3 } from '../pecas3d'
import * as Poder from '../poderes3d'
import { carimba, chegaEFica, daqui, meiaRoda, mostra, passaAnel, roteiro, salta } from '../roteiro'
import { acena, cede, ciclo, fala, flutua, mao, morro, onda, passeia, tremula, vez, voa } from '../vivo'

// Parte 2: Os três Poderes. A praça de Brasília, a quadra da escola e os três andares: país, estado e cidade.
const PRACA: Ponto = [0, 0, 0]
const QUADRA: Ponto = [250, -30, 0]
const RIO: Ponto = [-250, -40, 0]
const ANDARES: Ponto = [-20, 270, 0]
const la = daqui(PRACA)
const lq = daqui(QUADRA)
const lr = daqui(RIO)
const lz = daqui(ANDARES)
const CONGRESSO = la(0, -62)
const PLANALTO = la(-82, -4)
const STF = la(82, -4)

const N = 32
const PRESIDENTE = 25
const TIME = 26
const APITO = 31
/** Monta a lista de quem está em cena: de, até, lugar. */
const quem = (...l: [de: number, ate: number, onde: (i: number) => Ponto][]) => {
  const r = Array.from({ length: N }, () => null as Ponto | null)
  for (const [de, ate, onde] of l) for (let i = de; i <= ate; i++) r[i] = onde(i - de)
  return r
}
const so = (i: number, p: Ponto): [number, number, (i: number) => Ponto] => [i, i, () => p]

export const monta: Montador = ({ en }) => {
  const veste: Record<number, string> = { [PRESIDENTE]: T3.marinho, [APITO]: '#39435a' }
  for (let i = 14; i < 25; i++) veste[i] = Poder.TOGA
  for (let i = TIME; i < TIME + 5; i++) veste[i] = T3.tijolo
  const { gente, tem, solto, soltos, arvores, pronta } = roteiro(N, veste)
  Poder.poeFaixa(gente[PRESIDENTE])
  for (let i = 14; i < 25; i++) Poder.poeGola(gente[i])

  // o chão de cada lugar
  const ilha = (x: number, y: number, w: number, d: number) => tem(new Forma().bloco(x, y, -3, w, d, 3, T3.laje).bloco(x, y, -9, w, d, 6, T3.laje2).chao(), PRACA)
  const pisos = [ilha(-98, -98, 204, 204), ilha(130, -112, 198, 164), ilha(-330, -120, 160, 160), ilha(-112, 178, 184, 184)]
  arvores([[-90, -88], [-6, -90, 1.2], [94, -8], [62, 98, 1.15], [-90, 0], [26, 98, 1.1], [92, 92], [184, -100], [182, 40, 1.2], [318, -98], [316, 42, 1.1], [-104, 186], [64, 190], [-104, 352], [62, 352]])

  // os três prédios
  const casas = [Poder.congresso3d(), Poder.planalto3d(), Poder.stf3d()].map((f, i) => tem(f.peca(), [CONGRESSO, PLANALTO, STF][i], [[-9]]))
  const centro = [CONGRESSO, PLANALTO, STF]
  const aro = solto(anel(48))
  const arinho = solto(anel(20))
  const olho = (n: number) => tem(cartaz(24, (c) => { balao(c); desenhaOlho(c, [1, 1, -1][n]) }), la([22, -82, 82][n], [-34, 26, 26][n], 17), [[1, 1]])
  const olhos = [0, 1, 2].map(olho)
  for (const o of olhos) o.material.depthTest = false

  // as três tarefas: escrever a lei, cuidar, julgar
  const alto = (n: number, h: number): Ponto => la([-38, 0, 38][n], 8, h)
  const lei = tem(folhaDeFrente(), (T) => caminho(T, [[2, la(-22, 6, 49)], [3, alto(0, 37)], [5, alto(0, 37)]]), [[2, 4]])
  const cuida = tem(Cidade.escola().peca(), (T) => caminho(T, [[2, la(0, 6, 60)], [3, alto(1, 41)], [5, alto(1, 41)]]), [[2, 4]], { tam: 0.36 })
  const julga = tem(Poder.balanca3d(), (T) => caminho(T, [[2, la(23, 6, 48)], [3, alto(2, 35)], [5, alto(2, 35)]]), [[2, 4]], { tam: 0.8 })
  const torre = tem(Poder.pedestal(30, 13).peca(), la(0, 6), [[2, 2]])
  for (const n of [0, 1, 2]) tem(Poder.pedestal(14, 12).peca(), alto(n, 0), [[3, 5]])
  const livro = tem(livroDeFrente(en), (T) => (T > 10 ? la(-30, 6) : la(0, -15)), [[5, 5], [16, 16], [28, 28]], { quando: (T) => (T > 10 ? 0.62 : 1) })
  const mudanca = tem(folhaDeFrente(), la(54, 26), [[5, 5]])
  const recusa = tem(cartaz(15, (c) => selo(c, '#c2492c', false)), la(54, 27, 17), [[5, 5]])

  // o Legislativo
  ;(en ? ['Legislative', 'Executive', 'Judiciary'] : ['Legislativo', 'Executivo', 'Judiciário']).map((t, i) => tem(Poder.placa(t, 46), [la(4, -52, 30), la(-82, -4, 40), la(82, -4, 52)][i], i ? [[6 + i, 6 + i]] : [[6, 6], [27, 27]], i ? {} : { quando: (T, s) => (T > 20 ? Math.max(0, s.q7 ?? 0) : 1) }))
  tem(Poder.bancada(44).peca(), la(6, -4), [[6, 6]], { gira: Math.PI / 4 })
  const leiNova = tem(folhaDeFrente(), la(6, -6, 7.4), [[6, 6]])
  const lupa = tem(Poder.lupa3d().peca(), la(-34, 14, 27), [[6, 6]])
  const vale = soltos(cartaz(15, (c) => selo(c, '#3d8b4d', true)), 2)
  const nega = solto(cartaz(17, (c) => selo(c, '#c2492c', false)))

  const segundo = solto(folhaDeFrente())
  const recado2 = solto(folhaDeFrente())
  const bola3 = solto(Cidade.bola().peca())

  // o Executivo
  const obras = [Cidade.escola(), Cidade.hospital()].map((f, i) => tem(f.peca(), la([-108, -48][i], [28, 40][i]), [[7, 7]], { tam: 0.6 }))
  // o Judiciário
  const conflito = [60, 104].map((d) => tem(cartaz(20, (c) => { balao(c); linhas(c) }), la(d, 34, 16), [[8, 8]]))
  const pesa = tem(Poder.balanca3d(), la(82, 24), [[8, 8]], { tam: 0.9 })

  // o campeonato
  tem(Poder.quadra(108, 66).peca(), QUADRA)
  for (const d of [-1, 1]) tem(Poder.gol().peca(), [QUADRA[0] + d * 49, QUADRA[1], 1.2], [[-9]], { gira: d > 0 ? Math.PI : 0 })
  tem(Cidade.mesa().peca(), lq(-60, -60), [[9, 9]])
  const regras = tem(folhaDeFrente(), lq(-60, -62, 7.4), [[9, 9]])
  const recado = soltos(cartaz(17, (c) => { balao(c); linhas(c) }), 1)
  const bola = tem(Cidade.bola().peca(), (T) => (T < 11.5 ? [QUADRA[0], QUADRA[1], 1.5] : [QUADRA[0] + 46, QUADRA[1], 1.5]), [[10, 12]])
  const agenda = tem(cartaz(34, desenhaAgenda), lq(16, -60, 1), [[10, 10]])
  const cartao = tem(new Forma().bloco(-2.4, -0.5, 0, 4.8, 1, 7, T3.ouro).peca(), lq(18.5, -26.5, 18), [[11, 11]], { gira: Math.PI / 4 })
  const duvida = solto(cartaz(18, (c) => { balao(c); interroga(c) }))
  const placar = [0, 1, 2].map((i) => tem(new Forma().bloco(-4, -4, 0, 8, 8, 7.4, T3.tijolo).peca(), lq(-46, -40, i * 7.6), [[12, 12]]))
  tem(new Forma().bloco(-4, -4, 0, 8, 8, 1, T3.azul).peca(), lq(-32, -40), [[12, 12]])
  const regraDeles = tem(folhaDeFrente(), lq(-18, -34), [[12, 12]])
  const par = (n: number, f: number, z = 0) => lq([-46, 0, 46][n], f, z)
  const casinhas = [Poder.congresso3d(), Poder.planalto3d(), Poder.stf3d()].map((f, i) => tem(f.peca(), par(i, -54, 0), [[13, 13]], { tam: 0.5 }))
  const papel = tem(folhaDeFrente(), par(0, 22, 15), [[13, 13]], { tam: 0.7 })
  const bola2 = tem(Cidade.bola().peca(), par(1, 22, 15.5), [[13, 13]], { tam: 1.3 })
  const apito = tem(new Forma().disco(0, 0, 3, 3, 3, T3.ouro).bloco(0, -1.5, 3.6, 7, 3, 2.4, T3.ouro).disco(0, 1.7, 3, 1.2, 0.4, T3.escuro).peca(), par(2, 22, 15), [[13, 13]], { tam: 1.2, gira: Math.PI / 4 })

  // quem freia quem
  const lugarLei = la(2, 10)
  const leiVai = tem(folhaDeFrente(), (T) => (T > 15.5 ? la(26, 8) : lugarLei), [[14, 16]], { tam: 1.25 })
  tem(new Forma().cil(0, 0, 0, 9, 3, T3.ouro, 9, 32).peca(), (T) => (T > 18.5 ? la(0, 12) : la(-30, 14)), [[14, 14], [17, 17], [19, 19]])
  const veto = tem(cartaz(19, (c) => selo(c, '#c2492c', false)), (T) => (T > 15.5 ? la(28, 10, 20) : la(6, 12, 20)), [[14, 14], [16, 16]])
  const passou = tem(cartaz(19, (c) => selo(c, '#3d8b4d', true)), la(6, 12, 20), [[15, 15]])
  ;(en ? ['Deputies', 'Senators'] : ['Deputados', 'Senadores']).map((t, i) => tem(Poder.placa(t, 36), la([-38, 42][i], 42), [[15, 15], [19, 19]]))
  tem(Poder.placa(en ? 'Senate' : 'Senado', 32), (T) => (T > 17.5 ? la(0, 48) : la(38, 42)), [[17, 18]])
  tem(Poder.cadeira3d(T3.marinho).peca(), (T) => (T > 18.5 ? la(0, -6) : T > 17.5 ? la(0, -2) : la(4, -14)), [[17, 19]])
  const aceita = tem(cartaz(17, (c) => selo(c, '#3d8b4d', true)), la(0, 12, 18), [[17, 17]])

  // a praça
  ;(en ? ['Planalto Palace', 'Congress', 'STF'] : ['Palácio do Planalto', 'Congresso', 'STF']).map((t, i) => tem(Poder.placa(t, i === 2 ? 34 : 50), [la(-82, -4, 42), la(8, -52, 30), la(82, -4, 52)][i], i === 2 ? [[22, 22], [28, 28]] : [[20 + i, 20 + i]], i === 2 ? { quando: (T, s) => (T > 25 ? Math.max(0, s.q8 ?? 0) : 1) } : {}))
  tem(Poder.rio3d().peca(), lr(-44, 0), [[-9]])
  tem(Poder.congresso3d().peca(), lr(46, 0), [[-9]], { tam: 0.72 })
  Array.from({ length: 6 }, (_, i) => tem(new Forma().cil(0, 0, 0, 1.8, 0.5, T3.branco, 1.8, 16).peca(false), lr(-12 + i * 5.6, 34 - Math.abs(i - 2.5) * 1.6), [[23, 23]]))
  const veleiro = tem(Poder.barco().peca(), lr(-34, 22, 1.2))
  ;[en ? 'Rio' : 'Rio', 'Brasília'].map((t, i) => tem(Poder.placa(t, 34), lr([-46, 48][i], 56, 0), [[23, 23]]))
  const ano = tem(cartaz(34, (c) => desenhaAno(c)), lr(4, -30, 24), [[23, 23]])
  const estrela = tem(new Forma().cil(0, 0, 0, 0.7, 24, T3.grafite, 0.7, 8).bloco(0, -0.4, 14, 14, 0.8, 9, T3.folha).bloco(4, -0.6, 16.4, 6, 1.2, 4.2, T3.ouro).peca(), lr(24, 34), [[23, 23]], { gira: Math.PI / 4 })

  const viaja = solto(estrela.clone())

  // país, estado e cidade: três andares
  const linha = (n: number, i: number, f = 0, z = 0) => lz([-42, 0, 42][i], [-58, 0, 58][n] + f, [18, 9, 0][n] + z)
  for (const n of [0, 1]) tem(new Forma().bloco(-66, -23, 0, 132, 46, [18, 9][n], [T3.branco, T3.calcada][n]).peca(), lz(0, [-58, 0][n] + 2), [[-9]], { gira: Math.PI / 4 })
  const dosAndares: (readonly [() => Forma, number, number])[] = [[Poder.planalto3d, 0, 0], [Poder.congresso3d, 0, 1], [Poder.stf3d, 0, 2], [Poder.palacioEstado3d, 1, 0], [Poder.assembleia3d, 1, 1], [Poder.tribunal3d, 1, 2], [Poder.prefeitura3d, 2, 0], [Poder.camaraMunicipal3d, 2, 1]]
  const sedes = dosAndares.map(([f, n, i]) => tem(f().peca(), linha(n, i), [[-9]], { tam: 0.5 }))
  tem(new Forma().cil(0, 0, 0, 17, 0.6, T3.calcada, 17, 36).peca(false), linha(2, 2), [[-9]])
  const juizaPesa = tem(Poder.balanca3d(), linha(2, 2, -6), [[26, 26]], { tam: 0.8 })

  // perguntas e fim
  const pergunta = tem(cartaz(34, (c) => { balao(c); interroga(c) }), (T) => (T > 28.5 ? linha(2, 1, -16, 8) : la(0, T > 27.5 ? -4 : 0, 14)), [[27, 29]], { quando: (T, s) => 1 - Math.max(0, s['q' + Math.round(T - 20)] ?? 0) })
  tem(anel(50), (T) => (T > 27.5 ? STF : CONGRESSO), [[27, 28]], { quando: (T, s) => Math.max(0, s[T > 27.5 ? 'q8' : 'q7'] ?? 0) })
  tem(anel(24), linha(2, 0, 0, 0.7), [[29, 29]], { quando: (_, s) => Math.max(0, s.q9 ?? 0) })
  const leiFeita = tem(folhaDeFrente(), (T) => (T > 27.5 ? la(26, 14) : la(-4, -24)), [[27, 28]], { quando: (T, s) => (T > 27.5 ? 1 : Math.max(0, s.q7 ?? 0)) })
  tem(Cidade.mastro().peca(), PRACA, [[30]], { tam: 0.86 })
  const bandeira = tem(bandeiraDoBrasil(), la(0, 0, 50), [[30]], { tam: 0.86 })

  const naPraca = quem([0, 9, (i) => la(Math.cos(i * 0.63) * (24 + (i % 2) * 8), 12 + Math.sin(i * 0.63) * (17 + (i % 3) * 3))])
  const emVolta = quem(so(0, la(0, 6, 31.6)), [1, 13, (i) => meiaRoda(la, 13, 48, i, 1)])
  const tres = quem([0, 2, (i) => alto(i, 15.6)], [3, 13, (i) => la(-50 + i * 10, 34 + (i % 2) * 8)])
  const time = (f: (i: number) => Ponto) => [TIME, TIME + 4, f] as [number, number, (i: number) => Ponto]
  const jogo = (i: number) => [lq(-26, 8), lq(-6, -14), lq(6, 20), lq(30, 2), lq(22, -4), lq(-14, 26)][i]

  return pronta([
    { v: [0, 0, 14, 246, 150, 0], g: naPraca, vida(k, t) { const i = passaAnel(aro, k, t, [CONGRESSO, PLANALTO, STF].map((p) => [p[0], p[1], 0.6] as const)); salta(casas[i], k * morro(ciclo(t, 2.4), 0.1, 0.3, 0.5, 0.8), 2.4) } },
    {
      v: [0, 0, 14, 240, 150, 0], g: quem([0, 2, (i) => la([22, -82, 82][i], [-34, 26, 26][i])], [3, 9, (i) => la(-24 + i * 8, 18 + (i % 2) * 9)]),
      vida(k, t) { for (let i = 0; i < 3; i++) { const v = k * vez(t, 3, 2.6, i); salta(gente[i], v, 3); olhos[i].scale.multiplyScalar(1 + v * 0.22) } const x = ciclo(t, 7.8) * 3; const p = centro[(Math.floor(x) + 1) % 3]; em(aro, p); mostra(aro, k * morro(x % 1, 0.05, 0.25, 0.75, 0.95)) },
    },
    {
      v: [0, 6, 29, 118, 98, 0], g: emVolta,
      vida(k, t) {
        const x = ciclo(t, 7)
        const h = mistura(1, 0.3 + 0.7 * (entre(x, 0.08, 0.2) + entre(x, 0.28, 0.4) + entre(x, 0.48, 0.6)) / 3, k * (1 - entre(x, 0.93, 1)))
        torre.scale.y *= h
        gente[0].position.y = 31.6 * h
        ;[lei, cuida, julga].forEach((o, i) => { const v = entre(x, 0.06 + i * 0.2, 0.2 + i * 0.2); const j = mistura(1, v, k * (1 - entre(x, 0.93, 1))); o.position.y = mistura(2, o.position.y, j) - (1 - h) * 30 * j; o.position.x += (1 - j) * 26 * [0, 1, 1][i]; o.position.z += (1 - j) * 26 * [1, 1, 0][i] })
        for (let n = 1; n < 14; n++) if (n % 3 === 0) fala(gente[n], t, k * 0.5, n)
      },
    },
    { v: [0, 8, 26, 132, 92, 0], g: tres, vida(k, t) { [lei, cuida, julga].forEach((o, i) => { const v = k * vez(t, 3, 2.2, i); salta(o, v, 4); mao(gente[i], v); acena(gente[i], i, t, v) }) } },
    {
      v: [0, 8, 26, 132, 92, 0], g: tres,
      vida(k, t) { const v = [0, 1, 2].map((i) => vez(t, 3, 2.6, i)); carimba(vale[0], k, ciclo(t, 7.8) * 3, 0.3, 0.8, 0.8); em(vale[0], la(-38, 14, 44)); cuida.scale.multiplyScalar(1 + k * v[1] * 0.3); julga.inclina(k * 0.3 * v[2] * onda(t, 1.3)); lei.rotation.y += k * v[0] * 0.3 * onda(t, 1.3) },
    },
    {
      v: [2, 4, 29, 156, 108, 0], g: tres,
      vida(k, t) { const x = ciclo(t, 6); cede(mudanca, k); cede(recusa, k); const p = caminho(x, [[0.05, la(70, 34)], [0.38, la(32, 8, 26)], [0.46, la(32, 8, 26)], [0.62, la(54, 26)]]); em(segundo, p); mostra(segundo, k * morro(x, 0, 0.08, 0.92, 1)); em(nega, [p[0] + 1, p[1] + 1, p[2] + 16]); carimba(nega, k, x, 0.42, 0.92, 0.9); livro.scale.multiplyScalar(1 + k * 0.03 * morro(x, 0.34, 0.42, 0.46, 0.6)) },
    },
    {
      v: [2, -10, 25, 138, 112, 0], g: quem([0, 5, (i) => la(-20 + i * 10.4, i % 2 ? -16 : -14)], so(PRESIDENTE, la(-36, 14))), maos: (i) => i < 4,
      vida(k, t) {
        const x = ciclo(t, 8)
        for (let i = 0; i < 6; i++) { if (i < 4) acena(gente[i], i, t, k * morro(x, 0.05, 0.12, 0.4, 0.48)); fala(gente[i], t, k * vez(t, 6, 1.33, i) * 0.7, i) }
        em(vale[0], la(10, -2, 21)); carimba(vale[0], k, x, 0.3, 0.92, 0.8)
        salta(leiNova, k * morro(x, 0.28, 0.36, 0.42, 0.5), 3)
        const v = k * morro(x, 0.5, 0.58, 0.92, 1)
        lupa.position.x += v * 3 * onda(t, 2.2); lupa.position.z -= v * 3 * onda(t, 2.2); lupa.position.y += v * 1.4 * onda(t, 1.1)
      },
    },
    {
      v: [-50, 50, 15, 150, 112, 0], g: quem(so(PRESIDENTE, la(-78, 28)), so(6, la(-94, 48)), so(7, la(-86, 51)), so(8, la(-34, 66)), so(9, la(-66, 56))),
      vida(k, t) {
        const x = ciclo(t, 7)
        voa(recado2, x / 0.24, la(-34, 0, 30), la(-76, 30, 17), 10, k * 0.8)
        mao(gente[PRESIDENTE], k * morro(x, 0.2, 0.28, 0.5, 0.6))
        obras.forEach((o, i) => { const c = mistura(1, morro(x, 0.28 + i * 0.16, 0.42 + i * 0.16, 0.94, 1), k); o.scale.y *= Math.max(0.04, c) })
        passeia(gente[9], k, x, [[0, la(-66, 56)], [0.55, la(-66, 56)], [0.8, la(-54, 58)], [1, la(-66, 56)]])
      },
    },
    {
      v: [77, -57, 24, 126, 104, 0], g: quem(so(10, la(60, 34)), so(11, la(104, 34)), so(14, la(82, 34))),
      vida(k, t) { const x = ciclo(t, 7); const [a, b] = [morro(x, 0, 0.06, 0.26, 0.32), morro(x, 0.32, 0.38, 0.58, 0.64)]; conflito.forEach((c, i) => { c.scale.multiplyScalar(1 - k * (1 - [a, b][i])); fala(gente[10 + i], t, k * [a, b][i], i) }); pesa.inclina(k * (a - b) * 0.3); mao(gente[14], k * morro(x, 0.64, 0.7, 0.94, 1)); em(vale[0], la(82, 38, 18)); carimba(vale[0], k, x, 0.68, 0.93) },
    },
    {
      v: [...ponto2(lq(-60, -58)), 12, 92, 66, 0], g: quem([0, 5, (i) => { const a = (i / 6) * 6.283 + 0.3; return lq(-60 + Math.cos(a) * 26, -60 + Math.sin(a) * 26) }]),
      vida(k, t) { const n = Math.floor(ciclo(t, 9) * 6); const v = vez(t, 6, 1.5, n); const g = gente[n].position; fala(gente[n], t, k * v, n); em(recado[0], [g.x, g.z, 15]); mostra(recado[0], k * v); regras.scale.multiplyScalar(1 + k * 0.1 * v) },
    },
    {
      v: [...ponto2(lq(0, -8)), 14, 148, 100, 0], g: quem(so(6, lq(-8, 6)), so(7, lq(30, -14)), so(8, lq(-8, -56))),
      vida(k, t) { const x = ciclo(t, 7); cede(bola, k); passeia(gente[6], k, x, [[0, lq(-44, 26)], [0.42, lq(-7, 5)], [0.6, lq(-7, 5)], [0.98, lq(-44, 26)]]); em(bola3, x < 0.42 ? [gente[6].position.x + 4, gente[6].position.z - 3, 6 + 0.8 * Math.abs(onda(t, 0.8))] : [QUADRA[0], QUADRA[1], 1.5]); mostra(bola3, k * morro(x, 0, 0.05, 0.94, 1)); agenda.scale.multiplyScalar(1 + k * 0.09 * morro(x, 0.6, 0.68, 0.75, 0.85)); mao(gente[8], k * morro(x, 0.56, 0.64, 0.86, 0.94)) },
    },
    {
      v: [...ponto2(lq(0, 0)), 9, 132, 84, 0], g: quem([0, 5, jogo], so(APITO, lq(16, -26))), maos: (i) => i === APITO,
      vida(k, t) {
        const x = ciclo(t, 8)
        const rota = [0, 1, 3, 2, 5, 0].map((i, n) => [n * 0.11, [jogo(i)[0] + 3, jogo(i)[1] + 3, 1.6]] as const)
        cede(bola, k); em(bola3, caminho(x, rota)); mostra(bola3, k * morro(x, 0, 0.04, 0.95, 1)); bola3.rotation.x = x * 40
        for (const [i, a] of [[0, 0], [1, 0.11], [3, 0.22], [2, 0.33], [5, 0.44]]) salta(gente[i], k * morro(x, a - 0.03, a + 0.02, a + 0.04, a + 0.1), 3)
        const briga = k * morro(x, 0.56, 0.62, 0.74, 0.8)
        for (const i of [1, 4]) fala(gente[i], t, briga, i)
        em(duvida, lq(8, -10, 17)); mostra(duvida, briga)
        const v = morro(x, 0.74, 0.8, 0.94, 1); gente[APITO].braco.scale.multiplyScalar(mistura(1, Math.max(0.001, v), k)); cede(cartao, k * (1 - v))
      },
    },
    {
      v: [...ponto2(lq(0, -6)), 11, 140, 92, 0], g: quem(time((i) => [lq(8, -34), lq(-18, -26), lq(8, 8), lq(24, 16), lq(-12, 10)][i]), so(1, lq(40, -26)), so(3, lq(44, -10))), maos: (i) => i === TIME,
      vida(k, t) {
        const x = ciclo(t, 5)
        cede(bola, k); em(bola3, caminho(x, [[0.05, lq(10, 12, 1.6)], [0.42, [QUADRA[0] + 50, QUADRA[1], 1.6]]])); mostra(bola3, k * morro(x, 0, 0.05, 0.85, 0.95)); bola3.rotation.x = x * 30
        salta(gente[TIME + 2], k * morro(x, 0, 0.05, 0.08, 0.2), 3)
        placar[2].position.y += k * 14 * (1 - entre(x, 0.44, 0.6)); mostra(placar[2], mistura(1, entre(x, 0.42, 0.5) * (1 - entre(x, 0.95, 1)), k))
        gente[TIME].braco.scale.multiplyScalar(mistura(1, Math.max(0.001, morro(x, 0.4, 0.46, 0.92, 1)), k)); salta(regraDeles, k * morro(x, 0.4, 0.5, 0.6, 0.75), 2)
        for (const i of [1, 3]) gente[i].children[0].rotation.x += k * 0.25 * morro(x, 0.45, 0.6, 0.85, 1)
      },
    },
    {
      v: [...ponto2(lq(0, -16)), 16, 146, 104, 0], g: quem(so(0, par(0, 22)), so(6, par(1, 22)), so(APITO, par(2, 22))),
      vida(k, t) { [papel, bola2, apito].forEach((o, i) => { const v = k * vez(t, 3, 2.6, i); salta(o, v, 3); salta(gente[[0, 6, APITO][i]], v, 1.5); salta(casinhas[i], v, 3) }); passaAnel(arinho, k, t, [0, 1, 2].map((i) => par(i, -54, 0.8)), 2.6); arinho.scale.multiplyScalar(1.15) },
    },
    {
      v: [2, -4, 24, 116, 98, 0], g: quem(so(PRESIDENTE, la(-30, 14, 3)), [0, 6, (i) => la(26 + (i % 4) * 9, 4 + Math.floor(i / 4) * 13)]), maos: (i) => i === PRESIDENTE,
      vida(k, t) {
        const x = ciclo(t, 7)
        const p = caminho(x, [[0.04, la(34, 22, 6)], [0.34, lugarLei], [0.86, lugarLei], [0.98, la(34, 22, 6)]])
        em(leiVai, [mistura(leiVai.position.x, p[0], k), mistura(leiVai.position.z, p[1], k), mistura(0, p[2], k) + k * 9 * morro(x, 0.04, 0.18, 0.2, 0.34)])
        cede(veto, k); em(nega, la(6, 12, 20)); carimba(nega, k, x, 0.5, 0.86, 1.1)
        acena(gente[PRESIDENTE], 1, t, k * morro(x, 0.4, 0.46, 0.6, 0.7)); fala(gente[PRESIDENTE], t, k * morro(x, 0.4, 0.46, 0.6, 0.7))
      },
    },
    {
      v: [4, 0, 22, 138, 100, 0], g: quem([0, 8, (i) => la(-60 + (i % 3) * 10 + Math.floor(i / 3) * 4, 4 + Math.floor(i / 3) * 11)], [9, 13, (i) => la(34 + (i % 3) * 11, 10 + Math.floor(i / 3) * 12)]), maos: (i) => (i < 9 ? i % 3 !== 1 || i === 4 : i < 14 && i !== 11),
      vida(k, t) {
        const x = ciclo(t, 7)
        const sobem = [0, 2, 3, 4, 5, 6, 8, 9, 10, 12, 13]
        sobem.forEach((g, n) => { gente[g].braco.scale.multiplyScalar(mistura(1, Math.max(0.001, morro(x, 0.08 + n * 0.035, 0.14 + n * 0.035, 0.9, 0.98)), k)) })
        cede(passou, k); em(nega, la(6, 12, 20)); mostra(nega, k * 1.1 * (1 - entre(x, 0.52, 0.58)) * entre(x, 0, 0.05)); em(vale[0], la(6, 12, 20)); carimba(vale[0], k, x, 0.58, 0.93, 1.25)
      },
    },
    {
      v: [20, -10, 24, 146, 104, 0], g: quem([14, 24, (i) => meiaRoda(daqui(la(26, 10)), 11, 38, i, 0.24)]), maos: (i) => i >= 14 && i < 21,
      vida(k, t) {
        const x = ciclo(t, 7)
        for (let i = 14; i < 21; i++) gente[i].braco.scale.multiplyScalar(mistura(1, Math.max(0.001, morro(x, 0.22 + (i - 14) * 0.03, 0.28 + (i - 14) * 0.03, 0.88, 0.96)), k))
        cede(veto, k); em(nega, la(28, 10, 20)); carimba(nega, k, x, 0.55, 0.9, 1.1)
        const v = k * morro(x, 0.6, 0.68, 0.9, 0.98); leiVai.scale.multiplyScalar(1 - 0.35 * v); leiVai.rotation.x -= 0.5 * v; leiVai.rotation.z += 0.5 * v
        salta(livro, k * morro(x, 0.06, 0.14, 0.2, 0.3), 3)
      },
    },
    {
      v: [2, -6, 22, 130, 98, 0], g: quem(so(PRESIDENTE, la(-30, 14, 3)), so(24, la(0, 12)), [9, 13, (i) => la(26 + (i % 3) * 11, 10 + Math.floor(i / 3) * 12)]), maos: (i) => i >= 9 && i < 13,
      vida(k, t) {
        const x = ciclo(t, 8)
        mao(gente[PRESIDENTE], k * morro(x, 0.02, 0.08, 0.26, 0.34))
        passeia(gente[24], k, x, [[0, la(-18, 20)], [0.1, la(-18, 20)], [0.26, la(0, 12)], [0.66, la(0, 12)], [0.8, la(4, -7)], [0.96, la(4, -7)], [1, la(4, -7)]])
        for (let i = 9; i < 13; i++) gente[i].braco.scale.multiplyScalar(mistura(1, Math.max(0.001, morro(x, 0.3 + (i - 9) * 0.05, 0.37 + (i - 9) * 0.05, 0.86, 0.94)), k))
        cede(aceita, k); em(vale[0], la(0, 14, 18)); carimba(vale[0], k, x, 0.52, 0.68, 1.1)
        gente[24].scale.multiplyScalar(mistura(1, morro(x, 0, 0.05, 0.94, 1), k) || 0.001)
      },
    },
    {
      v: [2, 0, 20, 122, 92, 0], g: quem(so(24, la(16, 6)), [0, 8, (i) => meiaRoda(daqui(la(0, 8)), 9, 44, i, 0.1)]), maos: (i) => i < 7,
      vida(k, t) { const x = ciclo(t, 8); for (let i = 0; i < 7; i++) gente[i].braco.scale.multiplyScalar(mistura(1, Math.max(0.001, morro(x, 0.16 + i * 0.03, 0.22 + i * 0.03, 0.84, 0.92)), k)); passeia(gente[24], k, x, [[0, la(0, 4)], [0.46, la(0, 4)], [0.8, la(34, 32)], [1, la(34, 32)]]); gente[24].scale.multiplyScalar(mistura(1, morro(x, 0, 0.05, 0.9, 0.98), k) || 0.001) },
    },
    {
      v: [2, 2, 20, 138, 96, 0], g: quem(so(PRESIDENTE, la(0, 12, 3)), [0, 8, (i) => la(-60 + (i % 3) * 10 + Math.floor(i / 3) * 4, 4 + Math.floor(i / 3) * 11)], [9, 13, (i) => la(34 + (i % 3) * 11, 10 + Math.floor(i / 3) * 12)]), maos: (i) => i < 14 && i % 4 !== 1,
      vida(k, t) {
        const x = ciclo(t, 9)
        for (let i = 0; i < 14; i++) { const a = i < 9 ? 0.08 + i * 0.02 : 0.36 + (i - 9) * 0.03; gente[i].braco.scale.multiplyScalar(mistura(1, Math.max(0.001, morro(x, a, a + 0.06, 0.86, 0.93)), k)) }
        passeia(gente[PRESIDENTE], k, x, [[0, la(0, 12, 3)], [0.56, la(0, 12, 3)], [0.6, la(2, 20)], [0.84, la(14, 46)], [1, la(14, 46)]]); gente[PRESIDENTE].scale.multiplyScalar(mistura(1, morro(x, 0, 0.04, 0.88, 0.96), k) || 0.001)
      },
    },
    {
      v: [-53, 65, 17, 116, 104, 0], g: quem(so(PRESIDENTE, la(-78, 36)), so(1, la(-60, 48)), so(2, la(-52, 44)), so(3, la(-100, 38))),
      vida(k, t) { const x = ciclo(t, 8); passeia(gente[PRESIDENTE], k, x, [[0, la(-78, 40)], [0.3, la(-78, 40)], [0.56, la(-92, 26, 3)], [0.72, la(-92, 26, 3)], [0.98, la(-78, 40)]]); mao(gente[PRESIDENTE], k * morro(x, 0.04, 0.1, 0.24, 0.3)); acena(gente[PRESIDENTE], 0, t, k); for (const n of [1, 2]) { mao(gente[n], k * morro(x, 0.08, 0.14, 0.26, 0.32)); acena(gente[n], n, t, k) } },
    },
    {
      v: [-30, -28, 24, 118, 112, 0], g: quem([0, 4, (i) => la(-30 + i * 8, -14 + (i % 2) * 8)], [9, 13, (i) => la(14 + i * 7, -14 + (i % 2) * 8)]),
      vida(k, t) { for (const [i, d] of [[0, -30], [9, 14]]) { const x = ciclo(t, 8, i ? 0.5 : 0); for (let n = 0; n < 5; n++) { salta(gente[i + n], k * morro(x, 0.05 + n * 0.05, 0.12 + n * 0.05, 0.16 + n * 0.05, 0.24 + n * 0.05), 3); fala(gente[i + n], t, k * 0.5 * vez(t, 5, 1.6, n), d) } } },
    },
    {
      v: [67, -51, 23, 112, 100, 0], g: quem([14, 20, (i) => la(56 + i * 8.6, 32 + (i % 2) * 7)]),
      vida(k, t) { for (let i = 0; i < 7; i++) { const v = k * vez(t, 7, 1.4, i); fala(gente[14 + i], t, v, i); mao(gente[14 + i], v) } },
    },
    {
      v: [...ponto2(lr(2, 8)), 16, 172, 110, 0], g: quem([0, 3, (i) => lr(-56 + i * 8, 34 + (i % 2) * 4)], [4, 9, (i) => lr(31 + i * 7.6, 34 + (i % 2) * 5)]),
      vida(k, t) { const x = ciclo(t, 7); chegaEFica(viaja, k, x, lr(-24, 34), lr(24, 34), 26, 1, 0.5); viaja.rotation.y = Math.PI / 4; cede(estrela, k); for (let i = 4; i < 10; i++) { mao(gente[i], k * morro(x, 0.48, 0.56, 0.86, 0.94)); acena(gente[i], i, t, k) } veleiro.position.x += k * 4 * onda(t, 9); veleiro.position.z -= k * 4 * onda(t, 9); veleiro.position.y += k * 0.4 * onda(t, 2.4); ano.scale.multiplyScalar(1 + k * 0.12 * morro(x, 0.5, 0.58, 0.62, 0.74)) },
    },
    ...[0, 1, 2].map((n) => ({
      v: [...ponto2(linha(n, 1, 4)), [24, 23, 15][n], 142, [66, 76, 76][n], 0] as const,
      g: quem(n ? so(7 + n, linha(n, 0, 20)) : so(PRESIDENTE, linha(0, 0, 20)), ...(n === 2 ? [[1, 4, (i: number) => linha(2, 1, 18 + (i % 2) * 5, 0).map((v, a) => v + [i * 5 - 8, 8 - i * 5, 0][a]) as unknown as Ponto] as [number, number, (i: number) => Ponto]] : [[1, 3, (i: number) => linha(n, 1, 20).map((v, a) => v + [i * 5 - 5, 5 - i * 5, 0][a]) as unknown as Ponto] as [number, number, (i: number) => Ponto]]), so(16 + n, linha(n, 2, n === 2 ? 14 : 20)), ...(n === 2 ? [so(12, linha(2, 2, 14).map((v, a) => v + [-10, 10, 0][a]) as unknown as Ponto), so(13, linha(2, 2, 14).map((v, a) => v + [10, -10, 0][a]) as unknown as Ponto)] : [])),
      vida(k: number, t: number) {
        const lugares = [0, 1, 2].map((i) => linha(n, i, 0, 0.8))
        const i = passaAnel(arinho, k, t, lugares, 2.5)
        arinho.scale.multiplyScalar(1.15)
        const v = k * morro(ciclo(t, 2.5), 0.1, 0.3, 0.6, 0.9)
        const s = sedes[n * 3 + i] as Object3D | undefined
        if (s) salta(s, v, 2)
        const g = [n ? 7 + n : PRESIDENTE, 2, 16 + n][i]
        mao(gente[g], v); acena(gente[g], g, t, k); fala(gente[g], t, v, g)
        if (n === 2) { juizaPesa.inclina(k * 0.24 * onda(t, 2.6)); for (const d of [12, 13]) fala(gente[d], t, k * vez(t, 2, 1.8, d - 12), d) }
      },
    })),
    { v: [0, 0, 16, 240, 148, 0], g: naPraca, q: 'q7', vida(k, t, s) { flutua(pergunta, t, k, 2); const c = Math.max(0, s.q7 ?? 0) * k; salta(leiFeita, c * (0.5 + 0.5 * onda(t, 2.6)), 3); salta(casas[0], c * (0.5 + 0.5 * onda(t, 2.6)), 1.5) } },
    { v: [14, -14, 18, 196, 126, 0], g: quem([0, 9, (i) => la(-40 + i * 9, 36 + (i % 2) * 8)]), q: 'q8', vida(k, t, s) { flutua(pergunta, t, k, 2); const c = Math.max(0, s.q8 ?? 0) * k; salta(casas[2], c * (0.5 + 0.5 * onda(t, 2.6)), 1.5); salta(livro, (k - c) * vez(t, 2, 1.8, 0), 3); salta(leiFeita, (k - c) * vez(t, 2, 1.8, 1), 3) } },
    { v: [...ponto2(linha(2, 1, 8)), 15, 128, 84, 0], g: quem([0, 8, (i) => lz(-48 + i * 11, 84 + (i % 2) * 6)]), q: 'q9', vida(k, t, s) { flutua(pergunta, t, k, 2); const c = Math.max(0, s.q9 ?? 0) * k; salta(sedes[6], c * (0.5 + 0.5 * onda(t, 2.6)), 2); if (c < 0.5) for (let i = 0; i < 9; i++) fala(gente[i], t, (k - c) * vez(t, 9, 1.1, i), i) } },
    { v: [0, 2, 30, 226, 168, 0], g: quem([0, 13, (i) => { const a = (i / 14) * 6.283; return la(Math.cos(a) * 38, 6 + Math.sin(a) * 30) }]), maos: () => true, vida(k, t) { for (let i = 0; i < 14; i++) acena(gente[i], i, t, k); tremula(bandeira.children[0] as Parameters<typeof tremula>[0], t, k, 40) } },
  ], pisos)
}

const ponto2 = ([x, y]: Ponto): [number, number] => [x, y]

function desenhaOlho(c: C2, lado: number) {
  c.fillStyle = '#fff'; c.strokeStyle = '#33538a'; c.lineWidth = 13
  c.beginPath(); c.moveTo(48, 100); c.quadraticCurveTo(128, 30, 208, 100); c.quadraticCurveTo(128, 168, 48, 100); c.closePath(); c.fill(); c.stroke()
  c.fillStyle = '#33538a'; c.beginPath(); c.arc(128 + lado * 22, 99, 26, 0, 7); c.fill()
}
function desenhaAgenda(c: C2) {
  c.fillStyle = '#fff'; c.strokeStyle = '#33538a'; c.lineWidth = 9
  c.beginPath(); c.roundRect(10, 24, 236, 222, 20); c.fill(); c.stroke()
  c.fillStyle = '#33538a'; c.fillRect(14, 28, 228, 48)
  for (let y = 0; y < 3; y++) for (let x = 0; x < 4; x++) { c.fillStyle = (x + y * 4) % 5 === 1 ? '#f6c43b' : '#d5e1f2'; c.beginPath(); c.roundRect(34 + x * 50, 94 + y * 49, 38, 36, 8); c.fill() }
}
function desenhaAno(c: C2) {
  c.fillStyle = '#fff'; c.strokeStyle = '#33538a'; c.lineWidth = 9
  c.beginPath(); c.roundRect(10, 40, 236, 200, 20); c.fill(); c.stroke()
  c.fillStyle = '#33538a'; c.fillRect(14, 44, 228, 52)
  c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '800 92px "Nunito Sans", Nunito, system-ui, sans-serif'; c.fillText('1960', 128, 172)
}
