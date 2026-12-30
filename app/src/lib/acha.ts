import { norm } from './formato'

/** n: o nome. r: o resto por onde também se procura (cargo, partido, estado, cidade). */
export type Achavel<T> = { n: string; r?: string; x: T }
const comeca = (onde: string, p: string) => onde.startsWith(p) || onde.includes(' ' + p)

/** Todas as palavras têm de aparecer. O nome vale mais que o resto, e o começo da palavra mais que o meio; no empate, ordem alfabética. */
export function achaTodos<T>(l: Achavel<T>[], q: string): T[] {
  const ps = norm(q).split(/\s+/).filter(Boolean)
  if (!ps.length) return []
  const inteiro = ps.join(' ')
  const r: { x: T; p: number; n: string }[] = []
  linhas: for (const { n, r: resto, x } of l) {
    let p = n.startsWith(inteiro) ? 1 : 0
    for (const palavra of ps) {
      const v = comeca(n, palavra) ? 3 : n.includes(palavra) ? 2 : resto && comeca(resto, palavra) ? 1 : 0
      if (!v) continue linhas
      p += v
    }
    r.push({ x, n, p })
  }
  return r.sort((a, b) => b.p - a.p || a.n.localeCompare(b.n)).map((y) => y.x)
}
export const acha = <T,>(l: Achavel<T>[], q: string, max: number) => achaTodos(l, q).slice(0, max)
