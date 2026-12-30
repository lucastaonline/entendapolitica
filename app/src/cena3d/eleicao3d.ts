import type { Group, Mesh, Object3D } from 'three'
import { quadroPlano, deFrente, type C2 } from './cartazes'
import type { Ponto } from './linha'
import { cartaz, Forma, grupo, T3 } from './pecas3d'

// Peças de eleição, de papel e de aparelho para as partes 7, 8 e 9.
const LETRA = '"Nunito Sans", Nunito, system-ui, sans-serif'
const TINTA = '#33538a'

/** Lista de quem está em cena, para um elenco de n pessoas. */
export const elenco = (n: number) => (...l: [de: number, ate: number, onde: (i: number) => Ponto][]) => {
  const r = Array.from({ length: n }, () => null as Ponto | null)
  for (const [de, ate, onde] of l) for (let i = de; i <= ate; i++) r[i] = onde(i - de)
  return r
}
export const so = (i: number, p: Ponto): [number, number, (i: number) => Ponto] => [i, i, () => p]
export const chao2 = ([x, y]: Ponto): [number, number] => [x, y]

function quadrinho(c: C2, y: number, h: number) {
  c.fillStyle = '#fff'; c.strokeStyle = TINTA; c.lineWidth = 9
  c.beginPath(); c.roundRect(8, y, 240, h, 22); c.fill(); c.stroke()
}
function escreve(c: C2, t: string, x: number, y: number, tam: number, larg = 210, cor = TINTA) {
  c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = cor
  c.font = `800 ${tam}px ${LETRA}`
  const w = c.measureText(t).width
  if (w > larg) c.font = `800 ${(tam * larg) / w}px ${LETRA}`
  c.fillText(t, x, y)
}
/** Folha de calendário: uma palavra em cima e um número grande. */
export const folhinha = (cima: string, grande: string, largura = 36) => cartaz(largura, (c) => {
  quadrinho(c, 30, 216)
  c.fillStyle = TINTA; c.beginPath(); c.roundRect(12, 34, 232, 62, [18, 18, 0, 0]); c.fill()
  escreve(c, cima, 128, 68, 44, 200, '#fff')
  escreve(c, grande, 128, 174, 116)
  c.fillStyle = T3.ouro; for (const x of [70, 186]) { c.beginPath(); c.roundRect(x - 8, 10, 16, 40, 8); c.fill() }
})
/** Outubro de 2026, com um domingo marcado. O dia 1º foi uma quinta-feira. */
export const outubro = (en: boolean, dia: number, largura = 62) => cartaz(largura, (c) => {
  quadrinho(c, 8, 240)
  c.fillStyle = TINTA; c.beginPath(); c.roundRect(12, 12, 232, 50, [18, 18, 0, 0]); c.fill()
  escreve(c, en ? 'October' : 'Outubro', 128, 39, 36, 200, '#fff')
  const letras = en ? 'SMTWTFS' : 'DSTQQSS'
  for (let i = 0; i < 7; i++) escreve(c, letras[i], 34 + i * 31.4, 80, 20, 30, i ? '#5a6b88' : TINTA)
  for (let d = 1; d <= 31; d++) {
    const [x, y] = [34 + ((d + 3) % 7) * 31.4, 107 + Math.floor((d + 3) / 7) * 29]
    if (d === dia) { c.fillStyle = T3.ouro; c.beginPath(); c.arc(x, y, 19, 0, 7); c.fill(); c.strokeStyle = TINTA; c.lineWidth = 5; c.stroke() }
    escreve(c, String(d), x, y + 1, d === dia ? 24 : 20, 30, d === dia ? '#1c335a' : '#5a6b88')
  }
})
/** Relógio com o pedaço do dia em que se vota: das 8h às 17h. */
export const relogio = (largura = 40) => cartaz(largura, (c) => {
  c.fillStyle = '#fff'; c.strokeStyle = TINTA; c.lineWidth = 12
  c.beginPath(); c.arc(128, 128, 112, 0, 7); c.fill(); c.stroke()
  const a = (h: number) => (h / 12) * 2 * Math.PI - Math.PI / 2
  c.fillStyle = T3.ouro; c.beginPath(); c.moveTo(128, 128); c.arc(128, 128, 84, a(8), a(17)); c.closePath(); c.fill()
  for (let h = 1; h < 13; h++) escreve(c, String(h), 128 + Math.cos(a(h)) * 88, 128 + Math.sin(a(h)) * 88, h === 8 || h === 5 ? 36 : 22, 40, h === 8 || h === 5 ? '#1c335a' : '#5a6b88')
  c.strokeStyle = '#1c335a'; c.lineWidth = 13
  for (const [h, r] of [[8, 46], [17, 46]]) { c.beginPath(); c.moveTo(128, 128); c.lineTo(128 + Math.cos(a(h)) * r, 128 + Math.sin(a(h)) * r); c.stroke() }
})

export type Urna = Group & { branco: Mesh; confirma: Mesh; numeros: Mesh; tela: Mesh; papel: Mesh }
/** Urna eletrônica de frente para quem olha: tela à esquerda, teclas à direita. `tela` desenha o que aparece nela. */
export function urnaEletronica(en: boolean, tela: (c: C2) => void = telaVazia): Urna {
  const u = grupo() as Urna
  const corpo = grupo(new Forma().bloco(-20, -11, 0, 40, 14, 25, '#e3e8ef').bloco(-20, 3, 0, 40, 1, 25, '#cfd7e2').bloco(2, 4, 3, 16, 0.6, 19, '#3b465a').bloco(-8, -7, 25, 14, 3, 0.4, T3.escuro).peca())
  const plano = quadroPlano(18, 17, tela)
  plano.position.set(-8.6, 13, 4.3)
  const tecla = (x: number, z: number, w: number, cor: string) => new Forma().bloco(x, 4.4, z, w, 1.4, 2.9, cor)
  const num = new Forma()
  for (let i = 0; i < 9; i++) num.junta(tecla(3.6 + (i % 3) * 4.6, 18 - Math.floor(i / 3) * 3.6, 3.6, '#f7f9fd'))
  u.numeros = num.junta(tecla(8.2, 7.4, 3.6, '#f7f9fd')).peca(false)
  u.branco = tecla(3.2, 3.9, 4.2, '#ffffff').peca(false)
  const corrige = tecla(7.9, 3.9, 4.2, '#e9975a').peca(false)
  u.confirma = tecla(12.6, 3.9, 4.8, '#58a866').peca(false)
  u.tela = plano
  u.papel = quadroPlano(11, 26, (c) => boletim(c, en))
  u.papel.position.set(-1, 25 + 13, -5.4)
  u.papel.visible = false
  corpo.add(plano, u.numeros, u.branco, corrige, u.confirma, u.papel)
  u.add(deFrente(corpo, 0.12))
  return u
}
export function telaVazia(c: C2) {
  fundoDaTela(c)
  c.fillStyle = '#8aa0c2'; c.beginPath(); c.arc(150, 200, 58, 0, 7); c.fill()
  c.beginPath(); c.roundRect(66, 270, 168, 110, 50); c.fill()
  c.strokeStyle = TINTA; c.lineWidth = 12
  for (const x of [280, 382]) c.strokeRect(x, 190, 84, 110)
}
export const telaCom = (t: string, sub = '') => (c: C2) => {
  fundoDaTela(c)
  escreve(c, t, 256, sub ? 200 : 250, 150, 420)
  if (sub) escreve(c, sub, 256, 370, 58, 420)
}
function fundoDaTela(c: C2) { c.fillStyle = '#eef4fb'; c.fillRect(0, 0, 512, 484); c.strokeStyle = '#3b465a'; c.lineWidth = 26; c.strokeRect(0, 0, 512, 484) }
function boletim(c: C2, en: boolean) {
  c.fillStyle = '#fffdf3'; c.fillRect(0, 0, 512, 1210); c.strokeStyle = '#b9ae88'; c.lineWidth = 12; c.strokeRect(6, 6, 500, 1198)
  escreve(c, en ? 'REPORT' : 'BOLETIM', 256, 110, 90, 420, '#1c335a')
  for (let i = 0; i < 6; i++) { const y = 260 + i * 130; c.fillStyle = [T3.azul, T3.ouro, T3.lilas][i % 3]; c.fillRect(60, y, 70, 70); c.fillStyle = '#8f99aa'; c.fillRect(160, y + 20, 290 - (i % 4) * 46, 30) }
}
/** Papel comprido que a urna imprime no fim. */
export function boletim3d(en: boolean) {
  const g = quadroPlano(17, 40, (c) => boletim(c, en))
  g.castShadow = true
  g.position.y = 18
  return deFrente(g, 0.3)
}
/** Título de eleitor, em papel. */
export function titulo3d(en: boolean, w = 46) {
  const g = quadroPlano(w, w * 0.62, (c) => desenhaTitulo(c, en, 512, 317))
  g.castShadow = true
  g.position.y = w * 0.3
  return deFrente(g, 0.4)
}
function desenhaTitulo(c: C2, en: boolean, w: number, h: number) {
  c.fillStyle = '#f4faef'; c.fillRect(0, 0, w, h); c.strokeStyle = '#4e8d62'; c.lineWidth = 18; c.strokeRect(9, 9, w - 18, h - 18)
  escreve(c, en ? 'VOTER CARD' : 'TÍTULO DE ELEITOR', w / 2, h * 0.2, w * 0.09, w * 0.8, '#2f6a45')
  c.fillStyle = '#c9ddcb'; c.fillRect(w * 0.08, h * 0.36, w * 0.24, h * 0.48)
  c.fillStyle = '#4e8d62'; c.beginPath(); c.arc(w * 0.2, h * 0.53, w * 0.06, 0, 7); c.fill(); c.beginPath(); c.arc(w * 0.2, h * 0.84, w * 0.095, Math.PI, 0); c.fill()
  c.fillStyle = '#9db8a4'; for (const [y, l] of [[0.42, 0.5], [0.56, 0.4], [0.7, 0.46]]) c.fillRect(w * 0.4, h * y, w * l, h * 0.07)
}
/** Celular em pé, com o que se vê na tela (512 de largura por 900). */
export function celular3d(desenha: (c: C2) => void, w = 24) {
  const h = w * 1.86
  const tela = quadroPlano(w - 2.6, h - 3.4, (c) => { c.fillStyle = '#eef4fb'; c.fillRect(0, 0, 512, 1100); desenha(c) })
  tela.position.set(0, h / 2, 1.25)
  return deFrente(grupo(new Forma().bloco(-w / 2, -1, 0, w, 2, h, T3.escuro).peca(), tela), 0.3)
}
export const celularComTitulo = (en: boolean) => celular3d((c) => {
  c.fillStyle = TINTA; c.fillRect(0, 0, 512, 130); escreve(c, 'e-Título', 256, 72, 70, 420, '#fff')
  c.save(); c.translate(36, 230); desenhaTitulo(c, en, 440, 300); c.restore()
  c.fillStyle = '#c4d6ee'; for (const y of [620, 710]) c.fillRect(60, y, 392 - (y - 620), 44)
}, 28)
/** Tela grande de computador, com um desenho de 512 de largura. */
export function computador(desenha: (c: C2) => void, w = 52) {
  const h = w * 0.62
  const tela = quadroPlano(w - 4, h - 4, (c) => { c.fillStyle = '#eef4fb'; c.fillRect(0, 0, 512, 400); desenha(c) })
  tela.position.set(0, h / 2 + 9, 1.3)
  return deFrente(grupo(new Forma().bloco(-w / 2, -1, 9, w, 2, h, T3.escuro).bloco(-3, -2, 0, 6, 2, 9, T3.grafite).bloco(-11, -4, 0, 22, 8, 1.4, T3.grafite).peca(), tela), 0.14)
}

export const CORES_PARTIDO = [T3.azul, T3.ouro, T3.lilas, T3.madeira] as const
const forma = (c: C2, n: number, x: number, y: number, r: number) => {
  c.beginPath()
  if (n === 0) c.arc(x, y, r, 0, 7)
  else if (n === 1) c.rect(x - r * 0.88, y - r * 0.88, r * 1.76, r * 1.76)
  else if (n === 2) { c.moveTo(x, y - r); c.lineTo(x + r, y + r * 0.8); c.lineTo(x - r, y + r * 0.8); c.closePath() }
  else { c.moveTo(x, y - r * 1.1); c.lineTo(x + r * 0.86, y); c.lineTo(x, y + r * 1.1); c.lineTo(x - r * 0.86, y); c.closePath() }
}
/** Marca do partido inventado: círculo, quadrado, triângulo ou losango; pode trazer um número. */
export const marca = (n: number, largura = 17, num = '') => {
  const s = cartaz(largura, (c) => {
    quadrinho(c, 8, 240)
    forma(c, n, 128, 128, num ? 98 : 82); c.fillStyle = CORES_PARTIDO[n]; c.fill(); c.strokeStyle = '#1c335a'; c.lineWidth = 10; c.stroke()
    if (num) escreve(c, num, 128, n === 2 ? 150 : 132, 112, 130, '#1c335a')
  })
  s.material.depthTest = false
  return s
}
/** Bandeirinha de partido, com a marca. */
export function bandeirola(n: number) {
  const p = quadroPlano(20, 15, (c) => { c.fillStyle = '#fff'; c.fillRect(0, 0, 512, 384); forma(c, n, 256, 192, 130); c.fillStyle = CORES_PARTIDO[n]; c.fill(); c.strokeStyle = '#1c335a'; c.lineWidth = 14; c.stroke(); c.strokeStyle = TINTA; c.lineWidth = 18; c.strokeRect(9, 9, 494, 366) })
  p.position.set(10, 32, 0)
  return deFrente(grupo(new Forma().cil(0, 0, 0, 0.9, 40, T3.grafite, 0.9, 8).cil(0, 0, 0, 5, 1.6, T3.branco, 5, 20).peca(), p), 0)
}
/** Pilha de votos: um bloco inteiro a cada 100 e o pedaço que sobra. */
export function pilha(cor: string, inteiros: number, resto = 0, h = 7) {
  const f = new Forma()
  for (let i = 0; i < inteiros; i++) f.bloco(-6, -6, i * h, 12, 12, h - 0.7, cor)
  if (resto) f.bloco(-6, -6, inteiros * h, 12, 12, h * resto, cor)
  return f
}
/** Megafone que aponta para a direita. */
export function megafone3d() {
  const f = new Forma().bloco(-9, -1.4, 2, 3, 2.8, 8, T3.grafite).disco(-9, 0, 13, 3.2, 6, T3.marinho, 'x')
  for (let i = 0; i < 9; i++) f.disco(-5 + i * 2, 0, 13, 3.4 + i * 0.85, 2.05, i === 8 ? T3.ouro : T3.branco, 'x')
  return f
}
export const cadeado = (largura = 22) => cartaz(largura, (c) => {
  c.strokeStyle = TINTA; c.lineWidth = 26; c.beginPath(); c.arc(128, 104, 48, Math.PI, 0); c.lineTo(176, 140); c.moveTo(80, 104); c.lineTo(80, 140); c.stroke()
  c.fillStyle = T3.ouro; c.beginPath(); c.roundRect(46, 122, 164, 122, 22); c.fill(); c.lineWidth = 10; c.stroke()
  c.fillStyle = TINTA; c.beginPath(); c.arc(128, 172, 17, 0, 7); c.fill(); c.fillRect(120, 176, 16, 38)
})
/** Cabine de votação: três lados que escondem quem vota. */
export const cabine = () => new Forma().bloco(-15, -13, 0, 1.6, 26, 24, T3.azul).bloco(13.4, -13, 0, 1.6, 26, 24, T3.azul).bloco(-15, 12, 0, 30, 1.6, 24, T3.marinho)

/** Pedaço de painel com uma bolinha para cada pessoa. Cheio: azul. Vazio: cinza-claro. */
export function bolinhas(colunas: number, linhas: number, cheio: boolean, w: number) {
  const h = (w * linhas) / colunas
  const g = quadroPlano(w, h, (c) => {
    const p = 512 / colunas
    c.fillStyle = '#fff'; c.fillRect(0, 0, 512, p * linhas)
    c.fillStyle = cheio ? T3.azul : '#ccd4e0'
    for (let i = 0; i < colunas; i++) for (let j = 0; j < linhas; j++) { c.beginPath(); c.arc((i + 0.5) * p, (j + 0.5) * p, p * 0.36, 0, 7); c.fill() }
  })
  g.position.y = h / 2 + 2
  return deFrente(grupo(new Forma().bloco(-w / 2 - 0.6, -1.4, 0, w + 1.2, 1.2, h + 3, T3.marinho).peca(), g), 0.12)
}
/** Painel com o resultado de uma votação: duas barras na mesma escala, com os números. */
export function placar3d(sim: number, nao: number, total: number, en: boolean, w = 62) {
  const h = w * 0.56
  const g = quadroPlano(w, h, (c) => {
    c.fillStyle = '#fff'; c.fillRect(0, 0, 512, 290); c.strokeStyle = TINTA; c.lineWidth = 14; c.strokeRect(7, 7, 498, 273)
    ;[[en ? 'Yes' : 'Sim', sim, T3.azul], [en ? 'No' : 'Não', nao, T3.ouro]].forEach(([t, n, cor], i) => {
      const y = 82 + i * 122
      escreve(c, t as string, 76, y, 54, 100, '#1c335a')
      c.fillStyle = '#e4e9f1'; c.fillRect(136, y - 34, 230, 68)
      c.fillStyle = cor as string; c.fillRect(136, y - 34, (230 * (n as number)) / total, 68)
      escreve(c, String(n), 432, y, 66, 120, '#1c335a')
    })
  })
  g.position.y = h / 2 + 8
  return deFrente(grupo(new Forma().bloco(-w / 2 - 1, -1.4, 7, w + 2, 1.2, h + 2, T3.marinho).bloco(-w / 2 + 4, -1.4, 0, 2, 1.4, 8, T3.grafite).bloco(w / 2 - 6, -1.4, 0, 2, 1.4, 8, T3.grafite).peca(), g), 0.12)
}
/** Caminho de um processo no chão, da esquerda para a direita, com a bandeirinha do fim. */
export function trilha3d(casas: number, passo = 16) {
  const f = new Forma()
  const x0 = -((casas - 1) * passo) / 2
  for (let i = 0; i < casas; i++) { f.cil(x0 + i * passo, 0, 0, 6.4, 1.6, i < casas - 1 ? T3.branco : T3.ouro, 6.4, 28); if (i) f.bloco(x0 + (i - 1) * passo + 6, -1.2, 0, passo - 12, 2.4, 0.8, T3.azul) }
  return f
}
/** Jornal dobrado, com uma foto e linhas. */
export function jornal3d(w = 30) {
  const h = w * 1.24
  const g = quadroPlano(w, h, (c) => {
    c.fillStyle = '#fffdf6'; c.fillRect(0, 0, 512, 640); c.strokeStyle = '#8f99aa'; c.lineWidth = 12; c.strokeRect(6, 6, 500, 622)
    c.fillStyle = '#1c335a'; c.fillRect(44, 44, 424, 62)
    c.fillStyle = T3.azul; c.fillRect(44, 146, 220, 176); c.fillStyle = T3.ouro; c.beginPath(); c.arc(204, 200, 28, 0, 7); c.fill(); c.fillStyle = T3.folha; c.beginPath(); c.moveTo(44, 322); c.lineTo(130, 214); c.lineTo(228, 322); c.fill()
    c.fillStyle = '#9aa4b5'; for (let i = 0; i < 5; i++) c.fillRect(292, 152 + i * 36, 176 - (i % 2) * 40, 16)
    for (let i = 0; i < 6; i++) c.fillRect(44, 362 + i * 40, 424 - (i % 3) * 56, 18)
  })
  g.castShadow = true
  g.position.y = h / 2
  return deFrente(g, 0.3)
}
/** Microfone na mão ou na mesa. */
export const microfone = () => new Forma().cil(0, 0, 0, 0.9, 8, T3.grafite, 1.2, 12).bola(0, 0, 9.4, 2.1, T3.escuro)
/** Prato vazio: a comida que falta. */
export const pratoVazio = () => new Forma().cil(0, 0, 0, 5, 0.9, T3.branco, 6.5, 24).cil(0, 0, 0.9, 4, 0.15, '#dfe7f2', 4.4, 24)

/** Mochila nas costas: a pessoa é estudante. */
export function poeMochila<T extends { children: Object3D[] }>(p: T, cor: string) {
  p.children[0].add(new Forma().bloco(-2.3, -4.6, 3.4, 4.6, 2.4, 5.4, cor).bloco(-1.6, -5.3, 3.8, 3.2, 0.9, 2.4, T3.ouro).peca(false))
  return p
}
/** Cem bolinhas; uma delas em destaque: 1 em cada 100. */
export function umEmCem(w = 44) {
  const g = quadroPlano(w, w, (c) => {
    c.fillStyle = '#fff'; c.fillRect(0, 0, 512, 512)
    for (let i = 0; i < 100; i++) { const um = i === 44; c.fillStyle = um ? T3.azul : '#ccd4e0'; c.beginPath(); c.arc(((i % 10) + 0.5) * 51.2, (Math.floor(i / 10) + 0.5) * 51.2, um ? 24 : 17, 0, 7); c.fill(); if (um) { c.strokeStyle = T3.ouro; c.lineWidth = 9; c.stroke() } }
  })
  g.position.y = w / 2 + 2
  return deFrente(grupo(new Forma().bloco(-w / 2 - 0.6, -1.4, 0, w + 1.2, 1.2, w + 3, T3.marinho).peca(), g), 0.12)
}
/** Tela do celular com uma mensagem recebida; `alerta` desenha o aviso que tenta assustar. */
export const mensagem = (alerta: boolean) => (c: C2) => {
  c.fillStyle = TINTA; c.fillRect(0, 0, 512, 120); c.fillStyle = '#c9dbf3'; c.beginPath(); c.arc(78, 60, 36, 0, 7); c.fill(); c.fillStyle = '#fff'; c.fillRect(140, 46, 220, 28)
  c.fillStyle = '#fff'; c.beginPath(); c.roundRect(40, 190, 432, 420, 36); c.fill(); c.strokeStyle = '#9fb3d3'; c.lineWidth = 8; c.stroke()
  if (alerta) { c.fillStyle = T3.ouro; c.beginPath(); c.moveTo(256, 224); c.lineTo(386, 446); c.lineTo(126, 446); c.closePath(); c.fill(); c.strokeStyle = '#1c335a'; c.lineWidth = 14; c.lineJoin = 'round'; c.stroke(); escreve(c, '!', 256, 366, 150, 100, '#1c335a') }
  else { c.fillStyle = '#c4d6ee'; c.fillRect(76, 226, 360, 200) }
  c.fillStyle = '#9aa4b5'; for (const [y, l] of [[484, 350], [532, 280]]) c.fillRect(80, y, l, 24)
}
/** Tela do celular com um botão ou mais, escritos. */
export const botoesNaTela = (titulo: string, botoes: string[], cores: string[] = []) => (c: C2) => {
  c.fillStyle = TINTA; c.fillRect(0, 0, 512, 130); escreve(c, titulo, 256, 70, 62, 440, '#fff')
  botoes.forEach((b, i) => { const h = Math.min(150, 700 / botoes.length - 22); const y = 176 + i * (h + 22); c.fillStyle = cores[i] ?? '#fff'; c.strokeStyle = TINTA; c.lineWidth = 8; c.beginPath(); c.roundRect(40, y, 432, h, 30); c.fill(); c.stroke(); escreve(c, b, 256, y + h / 2 + 3, 58, 390, '#1c335a') })
}
/** Balão com uma lâmpada: a ideia. */
export const ideia = (largura = 24) => cartaz(largura, (c) => {
  c.fillStyle = '#fff'; c.strokeStyle = TINTA; c.lineWidth = 10; c.beginPath(); c.roundRect(12, 12, 232, 186, 48); c.fill(); c.stroke()
  c.beginPath(); c.moveTo(104, 194); c.lineTo(128, 246); c.lineTo(154, 194); c.fill(); c.stroke(); c.fillRect(108, 182, 44, 14)
  c.fillStyle = T3.ouro; c.beginPath(); c.arc(128, 88, 46, 0, 7); c.fill(); c.lineWidth = 8; c.stroke(); c.fillStyle = TINTA; c.fillRect(108, 138, 40, 32)
})
