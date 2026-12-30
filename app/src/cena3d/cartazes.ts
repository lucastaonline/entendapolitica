import { CanvasTexture, DoubleSide, Mesh, MeshLambertMaterial, PlaneGeometry, SRGBColorSpace, type Object3D } from 'three'
import { mistura, type Ponto } from './linha'
import { Forma, grupo, T3 } from './pecas3d'

// Desenhos em quadro de 256 (balões e sinais) e papéis em pé, para qualquer parte.
export const em3 = (a: Ponto, b: Ponto, k: number): Ponto => [mistura(a[0], b[0], k), mistura(a[1], b[1], k), mistura(a[2], b[2], k)]
export type C2 = CanvasRenderingContext2D
export function balao(c: C2) {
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
export function linhas(c: C2) {
  c.strokeStyle = '#6f9ad8'; c.lineWidth = 15
  for (const [y, w] of [[62, 130], [99, 130], [136, 84]]) { c.beginPath(); c.moveTo(63, y); c.lineTo(63 + w, y); c.stroke() }
}
export function visto(c: C2, x: number, y: number, k: number, cor = '#3d8b4d') {
  c.strokeStyle = cor; c.lineWidth = 24 * k; c.beginPath(); c.moveTo(x - 46 * k, y + 4 * k); c.lineTo(x - 12 * k, y + 38 * k); c.lineTo(x + 48 * k, y - 36 * k); c.stroke()
}
export function interroga(c: C2) {
  c.strokeStyle = '#33538a'; c.fillStyle = '#33538a'; c.lineWidth = 24
  c.beginPath(); c.arc(128, 70, 31, Math.PI, Math.PI * 0.42); c.quadraticCurveTo(128, 106, 128, 124); c.stroke()
  c.beginPath(); c.arc(128, 158, 14, 0, 7); c.fill()
}
export function selo(c: C2, cor: string, sim: boolean) {
  c.fillStyle = cor; c.beginPath(); c.arc(128, 128, 112, 0, 7); c.fill()
  c.strokeStyle = '#fff'; c.lineWidth = 10; c.stroke()
  if (sim) return visto(c, 126, 128, 1.25, '#fff')
  c.lineWidth = 30; c.beginPath(); c.moveTo(82, 82); c.lineTo(174, 174); c.moveTo(174, 82); c.lineTo(82, 174); c.stroke()
}
/** Papel com desenho, para capas e folhas. */
export function quadroPlano(w: number, h: number, desenha: (c: C2) => void) {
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
export function deFrente(o: Object3D, deita: number) {
  const g = grupo(o)
  o.rotation.x = -deita
  const f = grupo(g)
  g.rotation.y = Math.PI / 4
  return f
}
export function livroDeFrente(en: boolean) {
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
export function folhaDeFrente() {
  const g = quadroPlano(17, 22, (c) => {
    c.fillStyle = '#fff'; c.fillRect(0, 0, 512, 700); c.strokeStyle = '#33538a'; c.lineWidth = 18; c.strokeRect(9, 9, 494, 645)
    c.fillStyle = '#33538a'; c.fillRect(66, 80, 250, 44)
    c.fillStyle = '#a9b8cf'; for (let y = 190; y < 590; y += 78) c.fillRect(66, y, 380, 28)
  })
  g.castShadow = true
  g.position.y = 9
  return deFrente(g, 0.55)
}
export function numero(n: number) {
  const g = grupo(new Forma().bloco(-8.5, -14.5, 0, 17, 23, 2, n === 4 ? T3.ouro : T3.branco).peca())
  const p = quadroPlano(13, 13, (c) => { c.fillStyle = '#1c335a'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '800 400px "Nunito Sans", Nunito, system-ui, sans-serif'; c.fillText(String(n), 256, 285) })
  p.rotation.x = -Math.PI / 2
  p.position.y = 2.15
  g.add(p)
  g.rotation.y = Math.PI / 4
  return g
}
export function bandeiraDoBrasil() {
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
