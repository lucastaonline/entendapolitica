import { arvore, bola, C, caixa, cil, d, e, gente, lin, naDir, naEsq, PELE, pol, t, telhado } from './iso'

// As partes da cidade. Cada uma cabe num chão de 40 × 40, como os blocos dos ministérios.
const N = '#1c335a'
const B = '#ffffff'
const roda = (x: number, y: number, z: number, r: number) => naEsq(x, y, z, `<circle r="${r}" fill="#2f3743"/><circle r="${r * 0.5}" fill="#c3ccd8"/>`)
const asfalto = () => t(0, 9, 40, 24, 0.1, C.grafite[0]) + [2, 12, 22, 32].map((x) => t(x, 30, 6, 1.4, 0.2, B)).join('')
const mastro = (x: number, y: number, z: number, alto: number) => lin([[x, y, z], [x, y, z + alto]], C.cinza[2], 1.4) + pol([[x, y, z + alto], [x + 8, y, z + alto], [x + 8, y, z + alto - 5.5], [x, y, z + alto - 5.5]], C.folha[0])

export const escola = () => caixa(4, 8, 0, 32, 16, 12, C.areia) + [7, 13, 25, 31].map((x) => e(x, 4, 3.4, 4.6, 24.1, C.azul[1])).join('') + [10.5, 17].map((y) => d(y, 4, 3.4, 4.6, 36, C.azul[2])).join('') + telhado(4, 8, 12, 32, 16, 8, C.tijolo, C.areia[2]) + caixa(16, 24, 0, 8, 3, 14, C.branco) + e(18, 0, 4, 8, 27, N) + naEsq(20, 27, 11, '<circle r="2.200" fill="#fff" stroke="#1c335a" stroke-width=".9"/>') + mastro(8, 32, 0, 20) + gente(29, 33, 0, C.azul, PELE[3], 0.7)

/** Prefeitura: colunas na frente, torre com relógio e bandeira. */
export const prefeitura = () => {
  let s = caixa(2, 5, 0, 36, 26, 2, C.branco) + caixa(5, 7, 2, 30, 17, 15, C.areia)
  for (const y of [9.5, 14, 18.5]) s += d(y, 6, 2.6, 7, 35, '#7badd2')
  for (const x of [7.5, 12, 25.5, 30]) s += e(x, 6, 2.8, 7, 24.1, '#a4cdea')
  s += e(17.4, 2, 5.2, 10, 24.1, N)
  s += caixa(4, 6, 17, 32, 20, 2, C.branco)
  s += caixa(15, 11, 19, 10, 9, 13, C.areia) + naEsq(20, 20.1, 26, '<circle r="3.4" fill="#fff" stroke="#1c335a" stroke-width="1.1"/><path d="M0-2.200V0l1.600 1" stroke="#1c335a" stroke-width=".9" fill="none" stroke-linecap="round"/>') + naDir(25.1, 15.5, 26, '<circle r="2.800" fill="#e8eef8" stroke="#1c335a" stroke-width="1"/>')
  s += telhado(15, 11, 32, 10, 9, 6, C.tijolo, C.areia[2]) + mastro(20, 15.5, 37, 12)
  for (const x of [6.5, 14, 26, 33.5]) s += cil(x, 28, 2, 1.4, 14.5, C.branco)
  s += pol([[4, 30, 17], [36, 30, 17], [20, 30, 25]], C.branco[1]) + pol([[36, 30, 17], [36, 26, 17], [20, 26, 25], [20, 30, 25]], C.branco[2]) + caixa(4, 26, 16, 32, 4, 1.6, C.branco)
  return s + caixa(12, 31, 0, 16, 4, 1, C.branco)
}

/** Câmara Municipal: uma sala sem teto, para ver os vereadores sentados em roda. */
export const camara = () => {
  let s = caixa(2, 2, 0, 36, 36, 3, C.branco)
  s += caixa(2, 2, 3, 36, 2.4, 17, C.azul) + caixa(2, 2, 3, 2.4, 36, 17, C.azul)
  s += e(17, 11, 7, 5, 4.5, C.folha[0]) + naEsq(20.5, 4.6, 13.5, '<path d="M-2.400 0L0-1.700 2.400 0 0 1.700z" fill="#fbd564"/>')
  const l: [number, number, number][] = []
  for (const [r, n] of [[25, 7], [16.5, 5]] as const) for (let i = 0; i < n; i++) { const a = Math.PI + ((i + 0.5) / n) * (Math.PI / 2); l.push([34 + r * Math.cos(a), 34 + r * Math.sin(a), l.length]) }
  l.sort((a, b) => a[0] + a[1] - b[0] - b[1])
  for (const [x, y, k] of l) s += gente(x, y, 3, [C.tijolo, C.marinho, C.lilas, C.folha, C.areia][k % 5], PELE[(k * 3) % 5], 0.8)
  return s + caixa(27, 27, 3, 7, 7, 5, C.madeira)
}

export const posto = () => caixa(5, 8, 0, 30, 18, 13, C.branco) + [8, 26].map((x) => e(x, 5, 6, 4.6, 26.1, C.vidro[1])).join('') + [11, 18].map((y) => d(y, 5, 4.6, 4.6, 35, C.vidro[2])).join('') + e(17, 0, 6, 8.5, 26.1, N) + caixa(4, 7, 13, 32, 20, 1.8, C.azul) + caixa(14, 22, 14.8, 12, 3, 10, C.branco) + naEsq(20, 25.1, 19.8, '<path d="M-1.500-4h3v2.500h2.500v3h-2.500V4h-3V1.500H-4v-3h2.500z" fill="#3c659f"/>') + gente(10, 33, 0, C.branco, PELE[2], 0.9) + gente(17, 34, 0, C.lilas, PELE[1], 0.7)

export const praca = () => t(1, 1, 38, 38, 0.1, C.folha[0]) + t(17, 1, 6, 38, 0.2, C.areia[0]) + t(1, 17, 38, 6, 0.2, C.areia[0]) + arvore(9, 8, 0, 1.1) + arvore(31, 9, 0, 1) + cil(20, 20, 0, 6.4, 2, C.branco) + cil(20, 20, 2, 5, 0.3, C.agua) + cil(20, 20, 2, 1, 5, C.branco) + bola(20, 20, 8, 1.8, C.agua[0]) + arvore(8, 31, 0, 0.95) + caixa(27, 29, 2, 9, 3, 1, C.madeira) + caixa(28, 30, 0, 1.4, 1.4, 2, C.madeira) + caixa(33.5, 30, 0, 1.4, 1.4, 2, C.madeira) + gente(31, 36, 0, C.tijolo, PELE[4], 0.7)

export const onibus = () => asfalto() + caixa(2, 11, 4, 36, 13, 16, C.azul) + [4, 10.4, 16.8, 23.2].map((x) => e(x, 11, 5.4, 6, 24.1, C.vidro[0])).join('') + e(30, 5, 5.5, 12, 24.1, C.vidro[1]) + e(2, 7.5, 28, 1.6, 24.1, B) + d(12.5, 11, 10, 6.5, 38, C.vidro[1]) + d(13, 18, 9, 1.4, 38, C.ouro[0]) + [9, 30].map((x) => roda(x, 24.3, 4, 3.9)).join('') + gente(8, 36, 0, C.tijolo, PELE[0], 0.85) + gente(15, 36.5, 0, C.lilas, PELE[4], 0.85)

export const lixo = () => asfalto() + caixa(3, 11, 4, 22, 13, 15, C.folha) + e(6, 8, 6, 7, 24.1, C.folha[2]) + e(14, 8, 6, 7, 24.1, C.folha[2]) + caixa(26, 11, 4, 10, 13, 12, C.branco) + d(13, 9, 9, 5.5, 36, C.vidro[1]) + e(28.5, 9.5, 5, 4.5, 24.1, C.vidro[1]) + [8, 14, 31].map((x) => roda(x, 24.3, 4, 3.9)).join('') + bola(24, 36, 2, 2.6, C.grafite) + bola(29, 35, 2, 2.6, C.grafite) + bola(27, 37, 5, 2.3, C.grafite) + gente(17, 36, 0, C.ouro, PELE[2], 0.9)

const poste = (x: number, y: number) => lin([[x, y, 0], [x, y, 25], [x + 7, y, 25]], C.cinza[2], 1.7) + naEsq(x + 7, y, 25, '<circle cy="3" r="6.500" fill="#fbd564" fill-opacity=".28"/><circle cy="1.600" r="2.500" fill="#fde9a4"/>')
export const rua = () => asfalto() + poste(6, 6) + poste(26, 6) + [11, 15, 19, 23, 27].map((y) => t(14, y, 9, 2.2, 0.3, B)).join('') + gente(18.5, 21, 0, C.tijolo, PELE[3], 0.9) + t(30, 17, 5, 4, 0.3, C.grafite[2]) + caixa(28, 35, 0, 1.4, 1.4, 6, C.tijolo) + caixa(36, 35, 0, 1.4, 1.4, 6, C.tijolo) + caixa(27, 35, 4, 12, 1.4, 3, C.ouro)

export const policia = () => caixa(6, 4, 0, 28, 15, 15, C.cinza) + [9, 24].map((x) => e(x, 6, 7, 5, 19.1, C.vidro[1])).join('') + [7, 12.5].map((y) => d(y, 6, 3.6, 5, 34, C.vidro[2])).join('') + caixa(5, 3, 15, 30, 17, 1.8, C.grafite) + naEsq(20, 19.2, 8, '<path d="M0-6.500l5 1.800v4c0 3.600-2.300 5.800-5 7-2.700-1.200-5-3.400-5-7v-4z" fill="#1c335a"/><path d="M0-3.400l1 2.100 2.300.3-1.700 1.600.4 2.300L0 1.800l-2 1.100.4-2.300-1.700-1.600 2.300-.3z" fill="#fff"/>') + caixa(6, 25, 2.6, 26, 9, 5, C.branco) + caixa(12, 26, 7.6, 12, 7, 4.6, C.vidro) + e(6, 4.2, 26, 1.7, 34.1, N) + caixa(16, 28, 12.2, 5, 3, 1.4, C.tijolo) + [11.5, 26.5].map((x) => roda(x, 34.3, 2.8, 3)).join('')

/** Uma ilha com a água em volta (Fernando de Noronha). */
export const ilha = () => t(0, 0, 40, 40, 0.1, C.agua[0]) + [[3, 5], [28, 4], [4, 35], [27, 36]].map(([x, y]) => lin([[x, y, 0.2], [x + 3, y + 1.2, 0.2], [x + 6, y, 0.2]], B, 1.1)).join('') + cil(20, 21, 0, 13, 1.6, C.areia) + cil(20, 20, 1.6, 9.5, 2, C.folha) + cil(17, 16, 3.4, 4.4, 17, C.terra, 1.7) + arvore(26, 20, 3.4, 0.75) + arvore(21, 26, 3, 0.7)
/** Dois eleitos juntos, na mesma chapa: prefeito e vice. */
export const chapa = () => caixa(6, 11, 0, 28, 20, 4, C.madeira) + gente(14, 20, 4, C.azul, PELE[1], 1.7) + gente(26, 22, 4, C.lilas, PELE[3], 1.7)
