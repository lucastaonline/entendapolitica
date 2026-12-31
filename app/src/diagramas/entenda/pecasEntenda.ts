import { arvore, bola, C, caixa, cil, cone, d, e, gente, lin, naEsq, naTela, noTampo, PELE, pilha, placa, pol, t, type Cor } from '../iso'
import { casaSenado, congresso, palacioPlanalto, tribunal } from '../modelosPoderes'
import { escola } from '../modelosCidade'

// Desenhos só da página Entenda. Mesmo chão de 40 × 40 dos outros modelos.
const N = '#1c335a'
const ROUPAS: Cor[] = [C.azul, C.tijolo, C.folha, C.lilas, C.marinho, C.madeira]
const pessoa = (x: number, y: number, z: number, i: number, k = 1) => gente(x, y, z, ROUPAS[i % 6], PELE[(i * 3 + 1) % 5], k)
/** Um modelo inteiro em tamanho menor, com o canto do chão em x, y, z. */
export const mini = (svg: string, x: number, y: number, z: number, k: number) => {
  const [a, b] = naTela([x, y, z])
  return `<g transform="translate(${a} ${b}) scale(${k})">${svg}</g>`
}

/** Gente em volta da mesa, com o combinado em cima. */
export const roda = () => {
  let s = t(1, 1, 38, 38, 0.1, C.areia[0])
  for (const [x, y, i] of [[9, 9, 0], [20, 5, 1], [5, 20, 2], [31, 9, 3]]) s += pessoa(x, y, 0, i)
  s += cil(20, 20, 0, 3, 7, C.madeira) + cil(20, 20, 7, 10.5, 1.8, C.madeira) + t(14, 15, 11, 11, 8.9, '#fff')
  for (const [y, w] of [[17, 7], [19.5, 8], [22, 5]]) s += t(16, y, w, 0.9, 9, '#7f95b8')
  for (const [x, y, i] of [[9, 31, 4], [35, 20, 5], [20, 35, 2], [32, 32, 0]]) s += pessoa(x, y, 0, i)
  return s
}
/** A praça: três prédios, cada um no seu canto. */
export const tresPoderes = () =>
  t(1, 1, 38, 38, 0.1, C.areia[0]) + mini(congresso(), 1, 1, 0, 0.5) + mini(palacioPlanalto(), 20, 3, 0, 0.48) + mini(tribunal(), 3, 20, 0, 0.48) +
  lin([[30, 30, 0], [30, 30, 21]], C.cinza[2], 1.2) + pol([[30, 30, 21], [38, 30, 21], [38, 30, 15.5], [30, 30, 15.5]], C.folha[0]) + pol([[31.2, 30, 18.2], [34, 30, 20.2], [36.8, 30, 18.2], [34, 30, 16.3]], C.ouro[0]) +
  pessoa(24, 33, 0, 0, 0.55) + pessoa(34, 25, 0, 3, 0.55)
/** O prédio de três andares: cidade embaixo, estado no meio, país em cima. */
export const andares = (alto = 15) => {
  let s = ''
  const recheio = [
    () => mini(escola(), 6, 6, 0, 0.62),
    () => caixa(9, 9, 0, 22, 14, 3, C.lilas) + caixa(12, 11, 3, 16, 10, 7, C.lilas) + [14, 18.4, 22.8].map((x) => e(x, 4.5, 2.4, 4, 21.1, '#fff')).join('') + pessoa(16, 30, 0, 0, 0.6) + pessoa(28, 29, 0, 5, 0.6),
    () => mini(congresso(), 5, 5, 0, 0.62),
  ]
  for (let i = 0; i < 3; i++) {
    const z = i * alto
    s += caixa(3, 3, z, 34, 34, 2, C.branco)
    if (i < 2) s += pol([[3, 3, z + 2], [37, 3, z + 2], [37, 3, z + alto], [3, 3, z + alto]], '#c9d7ea') + pol([[3, 3, z + 2], [3, 37, z + 2], [3, 37, z + alto], [3, 3, z + alto]], '#e6edf8')
    s += mini(recheio[i](), 0, 0, z + 2, 1)
    if (i < 2) for (const [x, y] of [[36, 4], [4, 36], [36, 36]]) s += lin([[x, y, z + 2], [x, y, z + alto]], '#8ea6c8', 1.8)
  }
  return s
}
/** Cada pessoa no seu púlpito: cada cargo tem a sua tarefa. */
export const pulpitos = () => {
  let s = t(1, 1, 38, 38, 0.1, C.areia[0])
  for (const [x, y, i] of [[10, 7, 0], [28, 9, 1], [10, 25, 3], [28, 27, 2]]) s += pessoa(x, y, 0, i, 1.15) + caixa(x - 4, y + 4.5, 0, 8, 4, 8, C.madeira) + pol([[x - 4.6, y + 8.8, 8], [x + 4.6, y + 8.8, 8], [x + 4.6, y + 4, 10.4], [x - 4.6, y + 4, 10.4]], C.branco[0]) + e(x - 1.4, 3, 2.8, 2.8, y + 8.6, C.ouro[0])
  return s
}
/** A urna: visor à esquerda, teclado à direita, com as teclas branca, laranja e verde. */
export const urna = () => {
  const alto = (u: number) => 19 - 11 * u
  const pt = (x: number, u: number) => [x, 9 + 22 * u, alto(u) + 0.05] as const
  const face = (x: number, u: number, w: number, h: number, cor: string) => pol([pt(x, u), pt(x + w, u), pt(x + w, u + h), pt(x, u + h)], cor)
  let s = t(1, 1, 38, 38, 0.1, C.areia[0]) + e(4, 0, 32, 8, 31, C.branco[1]) + pol([[36, 9, 0], [36, 31, 0], [36, 31, 8], [36, 9, 19]], C.branco[2])
  s += face(4, 0, 32, 1, '#f7f9fc') + face(6, 0.1, 15, 0.78, C.grafite[1]) + face(7, 0.15, 13, 0.68, '#dff0fb')
  s += face(8, 0.24, 6, 0.08, '#5b86c4') + face(8, 0.4, 2.4, 0.16, '#fff') + face(11, 0.4, 2.4, 0.16, '#fff') + face(8, 0.66, 5, 0.06, '#7f95b8') + face(15.2, 0.24, 3.8, 0.34, '#c9b08c')
  s += face(22.5, 0.1, 12, 0.78, C.grafite[0])
  for (let l = 0; l < 3; l++) for (let c = 0; c < 3; c++) s += face(24 + c * 3.2, 0.15 + l * 0.14, 2.4, 0.095, C.grafite[2])
  s += face(27.2, 0.57, 2.4, 0.095, C.grafite[2]) + face(23.4, 0.72, 2.8, 0.1, '#fff') + face(27, 0.72, 2.8, 0.1, '#ef8b3a') + face(30.6, 0.69, 3.2, 0.14, '#3fa35b')
  return s
}
const fita = (x: number, y: number, z: number, h: number, qr = true) => {
  let s = e(x, z, 11, h, y, '#fff') + pol([[x, y, z + h], [x + 11, y, z + h], [x + 11, y - 2.6, z + h + 2.4], [x, y - 2.6, z + h + 2.4]], '#e6ebf3')
  for (let i = 0; i < (h - (qr ? 11 : 3)) / 2.4; i++) s += e(x + 1.5, z + h - 3 - i * 2.4, i % 3 ? 8 : 5, 0.9, y + 0.05, '#7f95b8')
  if (qr) for (let i = 0; i < 36; i++) if ((i * 7 + (i >> 2)) % 5 < 3 || [0, 1, 6, 7, 4, 5, 10, 11, 24, 25, 30, 31].includes(i)) s += e(x + 2.5 + (i % 6), z + 1.5 + Math.floor(i / 6), 1.05, 1.05, y + 0.05, N)
  return s
}
/** A urna imprimindo o boletim. */
export const urnaBoletim = () => urna() + fita(20, 9.2, 17, 27)
/** Só o papel: boletim ou zerésima. */
export const boletim = () => t(1, 1, 38, 38, 0.1, C.areia[0]) + caixa(8, 18, 0, 24, 6, 3, C.madeira) + mini(fita(0, 0, 0, 26), 11, 22, 3, 1.25)

/** Quem fala e quem escuta. */
export const megafone = () => {
  let s = t(1, 1, 38, 38, 0.1, C.areia[0]) + caixa(3, 8, 0, 14, 14, 5, C.madeira) + pessoa(9, 15, 5, 3, 1.35)
  s += placa(12, 15, 21, 2.4, (c) => `<path d="M0-1.600L13-7.500V7.500L0 1.600z" fill="${c}"/><rect x="-2.5" y="-1.6" width="3" height="3.2" fill="${c}"/><path d="M3 1.500v4.500h2.500V2.600z" fill="${c}"/>`, C.tijolo)
  s += naEsq(28, 17.4, 20, `<g fill="none" stroke="#fbd564" stroke-width="1.7" stroke-linecap="round"><path d="M0-4a6 6 0 0 1 0 8M4-7a10 10 0 0 1 0 14"/></g>`)
  for (const [x, y, i] of [[33, 14, 0], [24, 28, 1], [33, 26, 2], [12, 33, 5], [23, 36, 4], [34, 36, 3]]) s += pessoa(x, y, 0, i, 0.85)
  return s
}
/** A balança: dois pratos na mesma altura. */
export const balanca = () => {
  const prato = (x: number) => `<path d="M${x}-29L${x - 6}-14M${x}-29L${x + 6}-14" stroke="#c9d5e8" stroke-width="1" fill="none"/>`
  return t(1, 1, 38, 38, 0.1, C.areia[0]) + cil(20, 20, 0, 8, 3, C.madeira) + cil(20, 20, 3, 5, 2, C.madeira) + cil(20, 20, 5, 1.3, 27, C.ouro) + bola(20, 20, 34, 2.4, C.ouro) +
    placa(20, 19, 0, 2, (c) => `<path d="M-15-30.500h30v2.200h-30z" fill="${c}"/>`, C.ouro) + naEsq(20, 21, 0, prato(-14) + prato(14)) +
    cone(6, 21, 12, 3, 2.4, C.ouro, 6.4) + cone(34, 21, 12, 3, 2.4, C.ouro, 6.4)
}
/** As cadeiras em meio círculo, de frente para a mesa. */
export const plenarioIso = () => {
  const l: [number, number, number, number][] = []
  ;[9.5, 15, 20.5].forEach((r, f) => {
    const q = 5 + f * 2
    for (let i = 0; i < q; i++) {
      const a = Math.PI * (1 + i / (q - 1))
      l.push([20 + r * Math.cos(a) * 0.86, 27 + r * Math.sin(a), f * 2.4, i + f])
    }
  })
  l.sort((a, b) => a[0] + a[1] - b[0] - b[1])
  return t(1, 1, 38, 38, 0.1, C.areia[0]) + l.map(([x, y, z, i]) => caixa(x - 2, y - 2, 0, 4, 4, 1.5 + z, C.azul) + pessoa(x, y, 1.5 + z, i, 0.62)).join('') + pessoa(20, 29, 0, 1, 0.9) + caixa(12, 31, 0, 16, 4.5, 6, C.madeira)
}
export const cofreFechado = () => {
  let s = t(1, 1, 38, 38, 0.1, C.areia[0]) + caixa(6, 5, 0, 26, 20, 26, C.cinza) + e(8.5, 2.5, 21, 21, 25.1, C.grafite[0]) + e(10, 4, 18, 18, 25.2, C.cinza[0])
  s += naEsq(19, 25.3, 13, `<circle r="5" fill="${C.grafite[1]}"/><circle r="2" fill="${C.ouro[0]}"/><path d="M0-7V7M-7 0H7" stroke="${C.ouro[1]}" stroke-width="1.5" stroke-linecap="round"/>`)
  return s
}
/** O cofre do dinheiro de todos. */
export const cofre = () => cofreFechado() + pilha(36, 21, 3, 3.6) + pilha(12, 33, 6, 4.2) + pilha(22, 34, 4, 4.2) + pilha(32, 32, 2, 4.2)
/** Um mapa dobrado, com o lugar marcado. */
export const mapaDobrado = () => {
  let s = t(1, 1, 38, 38, 0.1, C.areia[0])
  const z = (i: number) => (i % 2 ? 6 : 1.5)
  for (let i = 0; i < 4; i++) {
    const x = 3 + i * 8.5
    s += pol([[x, 6, z(i)], [x + 8.5, 6, z(i + 1)], [x + 8.5, 34, z(i + 1)], [x, 34, z(i)]], i % 2 ? '#f4f8ee' : '#dcebcf')
    s += pol([[x, 14 + i * 2, z(i)], [x + 8.5, 16 + i * 2, z(i + 1)], [x + 8.5, 19 + i * 2, z(i + 1)], [x, 17 + i * 2, z(i)]], C.agua[0]) + lin([[x + 1, 28 - i * 3, z(i) + 0.4], [x + 7.5, 25 - i * 3, z(i + 1)]], C.tijolo[1], 1.1)
  }
  return s + cone(25, 13, 5, 0.5, 9, C.tijolo, 3.6) + bola(25, 13, 16.5, 4.2, C.tijolo)
}
/** Dois anos, duas eleições: a cidade num, o país e os estados no outro. */
export const calendarios = () => {
  const folha = (x: number, y: number, ano: string, c: Cor) => caixa(x, y, 0, 17, 5, 19, C.branco) + e(x, 14, 17, 5, y + 5.05, c[1]) + d(y, 14, 5, 5, x + 17.05, c[2]) + t(x, y, 17, 5, 19.05, c[0]) + naEsq(x + 8.5, y + 5.2, 7, `<text text-anchor="middle" font-size="7" font-weight="800" fill="${N}" font-family="inherit">${ano}</text>`)
  return t(1, 1, 38, 38, 0.1, C.areia[0]) + folha(21, 4, '2026', C.azul) + folha(2, 18, '2024', C.tijolo) + pessoa(26, 19, 0, 1, 0.8) + pessoa(34, 18, 0, 2, 0.8) + pessoa(7, 33, 0, 0, 0.8) + pessoa(15, 34, 0, 3, 0.8)
}
/** O título de eleitor, no papel e no celular. */
export const titulo = () => {
  let s = t(1, 1, 38, 38, 0.1, C.areia[0]) + caixa(3, 5, 0, 23, 30, 1.6, C.folha) + t(5, 7, 19, 26, 1.7, '#f4faf2') + t(7, 9, 7, 9, 1.8, '#c9b08c')
  for (const [y, w] of [[10, 7], [13, 5], [16, 7]]) s += t(16, y, w, 1.3, 1.8, '#62a866')
  for (const [y, w] of [[22, 14], [25, 10], [28, 14]]) s += t(7, y, w, 1.2, 1.8, '#9bb79b')
  return s + caixa(29, 12, 0, 8, 3, 17, C.grafite) + e(30, 1.5, 6, 14, 15.1, '#dff0fb') + e(31, 10, 4, 3.6, 15.2, '#62a866') + e(31, 6.6, 4, 1, 15.2, '#7f95b8') + e(31, 4.4, 3, 1, 15.2, '#7f95b8') + pessoa(33, 30, 0, 4)
}
/** Dois na frente, no chão amarelo: os mais votados seguem para o 2º turno. */
export const doisTurnos = () => {
  let s = t(1, 1, 38, 38, 0.1, C.areia[0])
  for (const [x, y, i] of [[8, 8, 1], [18, 6, 5], [6, 18, 4]]) s += pessoa(x, y, 0, i, 0.8)
  s += caixa(19, 11, 0, 13, 13, 7, C.ouro) + pessoa(25.5, 17.5, 7, 0, 1.2) + caixa(8, 24, 0, 13, 13, 7, C.ouro) + pessoa(14.5, 30.5, 7, 3, 1.2)
  return s + naEsq(26, 37, 9, `<circle r="6" fill="${N}"/><text y="2.6" text-anchor="middle" font-size="8" font-weight="800" fill="#fff" font-family="inherit">2º</text>`)
}
/** As camadas de proteção: a urna em cima de oito lajes, na ordem da lista. */
export const camadas = () => {
  const cores: Cor[] = [C.marinho, C.azul, C.lilas, C.agua, C.folha, C.madeira, C.tijolo, C.cinza]
  let s = ''
  for (let i = 7; i >= 0; i--) {
    const z = (7 - i) * 7
    s += caixa(1, 1, z, 38, 38, 6, cores[i]) + naEsq(20, 39.1, z + 1, `<text text-anchor="middle" font-size="5.2" font-weight="800" fill="#fff" stroke="${N}" stroke-width=".500" paint-order="stroke" font-family="inherit">${i + 1}</text>`)
  }
  return s + mini(urna(), 0, 0, 56, 1)
}
/** Quatro grupos, cada um na sua mesa. */
export const grupos = () => {
  let s = t(1, 1, 38, 38, 0.1, C.areia[0])
  ;[[11, 11], [30, 11], [11, 30], [30, 30]].forEach(([x, y], g) => {
    s += pol([[x - 8, y - 8, 0.2], [x + 8, y - 8, 0.2], [x + 8, y + 8, 0.2], [x - 8, y + 8, 0.2]], ['#cfe0f5', '#f3d3c5', '#d4ead3', '#e3dbf5'][g])
    for (const [a, b] of [[-4, -4], [4, -4], [-4, 4], [4, 4]]) s += gente(x + a, y + b, 0, ROUPAS[g], PELE[(g + a + b + 9) % 5], 0.72)
  })
  return s
}
/** As duas teclas: BRANCO, e um número que não é de ninguém. */
export const brancoNulo = () => {
  const tecla = (x: number, y: number, c: Cor, txt: string, cor: string) => caixa(x, y, 0, 17, 15, 6, C.grafite) + caixa(x + 1.5, y + 1.5, 6, 14, 12, 3, c) + noTampo(x + 8.5, y + 9, 9.1, `<text text-anchor="middle" font-size="4" font-weight="800" fill="${cor}" font-family="inherit">${txt}</text>`)
  return t(1, 1, 38, 38, 0.1, C.areia[0]) + tecla(2, 12, C.branco, 'BRANCO', N) + tecla(21, 12, C.grafite, '0 0', '#fff') + pessoa(32, 34, 0, 0, 0.9) + pessoa(10, 34, 0, 1, 0.9)
}
/** A cadeira vazia de quem perdeu o mandato. */
export const cadeiraVazia = () => t(1, 1, 38, 38, 0.1, C.areia[0]) + mini(casaSenado(), 1, 1, 0, 0.45) + caixa(18, 19, 0, 13, 13, 8, C.azul) + caixa(18, 19, 8, 13, 3.4, 16, C.azul) + caixa(18, 22.4, 8, 3, 9.6, 4.6, C.azul) + caixa(28, 22.4, 8, 3, 9.6, 4.6, C.azul) + pessoa(8, 34, 0, 2)
/** Uma folha com o lacre em cima. */
export const lacre = () => {
  let s = t(1, 1, 38, 38, 0.1, C.areia[0]) + caixa(6, 5, 0, 26, 30, 2.6, C.branco)
  for (const [y, w] of [[9, 12], [13, 18], [17, 18], [21, 14]]) s += t(10, y, w, 1.5, 2.7, '#7f95b8')
  return s + caixa(16, 25, 2.6, 17, 11, 3, C.tijolo) + noTampo(24.5, 32, 5.7, `<text text-anchor="middle" font-size="4.4" font-weight="800" fill="#fff" font-family="monospace">a9f3</text>`) + placa(32, 14, 3, 2, (c) => `<path d="M-6-10a6 6 0 0 1 12 0v3h-3v-3a3 3 0 0 0-6 0v3h-3zM-7.5-7.500h15V4h-15z" fill="${c}"/>`, C.ouro)
}
/** Duas chaves: uma guardada, outra que todo mundo pode ver. */
export const chaves = () => {
  const chave = (c: string) => `<path fill-rule="evenodd" d="M0 0a5.5 5.5 0 1 1 5-8h13v4h-2.500v3.500h-3V-4H11v2.500H8V-4H5A5.5 5.5 0 0 1 0 0zM0-3.300a2.2 2.2 0 1 0 0-4.4 2.2 2.2 0 0 0 0 4.400z" fill="${c}"/>`
  return t(1, 1, 38, 38, 0.1, C.areia[0]) + caixa(4, 5, 0, 30, 12, 6, C.grafite) + placa(11, 10, 8, 2.4, chave, C.ouro) + caixa(4, 24, 0, 30, 12, 6, C.vidro) + placa(11, 29, 8, 2.4, chave, C.folha)
}
/** A mídia sai da urna e viaja até o prédio que soma. */
export const viagem = () =>
  t(1, 1, 38, 38, 0.1, C.areia[0]) + mini(tribunal(), 1, 1, 0, 0.62) + lin([[31, 14, 0.4], [31, 31, 0.4], [14, 31, 0.4]], C.grafite[1], 5) + lin([[31, 14, 0.5], [31, 31, 0.5], [14, 31, 0.5]], C.ouro[0], 1) +
  caixa(27, 21, 0, 8, 6, 3, C.azul) + t(28.5, 22, 5, 2, 3.1, '#fff') + mini(urna(), 1, 23, 0, 0.42)
/** Os votos fora de ordem, sem nome. */
export const embaralhado = () => {
  let s = t(1, 1, 38, 38, 0.1, C.areia[0]) + caixa(5, 6, 0, 30, 28, 4, C.grafite)
  ;[[8, 9, 2], [17, 8, 0], [26, 10, 1], [9, 18, 0], [18, 17, 3], [27, 19, 2], [7, 26, 1], [17, 26, 2], [26, 27, 0]].forEach(([x, y, c], i) => {
    s += caixa(x, y, 4 + (i % 3) * 1.6, 6.4, 5.4, 3, [C.azul, C.lilas, C.folha, C.tijolo][c]) + t(x + 1.4, y + 1.8, 3.6, 1, 7.1 + (i % 3) * 1.6, '#fff')
  })
  return s
}
/** Uma caixa aberta, cheia de arquivos. */
export const caixaAberta = () => {
  let s = t(1, 1, 38, 38, 0.1, C.areia[0]) + pol([[6, 8, 0], [34, 8, 0], [34, 8, 13], [6, 8, 13]], C.madeira[2]) + pol([[6, 8, 0], [6, 32, 0], [6, 32, 13], [6, 8, 13]], C.madeira[2])
  ;[C.azul, C.branco, C.lilas, C.folha, C.branco].forEach((c, i) => { s += caixa(9 + (i % 2) * 2, 11 + i * 4, 1, 20, 1.6, 20 - i * 1.4, c) + e(12 + (i % 2) * 2, 15 - i * 1.4, 9, 1.4, 12.7 + i * 4, i === 1 || i === 4 ? '#7f95b8' : '#fff') })
  return s + e(6, 0, 28, 12, 32, C.madeira[1]) + d(8, 0, 24, 12, 34, C.madeira[2]) + e(15, 4, 10, 4.4, 32.1, '#fff')
}
/** Uma escada com gente subindo: uma etapa depois da outra. */
export const degraus = () => {
  return t(1, 1, 38, 38, 0.1, C.areia[0]) + [3, 2, 1, 0].map((i) => caixa(4, 29 - i * 8.6, 0, 30, 8.6, 5 + i * 6, [C.azul, C.lilas, C.folha, C.madeira][i]) + pessoa(12 + i * 5, 33 - i * 8.6, 5 + i * 6, i, 0.8)).join('')
}
/** Um cartaz com linhas: a notícia que precisa ser conferida. */
export const noticia = () => {
  let s = t(1, 1, 38, 38, 0.1, C.areia[0]) + caixa(4, 12, 0, 26, 3, 28, C.branco) + e(6, 22.5, 22, 3.6, 15.1, C.grafite[0]) + e(6, 9, 10, 11, 15.1, C.agua[1])
  for (const [z, w] of [[18, 10], [15.5, 8], [13, 10], [10.5, 7]]) s += e(18, z, w, 1.1, 15.1, '#7f95b8')
  for (const [z, w] of [[6.4, 22], [4, 16]]) s += e(6, z, w, 1.1, 15.1, '#7f95b8')
  return s + naEsq(31, 25, 15, `<circle r="7.5" fill="#dff0fb" fill-opacity=".7" stroke="${C.ouro[1]}" stroke-width="2.2"/><path d="M5.5 5.500l7 7" stroke="${C.madeira[2]}" stroke-width="3.4" stroke-linecap="round"/>`) + pessoa(14, 32, 0, 1)
}
export const arvores = (l: (readonly [number, number, number])[]) => l.map(([x, y, k]) => arvore(x, y, 0, k)).join('')
export { pessoa }