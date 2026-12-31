import { BufferAttribute, BufferGeometry, Color, Mesh, MeshLambertMaterial, ShapeUtils, Vector2, type Group } from 'three'
import type { Ponto } from './linha'
import { em, grupo, poeSombra } from './pecas3d'

// O mapa do Brasil em peças: o contorno de cada estado vem da malha do IBGE que o site já usa em dados/mapa-brasil.json.
export type Malha = { ufs: Record<string, { d: string; x: number; y: number }> }
export const UFS = ['RR', 'AP', 'AM', 'PA', 'MA', 'CE', 'RN', 'PB', 'PE', 'AL', 'SE', 'PI', 'TO', 'AC', 'RO', 'MT', 'BA', 'GO', 'DF', 'MG', 'ES', 'RJ', 'MS', 'SP', 'PR', 'SC', 'RS'] as const
const TONS = ['#8fc58d', '#f0dca6', '#9dbde8', '#c3b2e6']
// vizinhos nunca ficam com a mesma cor; a cor não quer dizer nada
const TOM: Record<string, number> = { RR: 0, AP: 1, AM: 1, PA: 0, MA: 1, CE: 1, RN: 0, PB: 3, PE: 2, AL: 0, SE: 1, PI: 0, TO: 2, AC: 2, RO: 0, MT: 3, BA: 3, GO: 1, MG: 0, ES: 2, RJ: 1, MS: 0, SP: 2, PR: 1, SC: 0, RS: 2 }

/** Do mapa plano (x para a direita, y para baixo) para o chão da cena, com o norte para cima da tela. */
export const noMapa = (centro: Ponto, k: number, estica = 1.4) => (x: number, y: number, z = 0): Ponto => {
  const [d, f] = [(x - 480) * k, (y - 440) * k * estica]
  return [centro[0] + (d + f) * Math.SQRT1_2, centro[1] + (f - d) * Math.SQRT1_2, centro[2] + z]
}
/** Enche cada grupo com o seu estado, com o pé no meio dele. */
export function encheMapa(m: Malha, pecas: Record<string, Group>, onde: ReturnType<typeof noMapa>, alto: number) {
  for (const uf of UFS) {
    const e = m.ufs[uf]
    if (!e || !pecas[uf]) continue
    const [cx, cy] = onde(e.x, e.y)
    const n = e.d.replace(/[A-Za-z]/g, ' ').trim().split(/\s+/).map(Number)
    const anel: Vector2[] = []
    for (let i = 0; i + 1 < n.length; i += 2) { const p = onde(e.x + (n[i] - e.x) * 0.985, e.y + (n[i + 1] - e.y) * 0.985); anel.push(new Vector2(p[0] - cx, p[1] - cy)) }
    if (anel.length > 1 && anel[0].distanceTo(anel.at(-1)!) < 0.01) anel.pop()
    pecas[uf].add(placaDe(anel, alto, uf === 'DF' ? '#f6c43b' : TONS[TOM[uf]]))
  }
}
function placaDe(anel: Vector2[], h: number, cor: string) {
  const P: number[] = []
  const K: number[] = []
  const c = new Color(cor)
  const lado = c.clone().multiplyScalar(0.62)
  const tri = (a: number[], b: number[], d: number[], q: Color) => { P.push(...a, ...b, ...d); for (let i = 0; i < 3; i++) K.push(q.r, q.g, q.b) }
  const p = (v: Vector2, z: number) => [v.x, z, v.y]
  const gira = ShapeUtils.area(anel) > 0
  for (const [i, j, k] of ShapeUtils.triangulateShape(anel, [])) { const [a, b, d] = [anel[i], anel[j], anel[k]]; const pra = (b.x - a.x) * (d.y - a.y) - (b.y - a.y) * (d.x - a.x) > 0; if (pra) tri(p(a, h), p(d, h), p(b, h), c); else tri(p(a, h), p(b, h), p(d, h), c) }
  anel.forEach((a, i) => {
    const b = anel[(i + 1) % anel.length]
    const [u, v] = gira ? [b, a] : [a, b]
    tri(p(u, 0), p(v, 0), p(v, h), lado)
    tri(p(u, 0), p(v, h), p(u, h), lado)
  })
  const g = new BufferGeometry()
  g.setAttribute('position', new BufferAttribute(new Float32Array(P), 3))
  g.setAttribute('color', new BufferAttribute(new Float32Array(K), 3))
  g.computeVertexNormals()
  return poeSombra(new Mesh(g, new MeshLambertMaterial({ vertexColors: true })))
}
export const pecasDoMapa = () => Object.fromEntries(UFS.map((uf) => [uf, em(grupo(), [0, 0, 0])])) as Record<string, Group>
