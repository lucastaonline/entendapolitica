import { Mesh, MeshLambertMaterial, TorusGeometry, type Group } from 'three'
import { arvore } from './cidade3d'
import { cartaz, em, Forma, grupo, poeSombra, T3, type Pessoa } from './pecas3d'

// Os prédios e as coisas dos três Poderes em blocos. Centro no (0, 0), frente virada para y.
const { branco, areia, azul, marinho, vidro, tijolo, madeira, folha, ouro, cinza, grafite, lilas, escuro, calcada } = T3
const mastro = (f: Forma, x: number, y: number, z: number, h: number) => f.cil(x, y, z, 0.5, h, cinza, 0.5, 8).bloco(x, y - 0.25, z + h - 7, 10, 0.5, 6.4, folha).bloco(x + 3, y - 0.4, z + h - 5.4, 4, 0.8, 3.2, ouro)
/** Coluna que é larga embaixo e fininha em cima, como nos palácios de Brasília. */
function coluna(f: Forma, x: number, y: number, z: number, h: number) {
  const l = [5.4, 3.6, 2.2, 1.3, 1.5, 2.4]
  l.forEach((w, i) => f.bloco(x - w / 2, y - 0.8, z + (h * i) / 6, w, 1.6, h / 6 + 0.05, branco))
  return f
}
const janelas = (f: Forma, xs: number[], zs: number[], y: number, w: number, h: number, cor: string = vidro) => { for (const z of zs) for (const x of xs) f.bloco(x, y, z, w, 0.8, h, cor); return f }
/** Pratos da balança, desenho simples em pé, virado para a frente. */
function balancinha(f: Forma, x: number, y: number, z: number, k = 1) {
  f.bloco(x - 0.8 * k, y, z, 1.6 * k, 1.2, 14 * k, ouro).bloco(x - 4 * k, y, z, 8 * k, 1.4, 1.4 * k, ouro).bloco(x - 9 * k, y, z + 11.6 * k, 18 * k, 1.2, 1.4 * k, ouro)
  for (const s of [-1, 1]) f.bloco(x + s * 8 * k - 0.3, y + 0.3, z + 5 * k, 0.6, 0.6, 7 * k, ouro).bloco(x + s * 8 * k - 3.4 * k, y - 0.6, z + 4 * k, 6.8 * k, 2.4, 1.6 * k, ouro)
  return f
}

export function congresso3d() {
  const f = new Forma().bloco(-36, -22, 0, 72, 46, 1, calcada)
  for (const x of [-8.5, 1.5]) { f.bloco(x, -20, 1, 7, 11, 58, branco); for (let z = 6; z < 56; z += 5) f.bloco(x + 0.8, -9.4, z, 5.4, 0.7, 2.8, vidro) }
  f.bloco(-34, -8, 1, 68, 28, 10, branco).bloco(-31, 19.6, 4, 62, 0.8, 5, vidro).bloco(33.6, -5, 4, 0.8, 22, 5, vidro)
  f.bola(-17, 7, 11, 9, branco, 0.82)
  f.cil(16, 7, 11, 5, 8.6, branco, 12.5, 30).cil(16, 7, 19.6, 11, 0.2, cinza, 11, 30)
  return f
}
export function planalto3d() {
  const f = new Forma().bloco(-34, -22, 0, 68, 46, 1, calcada).bloco(-30, -18, 1, 60, 34, 3, branco).bloco(-24, -14, 4, 48, 24, 17, vidro).bloco(-31, -19, 21, 62, 36, 3, branco)
  for (let x = -18; x < 24; x += 6) f.bloco(x, 9.7, 4, 0.8, 0.7, 17, azul)
  for (let y = -9; y < 10; y += 6) f.bloco(23.7, y, 4, 0.7, 0.8, 17, azul)
  for (const x of [-26, -13, 13, 26]) coluna(f, x, 14.6, 4, 17)
  for (let i = 0; i < 4; i++) f.bloco(-6, 14 + i * 2.4, 0.8, 12, 2.6, 3.4 - i * 0.8, branco)
  return mastro(f, -33, 20, 0, 34)
}
export function stf3d() {
  const f = new Forma().bloco(-34, -22, 0, 68, 46, 1, calcada).bloco(-29, -17, 1, 58, 32, 3, branco).bloco(-21, -12, 4, 42, 21, 17, vidro).bloco(-30, -18, 21, 60, 34, 3, branco)
  for (let x = -15; x < 20; x += 6) f.bloco(x, 8.7, 4, 0.8, 0.7, 17, azul)
  for (const x of [-26, 26]) for (const y of [-12, 13]) coluna(f, x, y, 4, 17)
  balancinha(f.bloco(-10, -3, 24, 20, 8, 2, branco), 0, 0, 26, 1.15)
  // a Justiça sentada, de pedra
  return f.bloco(-14, 17, 1, 7, 6, 5, cinza).bloco(-13, 16.6, 6, 5, 3.6, 7, cinza).bola(-10.5, 18.6, 15, 2.3, cinza).bloco(-14, 20, 6.2, 7, 1, 1, '#dfe5ee')
}
/** Tribunal com colunas e a balança: o de cada estado. */
export function tribunal3d() {
  const f = new Forma().bloco(-32, -21, 0, 64, 44, 1.4, calcada).bloco(-28, -18, 1.4, 56, 36, 2.4, branco).bloco(-23, -14, 3.8, 46, 22, 18, areia).bloco(-28, -18, 21.8, 56, 34, 2.6, branco).bloco(-3.5, 7.6, 3.8, 7, 0.8, 12, escuro)
  for (const x of [-23, -12, 12, 23]) f.cil(x, 13, 3.8, 1.8, 18, branco, 1.6, 14)
  return balancinha(f, 0, 0, 24.4, 1.05)
}
export function palacioEstado3d() {
  const f = new Forma().bloco(-32, -21, 0, 64, 44, 1.4, calcada).bloco(-26, -15, 1.4, 52, 26, 24, lilas).bloco(-28, -17, 25.4, 56, 30, 2.6, branco).bloco(-8, 10, 14, 16, 5, 1.6, branco).bloco(-4, 10.6, 1.4, 8, 0.8, 11.4, escuro)
  janelas(f, [-22, -14.5, 9.5, 17], [4.6, 15.6], 10.6, 5, 7, branco)
  for (const z of [4.6, 15.6]) for (const y of [-11, -3, 5]) f.bloco(25.6, y, z, 0.8, 4.4, 7, branco)
  return mastro(f, 0, -2, 28, 22)
}
export function assembleia3d() {
  const f = new Forma().bloco(-32, -21, 0, 64, 44, 1.4, calcada).bloco(-28, -15, 1.4, 56, 28, 12, branco).bloco(-25, 12.6, 4, 50, 0.8, 6, vidro).bloco(27.6, -11, 4, 0.8, 20, 6, vidro)
  return mastro(f.cil(0, -1, 13.4, 12, 7, lilas, 12, 32).cil(0, -1, 20.4, 13.5, 2, branco, 13.5, 32), -28, 18, 1, 30)
}
export function prefeitura3d() {
  const f = new Forma().bloco(-30, -21, 0, 60, 42, 1.4, calcada).bloco(-24, -14, 1.4, 48, 23, 17, areia).telhado(-24, -14, 18.4, 48, 23, 8, tijolo).bloco(-6.5, 6, 1.4, 13, 6, 34, branco).frontao(-7.5, 5.4, 35.4, 15, 7, 6, tijolo).disco(0, 12.2, 28, 4, 0.6, areia).bloco(-0.4, 12.5, 28, 0.8, 0.4, 3, escuro).bloco(-0.3, 12.5, 27.8, 2.4, 0.4, 0.8, escuro).bloco(-3.4, 11.7, 1.4, 6.8, 0.8, 10, escuro)
  return janelas(f, [-21, -13, 8.5, 16], [6], 8.7, 5, 7, azul)
}
export function camaraMunicipal3d() {
  const f = new Forma().bloco(-28, -20, 0, 56, 40, 1.4, calcada).bloco(-23, -13, 1.4, 46, 22, 15, tijolo).bloco(-25, -15, 16.4, 50, 26, 2.4, branco).bloco(-4, 8.6, 1.4, 8, 0.8, 10.6, escuro).bloco(-9, 5, 18.8, 18, 5, 7, branco)
  // três pessoas numa mesa: a placa da casa onde se discute
  for (const x of [-5, 0, 5]) f.bola(x, 10.4, 23.2, 1.2, azul).bloco(x - 1.5, 10, 20, 3, 0.8, 2.2, azul)
  return janelas(f, [-19, -11.5, 6.5, 14], [5.4], 8.6, 4.8, 7, branco)
}

/** Balança solta, com a trave que inclina. */
export function balanca3d() {
  const pe = new Forma().cil(0, 0, 0, 7, 2, ouro, 6, 28).cil(0, 0, 2, 1.1, 24, ouro, 0.9, 12).bola(0, 0, 27, 2, ouro).peca()
  const trave = new Forma().bloco(-14, -0.8, -0.8, 28, 1.6, 1.6, ouro).peca()
  const pratos = [-1, 1].map((s) => em(new Forma().cil(0, 0, -10, 2.4, 1.4, ouro, 5.4, 24).bloco(-3.6, -0.2, -9, 0.4, 0.4, 9.2, grafite).bloco(3.2, -0.2, -9, 0.4, 0.4, 9.2, grafite).bloco(-3.6, -0.2, -0.2, 7.2, 0.4, 0.4, grafite).peca(), [s * 13.4, 0, 0]))
  const viga = em(grupo(trave, ...pratos), [0, 0, 24])
  const g = grupo(grupo(pe, viga))
  g.children[0].rotation.y = Math.PI / 4
  return Object.assign(g, { inclina(a: number) { viga.rotation.z = a; for (const p of pratos) p.rotation.z = -a } }) as Group & { inclina(a: number): void }
}
/** Pedestal, no alto que se pedir. */
export const pedestal = (h: number, r = 12, cor: string = branco) => new Forma().cil(0, 0, 0, r, h, cor, r, 36).cil(0, 0, h, r - 1.4, 1.6, ouro, r - 1.4, 36)
export const cadeira3d = (cor: string = azul) => new Forma().bloco(-5, -5, 0, 10, 10, 6, cor).bloco(-5, -6.6, 0, 10, 2, 17, cor).bloco(-6.4, -5, 0, 1.6, 9, 9, cor).bloco(4.8, -5, 0, 1.6, 9, 9, cor)
/** Mesa comprida de quem decide. */
export const bancada = (w: number, h = 6) => new Forma().bloco(-w / 2, -3, 0, w, 6, h, madeira).bloco(-w / 2 - 1, -4, h, w + 2, 8, 1.2, '#cf9d6c')
/** A faixa verde e amarela de quem é presidente. */
export function poeFaixa(p: Pessoa) {
  const a = [[folha, 5.6], [ouro, 6.6]].map(([cor, z]) => {
    const m = poeSombra(new Mesh(new TorusGeometry(3, 0.62, 6, 24), new MeshLambertMaterial({ color: cor as string })), false)
    m.rotation.set(Math.PI / 2, 0.62, 0, 'YXZ')
    m.position.y = z as number
    return m
  })
  p.children[0].add(...a)
  return p
}
/** Toga: a gola branca de quem julga. */
export function poeGola(p: Pessoa) { p.children[0].add(new Forma().cil(0, 0, 7.6, 2.7, 1.2, branco, 2.2, 14).peca(false)); return p }
export const TOGA = '#3a4560'
/** Placa com o nome, sempre de frente e nunca coberta. */
export function placa(texto: string, largura: number, cor: string = marinho, letra = '#ffffff') {
  const s = cartaz(largura, (c) => {
    c.fillStyle = cor; c.beginPath(); c.roundRect(3, 5, 250, 66, 26); c.fill()
    c.strokeStyle = '#ffffff'; c.lineWidth = 5; c.stroke()
    const fonte = (n: number) => { c.font = `800 ${n}px "Nunito Sans", Nunito, system-ui, sans-serif` }
    fonte(44)
    fonte(Math.min(44, (44 * 224) / c.measureText(texto).width))
    c.fillStyle = letra; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(texto, 128, 41)
  }, 0.3)
  s.material.depthTest = false
  s.renderOrder = 5
  return s
}
export const lupa3d = () => new Forma().disco(0, 0, 0, 7.4, 1.6, marinho).disco(0, 0, 0, 5.8, 2, '#cfe8f7').bloco(-1.3, -1, -20, 2.6, 2, 13, madeira)
export const gol = (cor: string = branco) => new Forma().bloco(-0.8, -11, 0, 1.6, 1.6, 15, cor).bloco(-0.8, 9.4, 0, 1.6, 1.6, 15, cor).bloco(-0.8, -11, 15, 1.6, 22, 1.6, cor).bloco(-7, -10, 0, 0.6, 20, 9, '#dfe7f2')
export function quadra(w: number, d: number) {
  const f = new Forma().bloco(-w / 2 - 6, -d / 2 - 6, 0, w + 12, d + 12, 1, calcada).bloco(-w / 2, -d / 2, 1, w, d, 0.4, folha)
  const l = (x: number, y: number, a: number, b: number) => f.bloco(x, y, 1.4, a, b, 0.15, branco)
  l(-w / 2 + 2, -d / 2 + 2, w - 4, 1.2); l(-w / 2 + 2, d / 2 - 3.2, w - 4, 1.2); l(-w / 2 + 2, -d / 2 + 2, 1.2, d - 4); l(w / 2 - 3.2, -d / 2 + 2, 1.2, d - 4); l(-0.6, -d / 2 + 2, 1.2, d - 4)
  return f.cil(0, 0, 1.4, 9, 0.2, branco, 9, 36).cil(0, 0, 1.5, 7.8, 0.2, folha, 7.8, 36)
}
/** Rio de Janeiro: dois morros, o bondinho e o mar. */
export const rio3d = () => new Forma().bloco(-34, -26, 0, 68, 52, 1.2, T3.agua).bloco(-34, -26, 1.2, 68, 26, 1, areia).bola(-14, -9, 2, 12, '#8f9d86', 1.9).bola(12, -9, 2, 9, '#9aa890', 1.4).bloco(-8, -9.4, 20, 14, 0.5, 0.5, escuro).bloco(-2, -10.6, 15.4, 5, 3, 3.6, tijolo).junta(arvore(0.8), 26, -14, 2).junta(arvore(0.65), -28, -4, 2)
export const barco = () => new Forma().bloco(-5, -2, 0, 10, 4, 2, branco).bloco(-0.4, -0.4, 2, 0.8, 0.8, 9, madeira).frontao(0.6, -0.3, 3, 5, 0.6, 7, branco)
