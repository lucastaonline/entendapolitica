import { Color, Float32BufferAttribute, IcosahedronGeometry, Quaternion, Vector3 } from 'three'
import { Forma, grupo, T3 } from './pecas3d'

// As coisas da cidade em blocos. Centro no (0, 0), frente virada para y.
const { branco, areia, azul, vidro, tijolo, madeira, folha, ouro, cinza, grafite, agua, escuro, calcada, grama } = T3
const base = (f: Forma, w: number, d: number, cor: string = calcada) => f.bloco(-w / 2, -d / 2, 0, w, d, 1, cor)

export function escola() {
  const f = base(new Forma(), 58, 40)
  f.bloco(-25, -14, 1, 50, 21, 16, areia).telhado(-25, -14, 17, 50, 21, 10, tijolo)
  f.bloco(-7, 7, 1, 14, 4, 18, branco).frontao(-8.5, 7, 19, 17, 4.4, 6, tijolo).bloco(-3, 10.6, 1, 6, 0.8, 8.5, escuro)
  f.disco(0, 11.2, 14.5, 2.8, 0.6, branco).bloco(-0.3, 11.5, 14.4, 0.6, 0.3, 2, escuro).bloco(-0.2, 11.5, 14.2, 1.7, 0.3, 0.6, escuro)
  for (const x of [-22, -14.5, 9.5, 17]) f.bloco(x, 6.6, 6, 5, 0.8, 6, azul)
  for (const y of [-10, -2]) f.bloco(24.6, y, 6, 0.8, 5, 6, azul)
  f.cil(-22, 14, 1, 0.5, 26, cinza, 0.5, 8).bloco(-21.6, 13.8, 20.5, 9, 0.5, 6, folha).bloco(-18.8, 14.1, 22, 3.4, 0.5, 3, ouro)
  return f
}
export function posto() {
  const f = base(new Forma(), 46, 38)
  f.bloco(-19, -13, 1, 38, 20, 15, branco).bloco(-20.5, -14.5, 16, 41, 23, 2.2, azul)
  f.bloco(-5, 6.6, 1, 10, 0.9, 10, escuro)
  for (const x of [-16, 10]) f.bloco(x, 6.6, 6, 6, 0.8, 6, vidro)
  for (const y of [-10, -2]) f.bloco(18.6, y, 6, 0.8, 5, 6, vidro)
  f.bloco(-6.5, 2, 18.2, 13, 3, 13, branco).bloco(-1.5, 5, 20.2, 3, 0.8, 9, azul).bloco(-4.5, 5, 23.2, 9, 0.8, 3, azul)
  return f
}
export function hospital() {
  const f = base(new Forma(), 48, 40)
  f.bloco(-20, -15, 1, 40, 24, 34, branco).bloco(-21, -16, 35, 42, 26, 2, azul).bloco(-6, 9, 1, 12, 6, 9, azul).bloco(-4, 14.6, 1, 8, 0.7, 7, vidro)
  for (const z of [14, 24]) for (const x of [-17, -8.5, 3.5, 12]) f.bloco(x, 8.7, z, 5, 0.8, 5.5, vidro)
  for (const z of [14, 24]) for (const y of [-11, -3]) f.bloco(19.7, y, z, 0.8, 5, 5.5, vidro)
  f.bloco(-7, -5, 37, 14, 3, 14, branco).bloco(-1.6, -2, 39, 3.2, 0.8, 10, azul).bloco(-5, -2, 42.4, 10, 0.8, 3.2, azul)
  return f
}
export function praca() {
  const f = base(new Forma(), 58, 52, grama)
  f.bloco(-29, -4, 1, 58, 8, 0.4, areia).bloco(-4, -26, 1, 8, 52, 0.4, areia).cil(0, 0, 1, 9, 2.4, branco).cil(0, 0, 3.4, 7.4, 0.4, agua).cil(0, 0, 3.4, 1.3, 6, branco).bola(0, 0, 10.4, 2.2, agua)
  for (const [x, y, k] of [[-20, -17, 1.1], [20, -18, 1.25], [-21, 17, 0.9]]) f.junta(arvore(k), x, y, 1)
  // escorregador
  f.bloco(15, 7, 1, 1, 1, 13, grafite).bloco(20, 7, 1, 1, 1, 13, grafite).bloco(15, 7, 12, 6, 5, 1, ouro)
  for (const z of [3, 6, 9]) f.bloco(15, 6.6, z, 6, 0.8, 0.8, ouro)
  for (let i = 0; i < 7; i++) f.bloco(15.4, 11.6 + i * 1.8, 11 - i * 1.6, 5.2, 2.4, 1.2, tijolo)
  f.bloco(-23, 7, 4, 12, 4, 1, madeira).bloco(-22, 8, 1, 1, 2, 3, madeira).bloco(-13, 8, 1, 1, 2, 3, madeira)
  return f
}
export const arvore = (k = 1) => new Forma().cil(0, 0, 0, 1.5 * k, 7 * k, madeira, 1.2 * k, 8).bola(0, 0, 12.5 * k, 6.4 * k, folha).bola(2 * k, 1.5 * k, 17 * k, 4.4 * k, '#86c684')
export function estrada(comp: number, larg: number) {
  const f = new Forma().bloco(-comp / 2, -larg / 2 - 7, 0, comp, larg + 14, 1, calcada).bloco(-comp / 2, -larg / 2, 1, comp, larg, 0.3, grafite)
  for (let x = -comp / 2 + 6; x < comp / 2 - 8; x += 18) if (Math.abs(x + 5 + 62) > 13) f.bloco(x, -0.8, 1.3, 9, 1.6, 0.15, branco)
  for (let y = -larg / 2 + 2; y < larg / 2 - 2; y += 4.4) f.bloco(-70, y, 1.3, 15, 2.4, 0.15, branco)
  return f
}
export function onibus() {
  const f = new Forma().bloco(-23, -8, 4, 46, 16, 18, azul).bloco(-22, -7, 22, 44, 14, 1.2, branco).bloco(-23.2, -8.2, 8, 46.4, 16.4, 1.6, branco)
  for (const x of [-20, -12, -4]) f.bloco(x, 7.6, 11.5, 6.4, 0.8, 7, vidro)
  f.bloco(5, 7.6, 5, 6.5, 0.8, 13.5, vidro).bloco(13.5, 7.6, 11.5, 7, 0.8, 7, vidro).bloco(22.7, -6.5, 11, 0.8, 13, 8, vidro)
  for (const y of [-6, 3.6]) f.bloco(22.8, y, 5.4, 0.7, 2.4, 1.8, ouro)
  for (const x of [-14, 14]) f.disco(x, 7.6, 4, 4, 1.6, '#2f3743').disco(x, 8.5, 4, 1.9, 0.4, cinza).disco(x, -7.6, 4, 4, 1.6, '#2f3743')
  return f
}
export const poste = () => new Forma().cil(0, 0, 0, 1.4, 2, grafite).cil(0, 0, 0, 0.75, 32, grafite, 0.6, 10).bloco(-0.6, 0, 31, 1.2, 9, 1.2, grafite).bloco(-1.6, 6, 29.4, 3.2, 5, 1.8, '#ffe9a8')
export function loja() {
  const f = base(new Forma(), 36, 34)
  f.bloco(-14, -12, 1, 28, 19, 17, branco).bloco(-15, -13, 18, 30, 21, 2.4, T3.lilas).bloco(-11, 6.6, 2, 11, 0.8, 9.5, vidro).bloco(3.5, 6.6, 1, 7, 0.8, 10.5, escuro)
  for (let i = 0; i < 7; i++) f.bloco(-14 + i * 4, 7, 12.6, 4, 6, 1.6, i % 2 ? branco : T3.lilas)
  return f
}
/** Prédio com colunas: onde o governo trabalha. */
export function palacio() {
  const f = new Forma().bloco(-30, -20, 0, 60, 40, 2, branco).bloco(-28, -18, 2, 56, 34, 1.5, branco).bloco(-24, -15, 3.5, 48, 22, 19, areia).bloco(-28, -18, 22.5, 56, 34, 3, branco).frontao(-28, -4, 25.5, 56, 20, 11, branco)
  for (const x of [-24, -14.5, -5, 5, 14.5, 24]) f.cil(x, 12.5, 3.5, 1.9, 19, branco, 1.7, 14)
  f.bloco(-4, 6.6, 3.5, 8, 0.9, 12, escuro)
  for (const x of [-19, 11]) f.bloco(x, 6.6, 7, 8, 0.8, 9, azul)
  return f
}
export const mesa = () => new Forma().cil(0, 0, 0, 5, 5.5, madeira, 3).cil(0, 0, 5.5, 17, 1.8, '#cf9d6c', 17, 36)
/** Caixa de votos com fenda. A tampa fica no alto dela. */
export const urna = () => new Forma().bloco(-10, -10, 0, 20, 20, 19, branco).bloco(-11, -11, 19, 22, 22, 2.4, azul).bloco(-6, -1.3, 21.4, 12, 2.6, 0.25, escuro).bloco(-3.2, 9.7, 6.2, 6.4, 0.6, 6.4, ouro)
export const cedula = () => new Forma().bloco(-3, -3, -3, 6, 6, 6, ouro)
export const moeda = () => new Forma().disco(0, 0, 0, 3.6, 1.3, ouro).disco(0, 0.4, 0, 2.5, 1.1, '#fbdc7c').disco(0, -0.4, 0, 2.5, 1.1, '#fbdc7c')
export const cofre = () => new Forma().bloco(-14, -12, 0, 28, 24, 27, T3.marinho).bloco(-11.5, 11.5, 3, 23, 1.4, 21, '#4a6da8').disco(0, 13.2, 13.5, 5.5, 1.2, ouro).disco(0, 14, 13.5, 3.3, 0.8, T3.marinho).bloco(-0.7, 13.6, 7, 1.4, 0.9, 13, ouro).bloco(-6.5, 13.6, 12.8, 13, 0.9, 1.4, ouro).bloco(-6, -1.5, 27, 12, 3, 0.3, escuro)
export function livro(w: number, d: number, h: number) {
  const capa = 4
  const f = new Forma().bloco(-w / 2, -d / 2, 0, w, d, capa, T3.marinho).bloco(-w / 2, -d / 2, h - capa, w, d, capa, T3.marinho).bloco(-w / 2, -d / 2, 0, capa, d, h, T3.marinho).bloco(-w / 2 + capa, -d / 2 + 5, capa, w - capa - 6, d - 10, h - 2 * capa, '#fbf7ea')
  for (let z = capa + 4; z < h - capa - 2; z += 4.5) f.bloco(-w / 2 + capa, d / 2 - 5.4, z, w - capa - 6, 0.8, 0.9, '#d8cfae').bloco(w / 2 - 6.4, -d / 2 + 5, z, 0.8, d - 10, 0.9, '#d8cfae')
  return f
}
export function folha3d(cor: string = branco) {
  const f = new Forma().bloco(-14, -18, 0, 28, 36, 1.4, cor)
  f.bloco(-10, -13, 1.4, 14, 3, 0.3, T3.azul)
  for (const y of [-6, -1, 4, 9]) f.bloco(-10, y, 1.4, 20, 1.6, 0.3, cinza)
  return f
}
export const tribuna = () => new Forma().cil(0, 0, 0, 15, 3, branco, 15, 36).cil(0, 0, 3, 11.5, 3, ouro, 11.5, 36)
/** Livro aberto, meio deitado. */
export const livroAberto = () => new Forma().bloco(-10.5, -7.5, 0, 21, 15, 1, T3.marinho).bloco(-9.8, -6.8, 1, 9.4, 13.6, 1.8, '#fbf7ea').bloco(0.4, -6.8, 1, 9.4, 13.6, 1.8, '#fbf7ea').bloco(-8, -4.6, 2.8, 5.8, 4, 0.2, tijolo).bloco(-8, 1.2, 2.8, 5.8, 1, 0.2, cinza).bloco(-8, 3.4, 2.8, 5.8, 1, 0.2, cinza).bloco(2.2, -4.6, 2.8, 5.8, 1, 0.2, cinza).bloco(2.2, -2.4, 2.8, 5.8, 1, 0.2, cinza).bloco(2.2, -0.2, 2.8, 5.8, 1, 0.2, cinza).bloco(2.2, 2, 2.8, 5.8, 3, 0.2, azul)
export const prato = () => new Forma().cil(0, 0, 0, 5, 0.9, branco, 6.5, 24).bola(-1.8, 0.6, 1.7, 2.3, '#fbf3dc', 0.6).bola(2, -0.4, 1.7, 2.1, tijolo, 0.6).bola(0.8, 2.5, 1.7, 1.7, folha, 0.7)
/** Bola de futebol: branca, com doze gomos escuros. Rola sozinha, para o lado em que a cena a leva; girar a peça não muda nada. */
export const bola = () => ({ peca: () => {
  const r = 3
  const g = new IcosahedronGeometry(r, 5)
  const pontas = new IcosahedronGeometry(1, 0).getAttribute('position')
  const [p, cores, meio, ponta, claro, gomo] = [g.getAttribute('position'), [] as number[], new Vector3(), new Vector3(), new Color(branco), new Color(escuro)]
  // cada face é dividida em seis; as duas voltas de triângulos em redor de uma ponta formam um pentágono
  for (let i = 0; i < p.count; i += 3) {
    meio.set(0, 0, 0)
    for (let k = 0; k < 3; k++) meio.add(ponta.fromBufferAttribute(p, i + k))
    let perto = 0
    for (let k = 0; k < pontas.count; k++) perto = Math.max(perto, meio.normalize().dot(ponta.fromBufferAttribute(pontas, k)))
    const c = perto > 0.949 ? gomo : claro
    for (let k = 0; k < 3; k++) cores.push(c.r, c.g, c.b)
  }
  g.setAttribute('color', new Float32BufferAttribute(cores, 3))
  const couro = new Forma().bola(0, 0, 0, r, branco).peca()
  couro.geometry.dispose()
  couro.geometry = g
  couro.position.y = r
  couro.rotation.set(0.5, 0.3, 0.2)
  const peca = grupo(couro)
  peca.updateMatrix = () => { peca.matrix.makeScale(peca.scale.x, peca.scale.y, peca.scale.z).setPosition(peca.position); peca.matrixWorldNeedsUpdate = true }
  const [antes, agora, volta, eixo] = [new Vector3(NaN), new Vector3(), new Quaternion(), new Vector3()]
  couro.onBeforeRender = () => {
    agora.setFromMatrixPosition(couro.matrixWorld)
    const [dx, dz] = [agora.x - antes.x, agora.z - antes.z]
    const anda = Math.hypot(dx, dz)
    // passo grande demais é a bola trocando de lugar, não rolando
    if (anda > 1e-3 && anda < 25) couro.quaternion.premultiply(volta.setFromAxisAngle(eixo.set(dz / anda, 0, -dx / anda), anda / (r * peca.scale.x)))
    antes.copy(agora)
  }
  return peca
} })
export function mastro() {
  return new Forma().bloco(-15, -15, 0, 30, 30, 5, branco).bloco(-10, -10, 5, 20, 20, 5, azul).cil(0, 0, 10, 1.1, 74, cinza, 0.9, 12).bola(0, 0, 85, 2, ouro)
}
/** Rolo que alisa o asfalto, andando para x. */
export const rolo = () => new Forma().bloco(-8, -5, 3, 11, 10, 6, ouro).bloco(-7.5, -4.6, 9, 7, 9.2, 5, vidro).bloco(-8.2, -5.2, 14, 8.4, 10.4, 1.2, ouro).bloco(3, -5.6, 5.4, 4.6, 1, 1.4, ouro).bloco(3, 4.6, 5.4, 4.6, 1, 1.4, ouro).disco(6.5, 0, 3.6, 3.6, 9, grafite).disco(-4.5, 4.6, 2.9, 2.9, 1.8, '#2f3743').disco(-4.5, -4.6, 2.9, 2.9, 1.8, '#2f3743')
export const capacete = () => new Forma().cil(0, 0, 12.4, 3.7, 0.7, ouro, 3.7).bola(0, 0, 12.8, 3.05, ouro, 0.85)
