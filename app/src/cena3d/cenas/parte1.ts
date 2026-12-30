import { CanvasTexture, DoubleSide, Mesh, MeshLambertMaterial, PlaneGeometry, SRGBColorSpace, type Object3D } from 'three'
import type { Montador, Vista } from '../palco3d'
import * as Cidade from '../cidade3d'
import { arco, caminho, entre, macio, mistura, prende, pula, trilho, vistaEm, vive, type Ponto } from '../linha'
import { anel, cartaz, clarao, cresce, em, Forma, grupo, levanta, luz, PELE, pessoa, poeCartaz, ROUPAS, T3 } from '../pecas3d'
import { acena, balanca, cede, ciclo, circula, fala as conversa, flutua, fonte, jorra, mao, morro, onda, passeia, peso, pulsa, respira, segue, tremula, vez, voa } from '../vivo'

// Parte 1: O que é política? Um bairro só, do primeiro ao último passo. Cada número é o momento (a frase) da história.
const MEIO: Ponto = [0, 46, 0]
/** Lugar visto por quem olha: d para a direita da tela, f para perto. */
const la = (d: number, f: number, z = 0, [x, y]: Ponto = MEIO): Ponto => [x + (d + f) * Math.SQRT1_2, y + (f - d) * Math.SQRT1_2, z]
const roda = (n: number, r: number, i: number, desvio = 0): Ponto => { const a = ((i + desvio) / n) * Math.PI * 2; return la(Math.cos(a) * r, Math.sin(a) * r) }

const ESCOLA: Ponto = [-66, -68, 0]
const POSTO: Ponto = [0, -68, 0]
const HOSPITAL: Ponto = [66, -68, 0]
const PRACA: Ponto = [81, 66, 0]
const LOJA: Ponto = [-84, 50, 0]
const PALACIO: Ponto = [0, 34, 0]
const COFRE: Ponto = [0, 84, 0]
const RUA = -17

//                      x    y    z   larg alt giro
const VISTAS: Vista[] = [
  [0, 46, 8, 88, 74, 0],
  [0, 46, 15, 112, 88, 0],
  [2, 48, 13, 116, 86, 0],
  [5, 51, 9, 96, 66, 0],
  [-64, -52, 9, 104, 78, 4],
  [-34, -26, 8, 116, 84, 0],
  [0, -58, 13, 104, 78, -4],
  [80, 66, 8, 100, 82, -6],
  [0, -10, 4, 228, 150, 0],
  [7, 43, 10, 186, 86, 0],
  [0, 46, 11, 124, 92, 0],
  [5, 42, 9, 182, 92, 0],
  [5, 39, 7, 180, 124, 0],
  [0, 46, 20, 116, 108, 0],
  [0, 48, 19, 124, 118, 0],
  [2, 6, -18, 352, 262, 0],
  [4, 58, 14, 230, 142, 0],
  [0, -6, 14, 236, 176, 0],
  [9, 55, 18, 178, 118, 0],
  [0, 50, 9, 86, 62, 0],
  [-26, 4, 8, 152, 108, 0],
  [0, 46, 17, 108, 94, 0],
  [0, 46, 17, 112, 94, 0],
  [0, 46, 13, 100, 92, 0],
  [-46, -22, 21, 158, 134, 0],
  [0, 20, 26, 210, 176, 0],
]

type Lugar = Ponto | null
const N = 14
/** Onde cada pessoa está em cada momento. Fora da lista, fica onde estava. */
function lugares(): Lugar[][] {
  const ate = (n: number, f: (i: number) => Lugar) => Array.from({ length: N }, (_, i) => (i < n ? f(i) : null))
  const todos = (f: (i: number) => Lugar) => ate(N, f)
  const mesa = ate(8, (i) => roda(8, 29, i, 0.5))
  const grupos = ate(8, (i) => la([33, 31, -31, -44, -43, -33, 43, 44][i], [14, 0, 13, 6, -10, -5, -12, 5][i]))
  const fila = (i: number) => la(-36 - i * 9, 6 + (i % 2) * 2)
  const bairro: Lugar[] = [[-76, -41, 0.5], [-55, -41, 0.5], [-36, -1.5, 1], [-27, -1, 1], [-8, -41, 1], [9, -40, 1], [64, 82, 1.4], [73, 88, 1.4], [98, 54, 1.4], [-78, 78, 0], [44, 6, 0], [-92, 4, 0], [32, -38, 1], [72, -38, 1]]
  const so = (l: Lugar[], ...v: number[]) => l.map((p, i) => (v.includes(i) ? p : null))
  const volta = todos((i) => roda(N, 42, i, 0.25))
  const cidade = todos((i) => (i < 5 ? la(-58 + i * 9, 40 - i * 2) : i < 9 ? la(20 + (i - 5) * 9.5, 42 + (i % 2) * 6) : bairro[i]))
  const votacao = todos((i) => (i === 0 ? la(-14, 0) : i < 5 ? fila(i - 1) : i < 9 ? la(36 + (i - 5) * 9, 6 + (i % 2) * 3) : bairro[i]))
  const eleita = todos((i) => (i === 5 ? la(0, 0, 6) : i < 10 ? roda(9, 36, i > 5 ? i - 1 : i, 0.1) : bairro[i]))
  const conversa = ate(6, (i) => la([-36, -22, -8, 8, 22, 36][i], [10, -10, 14, -14, 10, -8][i]))
  const fileira = ate(6, (i) => la(-42 + i * 16.8, 0, 7))
  return [
    mesa, grupos, mesa,
    ate(8, (i) => (i === 2 ? la(0, 31, 1.6) : la(-36 + [6, 4, 0, 0, 1, 2, 3, 5][i] * 12, i % 2 ? -13 : -22))),
    so(bairro, 0, 1), so(bairro, 0, 1, 2, 3), so(bairro, 0, 1, 2, 3, 4, 5), so(bairro, 0, 1, 2, 3, 4, 5, 6, 7, 8), bairro,
    votacao, eleita,
    todos((i) => (i === 5 ? la(19, 9, 2) : i < 10 ? la(-54 + (i > 5 ? i - 1 : i) * 12, -20 - (i % 2) * 7) : bairro[i])),
    volta,
    todos((i) => roda(N, 50, i, 0.25)),
    todos((i) => roda(N, 56, i, 0.25)),
    cidade.map((p, i) => (i < 9 ? la(-50 + i * 12.5, 40 + (i % 2) * 8) : p)),
    cidade, cidade,
    todos((i) => (i < 4 ? la(-46 + i * 7.5, 38 - i * 7) : i < 8 ? la(25 + (i - 4) * 7.5, 18 + (i - 4) * 7) : bairro[i])),
    todos((i) => (i === 0 ? la(0, 6, 1.6) : i > 8 ? bairro[i] : null)),
    todos((i) => (i === 0 ? [-62, -1, 1] : i === 1 ? la(24, 2) : i > 8 ? bairro[i] : null)),
    conversa, fileira, mesa,
    todos((i) => (i < 5 ? la(-40 + i * 9, 0 - i * 2) : i === 5 || i === 6 ? la(10 + (i - 5) * 9, -8) : i > 8 ? bairro[i] : null)),
    todos((i) => roda(N, 40, i, 0.25)),
  ]
}
const MAOS: Record<number, (i: number) => boolean> = {
  2: () => true, 3: (i) => i !== 2, 12: () => true, 18: (i) => i !== 2 && i !== 6, 25: () => true,
}

export const monta: Montador = ({ en }) => {
  const raiz = grupo()
  const poe = <O extends Object3D>(o: O, lugar?: Ponto, dentro: Object3D = raiz) => { if (lugar) em(o, lugar); dentro.add(o); return o }

  // o chão
  const piso = poe(new Forma().bloco(-112, -100, -3, 224, 212, 3, T3.laje).bloco(-112, -100, -9, 224, 212, 6, T3.laje2).chao())
  const terra = poe(new Forma().bloco(-112, RUA - 9, 0, 224, 18, 0.5, '#c9a67b').peca(false))
  const rua = poe(Cidade.estrada(224, 18).peca(), [0, RUA, 0])

  const coisas = [
    { o: poe(Cidade.escola().peca()), lugar: ESCOLA, entra: 3.3, mini: la(-2, -8) },
    { o: poe(Cidade.posto().peca()), lugar: POSTO, entra: 5.3 },
    { o: poe(Cidade.hospital().peca()), lugar: HOSPITAL, entra: 6.9 },
    { o: poe(Cidade.praca().peca()), lugar: PRACA, entra: 6.3, mini: la(9, 5) },
    { o: poe(Cidade.loja().peca()), lugar: LOJA, entra: 7.1 },
  ]
  const onibus = poe(Cidade.onibus().peca())
  const postes = [-96, -36, 34, 96].map((x) => { const g = grupo(Cidade.poste().peca(), em(clarao(6, 0.5), [0, 8.5, 29])); return poe(g, [x, RUA - 14, 1]) })
  const arvores = [[-34, -84], [33, -86], [-100, 14], [102, 14], [-104, 92], [-48, 102], [40, 102]].map(([x, y], i) => poe(Cidade.arvore(1 + (i % 3) * 0.15).peca(), [x, y, 0]))
  const aqui = poe(anel(36))

  // as pessoas
  const poses = lugares()
  const gente = Array.from({ length: N }, (_, i) => poe(pessoa(ROUPAS[(i * 3) % ROUPAS.length], PELE[(i * 2 + 1) % PELE.length])))

  // a turma
  const mesa = poe(Cidade.mesa().peca(), MEIO)
  const urninha = poe(Cidade.urna().peca(), la(0, 0, 7.3))
  const votos = Array.from({ length: 8 }, () => poe(Cidade.cedula().peca()))
  const vence = Array.from({ length: 5 }, () => poe(Cidade.cedula().peca()))
  const perde = Array.from({ length: 3 }, () => poe(new Forma().bloco(-3, -3, -3, 6, 6, 6, T3.azul).peca()))
  const placar = poe(new Forma().bloco(-10, -8, 0, 20, 16, 1.2, T3.branco).peca(), la(38, 26))
  const placar2 = poe(new Forma().bloco(-10, -8, 0, 20, 16, 1.2, T3.branco).peca(), la(-38, 26))
  const girafa = poe(cartaz(27, (c) => { balao(c); desenhaGirafa(c) }))
  const museu = poe(cartaz(27, (c) => { balao(c); desenhaMuseu(c) }))
  const disco = poe(new Forma().cil(0, 0, 0, 8.5, 1.6, T3.ouro, 8.5, 36).peca(), la(0, 31))
  const fala = poe(cartaz(18, (c) => { balao(c); linhas(c) }))

  // perto de você
  const banco = poe(new Forma().bloco(-14, -6, 4, 28, 12, 1.4, T3.madeira).bloco(-12, -4, 0, 2, 8, 4, T3.madeira).bloco(10, -4, 0, 2, 8, 4, T3.madeira).peca(), [ESCOLA[0] + 1, ESCOLA[1] + 38, 0])
  const pratos = [0, 1].map(() => poe(Cidade.prato().peca()))

  // o voto
  const urna = poe(Cidade.urna().peca())
  const cabine = poe(new Forma().bloco(-11, -11, 0, 22, 1.5, 17, T3.azul).bloco(-11, -11, 0, 1.5, 22, 17, T3.azul).bloco(-9.5, -9.5, 9, 12, 5, 1.2, T3.branco).peca(), la(-15, -4))
  const caindo = Array.from({ length: 5 }, () => poe(Cidade.cedula().peca()))
  const tribuna = poe(Cidade.tribuna().peca(), MEIO)
  const certo = poe(cartaz(22, (c) => { balao(c); visto(c, 128, 96, 1.1) }))
  const anos = [1, 2, 3, 4].map((n) => poe(numero(n), la(-63 + n * 20.5, 17)))

  // a Constituição
  const livro = poe(livroDeFrente(en), la(0, -4))
  const leis = [0, 1, 2].map((i) => { const [x, y] = la([-38, -16, 31][i], [26, 38, 24][i]); const l = poe(folhaDeFrente()); Object.assign(l.userData, { x, y }); return l })
  const sins = [0, 1].map(() => poe(cartaz(11, (c) => selo(c, '#3d8b4d', true))))
  const nao = poe(cartaz(15, (c) => selo(c, '#c2492c', false)))
  const livrao = poe(Cidade.livro(252, 240, 44).bloco(60, 118, 2, 12, 5, 40, T3.ouro).bloco(60, 120, -26, 12, 1.5, 30, T3.ouro).peca())
  const palacio = poe(Cidade.palacio().peca(), PALACIO)

  // o dinheiro
  const cofre = poe(Cidade.cofre().peca(), COFRE)
  const entram = Array.from({ length: 10 }, () => poe(Cidade.moeda().peca()))
  const saem = Array.from({ length: 10 }, () => poe(Cidade.moeda().peca()))
  const aneis = [ESCOLA, HOSPITAL].map((p) => poe(anel(38), [p[0], p[1], 0.6]))
  const plano = poe(planoDosGastos(), la(0, 34))

  // direitos e deveres
  const direitos = [Cidade.livroAberto(), Cidade.bola(), Cidade.prato(), new Forma().bloco(-6, -2, 0, 12, 4, 12, T3.branco).bloco(-1.5, 2, 1.5, 3, 0.8, 9, T3.azul).bloco(-4.5, 2, 4.5, 9, 0.8, 3, T3.azul)].map((f) => poe(f.peca()))
  const chaoVivo = poe(new Forma().cil(0, 0, 0, 10, 1.6, T3.ouro, 10, 36).peca(), la(0, 6))
  const pegadas = Array.from({ length: 7 }, () => poe(new Forma().cil(0, 0, 0, 1.9, 0.5, T3.ouro, 1.9, 16).peca(false)))
  const mochila = new Forma().bloco(-2.6, -5.8, 4, 5.2, 3, 6, T3.tijolo).peca()
  gente[0].add(mochila)
  const votoDele = poe(Cidade.cedula().peca())

  // pensar diferente
  const ideias = [0, 1, 2, 3, 4, 5].map((i) => poe(cartaz(17, (c) => { balao(c); ideia(c, i) })))
  const bases = [0, 1, 2, 3, 4, 5].map((i) => poe(new Forma().bloco(-6, -6, 0, 12, 12, 7, T3.ouro).peca(), la(-42 + i * 16.8, 0)))

  // perguntas e fim
  const duvida = poe(cartaz(30, (c) => { balao(c); interroga(c) }))
  const acerto = poe(cartaz(30, (c) => { balao(c); visto(c, 128, 96, 1.25) }))
  const mastro = poe(Cidade.mastro().peca(), MEIO)
  const bandeira = poe(bandeiraDoBrasil())

  // o que só aparece para dar vida a uma cena
  const copias = (o: Object3D, n: number) => Array.from({ length: n }, () => poe(o.clone()))
  const agua = poe(fonte(), PRACA)
  const cedulas = copias(votos[0], 5)
  const moedas = copias(entram[0], 6)
  const vale = poe(anel(36))
  const rolo = poe(Cidade.rolo().peca())
  const buraco = poe(new Forma().bloco(0, -8, 1.35, 1, 16, 0.25, '#c9a67b').peca(false))
  const obra = poe(pessoa(T3.tijolo, PELE[2]))
  obra.children[0].add(Cidade.capacete().peca())
  const luzes = postes.map((p) => poe(luz(17), [p.position.x, RUA - 5, 1.75]))

  const perto = (n: number, z = 14) => [gente[n].position.x, gente[n].position.z, gente[n].position.y + z] as Ponto
  const some = (o: Object3D, k: number) => cresce(o, k)
  function quadro(T: number, s: Record<string, number>): Vista {
    const q9 = s.q9 ?? 0
    const q10 = s.q10 ?? 0
    const bem9 = Math.max(0, q9)

    // pessoas: andam de um lugar para o outro com um passinho
    const i = Math.floor(T)
    const anda = macio((T - i - 0.12) / 0.74)
    for (let n = 0; n < N; n++) {
      const de = poses[i][n]
      const ate = poses[Math.min(i + 1, poses.length - 1)][n]
      const a = de ?? ate
      const b = ate ?? de
      const g = gente[n]
      if (!a || !b) { g.visible = false; continue }
      const pulo = Math.hypot(b[0] - a[0], b[1] - a[1]) > 3 ? Math.abs(Math.sin(anda * Math.PI * 3)) * 1.8 : 0
      em(g, [mistura(a[0], b[0], anda), mistura(a[1], b[1], anda), mistura(a[2], b[2], anda) + pulo])
      if (T >= 22.5 && T <= 23.5 && n < 8 && q9 < 0) { const l = poses[1][n]!; em(g, [mistura(g.position.x, l[0], -q9), mistura(g.position.z, l[1], -q9), 0]) }
      cresce(g, !de ? pula(anda) : !ate ? 1 - anda : 1)
      const mao = (k: number) => (MAOS[k]?.(n) ? 1 : 0)
      levanta(g, Math.max(mistura(mao(i), mao(i + 1), anda), T > 22.5 && T < 23.6 ? bem9 : 0))
    }
    // o que é de todos: miniaturas na mesa que depois viram o bairro
    const naMesa = Math.max(1 - entre(T, 0.25, 0.8), entre(T, 22.5, 23) * bem9 * (1 - entre(T, 23.2, 23.6)))
    for (const { o, lugar, entra, mini } of coisas) {
      const k = pula((T - entra) / 0.55)
      if (mini && naMesa > 0.01 && T < 3) { em(o, [mini[0], mini[1], 7.3]); cresce(o, 0.27 * naMesa) } else { em(o, lugar); cresce(o, mistura(0.6, 1, prende(k)) * Math.min(1, k * 3), k) }
    }
    const volta = pula((T - 4.3) / 0.5)
    if (T < 3) { em(onibus, la(-13, 8, 7.3)); cresce(onibus, 0.27 * naMesa) } else {
      em(onibus, [trilho(T, [[4.3, -118], [4.95, -26], [5.3, -26], [6.2, 88], [7.3, 88], [8, 52], [8.4, 118], [8.41, -118], [9, -46]]), RUA + trilho(T, [[7.3, 0], [8, 0]]), 1.4])
      cresce(onibus, T < 4.3 ? 0 : volta * Math.min(1, Math.abs(T - 8.4) * 8))
    }
    terra.visible = T > 3
    cresce(terra, T > 3 ? entre(T, 4.05, 4.4) : 0)
    rua.visible = T > 7
    rua.scale.set(Math.max(0.001, entre(T, 7.2, 7.85)), 1, 1)
    rua.position.x = -112 * (1 - entre(T, 7.2, 7.85))
    postes.forEach((p, n) => { cresce(p, pula((T - 7.25 - n * 0.09) / 0.35)); cresce(p.children[1], entre(T, 7.65 + n * 0.07, 7.9 + n * 0.05)) })
    arvores.forEach((a, n) => some(a, pula((T - 6.5 - n * 0.08) / 0.4)))
    const foco = [ESCOLA, [-26, -36, 0] as Ponto, POSTO, PRACA]
    const f = Math.round(prende(T, 4, 7)) - 4
    em(aqui, [foco[f][0], foco[f][1], 0.7])
    cresce(aqui, T > 7.45 || f === 1 ? 0 : pula((T - (f + 3.5)) / 0.35) * (1 - entre(T, f + 4.15, f + 4.45)) * [1.13, 1, 1, 1.25][f])

    // turma
    const temMesa = Math.max(1 - entre(T, 2.12, 2.42), vive(T, 20.3, 21.15), vive(T, 22.25, 23.15))
    cresce(mesa, temMesa)
    const cx = vive(T, 1.05, 2.1, 0.35)
    cresce(urninha, cx * 0.62)
    votos.forEach((v, n) => {
      const k = prende((T - 1.25 - n * 0.035) / 0.42)
      em(v, arco(perto(n, 17), la(0, 0, 19), macio(k), 9))
      cresce(v, k <= 0 ? pula((T - 1.05) / 0.2) * 0.62 : k >= 1 ? 0 : 0.62)
    })
    const conta = 1 - entre(T, 2.2, 2.55)
    const chao = vive(T, 1.55, 2.25)
    cresce(placar, chao)
    cresce(placar2, chao)
    vence.forEach((v, n) => { em(v, la(-38, 26, 4.3 + n * 6.3)); cresce(v, pula((T - 1.68 - n * 0.05) / 0.16) * conta) })
    perde.forEach((v, n) => { em(v, la(38, 26, 4.3 + n * 6.3)); cresce(v, pula((T - 1.68 - n * 0.05) / 0.16) * conta) })
    const sobe = entre(T, 1.45, 1.8)
    const balao1 = vive(T, 0.45, 2.25)
    em(girafa, em3(la(-36, 0, 18), la(-38, 26, 35), sobe)); poeCartaz(girafa, balao1 * mistura(1, 0.66, sobe))
    em(museu, em3(la(36, 0, 18), la(38, 26, 23), sobe)); poeCartaz(museu, balao1 * mistura(1, 0.66, sobe))
    cresce(disco, vive(T, 2.35, 3.2))
    em(fala, la(0, 31, 17.5)); poeCartaz(fala, vive(T, 2.6, 3.15))

    // comida, voto, mandato
    cresce(banco, vive(T, 3.5, 8.2))
    pratos.forEach((p, n) => { em(p, [ESCOLA[0] - 5.5 + n * 13, ESCOLA[1] + 38, 5.4]); cresce(p, vive(T, 3.65 + n * 0.1, 8.1) * 0.95) })
    const temUrna = Math.max(vive(T, 8.3, 9.35), vive(T, 10.45, 12.25), vive(T, 19.35, 20.25))
    em(urna, T < 9.8 ? la(12, 0) : T < 11.3 ? la(43, 14) : T < 13 ? em3(la(43, 14), MEIO, entre(T, 11.3, 11.8)) : la(46, 2))
    cresce(urna, temUrna * (T < 9.8 ? 1.15 : 0.95))
    cresce(cabine, vive(T, 8.3, 9.25))
    caindo.forEach((v, n) => {
      if (T < 9.9) {
        const k = prende((T - 8.52 - n * 0.11) / 0.8)
        em(v, arco(la([-14, 36, 45, 54, 63][n], 4, 18), la(12, 0, 25), k, 14))
        cresce(v, k <= 0 || k >= 1 ? 0 : 0.95 * Math.min(1, k * 8) * (1 - entre(T, 9.2, 9.45)))
      } else {
        const alvo = T < 11.3 ? la(43, 14, 26) : la(0, 0, 26)
        em(v, [alvo[0], alvo[1], alvo[2] + n * 6.6])
        cresce(v, n < 3 ? Math.max(vive(T, 10.7 + n * 0.07, 12.2), 0) * 0.9 : 0)
      }
    })
    cresce(tribuna, vive(T, 9.35, 10.2))
    em(certo, la(0, 0, 21)); poeCartaz(certo, vive(T, 9.65, 10.15))
    anos.forEach((a, n) => { a.position.y = 0; cresce(a, vive(T, 10.2 + n * 0.11, 11.25)) })
    if (T > 10 && T < 11) {
      const k = prende((T - 10.12) / 0.8)
      em(gente[5], caminho(k, [[0, la(0, 0, 6)], [0.22, la(-42.5, 9, 2)], [0.48, la(-22, 9, 2)], [0.74, la(-1.5, 9, 2)], [1, la(19, 9, 2)]]))
    }

    // Constituição
    const alto = entre(T, 12.2, 12.85)
    em(livro, la(0, -4, mistura(70, 0, alto)))
    cresce(livro, vive(T, 12.2, 14.15, 0.3))
    leis.forEach((l, n) => {
      const cai = entre(T, 13.15 + n * 0.12, 13.6 + n * 0.12)
      const foge = n === 2 ? entre(T, 13.7, 13.95) : 0
      em(l, [l.userData.x + foge * 9, l.userData.y - foge * 9, mistura(60, 3, cai)])
      l.rotation.z = foge * -0.3
      cresce(l, vive(T, 13.15 + n * 0.12, 14.15, 0.2))
    })
    sins.forEach((x, n) => { em(x, [leis[n].userData.x, leis[n].userData.y, 22]); poeCartaz(x, vive(T, 13.65 + n * 0.08, 14.1, 0.2)) })
    em(nao, [leis[2].position.x, leis[2].position.z, 20]); poeCartaz(nao, vive(T, 13.8, 14.1, 0.2))
    const poeLivro = entre(T, 14.2, 14.85) * (1 - entre(T, 15.25, 15.85))
    em(livrao, [0, 6, mistura(-240, -53.5, poeLivro)])
    livrao.visible = poeLivro > 0.01
    cresce(palacio, vive(T, 14.35, 18.2))

    // dinheiro
    cresce(cofre, vive(T, 15.3, 17.25) * 1.05)
    entram.forEach((m, n) => {
      const de = n % 5 < 2 ? ([LOJA[0] + 8, LOJA[1] + 12, 20] as Ponto) : perto([0, 2, 4, 5, 6, 7, 8][n % 7], 16)
      const k = prende((T - 15.45 - n * 0.055) / 0.62)
      em(m, arco(de, [COFRE[0], COFRE[1], 34], k, 22))
      m.rotation.y = Math.PI / 4
      cresce(m, k <= 0 || k >= 1 ? 0 : 1.35 * Math.min(1, k * 7) * (1 - entre(T, 16.1, 16.4)))
    })
    saem.forEach((m, n) => {
      const para = n % 2 ? ESCOLA : HOSPITAL
      const k = prende((T - 16.42 - Math.floor(n / 2) * 0.09) / 0.78)
      em(m, arco([COFRE[0], COFRE[1], 34], [para[0], para[1], n % 2 ? 32 : 50], k, 46))
      m.rotation.y = Math.PI / 4
      cresce(m, k <= 0 || k >= 1 ? 0 : 1.6 * Math.min(1, k * 7) * (1 - entre(T, 17.1, 17.4)))
    })
    aneis.forEach((a, n) => cresce(a, Math.max(vive(T, 16.6 + n * 0.1, 17.15), n ? 0 : vive(T, 23.5, 24.15))))
    cresce(plano, vive(T, 17.35, 18.2))

    // direitos chegam até a pessoa; deveres saem dela
    cresce(chaoVivo, vive(T, 18.35, 19.15))
    direitos.forEach((o, n) => {
      const k = entre(T, 18.45 + n * 0.1, 18.85 + n * 0.05)
      const lado = [-27, -13, 15, 29][n]
      em(o, em3(la(lado * 2.6, -20, 46), la(lado, [10, 26, 26, 10][n], 7), k))
      o.rotation.y = Math.PI / 4
      cresce(o, vive(T, 18.45 + n * 0.1, 19.15, 0.2) * 1.15)
    })
    pegadas.forEach((p, n) => { em(p, [ESCOLA[0] + (n % 2 ? 1.6 : -1.6) + 3, ESCOLA[1] + 22 + n * 6.2, n === 0 || n > 6 ? 0.6 : 1.5]); cresce(p, vive(T, 19.5 + n * 0.04, 20.15, 0.2)) })
    cresce(mochila, T > 18 && T < 20.5 ? entre(T, 19.1, 19.3) : 0)
    { const k = entre(T, 19.6, 20) * 0.62; em(votoDele, arco(la(26, 2, 17), la(46, 2, 24), k, 11)); cresce(votoDele, vive(T, 19.45, 20.15, 0.2) * 1.05) }

    // conversa
    ideias.forEach((x, n) => { em(x, perto(n, 16)); poeCartaz(x, vive(T, 20.45 + n * 0.05, 22.15, 0.25)) })
    bases.forEach((b, n) => { const k = vive(T, 21.25 + n * 0.03, 22.25, 0.35); cresce(b, Math.min(1, k * 2), k) })

    // perguntas
    const naPergunta = Math.max(vive(T, 22.5, 23.2), vive(T, 23.5, 24.2))
    const q = T < 23.5 ? q9 : q10
    const onde = T < 23.5 ? la(0, 0, 21) : ([ESCOLA[0], ESCOLA[1], 33] as Ponto)
    em(duvida, onde); poeCartaz(duvida, naPergunta * (1 - Math.max(0, q)) * (1 + Math.min(0, q) * 0.25))
    em(acerto, onde); poeCartaz(acerto, naPergunta * Math.max(0, q))
    if (T > 22.5 && T < 23.6 && bem9 > 0.01) {
      poeCartaz(acerto, naPergunta * bem9)
      mini.forEach((m) => cresce(m, 0.27 * naMesa))
    } else mini.forEach((m) => cresce(m, 0))
    if (T > 23.3) entram.forEach((m, n) => {
      const k = prende(Math.max(0, q10) * 1.5 - n * 0.06)
      em(m, arco(perto(n % 7, 16), [ESCOLA[0], ESCOLA[1], 30], k * (0.35 + (n % 5) * 0.14), 24))
      cresce(m, 1.3 * Math.min(1, k * 4) * (1 - entre(T, 24.1, 24.4)))
    })

    // fim: a bandeira sobe com todo mundo em volta
    const sobe2 = entre(T, 24.5, 24.98)
    cresce(mastro, pula((T - 24.25) / 0.4))
    em(bandeira, [1.2, MEIO[1] - 1.2, mistura(30, 57, sobe2)])
    cresce(bandeira, entre(T, 24.4, 24.6))
    return vistaEm(T, VISTAS)
  }

  /** Em cada momento, um movimento que repete a ideia dele. O resto só respira. */
  function vida(T: number, t: number, forca: number, s: Record<string, number>) {
    const P = (n: number, m = n) => forca * peso(T, n, m)
    const cada = (de: number, ate: number, f: (g: (typeof gente)[number], n: number) => void) => { for (let n = de; n < ate; n++) if (gente[n].visible) f(gente[n], n) }
    gente.forEach((g, n) => respira(g, n, t, forca))
    arvores.forEach((a, n) => balanca(a, n, t, forca))
    jorra(agua, t, forca * entre(T, 6.55, 6.9))
    for (const o of [...cedulas, ...moedas, vale, rolo, buraco, obra, ...luzes]) o.visible = false
    let k: number

    // em volta da mesa, um fala de cada vez
    if ((k = P(0))) {
      cada(0, 8, (g, n) => { const v = k * vez(t, 8, 1.7, (n * 3) % 8); conversa(g, t, v); mao(g, v) })
      onibus.position.x += k * 2.6 * onda(t, 7)
    }
    // zoológico ou museu: os dois grupos se revezam
    if ((k = P(1))) {
      cada(0, 8, (g, n) => { const v = k * vez(t, 2, 2.8, n > 1 && n < 6 ? 0 : 1); conversa(g, t, v * (n % 2 ? 0.45 : 1), n); if (n === 3 || n === 0) mao(g, v) })
      pulsa(girafa, k * 0.17 * vez(t, 2, 2.8, 0))
      pulsa(museu, k * 0.17 * vez(t, 2, 2.8, 1))
    }
    // um voto de cada pessoa; o bloco dela na contagem dá um pulinho
    if ((k = P(2))) {
      const x = ciclo(t, 11) * 11
      const blocos = [vence[0], perde[0], vence[1], vence[2], perde[1], vence[3], perde[2], vence[4]]
      cada(0, 8, (g, n) => {
        const a = x - n * 1.05
        acena(g, n, t, k)
        levanta(g, 1 - k * morro(a, 0, 0.25, 0.8, 1.05))
        if (a > 0 && a < 1.05) voa(cedulas[n % 2], a / 0.95, perto(n, 17), la(0, 0, 18.5), 10, 0.62 * k)
        blocos[n].position.y += k * 3.4 * Math.sin(prende((a - 0.9) / 0.45) * Math.PI)
      })
    }
    // quem foi escolhido fala; a turma responde
    if ((k = P(3))) {
      cada(0, 8, (g, n) => { conversa(g, t, k * (n === 2 ? 1 : 0.5 * vez(t, 7, 1.3, n > 2 ? n - 1 : n)), n); if (n !== 2) acena(g, n, t, k) })
      pulsa(fala, k * 0.1 * onda(t, 1.5))
    }
    // cada criança leva a comida à boca
    if ((k = P(4))) cada(0, 2, (g, n) => {
      const v = k * vez(t, 2, 2.2, n)
      mao(g, v * 0.95)
      g.children[0].rotation.x += v * 0.2
      pratos[n].position.y += v * 0.7
    })
    // o ônibus para, as pessoas sobem, ele vai; chegam outras
    if ((k = P(5))) {
      const x = ciclo(t, 13, 0.1)
      const [lugar, tam] = circula(x, -26, 118)
      segue(onibus, k, [lugar, RUA, 1.4 + 0.25 * Math.abs(onda(t, 0.8)) * prende(Math.abs(lugar + 26))], tam)
      ;[2, 3].forEach((n, i) => {
        const casa = poses[5][n]!
        const porta: Ponto = [-17, RUA + 8.5, 1.4]
        const sobe = entre(x, 0.1 + i * 0.09, 0.22 + i * 0.09)
        const chega = entre(x, 0.55 + i * 0.06, 0.7 + i * 0.06)
        passeia(gente[n], k, x, x < 0.45 ? [[0.1 + i * 0.09, casa], [0.22 + i * 0.09, porta]] : [[0.55 + i * 0.06, [casa[0] + 22 - i * 40, casa[1] + 14, 0]], [0.7 + i * 0.06, casa]], 1)
        cresce(gente[n], mistura(1, x < 0.45 ? 1 - entre(sobe, 0.75, 1) : entre(chega, 0, 0.25), k))
      })
    }
    // um entra no posto, é atendido e sai; depois o outro
    if ((k = P(6))) [4, 5].forEach((n, i) => {
      const x = ciclo(t, 11, i * 0.5)
      const casa = poses[6][n]!
      passeia(gente[n], k, x, [[0.04, casa], [0.17, [0, -52, 1]], [0.22, [0, -60, 1]], [0.32, [0, -60, 1]], [0.37, [0, -52, 1]], [0.5, casa]])
      cresce(gente[n], mistura(1, 1 - morro(x, 0.18, 0.22, 0.32, 0.36), k))
    })
    // escorregador
    if ((k = P(7))) {
      const casa = poses[7][8]!
      passeia(gente[8], k, ciclo(t, 8.5), [[0.03, casa], [0.14, [98.5, 69, 1]], [0.17, [98.5, 70, 1]], [0.32, [98.5, 75.5, 13]], [0.4, [98.5, 76.5, 13]], [0.52, [98.5, 91, 1.6]], [0.6, [98.5, 92, 1]], [0.7, [109, 86, 1]], [0.86, [109, 60, 1]], [0.97, casa]])
      const desce = k * morro(ciclo(t, 8.5), 0.36, 0.42, 0.5, 0.56)
      gente[8].children[0].rotation.x -= desce * 0.45
      mao(gente[8], desce)
      cada(6, 8, (g, n) => conversa(g, t, k * 0.7 * vez(t, 2, 2, n - 6), n))
    }
    // o rolo alisa a rua e as luzes acendem, uma por uma
    if ((k = P(8))) {
      const x = ciclo(t, 13)
      const anda = -50 + 66 * entre(x, 0.08, 0.72)
      const tem = k * morro(x, 0.0, 0.07, 0.8, 0.88)
      const resto = Math.max(0, 16 - anda - 5)
      em(rolo, [anda, RUA, 1.4 + 0.12 * onda(t, 0.35)]); cresce(rolo, tem)
      em(obra, [anda - 15, RUA + 1, 1.4 + (x > 0.08 && x < 0.72 ? 0.7 * Math.abs(onda(t, 0.95)) : 0)]); cresce(obra, tem); respira(obra, 1, t, k)
      em(buraco, [anda + 5, RUA, 0])
      buraco.visible = tem > 0.02 && resto > 0.2
      buraco.scale.set(Math.max(resto, 0.01), tem, 1)
      postes.forEach((p, n) => {
        const acesa = morro(ciclo(t, 13, 0.02), 0.12 + n * 0.13, 0.22 + n * 0.13, 0.88, 0.98)
        pulsa(p.children[1], -k * 0.75 * (1 - acesa))
        cresce(luzes[n], k * acesa)
      })
    }
    // a fila anda: quem vota segue em frente e outra pessoa chega atrás
    if ((k = P(9))) {
      const x = t / 2.8
      const f = entre(x % 1, 0, 0.62)
      const fila = [4, 3, 2, 1, 0, 5, 6, 7, 8]
      fila.forEach((n, i) => {
        const s = (i + Math.floor(x)) % 9
        const a = poses[9][fila[s]]!
        const b = poses[9][fila[(s + 1) % 9]]!
        const anda = f > 0.02 && f < 0.98 ? 0.9 * Math.abs(Math.sin(f * 9)) : 0
        const q = s === 4 ? caminho(f, [[0, a], [0.5, la(9, 18)], [1, b]]) : s === 8 ? (f < 0.5 ? em3(a, la(76, 9), f * 2) : em3(la(-72, 7), b, f * 2 - 1)) : em3(a, b, f)
        segue(gente[n], k, [q[0], q[1], q[2] + anda])
        cresce(gente[n], mistura(1, s === 8 ? Math.abs(1 - f * 2) : 1, k))
        if (s === 4) { voa(cedulas[0], ((x % 1) - 0.2) / 0.34, la(9, 18, 16), la(12, 0, 25), 12, 0.95 * k); mao(gente[n], k * morro(x % 1, 0.12, 0.22, 0.34, 0.46)) }
      })
      caindo.forEach((v) => cede(v, k))
    }
    // quem ganhou fala para todos os lados
    if ((k = P(10))) {
      conversa(gente[5], t, k)
      gente[5].rotation.y += k * 0.7 * onda(t, 6)
      pulsa(certo, k * 0.06 * onda(t, 3))
      cada(0, 10, (g, n) => { if (n !== 5) { const v = k * vez(t, 9, 1.4, ((n > 5 ? n - 1 : n) * 4) % 9); conversa(g, t, v * 0.7); mao(g, v) } })
    }
    // os 4 anos passam, o povo vota de novo e o tempo recomeça
    if ((k = P(11))) {
      const x = ciclo(t, 14)
      const ano = (n: number) => la(-42.5 + n * 20.5, 9, 2)
      passeia(gente[5], k, x < 0.9 ? x : 0, [[0.05, ano(0)], [0.1, ano(1)], [0.18, ano(1)], [0.23, ano(2)], [0.31, ano(2)], [0.36, ano(3)]])
      cresce(gente[5], mistura(1, 1 - morro(x, 0.5, 0.56, 0.9, 0.97), k))
      anos.forEach((a, n) => { a.position.y = k * 2 * Math.sin(prende((x - [-0.03, 0.09, 0.22, 0.35][n]) / 0.07) * Math.PI) })
      ;[0, 2, 4, 7, 9].forEach((n, i) => { const v = (x - 0.56 - i * 0.055) / 0.11; voa(cedulas[i], v, perto(n, 16), la(43, 14, 24), 14, 0.9 * k); mao(gente[n], k * morro(v, -0.5, -0.1, 0.3, 0.7)) })
      caindo.forEach((v) => cede(v, k))
    }
    // a vez passa de mão em mão: cada pessoa, um voto
    if ((k = P(12))) {
      const x = ciclo(t, N * 1.15) * N
      cada(0, N, (g, n) => {
        const v = x - n
        g.children[0].position.y += k * 3 * Math.sin(prende(v / 0.5) * Math.PI)
        acena(g, n, t, k * 0.8)
        if (v > 0 && v < 1.2) voa(cedulas[n % 2], (v - 0.15) / 1, perto(n, 17), la(0, 0, 24), 14, 0.9 * k)
      })
      caindo.forEach((v) => cede(v, k))
    }
    // o livro flutua e as pessoas olham para ele
    livro.rotation.y = P(13, 14) * 0.06 * onda(t, 8)
    if ((k = P(13))) {
      flutua(livro, t, k, 2.2, 5)
      cada(0, N, (g, n) => conversa(g, t, k * 0.6 * vez(t, 7, 1.4, (n * 3) % 7), n))
    }
    // a lei que vai contra tenta chegar perto e volta
    if ((k = P(14))) {
      const x = ciclo(t, 6.5)
      const tenta = k * 9 * morro(x, 0.1, 0.36, 0.44, 0.58)
      const l = leis[2]
      l.position.x -= tenta
      l.position.z += tenta
      l.rotation.z += k * 0.12 * morro(x, 0.4, 0.46, 0.56, 0.72)
      em(nao, [l.position.x, l.position.z, 20])
      pulsa(nao, k * 0.3 * morro(x, 0.34, 0.42, 0.6, 0.75))
      ;[0, 1].forEach((n) => { flutua(leis[n], t, k, 0.5, 4.2, n * 0.4); flutua(sins[n], t, k, 0.7, 4.2, n * 0.4) })
    }
    // a mesma regra para um, para outro e para quem governa
    if ((k = P(15))) {
      const lugares = [la(-37, 44), LOJA, PALACIO, la(37, 44), POSTO]
      const n = Math.floor(ciclo(t, 11) * 5)
      const v = vez(t, 5, 2.2, n)
      em(vale, [lugares[n][0], lugares[n][1], 0.8])
      cresce(vale, k * v * (n % 3 ? 1.08 : 0.8))
      cada(0, 9, (g, i) => conversa(g, t, k * v * (n === 0 && i < 4 ? 1 : n === 3 && i > 4 ? 1 : 0), i))
    }
    // moedas: uma da loja, uma de uma pessoa, sempre em pares
    if ((k = P(16))) {
      moedas.forEach((m, i) => {
        const x = ciclo(t, 6, i / 6)
        const de: Ponto = i % 2 ? perto([0, 2, 6][(i - 1) / 2], 16) : [LOJA[0] + 8, LOJA[1] + 12, 20]
        voa(m, x * 1.15, de, [COFRE[0], COFRE[1], 34], 20, 1.45 * k)
        m.rotation.y = Math.PI / 4
        if (i % 2) mao(gente[[0, 2, 6][(i - 1) / 2]], k * morro(x, 0, 0.06, 0.16, 0.26))
      })
      entram.forEach((m) => cede(m, k))
    }
    if ((k = P(17))) {
      moedas.forEach((m, i) => {
        const [x, y] = i % 2 ? ESCOLA : HOSPITAL
        voa(m, ciclo(t, 6, Math.floor(i / 2) / 3) * 1.1, [COFRE[0], COFRE[1], 34], [x, y, i % 2 ? 32 : 50], 44, 1.7 * k)
        m.rotation.y = Math.PI / 4
      })
      aneis.forEach((a) => pulsa(a, k * 0.06 * onda(t, 2, 0.1)))
      saem.forEach((m) => cede(m, k))
    }
    // as mãos sobem uma a uma: a votação do plano
    if ((k = P(18))) {
      const x = ciclo(t, 9)
      cada(0, 8, (g, n) => { if (MAOS[18](n)) { levanta(g, mistura(1, morro(x, 0.06 + n * 0.055, 0.12 + n * 0.055, 0.88, 0.97), k)); acena(g, n, t, k * 0.6) } })
      pulsa(plano, k * 0.05 * morro(x, 0.52, 0.6, 0.78, 0.88))
    }
    // cada direito chega perto da pessoa
    if ((k = P(19))) {
      direitos.forEach((o, n) => {
        const v = k * vez(t, 4, 1.9, n)
        segue(o, v * 0.2, la(0, 6, 7))
        o.position.y += v * 5
        pulsa(o, v * 0.12)
        gente[0].rotation.y += v * [-0.9, -0.4, 0.4, 0.9][n]
        conversa(gente[0], t, v * 0.6)
      })
    }
    // ir à escola e votar: primeiro um, depois o outro. Quem vota é sempre outra pessoa
    if ((k = P(20))) {
      const x = ciclo(t, 10)
      passeia(gente[0], k, x, [[0.04, poses[20][0]!], [0.36, [-62, -53, 1]], [0.4, [-62, -56, 1]], [0.44, [-62, 8, 0]], [0.52, poses[20][0]!]])
      cresce(gente[0], mistura(1, 1 - morro(x, 0.35, 0.39, 0.45, 0.5), k))
      const vota = Math.floor(t / 10) % 3
      for (const [i, sai] of [[vota, true], [(vota + 1) % 3, false]] as const) {
        const g = gente[1 + i]
        const anda = sai ? entre(x, 0.8, 0.92) : entre(x, 0.84, 0.97)
        const tam = sai ? 1 - entre(anda, 0.6, 1) : entre(anda, 0, 0.4)
        if (!sai && x < 0.84) continue
        em(g, sai ? em3(la(24, 2), la(32, 24), anda) : em3(la(2, 14), la(24, 2), anda))
        g.position.y += 0.9 * Math.abs(Math.sin(anda * 9.42))
        respira(g, i + 1, t, k)
        cresce(g, k * tam)
      }
      cresce(gente[1], Math.max(gente[1].visible ? gente[1].scale.x : 0, 1 - k))
      const v = (x - 0.56) / 0.2
      voa(cedulas[0], v, la(26, 2, 15), la(46, 2, 24), 11, 1.05 * k)
      mao(gente[1 + vota], k * morro(x, 0.52, 0.57, 0.66, 0.74))
      cede(votoDele, k)
    }
    // cada um fala na sua vez
    if ((k = P(21))) cada(0, 6, (g, n) => { const v = k * vez(t, 6, 2, [0, 2, 4, 1, 3, 5][n]); conversa(g, t, v); mao(g, v * 0.9); pulsa(ideias[n], v * 0.24); flutua(ideias[n], t, k, 0.4, 3.4, n * 0.2) })
    // todos na mesma altura, cada um com a sua ideia
    if ((k = P(22))) cada(0, 6, (g, n) => { const v = k * morro(ciclo(t, 7) * 7 - n * 0.75, 0, 0.5, 0.9, 1.6); ideias[n].position.y += v * 4; pulsa(ideias[n], v * 0.12); mao(g, k * morro(ciclo(t, 7) * 7 - n * 0.75, 0, 0.5, 2, 2.6)) })
    // perguntas
    const [q9, q10] = [prende(s.q9 ?? 0), prende(s.q10 ?? 0)]
    if ((k = P(23, 24))) { flutua(duvida, t, k, 1.8, 3.4); flutua(acerto, t, k, 1.2, 3.4) }
    if ((k = P(23))) {
      cada(0, 8, (g, n) => { conversa(g, t, k * (1 - q9) * 0.6 * vez(t, 4, 1.8, (n * 3) % 4), n); acena(g, n, t, k * q9) })
      mini.forEach((m, n) => flutua(m, t, k * q9, 1, 2.4, n / 3))
    }
    if ((k = P(24))) {
      pulsa(aneis[0], k * 0.05 * onda(t, 3))
      cada(0, 7, (g, n) => conversa(g, t, k * 0.6 * vez(t, 4, 1.8, (n * 3) % 4), n))
      moedas.forEach((m, i) => { voa(m, ciclo(t, 6, i / 6) * 1.15, perto([0, 5, 2, 6, 3, 1][i], 16), [ESCOLA[0], ESCOLA[1], 30], 22, 1.4 * k * q10); m.rotation.y = Math.PI / 4 })
      entram.forEach((m) => cede(m, k * q10))
    }
    // a bandeira ao vento
    tremula(bandeira.children[0] as Mesh, t, forca, 40)
    if ((k = P(25))) cada(0, N, (g, n) => { acena(g, n, t, k); g.children[0].position.y += k * 1.6 * Math.max(0, onda(t, 3.4, -n / N)) })
  }

  // miniaturas da resposta certa
  const mini = [
    poe(Cidade.escola().peca(), la(-2, -8, 7.3)), poe(Cidade.praca().peca(), la(9, 5, 7.3)), poe(Cidade.onibus().peca(), la(-13, 8, 7.3)),
  ]
  return { raiz, quadro, vida, tema(escuro) { piso.material.color.set(escuro ? '#66789f' : '#ffffff') } }
}

const em3 = (a: Ponto, b: Ponto, k: number): Ponto => [mistura(a[0], b[0], k), mistura(a[1], b[1], k), mistura(a[2], b[2], k)]

// ---- desenhos dos cartazes (quadro de 256) ----
type C2 = CanvasRenderingContext2D
function balao(c: C2) {
  c.beginPath()
  c.roundRect(14, 10, 228, 178, 46)
  c.moveTo(98, 184); c.lineTo(128, 244); c.lineTo(158, 184)
  c.fillStyle = '#ffffff'
  c.fill()
  c.beginPath()
  c.moveTo(98, 188); c.lineTo(60, 188); c.arcTo(14, 188, 14, 142, 46); c.lineTo(14, 56); c.arcTo(14, 10, 60, 10, 46); c.lineTo(196, 10); c.arcTo(242, 10, 242, 56, 46); c.lineTo(242, 142); c.arcTo(242, 188, 196, 188, 46); c.lineTo(158, 188); c.lineTo(128, 244); c.closePath()
  c.lineWidth = 7
  c.strokeStyle = '#33538a'
  c.stroke()
}
function linhas(c: C2) {
  c.strokeStyle = '#6f9ad8'; c.lineWidth = 15
  for (const [y, w] of [[62, 130], [99, 130], [136, 84]]) { c.beginPath(); c.moveTo(63, y); c.lineTo(63 + w, y); c.stroke() }
}
function visto(c: C2, x: number, y: number, k: number, cor = '#3d8b4d') {
  c.strokeStyle = cor; c.lineWidth = 24 * k; c.beginPath(); c.moveTo(x - 46 * k, y + 4 * k); c.lineTo(x - 12 * k, y + 38 * k); c.lineTo(x + 48 * k, y - 36 * k); c.stroke()
}
function interroga(c: C2) {
  c.strokeStyle = '#33538a'; c.fillStyle = '#33538a'; c.lineWidth = 24
  c.beginPath(); c.arc(128, 70, 31, Math.PI, Math.PI * 0.42); c.quadraticCurveTo(128, 106, 128, 124); c.stroke()
  c.beginPath(); c.arc(128, 158, 14, 0, 7); c.fill()
}
function selo(c: C2, cor: string, sim: boolean) {
  c.fillStyle = cor; c.beginPath(); c.arc(128, 128, 112, 0, 7); c.fill()
  c.strokeStyle = '#fff'; c.lineWidth = 10; c.stroke()
  if (sim) return visto(c, 126, 128, 1.25, '#fff')
  c.lineWidth = 30; c.beginPath(); c.moveTo(82, 82); c.lineTo(174, 174); c.moveTo(174, 82); c.lineTo(82, 174); c.stroke()
}
function desenhaGirafa(c: C2) {
  c.strokeStyle = c.fillStyle = '#eeb84a'
  c.lineWidth = 11
  for (const x of [92, 108, 146, 160]) { c.beginPath(); c.moveTo(x, 130); c.lineTo(x, 170); c.stroke() }
  c.beginPath(); c.roundRect(82, 104, 88, 36, 17); c.fill()
  c.lineWidth = 20; c.beginPath(); c.moveTo(158, 118); c.lineTo(174, 52); c.stroke()
  c.beginPath(); c.ellipse(186, 46, 22, 12, 0.25, 0, 7); c.fill()
  c.lineWidth = 5; c.strokeStyle = '#8f5a2a'; c.beginPath(); c.moveTo(172, 38); c.lineTo(170, 24); c.moveTo(181, 38); c.lineTo(182, 24); c.moveTo(84, 112); c.lineTo(72, 134); c.stroke()
  c.fillStyle = '#8f5a2a'
  for (const [x, y, r] of [[98, 116, 7], [118, 124, 8], [138, 114, 7], [154, 126, 6], [162, 96, 6], [169, 72, 5]]) { c.beginPath(); c.arc(x, y, r, 0, 7); c.fill() }
  c.fillStyle = '#1c335a'; c.beginPath(); c.arc(188, 43, 3.4, 0, 7); c.fill()
}
function desenhaMuseu(c: C2) {
  c.fillStyle = '#7fa3da'
  c.beginPath(); c.moveTo(52, 78); c.lineTo(128, 32); c.lineTo(204, 78); c.closePath(); c.fill()
  c.fillRect(56, 150, 144, 17)
  c.fillStyle = '#33538a'; for (const x of [68, 100, 137, 169]) c.fillRect(x, 86, 19, 58)
  c.fillStyle = '#f6c43b'; c.beginPath(); c.arc(128, 61, 9, 0, 7); c.fill()
}
/** Cada um pensa uma coisa: formas diferentes, sem cor nem símbolo de partido. */
function ideia(c: C2, i: number) {
  c.fillStyle = ['#7fa3da', '#df7f5b', '#ae98de', '#74b873', '#f0b93a', '#7cc7e6'][i]
  c.beginPath()
  if (i === 0) c.arc(128, 99, 48, 0, 7)
  else if (i === 1) { c.moveTo(128, 46); c.lineTo(184, 146); c.lineTo(72, 146) }
  else if (i === 2) c.roundRect(82, 53, 92, 92, 10)
  else if (i === 3) { c.moveTo(128, 40); c.lineTo(186, 99); c.lineTo(128, 158); c.lineTo(70, 99) }
  else if (i === 4) for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + (k * Math.PI) / 5; const r = k % 2 ? 26 : 60; c.lineTo(128 + Math.cos(a) * r, 103 + Math.sin(a) * r) }
  else { c.roundRect(110, 48, 36, 102, 8); c.roundRect(77, 81, 102, 36, 8) }
  c.closePath(); c.fill()
}

/** Papel com desenho, para capas e folhas. */
function quadroPlano(w: number, h: number, desenha: (c: C2) => void) {
  const tela = document.createElement('canvas')
  tela.width = 512
  tela.height = Math.round((512 * h) / w)
  const c = tela.getContext('2d')!
  c.lineJoin = c.lineCap = 'round'
  desenha(c)
  const mapa = new CanvasTexture(tela)
  mapa.colorSpace = SRGBColorSpace
  mapa.anisotropy = 4
  const m = new Mesh(new PlaneGeometry(w, h), new MeshLambertMaterial({ map: mapa, side: DoubleSide, transparent: true, alphaTest: 0.2 }))
  m.receiveShadow = true
  return m
}
/** Põe uma peça em pé, virada para quem olha e um pouco deitada. */
function deFrente(o: Object3D, deita: number) {
  const g = grupo(o)
  o.rotation.x = -deita
  const f = grupo(g)
  g.rotation.y = Math.PI / 4
  return f
}
function livroDeFrente(en: boolean) {
  const [w, h, e] = [50, 62, 13]
  const corpo = grupo(
    new Forma().bloco(-w / 2, -e, 0, w, 2, h, T3.marinho).bloco(-w / 2, -2, 0, w, 2, h, T3.marinho).bloco(-w / 2, -e, 0, 3, e, h, T3.marinho).bloco(-w / 2 + 3, -e + 2, 2, w - 5, e - 4, h - 4, '#fbf7ea').bloco(12, -e / 2 - 1, -5, 5, 0.8, 8, T3.ouro).peca(),
  )
  const capa = quadroPlano(w, h, (c) => {
    c.fillStyle = '#33538a'; c.fillRect(0, 0, 512, 700)
    c.strokeStyle = '#f6c43b'; c.lineWidth = 9; c.strokeRect(34, 34, 444, 567)
    c.fillStyle = '#ffffff'; c.textAlign = 'center'; c.font = '800 66px "Nunito Sans", Nunito, system-ui, sans-serif'
    c.fillText(en ? 'Constitution' : 'Constituição', 256, 150, 400)
    c.font = '700 44px "Nunito Sans", Nunito, system-ui, sans-serif'
    c.fillText(en ? 'of Brazil' : 'do Brasil', 256, 215)
    // balança: a lei vale igual para os dois lados
    c.strokeStyle = '#f6c43b'; c.lineWidth = 15
    c.beginPath(); c.moveTo(256, 300); c.lineTo(256, 520); c.moveTo(190, 526); c.lineTo(322, 526); c.moveTo(126, 336); c.lineTo(386, 336); c.stroke()
    c.lineWidth = 7
    for (const x of [126, 386]) { c.beginPath(); c.moveTo(x, 336); c.lineTo(x - 46, 432); c.moveTo(x, 336); c.lineTo(x + 46, 432); c.stroke(); c.beginPath(); c.arc(x, 432, 52, 0, Math.PI); c.closePath(); c.fillStyle = '#f6c43b'; c.fill() }
  })
  capa.position.set(0, h / 2, 0.15)
  corpo.add(capa)
  return deFrente(corpo, 0.42)
}
function folhaDeFrente() {
  const g = quadroPlano(17, 22, (c) => {
    c.fillStyle = '#fff'; c.fillRect(0, 0, 512, 700); c.strokeStyle = '#33538a'; c.lineWidth = 18; c.strokeRect(9, 9, 494, 645)
    c.fillStyle = '#33538a'; c.fillRect(66, 80, 250, 44)
    c.fillStyle = '#a9b8cf'; for (let y = 190; y < 590; y += 78) c.fillRect(66, y, 380, 28)
  })
  g.castShadow = true
  g.position.y = 9
  return deFrente(g, 0.55)
}
/** A folha do orçamento: o que entra vira escola, hospital e o resto. */
function planoDosGastos() {
  const p = quadroPlano(44, 37, (c) => {
    c.fillStyle = '#fff'; c.fillRect(0, 0, 512, 440); c.strokeStyle = '#33538a'; c.lineWidth = 12; c.strokeRect(6, 6, 500, 419)
    // uma moeda e uma seta para cada um: mostra para onde vai, nunca quanto
    for (const y of [86, 208, 334]) {
      c.fillStyle = '#f6c43b'; c.strokeStyle = '#c9931f'; c.lineWidth = 7; c.beginPath(); c.arc(100, y, 36, 0, 7); c.fill(); c.stroke()
      c.strokeStyle = '#33538a'; c.lineWidth = 13; c.lineCap = c.lineJoin = 'round'; c.beginPath(); c.moveTo(172, y); c.lineTo(272, y); c.moveTo(244, y - 26); c.lineTo(272, y); c.lineTo(244, y + 26); c.stroke()
    }
    c.lineCap = 'butt'
    c.translate(272, 0)
    // escola
    c.fillStyle = '#df7f5b'; c.beginPath(); c.moveTo(48, 84); c.lineTo(108, 42); c.lineTo(168, 84); c.fill(); c.fillStyle = '#f0d08d'; c.fillRect(60, 84, 96, 48); c.fillStyle = '#33538a'; c.fillRect(96, 98, 24, 34)
    // hospital
    c.fillStyle = '#6f9ad8'; c.fillRect(62, 162, 92, 92); c.fillStyle = '#fff'; c.fillRect(97, 178, 22, 60); c.fillRect(78, 197, 60, 22)
    // rua
    c.fillStyle = '#56627a'; c.beginPath(); c.moveTo(84, 288); c.lineTo(132, 288); c.lineTo(168, 380); c.lineTo(48, 380); c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 8; c.setLineDash([16, 18]); c.beginPath(); c.moveTo(108, 296); c.lineTo(108, 376); c.stroke()
  })
  p.position.y = 18.5
  p.castShadow = true
  return deFrente(p, 0.4)
}
function numero(n: number) {
  const g = grupo(new Forma().bloco(-8.5, -14.5, 0, 17, 23, 2, n === 4 ? T3.ouro : T3.branco).peca())
  const p = quadroPlano(13, 13, (c) => { c.fillStyle = '#1c335a'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '800 400px "Nunito Sans", Nunito, system-ui, sans-serif'; c.fillText(String(n), 256, 285) })
  p.rotation.x = -Math.PI / 2
  p.position.y = 2.15
  g.add(p)
  g.rotation.y = Math.PI / 4
  return g
}
function bandeiraDoBrasil() {
  const m = quadroPlano(40, 28, (c) => {
    c.fillStyle = '#1a9e4b'; c.fillRect(0, 0, 512, 358)
    c.fillStyle = '#f8cf2c'; c.beginPath(); c.moveTo(43, 179); c.lineTo(256, 43); c.lineTo(469, 179); c.lineTo(256, 315); c.fill()
    c.save(); c.beginPath(); c.arc(256, 179, 90, 0, 7); c.fillStyle = '#23428f'; c.fill(); c.clip()
    c.strokeStyle = '#fff'; c.lineWidth = 17; c.beginPath(); c.arc(205, 358, 218, 0, 7); c.stroke()
    c.fillStyle = '#fff'; for (const [x, y] of [[208, 208], [232, 236], [262, 222], [286, 244], [300, 212], [246, 256], [196, 184], [292, 138]]) { c.beginPath(); c.arc(x, y, 3.6, 0, 7); c.fill() }
    c.restore()
  })
  const g = new PlaneGeometry(40, 28, 24, 1)
  const p = g.getAttribute('position')
  for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin(((p.getX(i) + 20) / 40) * Math.PI * 2) * 1.8)
  g.computeVertexNormals()
  g.translate(20, 14, 0)
  m.geometry.dispose()
  m.geometry = g
  m.castShadow = true
  const f = grupo(m)
  m.rotation.y = Math.PI / 4
  return f
}
