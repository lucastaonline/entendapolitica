import { Mesh, MeshBasicMaterial, PlaneGeometry, type Group, type Object3D } from 'three'
import { deFrente, quadroPlano, visto, type C2 } from './cartazes'
import { forma } from './partidos3d'
import { cartaz, em, Forma, grupo, T3 } from './pecas3d'

// A urna eletrônica e as coisas em volta dela. Centro no (0, 0), frente virada para y.
const { branco, azul, marinho, folha, ouro, cinza, grafite, escuro } = T3
const BEGE = '#e3dccb'
const LETRA = '"Nunito Sans", Nunito, system-ui, sans-serif'

export type Tela = 'vota' | 'fim' | 'certo' | 'trava' | 'apagada'
/** Quadro do painel: 512 por 320 pontos, em 32 por 20. */
const ponto = (x: number, y: number): [number, number] => [(x - 256) / 16, (y - 160) / 16]
/** Teclas: 0 a 9 são os números; 10 é branco, 11 corrige, 12 confirma. */
const tecla = (i: number): [number, number] => (i > 9 ? [[314, 374, 446][i - 10], 268] : i ? [318 + ((i - 1) % 3) * 64, 62 + Math.floor((i - 1) / 3) * 48] : [382, 206])
function pintaTela(c: C2, qual: Tela, en: boolean) {
  c.fillStyle = qual === 'apagada' ? '#2b3a57' : qual === 'trava' ? '#f6dcd4' : '#ffffff'
  c.fillRect(0, 0, 512, 512)
  c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#1c335a'
  if (qual === 'fim') { c.font = `800 190px ${LETRA}`; c.fillText(en ? 'END' : 'FIM', 256, 220, 440) }
  if (qual === 'certo') visto(c, 256, 210, 2.6)
  if (qual === 'trava') { c.strokeStyle = '#c2492c'; c.lineWidth = 54; c.beginPath(); c.moveTo(156, 110); c.lineTo(356, 310); c.moveTo(356, 110); c.lineTo(156, 310); c.stroke() }
  if (qual === 'vota') {
    c.strokeStyle = '#1c335a'; c.lineWidth = 14
    for (const x of [44, 150]) c.strokeRect(x, 60, 84, 112)
    c.fillStyle = '#dce6f4'; c.fillRect(310, 40, 164, 210)
    c.fillStyle = '#6f9ad8'; c.beginPath(); c.arc(392, 118, 42, 0, 7); c.fill(); c.beginPath(); c.arc(392, 252, 74, Math.PI, 0); c.fill()
    c.fillStyle = '#a9b8cf'; c.fillRect(44, 236, 210, 30); c.fillRect(44, 300, 330, 30)
  }
}
export type Urna = Group & { liga(qual: Tela): void; digita(i: number, k: number): void }
/** A urna: tela de um lado, teclado do outro. Só monta as telas que a cena usa. */
export function urna3d(en: boolean, usa: readonly Tela[] = ['vota']): Urna {
  const corpo = new Forma().bloco(-17, -10, 0, 34, 20, 5, BEGE).bloco(-17, -10, 5, 34, 9, 7, BEGE).bloco(-15, -10.4, 12, 30, 5, 2.4, '#cfc7b2').bloco(-9, -9.6, 14.2, 18, 1.4, 0.4, escuro).peca()
  const quadro = quadroPlano(32, 20, (c) => {
    c.fillStyle = '#d5cdb9'; c.fillRect(0, 0, 512, 320)
    c.fillStyle = '#4a556d'; c.beginPath(); c.roundRect(14, 26, 256, 268, 18); c.fill()
    c.fillStyle = '#33405a'; c.beginPath(); c.roundRect(284, 26, 216, 276, 18); c.fill()
    c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `800 32px ${LETRA}`
    for (let i = 0; i < 13; i++) {
      const [x, y] = tecla(i)
      const [w, h] = i === 12 ? [70, 46] : i > 9 ? [54, 32] : [50, 38]
      c.fillStyle = i < 10 ? '#1b2438' : ['#ffffff', '#ef8a3c', '#3fa35a'][i - 10]
      c.beginPath(); c.roundRect(x - w / 2, y - h / 2, w, h, 7); c.fill()
      if (i < 10) { c.fillStyle = '#ffffff'; c.fillText(String(i), x, y + 2) }
    }
  })
  const deita = (o: Object3D, [x, z]: [number, number], alto: number) => { o.rotation.x = -Math.PI / 2; o.position.set(x, alto, z); return o }
  const telas = usa.map((q) => { const p = quadroPlano(14, 14.6, (c) => pintaTela(c, q, en)); p.userData.tela = q; return deita(p, ponto(142, 160), 1.75) })
  const brilho = deita(new Mesh(new PlaneGeometry(4.6, 3.4), new MeshBasicMaterial({ color: '#ffd84d', transparent: true, opacity: 0.75, depthWrite: false })), ponto(...tecla(12)), 1.9)
  brilho.visible = false
  const painel = em(grupo(new Forma().bloco(-17, -11, -1.6, 34, 22, 3.2, BEGE).peca(), deita(quadro, [0, 0], 1.66), ...telas, brilho), [0, 1.4, 10.2])
  painel.rotation.x = 0.56
  const g = grupo(corpo, painel)
  const liga = (qual: Tela) => telas.forEach((t) => { t.visible = t.userData.tela === qual })
  liga(usa[0])
  return Object.assign(g, {
    liga,
    /** Acende uma tecla. */
    digita(i: number, k: number) { const [x, z] = ponto(...tecla(i)); brilho.visible = k > 0.05; brilho.position.x = x; brilho.position.z = z; brilho.scale.setScalar(Math.max(0.01, k)) },
  }) as Urna
}

export type Linhas = readonly [number, number, number, number, number]
const FORMAS = ['circulo', 'quadrado', 'triangulo'] as const
/** Tabela de votos do exemplo inventado: três formas, os brancos e os nulos. */
export function tabela(c: C2, v: Linhas, en: boolean, o: { y: number; passo: number; marca?: number; titulo?: string }) {
  c.textBaseline = 'middle'
  if (o.titulo) { c.fillStyle = '#1c335a'; c.textAlign = 'center'; c.font = `800 52px ${LETRA}`; c.fillText(o.titulo, 256, o.y - o.passo * 0.98, 440) }
  v.forEach((n, i) => {
    const y = o.y + i * o.passo
    if (i === o.marca) { c.fillStyle = '#ffe08a'; c.fillRect(28, y - o.passo / 2 + 3, 456, o.passo - 6) }
    if (i < 3) forma(c, FORMAS[i], 100, y, o.passo * 0.33)
    else { c.fillStyle = '#33538a'; c.textAlign = 'left'; c.font = `800 50px ${LETRA}`; c.fillText((en ? ['Blank', 'Null'] : ['Branco', 'Nulo'])[i - 3], 56, y + 2, 200) }
    c.fillStyle = '#1c335a'; c.textAlign = 'right'; c.font = `800 ${Math.min(78, o.passo * 0.86)}px ${LETRA}`; c.fillText(String(n), 456, y + 3)
    if (i < 4) { c.strokeStyle = '#c3cee0'; c.lineWidth = 4; c.beginPath(); c.moveTo(40, y + o.passo / 2); c.lineTo(472, y + o.passo / 2); c.stroke() }
  })
}
/** Quadradinhos de um código para o celular ler. É só um desenho: não leva a lugar nenhum. */
export function codigo(c: C2, x: number, y: number, l: number) {
  const p = l / 11
  c.fillStyle = '#1c335a'
  for (let i = 0; i < 121; i++) { const [a, b] = [i % 11, Math.floor(i / 11)]; if ((a < 4 && b < 4) || (a > 6 && b < 4) || (a < 4 && b > 6)) continue; if ((a * 7 + b * 5 + a * b * 3) % 5 < 2) c.fillRect(x + a * p, y + b * p, p + 0.5, p + 0.5) }
  for (const [a, b] of [[0, 0], [8, 0], [0, 8]]) { c.lineWidth = p * 0.8; c.strokeStyle = '#1c335a'; c.strokeRect(x + (a + 0.4) * p, y + (b + 0.4) * p, p * 2.2, p * 2.2); c.fillRect(x + (a + 1.1) * p, y + (b + 1.1) * p, p * 0.8, p * 0.8) }
}
/** O papel que a urna imprime, em pé: com votos ou com zeros. */
export function boletim3d(v: Linhas, en: boolean, o: { titulo?: string; qr?: boolean; marca?: number; deita?: number } = {}) {
  const [w, h] = [24, o.qr ? 40 : 30]
  const g = quadroPlano(w, h, (c) => {
    const H = (512 * h) / w
    c.fillStyle = '#fffdf6'; c.fillRect(0, 0, 512, H); c.strokeStyle = '#33538a'; c.lineWidth = 12; c.strokeRect(6, 6, 500, H - 12)
    tabela(c, v, en, { y: o.titulo ? 172 : 100, passo: o.titulo ? 94 : 108, marca: o.marca, titulo: o.titulo })
    if (o.qr) codigo(c, 166, H - 204, 180)
  })
  g.position.y = h / 2
  g.castShadow = true
  return deFrente(g, o.deita ?? 0.3)
}

/** Computador de mesa, com o desenho que se pedir na tela. */
export function computador3d(w: number, h: number, desenha: (c: C2) => void) {
  const tela = quadroPlano(w, h, desenha)
  tela.position.set(0, 9 + h / 2, 0.2)
  return grupo(new Forma().bloco(-w / 2 - 1.6, -2, 7.4, w + 3.2, 2, h + 3.2, grafite).bloco(-2, -2.4, 0, 4, 2, 8, cinza).bloco(-8, -5, 0, 16, 9, 1, cinza).peca(), tela)
}
export function celular3d(desenha: (c: C2) => void) {
  const tela = quadroPlano(9, 15, desenha)
  tela.position.set(0, 9, 0.75)
  return grupo(new Forma().bloco(-5.4, -0.6, 0, 10.8, 1.2, 18, escuro).peca(), tela)
}
/** Linhas coloridas de programa. */
export function programa(c: C2, linhas = 9, H = 320) {
  c.fillStyle = '#1c2a47'; c.fillRect(0, 0, 512, 700)
  const p = (H - 40) / linhas
  for (let i = 0; i < linhas; i++) { const x = 34 + [0, 40, 80, 80, 40, 0, 40, 80, 40][i % 9]; const w = [180, 240, 150, 260, 120, 210, 280, 130, 190][i % 9]; c.fillStyle = ['#7cc7e6', '#f6c43b', '#ffffff', '#93ca8d'][i % 4]; c.fillRect(x, 26 + i * p, w, p * 0.42) }
}
/** Mídia: a pecinha que leva os arquivos de um lugar para outro. */
export const midia3d = (cor: string = azul) => new Forma().bloco(-3.6, -1.4, 0, 7.2, 2.8, 9, cor).bloco(-2.4, -1, -4, 4.8, 2, 4, cinza).bloco(-2, 1.3, 2.4, 4, 0.5, 4, branco)
export const chip3d = () => { const f = new Forma().bloco(-8, -8, 1, 16, 16, 3, escuro).bloco(-4, -4, 4, 8, 8, 0.6, ouro); for (let i = -6; i <= 6; i += 4) for (const s of [-1, 1]) f.bloco(i - 0.8, s > 0 ? 8 : -11, 1.4, 1.6, 3, 1, ouro).bloco(s > 0 ? 8 : -11, i - 0.8, 1.4, 3, 1.6, 1, ouro); return f }
/** Lacre: tira com assinatura, colada na urna. Se alguém abrir, ela rasga. */
export const lacre3d = () => new Forma().bloco(-6, -0.4, 0, 12, 0.8, 4.4, '#ffd968').bloco(-4, 0.3, 1.4, 3, 0.3, 0.7, marinho).bloco(-1.6, 0.3, 2.3, 3, 0.3, 0.7, marinho).bloco(0.8, 0.3, 1.5, 3.4, 0.3, 0.7, marinho)
export const cabine3d = () => new Forma().bloco(-22, -13, 0, 44, 1.6, 34, '#ecd9ae').bloco(-23.6, -13, 0, 1.6, 26, 34, '#dcc592').bloco(22, -13, 0, 1.6, 26, 34, '#dcc592')
/** Computadores que somam: um armário com luzinhas. */
export function somador3d() { const f = new Forma().bloco(-12, -9, 0, 24, 18, 44, marinho); for (let z = 5; z < 40; z += 8) { f.bloco(-9.6, 8.8, z, 19.2, 0.8, 5.4, '#233a63').bloco(5.6, 9.4, z + 1.8, 2, 0.6, 2, folha).bloco(2, 9.4, z + 1.8, 2, 0.6, 2, ouro) } return f }
/** Caixa de vidro onde os votos ficam misturados, sem nome. */
export function caixaDeVidro(w: number, d: number, h: number) {
  const vidro = new Forma().bloco(-w / 2, -d / 2, 0, w, d, h, '#cfe8f7').peca(false)
  ;(vidro as Mesh).material = new MeshBasicMaterial({ color: '#a9d3ee', transparent: true, opacity: 0.32, depthWrite: false })
  return grupo(new Forma().bloco(-w / 2 - 1, -d / 2 - 1, 0, w + 2, d + 2, 1.4, marinho).peca(), vidro)
}

// ---- sinais ----
export const semFio = (largura: number) => cartaz(largura, (c) => {
  c.strokeStyle = '#2f6fb0'; c.fillStyle = '#2f6fb0'; c.lineWidth = 26
  for (const r of [56, 104, 152]) { c.beginPath(); c.arc(128, 200, r, -Math.PI * 0.76, -Math.PI * 0.24); c.stroke() }
  c.beginPath(); c.arc(128, 200, 20, 0, 7); c.fill()
})
export const digital = (largura: number) => cartaz(largura, (c) => {
  c.fillStyle = '#ffffff'; c.beginPath(); c.arc(128, 128, 118, 0, 7); c.fill(); c.strokeStyle = '#33538a'; c.lineWidth = 9; c.stroke()
  c.lineWidth = 11; c.strokeStyle = '#6d5aa8'
  for (const r of [16, 38, 60, 82]) { c.beginPath(); c.ellipse(128, 132, r * 0.86, r, 0, -Math.PI * 1.12 + r * 0.003, Math.PI * (r > 50 ? 0.12 : 0.3)); c.stroke() }
})
export const cadeado = (largura: number) => cartaz(largura, (c) => {
  c.strokeStyle = '#33538a'; c.lineWidth = 24; c.beginPath(); c.arc(128, 104, 46, Math.PI, 0); c.lineTo(174, 130); c.moveTo(82, 104); c.lineTo(82, 130); c.stroke()
  c.fillStyle = '#f6c43b'; c.beginPath(); c.roundRect(54, 122, 148, 110, 20); c.fill(); c.lineWidth = 9; c.stroke()
  c.fillStyle = '#33538a'; c.beginPath(); c.arc(128, 166, 14, 0, 7); c.fill(); c.fillRect(121, 170, 14, 34)
})
export const alerta = (largura: number) => cartaz(largura, (c) => {
  c.fillStyle = '#ffd84d'; c.beginPath(); c.moveTo(128, 20); c.lineTo(240, 224); c.lineTo(16, 224); c.closePath(); c.fill(); c.strokeStyle = '#33538a'; c.lineWidth = 12; c.stroke()
  c.fillStyle = '#33538a'; c.beginPath(); c.roundRect(116, 84, 24, 74, 10); c.fill(); c.beginPath(); c.arc(128, 188, 14, 0, 7); c.fill()
})
export const pilhaCheia = (largura: number) => cartaz(largura, (c) => {
  c.fillStyle = '#ffffff'; c.strokeStyle = '#33538a'; c.lineWidth = 14; c.beginPath(); c.roundRect(20, 70, 196, 116, 22); c.fill(); c.stroke()
  c.fillStyle = '#33538a'; c.fillRect(222, 106, 18, 44)
  c.fillStyle = '#3fa35a'; for (const x of [42, 100, 158]) c.fillRect(x, 92, 40, 72)
})
/** Documento com foto. */
export const documento = (largura: number) => cartaz(largura, (c) => {
  c.fillStyle = '#ffffff'; c.strokeStyle = '#33538a'; c.lineWidth = 9; c.beginPath(); c.roundRect(8, 8, 240, 150, 18); c.fill(); c.stroke()
  c.fillStyle = '#dce6f4'; c.fillRect(26, 28, 84, 110); c.fillStyle = '#6f9ad8'; c.beginPath(); c.arc(68, 70, 22, 0, 7); c.fill(); c.beginPath(); c.arc(68, 138, 36, Math.PI, 0); c.fill()
  c.fillStyle = '#a9b8cf'; for (const [y, w] of [[40, 106], [74, 106], [108, 66]]) c.fillRect(126, y, w, 16)
}, 0.66)
