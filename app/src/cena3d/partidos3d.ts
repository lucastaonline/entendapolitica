import type { Object3D } from 'three'
import { balao, bandeiraDoBrasil, type C2 } from './cartazes'
import { mastro } from './cidade3d'
import { cartaz, grupo } from './pecas3d'
import { tremula } from './vivo'

// Partidos inventados: pano branco e uma forma simples, sempre da mesma cor. A cor não quer dizer nada.
export type Desenho = 'circulo' | 'quadrado' | 'triangulo'
export function forma(c: C2, qual: Desenho, x: number, y: number, r: number, cor = '#33538a') {
  c.fillStyle = cor
  c.beginPath()
  if (qual === 'circulo') c.arc(x, y, r, 0, 7)
  else if (qual === 'quadrado') c.rect(x - r * 0.9, y - r * 0.9, r * 1.8, r * 1.8)
  else { c.moveTo(x, y - r * 1.1); c.lineTo(x + r * 1.12, y + r * 0.9); c.lineTo(x - r * 1.12, y + r * 0.9) }
  c.closePath()
  c.fill()
}
/** Pano com o desenho que se pedir, num quadro de 512 por 358. */
export function bandeiraDe(desenha: (c: C2) => void) {
  const o = bandeiraDoBrasil()
  const mapa = (o.children[0] as unknown as { material: { map: { image: HTMLCanvasElement; needsUpdate: boolean } } }).material.map
  const c = mapa.image.getContext('2d')!
  c.fillStyle = '#f7f9fd'
  c.fillRect(0, 0, mapa.image.width, mapa.image.height)
  desenha(c)
  mapa.needsUpdate = true
  return o
}
/** Bandeira com mastro, para pôr em cena de uma vez. */
export function bandeiraDoPartido(qual: Desenho) {
  const pano = bandeiraDe((c) => forma(c, qual, 256, 179, 112))
  pano.position.y = 58
  return grupo(mastro().peca(), pano)
}
export const balancaBandeira = (o: Object3D, t: number, k: number) => tremula(o.children[1].children[0] as Parameters<typeof tremula>[0], t, k, 40)
/** Balão com a forma do partido: a ideia que o grupo tem em comum. */
export const ideia = (qual: Desenho, largura = 18) => cartaz(largura, (c) => { balao(c); forma(c, qual, 128, 98, 46) })
