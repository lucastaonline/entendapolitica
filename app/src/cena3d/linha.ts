// Contas de tempo da história. Tudo é função de T (o momento da leitura), por isso voltar desfaz.
export const prende = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v))
export const macio = (v: number) => { const x = prende(v); return x * x * (3 - 2 * x) }
/** 0 antes de `a`, 1 depois de `b`. */
export const entre = (T: number, a: number, b: number) => macio((T - a) / (b - a))
/** Cresce com um pulinho no fim. */
export const pula = (v: number) => { const x = prende(v) - 1; return prende(v) === 0 ? 0 : 1 + 2.2 * x * x * x + 1.2 * x * x }
/** Presente entre `entra` e `sai`: aparece pulando, some encolhendo. */
export const vive = (T: number, entra: number, sai = Infinity, d = 0.45) => pula((T - entra) / d) * (1 - entre(T, sai, sai + 0.35))
export const mistura = (a: number, b: number, k: number) => a + (b - a) * k
type Marca<V> = readonly [t: number, v: V]
/** Valor que passa por marcas no tempo. */
export function trilho(T: number, marcas: readonly Marca<number>[]) {
  if (T <= marcas[0][0]) return marcas[0][1]
  for (let i = 1; i < marcas.length; i++) if (T <= marcas[i][0]) return mistura(marcas[i - 1][1], marcas[i][1], macio((T - marcas[i - 1][0]) / (marcas[i][0] - marcas[i - 1][0])))
  return marcas[marcas.length - 1][1]
}
export type Ponto = readonly [number, number, number]
export function caminho(T: number, marcas: readonly Marca<Ponto>[]): [number, number, number] {
  return [0, 1, 2].map((i) => trilho(T, marcas.map(([t, p]) => [t, p[i]] as const))) as [number, number, number]
}
/** Ponto de um arco entre dois lugares. */
export const arco = (a: Ponto, b: Ponto, k: number, alto: number): [number, number, number] => [mistura(a[0], b[0], k), mistura(a[1], b[1], k), mistura(a[2], b[2], k) + Math.sin(Math.PI * k) * alto]
export function vistaEm<V extends readonly number[]>(T: number, vistas: readonly V[]): V {
  const i = Math.floor(prende(T, 0, vistas.length - 1))
  const b = vistas[Math.min(i + 1, vistas.length - 1)]
  const k = macio(T - i)
  return vistas[i].map((v, n) => mistura(v, b[n], k)) as unknown as V
}
