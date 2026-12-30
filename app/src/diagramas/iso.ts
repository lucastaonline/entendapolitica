// Um jogo de montar em projeção isométrica: poucas peças (caixa, cilindro, cone, bola, telhado) viram qualquer desenho do site.
// x vai para a direita e para baixo, y para a esquerda e para baixo, z sobe. A luz vem sempre do alto, à esquerda.
export type Cor = readonly [topo: string, esquerda: string, direita: string]
export type P3 = readonly [number, number, number]

export const C = {
  laje: ['var(--laje-a)', 'var(--laje-b)', 'var(--laje-c)'],
  branco: ['#f3f7fd', '#dde6f3', '#b7c7e0'],
  areia: ['#fbeecb', '#ecd9a6', '#cfb87f'],
  azul: ['#7ea6de', '#5b86c4', '#3c659f'],
  marinho: ['#46669a', '#2c4a7a', '#1c335a'],
  vidro: ['#cfe6f7', '#a4cdea', '#7badd2'],
  agua: ['#9ad4ec', '#6bb4d6', '#4b93b8'],
  tijolo: ['#e9906c', '#cf6f4b', '#a95335'],
  madeira: ['#c99a6b', '#a97a4d', '#855d38'],
  folha: ['#8cc98a', '#62a866', '#46844c'],
  ouro: ['#fbd564', '#e9b832', '#c08f16'],
  cinza: ['#c3ccd8', '#9aa6b6', '#747f90'],
  grafite: ['#5a6576', '#424c5b', '#2f3743'],
  terra: ['#b98d64', '#986d48', '#775235'],
  lilas: ['#c3b1ea', '#9d86d0', '#7961ab'],
} satisfies Record<string, Cor>
export type NomeCor = keyof typeof C
/** Tons de pele das figurinhas: vários, sempre misturados. */
export const PELE = ['#8a5a3c', '#e8b48c', '#5c3a26', '#c68a5e', '#f3cfae'] as const

const A = 0.866
const n = (v: number) => +v.toFixed(1)
export const naTela = ([x, y, z]: P3) => [n((x - y) * A), n((x + y) / 2 - z)] as const
const pts = (l: P3[]) => l.map((p) => naTela(p).join(' ')).join(' ')

export const pol = (l: P3[], cor: string, extra = '') => `<polygon points="${pts(l)}" fill="${cor}"${extra}/>`
export const lin = (l: P3[], cor: string, w = 1.2) => `<polyline points="${pts(l)}" fill="none" stroke="${cor}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`

/** Retângulos desenhados sobre uma face: e = face da esquerda (plano y), d = face da direita (plano x), t = tampo. */
export const e = (x: number, z: number, w: number, h: number, y: number, cor: string) => pol([[x, y, z], [x + w, y, z], [x + w, y, z + h], [x, y, z + h]], cor)
export const d = (y: number, z: number, w: number, h: number, x: number, cor: string) => pol([[x, y, z], [x, y + w, z], [x, y + w, z + h], [x, y, z + h]], cor)
export const t = (x: number, y: number, w: number, p: number, z: number, cor: string) => pol([[x, y, z], [x + w, y, z], [x + w, y + p, z], [x, y + p, z]], cor)

export const caixa = (x: number, y: number, z: number, w: number, p: number, h: number, c: Cor) =>
  e(x, z, w, h, y + p, c[1]) + d(y, z, p, h, x + w, c[2]) + t(x, y, w, p, z + h, c[0])

const RX = 1.2247
const RY = 0.7071
export const cil = (x: number, y: number, z: number, r: number, h: number, c: Cor, r2 = r) => {
  const [cx, b] = naTela([x, y, z])
  const a = n(b - h)
  const X = n(r * RX), Y = n(r * RY), x2 = n(r2 * RX), y2 = n(r2 * RY)
  return (
    `<path d="M${n(cx - X)} ${b}A${X} ${Y} 0 0 0 ${n(cx + X)} ${b}L${n(cx + x2)} ${a}A${x2} ${y2} 0 0 1 ${n(cx - x2)} ${a}Z" fill="${c[1]}"/>` +
    `<path d="M${cx} ${n(b + Y)}A${X} ${Y} 0 0 0 ${n(cx + X)} ${b}L${n(cx + x2)} ${a}A${x2} ${y2} 0 0 1 ${cx} ${n(a + y2)}Z" fill="${c[2]}"/>` +
    (r2 > 0.3 ? `<ellipse cx="${cx}" cy="${a}" rx="${x2}" ry="${y2}" fill="${c[0]}"/>` : '')
  )
}
export const cone = (x: number, y: number, z: number, r: number, h: number, c: Cor, r2 = 0) => cil(x, y, z, r, h, c, r2)
export const bola = (x: number, y: number, z: number, r: number, c: Cor | string) => {
  const [cx, cy] = naTela([x, y, z])
  const R = n(r * 1.1)
  const k = typeof c === 'string' ? [c, c, c] : c
  return `<circle cx="${cx}" cy="${cy}" r="${R}" fill="${k[1]}"/><path d="M${n(cx + R * 0.35)} ${n(cy - R * 0.94)}A${R} ${R} 0 0 1 ${n(cx - R * 0.35)} ${n(cy + R * 0.94)}A${n(R * 1.5)} ${n(R * 1.5)} 0 0 0 ${n(cx + R * 0.35)} ${n(cy - R * 0.94)}Z" fill="#0b1629" fill-opacity=".22"/><circle cx="${n(cx - R * 0.35)}" cy="${n(cy - R * 0.4)}" r="${n(R * 0.24)}" fill="#fff" fill-opacity=".5"/>`
}
export const domo = (x: number, y: number, z: number, r: number, h: number, c: Cor) => {
  const [cx, b] = naTela([x, y, z])
  const X = n(r * RX), Y = n(r * RY), k = n(h * 1.3)
  return (
    `<path d="M${n(cx - X)} ${b}A${X} ${Y} 0 0 0 ${n(cx + X)} ${b}C${n(cx + X)} ${n(b - k)} ${n(cx - X)} ${n(b - k)} ${n(cx - X)} ${b}Z" fill="${c[0]}"/>` +
    `<path d="M${n(cx + X * 0.1)} ${n(b + Y)}A${X} ${Y} 0 0 0 ${n(cx + X)} ${b}C${n(cx + X)} ${n(b - k * 0.8)} ${n(cx + X * 0.55)} ${n(b - h)} ${cx} ${n(b - h * 0.97)}C${n(cx + X * 0.5)} ${n(b - h * 0.6)} ${n(cx + X * 0.35)} ${b} ${n(cx + X * 0.1)} ${n(b + Y)}Z" fill="${c[1]}"/>`
  )
}
/** Telhado de duas águas, com a cumeeira na direção x. `parede` pinta o triângulo da ponta. */
export const telhado = (x: number, y: number, z: number, w: number, p: number, h: number, c: Cor, parede = c[2]) => {
  const o = 1.4
  const m = y + p / 2
  return (
    pol([[x - o, y - o, z], [x + w + o, y - o, z], [x + w + o, m, z + h], [x - o, m, z + h]], c[1]) +
    pol([[x + w, y, z], [x + w, y + p, z], [x + w, m, z + h - 0.6]], parede) +
    pol([[x - o, y + p + o, z], [x + w + o, y + p + o, z], [x + w + o, m, z + h], [x - o, m, z + h]], c[0]) +
    lin([[x + w + o, y + p + o, z], [x + w + o, m, z + h], [x + w + o, y - o, z]], c[2], 1)
  )
}

/** Um desenho plano (y para baixo, 0 0 no ponto) deitado sobre uma face. */
const plano = (m: string) => (x: number, y: number, z: number, svg: string) => {
  const [a, b] = naTela([x, y, z])
  return `<g transform="matrix(${m} ${a} ${b})">${svg}</g>`
}
export const naEsq = plano('.866 .5 0 1')
export const naDir = plano('.866 -.5 0 1')
export const noTampo = plano('.866 .5 -.866 .5')
/** Uma figura em pé, com espessura: o mesmo desenho empilhado, escuro atrás e claro na frente. */
export const placa = (x: number, y: number, z: number, esp: number, desenho: (cor: string) => string, c: Cor) => {
  let s = ''
  for (let i = 0; i < esp; i += 0.8) s += naEsq(x, y + i, z, desenho(c[2]))
  return s + naEsq(x, y + esp, z, desenho(c[0]))
}

export const gente = (x: number, y: number, z: number, roupa: Cor, pele: string, k = 1) => cil(x, y, z, 3.5 * k, 9 * k, roupa, 1.9 * k) + bola(x, y, z + 11.4 * k, 2.8 * k, pele)
export const arvore = (x: number, y: number, z: number, k = 1) => cil(x, y, z, 1.2 * k, 5 * k, C.madeira) + bola(x, y, z + 9.5 * k, 5.6 * k, C.folha)
export const predio = (x: number, y: number, w: number, p: number, h: number, c: Cor, janela = '#fff6d6') => {
  let s = caixa(x, y, 0, w, p, h, c)
  for (let z = 3; z + 3 < h; z += 5) {
    for (let i = 2; i + 2 < w; i += 3.6) s += e(x + i, z, 2, 2.6, y + p, janela)
    for (let i = 2; i + 2 < p; i += 3.6) s += d(y + i, z, 2, 2.6, x + w, janela)
  }
  return s
}
export const pilha = (x: number, y: number, quantas: number, r = 5, h = 2) => {
  let s = ''
  for (let i = 0; i < quantas; i++) s += cil(x, y, i * h, r, h - 0.35, C.ouro)
  const [cx, cy] = naTela([x, y, quantas * h - 0.35])
  return s + `<ellipse cx="${cx}" cy="${cy}" rx="${n(r * 0.8)}" ry="${n(r * 0.46)}" fill="none" stroke="${C.ouro[2]}" stroke-width=".8"/>`
}
export const laje = (w = 40, p = 40, h = 6) => caixa(0, 0, -h, w, p, h, C.laje)
