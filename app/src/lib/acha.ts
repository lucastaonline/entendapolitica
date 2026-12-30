import { norm } from './formato'

/** Todas as palavras têm de aparecer; quem começa com o que foi digitado vem antes. */
export function acha<T>(l: { n: string; x: T }[], q: string, max: number): T[] {
  const ps = norm(q).split(/\s+/).filter(Boolean)
  if (!ps.length) return []
  const r: { x: T; p: number; n: string }[] = []
  for (const { n, x } of l) {
    if (!ps.every((p) => n.includes(p))) continue
    r.push({ x, n, p: n.startsWith(ps.join(' ')) ? 0 : ps.every((p) => n.startsWith(p) || n.includes(' ' + p)) ? 1 : 2 })
  }
  return r.sort((a, b) => a.p - b.p || a.n.length - b.n.length || a.n.localeCompare(b.n)).slice(0, max).map((y) => y.x)
}
