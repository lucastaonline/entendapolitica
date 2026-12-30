import { arvore, C, caixa, cil, d, domo, e, gente, lin, naDir, naEsq, PELE, pol, t } from './iso'

// Os prédios dos três poderes, para o começo do site. Mesmo chão de 40 × 40 da cidade.
const N = '#1c335a'
const bandeira = (x: number, y: number, z: number, alto: number) => lin([[x, y, z], [x, y, z + alto]], C.cinza[2], 1.4) + pol([[x, y, z + alto], [x + 9, y, z + alto], [x + 9, y, z + alto - 6], [x, y, z + alto - 6]], C.folha[0]) + pol([[x + 1.2, y, z + alto - 3], [x + 4.5, y, z + alto - 0.9], [x + 7.8, y, z + alto - 3], [x + 4.5, y, z + alto - 5.1]], C.ouro[0])
const balanca = (k = 1) => `<g transform="scale(${k})" fill="none" stroke="${N}" stroke-width="1.300" stroke-linecap="round"><path d="M0-6V5M-3 5h6M-6-4h12"/><path d="M-8.500 0L-6-4l2.500 4zM3.500 0L6-4l2.500 4z" fill="#fbd564" stroke-width=".9" stroke-linejoin="round"/></g>`

/** Palácio do Planalto: vidro, laje larga e as colunas em curva. */
export const palacioPlanalto = () => {
  let s = caixa(2, 5, 0, 36, 24, 2.4, C.branco) + caixa(6, 8, 2.4, 28, 16, 14, C.vidro)
  for (let i = 1; i < 7; i++) s += e(6 + i * 4, 2.4, 0.6, 14, 24.1, '#5b86c4')
  for (let i = 1; i < 4; i++) s += d(8 + i * 4, 2.4, 0.6, 14, 34.1, '#3c659f')
  s += caixa(1, 3, 16.4, 38, 26, 2.4, C.branco)
  for (const x of [4, 12.5, 26, 34.5]) s += naEsq(x, 29, 2.4, '<path d="M-1 0C-1-6 4-10 4-14h1.800C6-9 1-5.500 1 0z" fill="#fff" stroke="#bccbe2" stroke-width=".6"/>')
  return s + pol([[16, 29, 2.4], [23, 29, 2.4], [25, 38, 0], [15, 38, 0]], '#fff') + bandeira(5, 34, 0, 25)
}
/** Congresso: as duas torres, a cúpula do Senado e a cúpula virada da Câmara. */
export const congresso = () =>
  caixa(16, 2, 0, 4, 8, 42, C.branco) + caixa(21.5, 2, 0, 4, 8, 42, C.branco) + e(16.6, 2, 2.8, 38, 10.1, C.vidro[1]) + e(22.1, 2, 2.8, 38, 10.1, C.vidro[1]) +
  caixa(1, 14, 0, 38, 20, 8, C.branco) + e(3, 2, 34, 4, 34.1, C.vidro[1]) + d(16, 2, 16, 4, 39.1, C.vidro[2]) +
  domo(10, 24, 8, 6, 7, C.branco) + cil(28, 24, 8, 4, 6.5, C.branco, 8.5) + gente(12, 38, 0, C.azul, PELE[1], 0.75) + gente(18, 38, 0, C.lilas, PELE[4], 0.75)

/** Tribunal: colunas e a balança. */
export const tribunal = () => {
  let s = caixa(3, 4, 0, 34, 28, 3, C.branco) + caixa(7, 7, 3, 26, 17, 17, C.areia) + e(17, 3, 6, 10, 24.1, N)
  for (const y of [10, 15.5]) s += d(y, 6, 3, 9, 33.1, C.vidro[2])
  s += caixa(4, 5, 20, 32, 25, 2.4, C.branco)
  for (const x of [7, 14, 26, 33]) s += cil(x, 28, 3, 1.5, 17, C.branco)
  s += caixa(8, 27, 22.4, 24, 3, 14, C.branco) + naEsq(20, 30.1, 29.5, balanca(0.95))
  return s + caixa(13, 32, 0, 14, 4, 1.5, C.branco)
}
/** STF: a laje, as colunas dos lados e a estátua da Justiça sentada na frente. */
export const stf = () => {
  let s = caixa(3, 4, 0, 34, 24, 3, C.branco) + caixa(8, 8, 3, 24, 15, 15, C.vidro)
  for (let i = 1; i < 6; i++) s += e(8 + i * 4, 3, 0.6, 15, 23.1, '#5b86c4')
  s += caixa(2, 3, 18, 36, 26, 2.6, C.branco)
  for (const y of [8, 15, 22]) s += naDir(37, y, 3, '<path d="M-1 0C-1-6-4-10-4-15h1.800C-2-10 1-6 1 0z" fill="#fff" stroke="#bccbe2" stroke-width=".6"/>')
  for (const x of [6, 33]) s += naEsq(x, 28, 3, '<path d="M-1 0C-1-6 3-10 3-15h1.800C5-10 1-6 1 0z" fill="#fff" stroke="#bccbe2" stroke-width=".6"/>')
  s += caixa(8, 26, 20.6, 24, 3, 14, C.branco) + naEsq(20, 29.1, 27.6, balanca(0.95))
  return s + caixa(16, 32, 0, 6, 5, 5, C.cinza) + gente(19, 35, 4, C.cinza, '#d5dbe5', 0.95)
}
/** Palácio do governo do estado: dois andares de janelas e a bandeira. */
export const palacioEstado = () => {
  let s = caixa(3, 6, 0, 34, 24, 2, C.branco) + caixa(6, 8, 2, 28, 18, 19, C.lilas)
  for (const z of [4.5, 13]) { for (const x of [8.5, 13.5, 23.5, 28.5]) s += e(x, z, 3, 5.5, 26.1, '#fff'); for (const y of [10.5, 15, 19.5]) s += d(y, z, 2.6, 5.5, 34.1, '#dfe6f1') }
  s += e(18, 2, 4.4, 8.5, 26.1, N) + caixa(4.5, 6.5, 21, 31, 21, 2, C.branco) + caixa(15, 25, 11, 11, 4, 1.4, C.branco)
  return s + bandeira(20, 16, 23, 18) + arvore(6, 35, 0, 0.7) + arvore(35, 34, 0, 0.7)
}
/** Quem vota, em volta da urna. */
export const votantes = () => {
  let s = t(1, 1, 38, 38, 0.1, C.areia[0])
  for (const [x, y, k] of [[8, 8, 0], [19, 6, 1], [30, 8, 2], [7, 19, 3], [18, 17, 4], [30, 18, 5], [8, 30, 1], [18, 29, 5]]) s += gente(x, y, 0, [C.azul, C.tijolo, C.folha, C.lilas, C.ouro, C.marinho][k], PELE[(k * 3 + x) % 5], k === 4 ? 0.72 : 0.95)
  return s + caixa(26, 26, 0, 11, 10, 9, C.branco) + pol([[27, 36, 9], [36, 36, 9], [36, 29, 11.5], [27, 29, 11.5]], '#dfe6f1') + e(27.5, 2.5, 5, 4.6, 36.1, C.azul[0]) + [0, 1].map((i) => e(33.8, 2.8 + i * 2.2, 2.2, 1.3, 36.1, C.grafite[0])).join('')
}

/** As duas casas do Congresso, cada uma com a sua cúpula: a da Câmara é virada para cima, a do Senado, para baixo. */
const salao = () => caixa(2, 8, 0, 36, 26, 8, C.branco) + e(5, 2, 30, 4, 34.1, C.vidro[1]) + d(11, 2, 20, 4, 38.1, C.vidro[2])
export const casaCamara = () => salao() + cil(20, 21, 8, 5, 9, C.branco, 12)
export const casaSenado = () => salao() + domo(20, 21, 8, 11, 12, C.branco)
/** A lei pronta: a folha com o carimbo dourado. */
export const folhaLei = () => {
  let s = caixa(7, 6, 0, 26, 28, 3, C.branco)
  for (const [y, w] of [[10, 12], [14, 18], [18, 18], [22, 11]]) s += t(11, y, w, 1.5, 3, '#7f95b8')
  return s + cil(27, 28, 3, 3.6, 1.4, C.ouro)
}
/** A cadeira que ainda não tem ninguém. */
export const cadeira = (c = C.azul) => caixa(13, 12, 0, 14, 14, 9, c) + caixa(13, 12, 9, 14, 3.5, 17, c) + caixa(13, 15.5, 9, 3, 10.5, 5, c) + caixa(24, 15.5, 9, 3, 10.5, 5, c)
/** A Constituição: um livro grosso de capa azul. */
export const constituicaoLivro = () => {
  let s = caixa(7, 6, 0, 26, 28, 1.6, C.marinho) + caixa(8, 7, 1.6, 24, 26, 7, C.branco)
  for (const z of [3, 4.6, 6.2]) s += e(8, z, 24, 0.5, 33.1, '#a9bcd8') + d(7, z, 26, 0.5, 32.1, '#8fa5c6')
  return s + caixa(7, 6, 8.6, 26, 28, 1.6, C.marinho) + t(12, 12, 16, 2, 10.2, '#ffd84d') + t(14, 16, 12, 2, 10.2, '#ffd84d')
}
/** A sabatina: quem foi indicado, de um lado da mesa; os senadores, do outro. */
export const sabatina = () => {
  let s = ''
  for (const [i, x] of [7, 16, 25, 34].entries()) s += gente(x, 7, 0, [C.marinho, C.lilas, C.folha, C.azul][i], PELE[(i * 2) % 5], 0.9)
  s += caixa(3, 12, 0, 34, 7, 8, C.madeira)
  for (const x of [7, 16, 25, 34]) s += t(x - 2, 14, 4, 3, 8, '#fff')
  return s + caixa(15, 30, 0, 9, 4, 6, C.madeira) + gente(19.5, 27, 0, C.ouro, PELE[3], 1)
}
/** A nomeação publicada: a folha assinada. */
export const nomeacao = () => {
  let s = caixa(7, 6, 0, 26, 28, 2, C.branco) + t(11, 9, 18, 3, 2, C.marinho[0])
  for (const [y, w] of [[15, 18], [18.5, 18], [22, 12]]) s += t(11, y, w, 1.4, 2, '#7f95b8')
  return s + lin([[15, 29, 2], [18, 26.5, 2], [20, 30, 2], [23, 27, 2], [28, 28.5, 2]], C.azul[2], 1.4)
}
