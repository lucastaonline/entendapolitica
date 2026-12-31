import type { Object3D } from 'three'
import { em3 } from './cartazes'
import { entre, mistura, type Ponto } from './linha'
import type { Sinais, Vista } from './palco3d'
import { em, Forma, T3, type Pessoa } from './pecas3d'
import { chegaEFica, daqui, mostra } from './roteiro'
import { acena, mao } from './vivo'

// Atalhos para escrever o roteiro de uma parte.
export type La = ReturnType<typeof daqui>
export type Trecho = readonly [de: number, ate: number, onde: (i: number) => Ponto]
/** Quem está em cena: cada trecho põe as pessoas de tal a tal; as outras saem. */
export const elenco = (n: number) => (...l: Trecho[]) => {
  const r = Array.from({ length: n }, () => null as Ponto | null)
  for (const [de, ate, onde] of l) for (let i = de; i <= ate; i++) r[i] = onde(i - de)
  return r
}
export const so = (i: number, p: Ponto): Trecho => [i, i, () => p]
/** Grupo em duas filas desencontradas, a partir de d0. */
export const enche = (l: La, de: number, ate: number, d0: number, f: number, passo = 11, z = 0): Trecho => [de, ate, (i) => l(d0 + i * passo, f + (i % 2) * 7, z)]
export const certo = (s: Sinais, q: string) => Math.max(0, s[q] ?? 0)
/** Muda o tamanho que a história deu, na força k. */
export const some = (o: Object3D, k: number, tam: number) => o.scale.multiplyScalar(mistura(1, tam, k) || 0.001)
/** Câmera em cima de um ponto do lugar. */
export const olha = (l: La, d: number, f: number, z: number, w: number, h: number): Vista => { const [x, y] = l(d, f); return [x, y, z, w, h, 0] }
export const ergue = (gente: readonly Pessoa[], g: number, v: number, t: number) => { mao(gente[g], v); acena(gente[g], g, t, v) }
/** Pilha de moedas deitadas. */
export const pilha = (n: number) => { const f = new Forma(); for (let i = 0; i < n; i++) f.cil((i % 3) * 0.3 - 0.3, ((i * 2) % 3) * 0.3 - 0.3, i * 1.9, 5.4, 1.7, i % 2 ? '#fbdc7c' : T3.ouro, 5.4, 22); return f }
export const cruz = () => new Forma().bloco(-2.6, -2, 0, 5.2, 4, 15, T3.tijolo).bloco(-7.5, -2, 5, 15, 4, 5.2, T3.tijolo)
/** Voto que cai de cima numa urna. */
export const votoCai = (o: Object3D, k: number, x: number, p: Ponto, alto: number, tam = 0.8) => chegaEFica(o, k, x, [p[0], p[1], p[2] + 26], [p[0], p[1], p[2] + alto], 0, tam, 0.7)
const raio = daqui([0, 0, 0])
/** Lugares em meia roda, em filas, abertos para quem olha. */
export const arcos = (filas: readonly number[], raios: (i: number) => number): Ponto[] => filas.flatMap((n, i) => Array.from({ length: n }, (_, j) => { const a = Math.PI * (0.9 + (1.2 * (j + 0.5)) / n); return raio(Math.cos(a) * raios(i), Math.sin(a) * raios(i)) }))
/** Reparte n cadeiras em filas, conforme o tamanho de cada fila. */
export const reparte = (n: number, raios: readonly number[]) => { const soma = raios.reduce((a, b) => a + b, 0); const f = raios.map((r) => Math.round((n * r) / soma)); f[f.length - 1] += n - f.reduce((a, b) => a + b, 0); return f }
/** Leva um papel de um lugar a outro, por cima, enquanto x vai de a até b. */
export const leva = (o: Object3D, k: number, x: number, de: Ponto, ate: Ponto, a: number, b: number, alto = 16, tam = 1) => {
  const v = entre(x, a, b)
  const [p, q, z] = em3(de, ate, v)
  em(o, [p, q, z + Math.sin(Math.PI * v) * alto])
  mostra(o, k, tam)
}
