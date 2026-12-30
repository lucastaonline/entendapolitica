import { C, caixa, cil, cone, e, gente, lin, naEsq, noTampo, PELE, placa, t, type Cor } from '@/diagramas/iso'

// Desenhos das páginas "Nossas regras" e "De onde vêm os dados". Mesmo chão de 40 × 40 dos outros modelos.
const N = '#1c335a'
const letra = (s: string, k: number, cor = N) => `<text text-anchor="middle" font-size="${k}" font-weight="800" fill="${cor}" font-family="inherit">${s}</text>`
const folha = (x: number, y: number, z: number, w: number, p: number, extra = '') => {
  let s = caixa(x, y, z, w, p, 1.4, C.branco)
  for (let i = 3; i < p - 3; i += 3.6) s += t(x + 2.5, y + i, w - (i > p - 8 ? 9 : 5), 1.2, z + 1.4, '#7f95b8')
  return s + extra
}

/** Pessoas diferentes, uma régua só. */
export const regua = () => {
  let s = caixa(3, 6, 0, 34, 2.5, 26, C.ouro)
  for (let i = 0; i < 6; i++) s += e(3, 3 + i * 4, i % 2 ? 5 : 9, 0.9, 8.55, N)
  return s + gente(12, 21, 0, C.azul, PELE[0], 1.15) + gente(23, 21, 0, C.tijolo, PELE[1], 1.15) + gente(34, 21, 0, C.lilas, PELE[3], 1.15)
}
/** De A a Z: três blocos na ordem do alfabeto. */
export const alfabeto = () => {
  const bloco = (x: number, y: number, z: number, l: string, c: Cor) => caixa(x, y, z, 13, 13, 13, c) + naEsq(x + 6.5, y + 13.1, z + 3, letra(l, 10, '#fff'))
  return bloco(0, 13, 0, 'A', C.azul) + bloco(13.5, 13, 0, 'B', C.azul) + bloco(27, 13, 0, 'C', C.azul)
}
/** Barras de tamanhos diferentes, todas da mesma cor. */
export const mesmaCor = () => [14, 24, 8, 18].map((h, i) => caixa(3 + i * 9, 14, 0, 7, 12, h, C.cinza)).join('')
/** Quem escreveu fica com a folha e a caneta; os outros, atrás. */
export const quemEscreveu = () =>
  gente(9, 8, 0, C.cinza, PELE[1], 0.8) + gente(20, 6, 0, C.cinza, PELE[2], 0.8) + gente(31, 8, 0, C.cinza, PELE[4], 0.8) +
  gente(12, 23, 0, C.azul, PELE[0], 1.2) + folha(18, 19, 0, 19, 18) + lin([[23, 25, 1.4], [30, 20, 10]], C.ouro[1], 2.4)
/** Quem assinou junto: duas pessoas, a mesma folha. */
export const assinouJunto = () =>
  gente(9, 14, 0, C.azul, PELE[3], 1.15) + gente(30, 7, 0, C.folha, PELE[0], 1.15) + folha(12, 16, 0, 22, 20) + lin([[16, 24, 1.4], [10, 24, 9]], C.ouro[1], 2) + lin([[29, 20, 1.4], [30, 13, 9]], C.ouro[1], 2)
/** Só apoio: uma lista comprida de assinaturas. */
export const listaDeApoio = () => {
  let s = ''
  for (let i = 0; i < 8; i++) s += gente(4 + (i % 4) * 10.5, 4 + (i >> 2) * 8, 0, C.cinza, PELE[(i * 3) % 5], 0.62)
  s += caixa(5, 21, 0, 30, 17, 1.4, C.branco)
  for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) s += lin([[8 + j * 14, 24 + i * 3.6, 1.5], [11 + j * 14, 23 + i * 3.6, 1.5], [13 + j * 14, 25 + i * 3.6, 1.5], [18 + j * 14, 24 + i * 3.6, 1.5]], '#5b86c4', 0.9)
  return s
}
/** Um número com a explicação do lado. */
export const numeroExplicado = () => caixa(3, 6, 0, 9, 9, 22, C.azul) + caixa(3, 19, 0, 9, 9, 12, C.azul) + folha(17, 5, 0, 20, 29)

/** Uma etapa vencida, outra pela frente. */
export const outraEtapa = () => {
  const placaDe = (x: number, c: Cor) => caixa(x, 12, 0, 12, 18, 2, c)
  return placaDe(0, C.azul) + placaDe(14, C.ouro) + placaDe(28, C.cinza) + folha(15, 14, 7, 10, 14)
}
/** Duas propostas que andam juntas. */
export const duasJuntas = () => folha(2, 8, 0, 17, 24) + folha(21, 8, 0, 17, 24) + lin([[17, 20, 2], [23, 20, 2]], C.ouro[1], 3)
/** O tempo acabou: a areia toda embaixo. */
export const ampulheta = () =>
  cil(20, 20, 0, 10, 3, C.madeira) + cone(20, 20, 3, 8, 12, C.vidro, 1.6) + cone(20, 20, 3, 7.4, 7, C.ouro, 1) + cone(20, 20, 15, 1.6, 12, C.vidro, 8) + cil(20, 20, 27, 10, 3, C.madeira)
/** Quem apresentou leva a folha embora. */
export const levouEmbora = () => t(3, 12, 17, 22, 0.1, C.areia[1]) + gente(29, 17, 0, C.azul, PELE[1], 1.3) + placa(21, 25, 1, 1.2, (c) => `<path d="M-6-13H7V3H-6z" fill="${c}"/><path d="M-3.500-9h8M-3.500-5.500h8M-3.500-2h5" stroke="#7f95b8" stroke-width="1.2"/>`, C.branco)
export const semClasse = () => caixa(8, 6, 0, 24, 28, 2, C.branco) + noTampo(20, 25.5, 2.1, letra('?', 18, '#7f95b8'))
/** Um retrato na moldura. */
export const retrato = () =>
  placa(20, 18, 2, 3, (c) => `<path d="M-14-30H14V2H-14z" fill="${c}"/>`, C.madeira) +
  naEsq(20, 21.2, 2, `<path d="M-11-27H11V-1H-11z" fill="#cfe6f7"/><circle cy="-17" r="5" fill="${PELE[3]}"/><path d="M-8.500-1c0-14 17-14 17 0z" fill="${C.azul[1]}"/>`)
/** O programa que lê os arquivos: uma tela com as linhas do que mudou. */
export const programa = () =>
  caixa(6, 14, 0, 28, 14, 2, C.grafite) + caixa(17, 18, 2, 6, 4, 5, C.grafite) + placa(20, 18, 6, 3, (c) => `<path d="M-17-24H17V0H-17z" fill="${c}"/>`, C.grafite) +
  naEsq(20, 21.2, 6, `<path d="M-15-22H15V-2H-15z" fill="#12294f"/><path d="M-12-18h14M-12-14h20M-12-10h11M-12-6h17" stroke="#9ad4ec" stroke-width="1.7"/><path d="M6-10h6" stroke="#fbd564" stroke-width="1.7"/>`)
/** O site, com a pessoa olhando. */
export const siteEPessoa = () =>
  placa(22, 12, 0, 3, (c) => `<path d="M-9-34H11V0H-9z" fill="${c}"/>`, C.grafite) +
  naEsq(22, 15.2, 0, `<path d="M-7-31H9V-3H-7z" fill="#f3f7fd"/><path d="M-7-31H9v7H-7z" fill="${N}"/><circle cx="-3" cy="-19" r="2.400" fill="${PELE[3]}"/><circle cx="-3" cy="-11" r="2.400" fill="${PELE[0]}"/><path d="M1-19h6M1-11h6" stroke="#7f95b8" stroke-width="1.6"/>`) +
  gente(24, 31, 0, C.tijolo, PELE[1], 1.15)
