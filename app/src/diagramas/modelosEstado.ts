import { arvore, C, caixa, cil, d, e, gente, lin, naEsq, noTampo, PELE, t, telhado } from './iso'

// As partes do estado, no mesmo chão de 40 × 40 dos outros blocos.
const N = '#1c335a'
const B = '#ffffff'
const roda = (x: number, y: number, z: number, r: number) => naEsq(x, y, z, `<circle r="${r}" fill="#2f3743"/><circle r="${r * 0.5}" fill="#c3ccd8"/>`)
const cruz = (k: number, cor: string) => `<path transform="scale(${k})" d="M-1.500-4h3v2.500h2.500v3h-2.500V4h-3V1.500H-4v-3h2.500z" fill="${cor}"/>`

/** Escola de ensino médio: dois andares, quadra de esportes e estudantes. */
export const escolaMedia = () => {
  let s = caixa(3, 4, 0, 34, 13, 20, C.areia)
  for (const z of [3, 12]) { for (const x of [6, 11.5, 25, 30.5]) s += e(x, z, 3.8, 5, 17.1, C.azul[1]); for (const y of [6, 11]) s += d(y, z, 3.6, 5, 37.1, C.azul[2]) }
  s += e(17.5, 0, 5.5, 8, 17.1, N) + caixa(2, 3, 20, 36, 15, 2, C.azul) + e(16, 12.4, 8.5, 4.2, 17.2, B)
  s += t(3, 21, 24, 16, 0.2, C.tijolo[0]) + lin([[3.8, 21.8, 0.3], [26.2, 21.8, 0.3], [26.2, 36.2, 0.3], [3.8, 36.2, 0.3], [3.8, 21.8, 0.3]], B, 0.8) + lin([[15, 21.8, 0.3], [15, 36.2, 0.3]], B, 0.8)
  s += lin([[5, 29, 0], [5, 29, 11]], C.cinza[2], 1.2) + caixa(5, 26, 10, 0.8, 6, 5, C.branco) + noTampo(8, 29, 10.8, '<circle r="2.200" fill="none" stroke="#d9822b" stroke-width="0.900"/>')
  return s + gente(18, 27, 0, C.azul, PELE[2], 0.8) + gente(22, 33, 0, C.folha, PELE[4], 0.8) + gente(33, 29, 0, C.lilas, PELE[0], 0.85)
}

/** Hospital: prédio alto com a cruz, pista de helicóptero em cima e ambulância na porta. */
export const hospital = () => {
  let s = caixa(4, 4, 0, 22, 18, 30, C.branco)
  for (const z of [12, 20]) { for (const x of [6.5, 12.8, 19]) s += e(x, z, 4.4, 5, 22.1, C.vidro[1]) }
  s += noTampo(15, 13, 30.2, '<circle r="7" fill="#3c659f"/><path d="M-2.600-3.600v7.200M2.600-3.600v7.200M-2.600 0h5.200" stroke="#fff" stroke-width="1.500" fill="none"/>')
  s += caixa(26, 6, 0, 11, 16, 17, C.areia)
  for (const z of [4, 10.5]) for (const y of [8, 14]) s += d(y, z, 4.6, 4, 37.1, C.vidro[2])
  s += e(12, 0, 7, 8.5, 22.1, N) + caixa(9, 22, 9, 13, 4, 1.4, C.azul) + caixa(27.5, 20.4, 8.5, 8, 2, 8, C.branco) + naEsq(31.5, 22.5, 12.5, cruz(0.85, '#3c659f'))
  s += caixa(8, 28, 2.4, 14, 8, 8, C.branco) + caixa(22, 28, 2.4, 5.5, 8, 5.4, C.branco) + e(22.6, 4.6, 3.4, 2.6, 36.1, C.vidro[1]) + d(29, 4.6, 6, 2.8, 27.6, C.vidro[2]) + naEsq(14.5, 36.1, 6.6, cruz(0.62, '#b8573f')) + caixa(18.500, 30.5, 10.4, 2, 3, 1.2, C.azul)
  return s + roda(12, 36.2, 2.4, 2.4) + roda(23.500, 36.2, 2.4, 2.4) + gente(34, 31, 0, C.branco, PELE[3], 0.85)
}

/** Bombeiros: garagem com dois portões e o caminhão com a escada na frente. */
export const bombeiros = () => {
  let s = caixa(3, 3, 0, 26, 14, 16, C.tijolo) + e(5.5, 0, 9, 11, 17.1, B) + e(17.5, 0, 9, 11, 17.1, B)
  for (const z of [3.6, 7.2]) for (const x of [5.5, 17.5]) s += e(x, z, 9, 0.6, 17.2, C.cinza[1])
  s += caixa(2, 2, 16, 28, 16, 2, C.branco) + caixa(30, 6, 0, 7, 8, 27, C.tijolo) + d(8, 18, 4, 5, 37.1, N) + e(31.7, 18, 3.6, 5, 14.1, N) + telhado(29.500, 5.5, 27, 8, 9, 4.5, C.marinho, C.tijolo[2])
  s += caixa(4, 24, 3, 22, 9, 8, C.tijolo) + e(6, 4.6, 5.4, 4, 33.1, C.cinza[0]) + e(12.6, 4.6, 5.4, 4, 33.1, C.cinza[0]) + caixa(26, 24, 3, 7, 9, 9.5, C.tijolo) + e(27.4, 7, 4, 4, 33.1, C.vidro[1]) + d(25.2, 7, 6.6, 4, 33.1, C.vidro[2]) + e(4, 3.4, 29, 0.9, 33.1, B)
  s += lin([[5, 27, 12.2], [31, 27, 15.2]], C.cinza[0], 1.1) + lin([[5, 30, 12.2], [31, 30, 15.2]], C.cinza[0], 1.1)
  for (let i = 0; i < 7; i++) s += lin([[7 + i * 3.8, 27, 12.4 + i * 0.44], [7 + i * 3.8, 30, 12.4 + i * 0.44]], C.cinza[0], 0.9)
  return s + roda(9.5, 33.2, 3, 3) + roda(28.500, 33.2, 3, 3)
}

/** Estrada estadual: duas pistas, placa azul e um caminhão. */
export const estrada = () => {
  let s = t(0, 0, 40, 40, 0.05, C.folha[0]) + t(0, 9, 40, 24, 0.1, C.grafite[0]) + t(0, 20.4, 40, 0.8, 0.2, C.ouro[0]) + t(0, 21.8, 40, 0.8, 0.2, C.ouro[0]) + t(0, 10, 40, 0.8, 0.2, B) + t(0, 31.2, 40, 0.8, 0.2, B)
  s += arvore(6, 4, 0, 0.8) + cil(24, 5, 0, 0.7, 14, C.cinza) + cil(35, 5, 0, 0.7, 14, C.cinza) + caixa(22, 4.6, 13, 15, 1.4, 9, C.azul) + naEsq(26.8, 6.1, 17.5, '<path d="M0 2.800v-5.600M-2.200-0.800L0-3.200l2.200 2.400" stroke="#fff" stroke-width="1.200" fill="none"/>') + e(30, 18.4, 5, 1.2, 6.1, B) + e(30, 15.6, 3.6, 1.2, 6.1, B)
  s += caixa(26, 12, 2, 7, 6, 3.4, C.lilas) + caixa(27, 12.5, 5.4, 4.6, 5, 2.4, C.vidro) + roda(28, 18.1, 2, 1.6) + roda(31.6, 18.1, 2, 1.6)
  s += caixa(3, 24, 3, 19, 7, 11, C.branco) + e(5, 7, 15, 2.4, 31.1, C.azul[1]) + caixa(23, 24, 3, 6, 7, 8, C.azul) + e(24.4, 6.6, 3.4, 3, 31.1, C.vidro[1]) + d(25, 6.6, 5, 3, 29.1, C.vidro[2])
  return s + roda(7.5, 31.2, 3, 2.7) + roda(17.500, 31.2, 3, 2.7) + roda(26, 31.2, 3, 2.7)
}

/** As cidades: casinhas em volta de uma torre. */
export const cidades = () => {
  const casa = (x: number, y: number, cor = C.branco) => caixa(x, y, 0, 10, 8, 6.5, cor) + e(x + 1.6, 0, 2.6, 4.2, y + 8.1, N) + e(x + 5.8, 2, 2.6, 2.4, y + 8.1, C.vidro[1]) + d(y + 2.6, 2, 2.6, 2.4, x + 10.1, C.vidro[2]) + telhado(x, y, 6.5, 10, 8, 4.5, C.tijolo, cor[2])
  return casa(3, 3) + casa(15, 2, C.areia) + casa(27, 4) + arvore(6, 16, 0, 0.75) + caixa(17, 15, 0, 7, 7, 19, C.areia) + naEsq(20.5, 22.1, 14.5, '<circle r="2.300" fill="#fff"/><path d="M0-1.500V0l1 .8" stroke="#1c335a" stroke-width=".7" fill="none"/>') + e(19, 0, 3, 5, 22.1, N) + telhado(16.500, 14.5, 19, 8, 8, 5, C.marinho, C.areia[2]) + casa(28, 17, C.areia) + casa(3, 22) + arvore(20, 30, 0, 0.8) + casa(26, 29)
}
