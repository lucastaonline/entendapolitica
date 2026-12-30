import { Mesh, MeshLambertMaterial, SphereGeometry, type Object3D } from 'three'
import { arco, caminho, entre, macio, mistura, prende, type Ponto } from './linha'
import { cresce, em, grupo, levanta, T3, type Pessoa } from './pecas3d'

// Vida: o que se mexe enquanto a pessoa lê. Tudo é conta de t (segundos) e k (força, de 0 a 1), somada depois da história.
// Com k = 0 cada peça volta exatamente ao lugar que a história deu.
const VOLTA = Math.PI * 2
/** Vai e vem suave entre -1 e 1. */
export const onda = (t: number, dura: number, fase = 0) => Math.sin((t / dura + fase) * VOLTA)
/** De 0 a 1, e de novo. */
export const ciclo = (t: number, dura: number, fase = 0) => { const x = (t / dura + fase) % 1; return x < 0 ? x + 1 : x }
/** Sobe entre a e b, desce entre c e d. */
export const morro = (x: number, a: number, b: number, c: number, d: number) => entre(x, a, b) * (1 - entre(x, c, d))
/** Quanto o momento n (ou de n até m) está na tela. */
export const peso = (T: number, n: number, m = n) => 1 - entre(Math.max(n - T, T - m), 0.12, 0.5)
/** Um de cada vez: quanto é a vez de i. */
export const vez = (t: number, quantos: number, dura: number, i: number) => {
  const x = ciclo(t, quantos * dura) * quantos - i
  return x < 0 || x >= 1 ? 0 : morro(x, 0, 0.28, 0.72, 1)
}
export const pulsa = (o: Object3D, k: number) => { o.scale.multiplyScalar(1 + k) }
/** A peça da história sai de cena enquanto a da vida faz o papel dela. */
export const cede = (o: Object3D, k: number) => { if (k > 0.996) o.visible = false; else o.scale.multiplyScalar(1 - k) }
export const flutua = (o: Object3D, t: number, k: number, alto = 1.4, dura = 4.6, fase = 0) => { o.position.y += k * alto * onda(t, dura, fase) }
export const balanca = (o: Object3D, n: number, t: number, k: number) => { o.rotation.z = k * 0.026 * onda(t, 4.4 + (n % 3) * 0.5, n * 0.31); o.rotation.x = k * 0.018 * onda(t, 5.3, n * 0.17) }

/** Pessoa parada: respira e troca o peso do corpo, cada uma no seu tempo. Vem antes dos outros gestos. */
export function respira(p: Pessoa, n: number, t: number, k: number) {
  const c = p.children[0]
  c.position.y = 0
  c.rotation.set(k * 0.03 * onda(t, 3.7 + (n % 4) * 0.45, n * 0.41), 0, k * 0.04 * onda(t, 4.3 + (n % 5) * 0.4, n * 0.23))
  c.scale.y = c.scale.x * (1 + k * 0.022 * onda(t, 2.6 + (n % 3) * 0.3, n * 0.37))
  p.rotation.y = k * 0.22 * onda(t, 7 + (n % 4), n * 0.29)
  p.braco.rotation.z = -0.42
}
export function fala(p: Pessoa, t: number, k: number, n = 0) {
  const c = p.children[0]
  c.position.y += k * 1.3 * (0.5 - 0.5 * Math.cos((t / 0.75 + n * 0.3) * VOLTA))
  c.rotation.x += k * 0.09 * onda(t, 1.5, n * 0.3)
}
/** Balança a mão que já está no alto. */
export const acena = (p: Pessoa, n: number, t: number, k: number) => { p.braco.rotation.z = -0.42 + k * 0.34 * onda(t, 1.5 + (n % 3) * 0.12, n * 0.37) }
export const mao = (p: Pessoa, k: number) => levanta(p, Math.max(p.braco.visible ? p.braco.scale.x : 0, k))
/** A peça sai do lugar da história e segue o caminho da vida, na força k. */
export function segue(o: Object3D, k: number, [x, y, z]: Ponto | readonly number[], tam = 1) {
  const p = o.position
  p.set(mistura(p.x, x, k), mistura(p.y, z, k), mistura(p.z, y, k))
  if (tam !== 1) cresce(o, mistura(1, tam, k))
}
/** Anda por marcas, com passinhos enquanto sai do lugar. */
export function passeia(o: Object3D, k: number, x: number, marcas: readonly (readonly [number, Ponto])[], tam = 1) {
  const a = caminho(x, marcas)
  const b = caminho(x + 0.01, marcas)
  const anda = prende(Math.hypot(b[0] - a[0], b[1] - a[1]) * 4)
  segue(o, k, [a[0], a[1], a[2] + anda * 0.9 * Math.abs(Math.sin(x * 60))], tam)
}
/** Voto ou moeda que voa de um lugar a outro. */
export function voa(o: Object3D, x: number, de: Ponto, ate: Ponto, alto: number, tam: number) {
  em(o, arco(de, ate, macio(x), alto))
  cresce(o, x <= 0 || x >= 1 ? 0 : tam * Math.min(1, x * 7, (1 - x) * 9))
}
/** Ônibus na rua: para no ponto, vai embora, volta pelo outro lado. */
export function circula(x: number, ponto: number, fim: number): [lugar: number, tam: number] {
  const lugar = x < 0.36 ? ponto : x < 0.68 ? mistura(ponto, fim, ((x - 0.36) / 0.32) ** 2) : mistura(-fim, ponto, 1 - (1 - (x - 0.68) / 0.32) ** 2)
  return [lugar, prende((fim - Math.abs(lugar)) / 10)]
}
/** Pano ao vento, preso no lado do mastro. */
export function tremula(m: Mesh, t: number, k: number, largura: number, funda = 1.8) {
  const p = m.geometry.getAttribute('position')
  for (let i = 0; i < p.count; i++) {
    const u = p.getX(i) / largura
    p.setZ(i, mistura(Math.sin(u * VOLTA) * funda, Math.sin(u * VOLTA * 1.15 - t * 3.4) * funda * 1.25 * Math.min(1, u * 2.4), k))
  }
  p.needsUpdate = true
  m.geometry.computeVertexNormals()
}
/** Água da fonte: gotas que sobem e caem em volta. */
export function fonte(n = 12) {
  const g = new SphereGeometry(0.75, 8, 6)
  const m = new MeshLambertMaterial({ color: T3.agua })
  return grupo(...Array.from({ length: n }, () => new Mesh(g, m)))
}
export function jorra(f: Object3D, t: number, k: number, r = 6.2, alto = 11) {
  f.visible = k > 0.01
  if (!f.visible) return
  f.children.forEach((g, i) => {
    const x = ciclo(t, 1.5, i / f.children.length)
    const a = i * 2.4
    em(g, [Math.cos(a) * r * x, Math.sin(a) * r * x, mistura(alto, 3.6, x * x) + Math.sin(x * Math.PI) * 2.5])
    cresce(g, k * Math.min(1, x * 6, (1 - x) * 6))
  })
}
