import {
  BoxGeometry, BufferAttribute, BufferGeometry, CanvasTexture, CircleGeometry, Color, CylinderGeometry, Group, Mesh, MeshBasicMaterial, MeshLambertMaterial, RingGeometry, SphereGeometry, Sprite, SpriteMaterial, SRGBColorSpace,
  TorusGeometry, type InstancedMesh, type Material, type Object3D, type Scene,
} from 'three'
import { C, PELE, type Cor } from '@/diagramas/iso'
import type { Ponto } from './linha'

// Mesma conta de lugar dos desenhos parados: x para a direita-baixo, y para a esquerda-baixo, z para cima.
type Pedaco = { g: BufferGeometry; cor: string }
const corDe = (c: Cor | string, qual: 0 | 1 = 0) => (typeof c === 'string' ? c : c[qual])
/** Cores que os blocos usam em 3D: a luz faz os três tons que no desenho plano são pintados à mão. */
export const T3 = {
  branco: '#f7f9fd', areia: '#f5dfae', azul: '#6f9ad8', marinho: '#33538a', vidro: '#a9d3ee', tijolo: '#df7f5b', madeira: '#bd8b5b', folha: '#74b873', ouro: '#f6c43b', cinza: '#b9c3d1', grafite: '#56627a', lilas: '#ae98de', agua: '#7cc7e6', escuro: '#1c335a', laje: '#c4d6ee', laje2: '#8facd6', grama: '#93ca8d', calcada: '#e6ecf5',
} as const
export const ROUPAS = [T3.tijolo, T3.azul, T3.lilas, T3.folha, T3.madeira, T3.agua, T3.marinho]
export { C, PELE }

/** Junta formas simples numa peça só: cada peça vira um único desenho para a placa de vídeo. */
export class Forma {
  private p: Pedaco[] = []
  private poe(g: BufferGeometry, cor: Cor | string) { this.p.push({ g, cor: corDe(cor) }); return this }
  /** Bloco com canto em (x, y, z), como a `caixa` dos desenhos parados. */
  bloco(x: number, y: number, z: number, w: number, d: number, h: number, cor: Cor | string) {
    return this.poe(new BoxGeometry(w, h, d).translate(x + w / 2, z + h / 2, y + d / 2), cor)
  }
  cil(x: number, y: number, z: number, r: number, h: number, cor: Cor | string, topo = r, lados = 20) {
    return this.poe(new CylinderGeometry(topo, r, h, lados).translate(x, z + h / 2, y), cor)
  }
  bola(x: number, y: number, z: number, r: number, cor: Cor | string, achata = 1, lados = 16) {
    return this.poe(new SphereGeometry(r, lados, Math.round(lados * 0.7)).scale(1, achata, 1).translate(x, z, y), cor)
  }
  /** Roda ou disco em pé, virado para y (frente) ou x (lado). */
  disco(x: number, y: number, z: number, r: number, grossura: number, cor: Cor | string, para: 'x' | 'y' = 'y') {
    const g = new CylinderGeometry(r, r, grossura, 20)
    return this.poe((para === 'y' ? g.rotateX(Math.PI / 2) : g.rotateZ(Math.PI / 2)).translate(x, z, y), cor)
  }
  argola(x: number, y: number, z: number, r: number, tubo: number, cor: Cor | string, inteira = false) {
    return this.poe(new TorusGeometry(r, tubo, 6, 20, inteira ? Math.PI * 2 : Math.PI).translate(x, z, y), cor)
  }
  /** Telhado de duas águas, com a cumeeira ao longo de x. */
  telhado(x: number, y: number, z: number, w: number, d: number, h: number, cor: Cor | string, aba = 2) {
    const [a, b, c, e] = [x - aba, x + w + aba, y - aba, y + d + aba]
    const m = (c + e) / 2
    const P = { A: [a, z, c], B: [b, z, c], D: [a, z, e], E: [b, z, e], M: [a, z + h, m], N: [b, z + h, m] }
    return this.poe(malha([P.D, P.E, P.N, P.D, P.N, P.M, P.B, P.A, P.M, P.B, P.M, P.N, P.A, P.D, P.M, P.E, P.B, P.N, P.A, P.B, P.E, P.A, P.E, P.D]), cor)
  }
  /** Triângulo em pé virado para y (a frente dos prédios com colunas). */
  frontao(x: number, y: number, z: number, w: number, d: number, h: number, cor: Cor | string) {
    const P = { A: [x, z, y + d], B: [x + w, z, y + d], M: [x + w / 2, z + h, y + d], a: [x, z, y], b: [x + w, z, y], m: [x + w / 2, z + h, y] }
    return this.poe(malha([P.A, P.B, P.M, P.b, P.a, P.m, P.B, P.b, P.m, P.B, P.m, P.M, P.a, P.A, P.M, P.a, P.M, P.m]), cor)
  }
  junta(o: Forma, x = 0, y = 0, z = 0) { for (const { g, cor } of o.p) this.p.push({ g: g.clone().translate(x, z, y), cor }); return this }
  geometria() { return funde(this.p) }
  peca(sombra = true) { return poeSombra(new Mesh(this.geometria(), TINTA()), sombra) }
  /** Chão do mundo: tem cor própria para escurecer junto com o tema. */
  chao() { return poeSombra(new Mesh(this.geometria(), new MeshLambertMaterial({ vertexColors: true })), false) }
}
function malha(v: number[][]) {
  const g = new BufferGeometry()
  g.setAttribute('position', new BufferAttribute(new Float32Array(v.flat()), 3))
  g.computeVertexNormals()
  return g
}
function funde(l: Pedaco[]) {
  const partes = l.map(({ g, cor }) => { const s = g.index ? g.toNonIndexed() : g; if (s !== g) g.dispose(); return { s, cor: new Color(cor) } })
  const n = partes.reduce((a, { s }) => a + s.getAttribute('position').count, 0)
  const [P, N, K] = [new Float32Array(n * 3), new Float32Array(n * 3), new Float32Array(n * 3)]
  let i = 0
  for (const { s, cor } of partes) {
    P.set(s.getAttribute('position').array, i)
    N.set(s.getAttribute('normal').array, i)
    for (let k = i; k < i + s.getAttribute('position').count * 3; k += 3) K.set([cor.r, cor.g, cor.b], k)
    i += s.getAttribute('position').count * 3
    s.dispose()
  }
  const g = new BufferGeometry()
  g.setAttribute('position', new BufferAttribute(P, 3))
  g.setAttribute('normal', new BufferAttribute(N, 3))
  g.setAttribute('color', new BufferAttribute(K, 3))
  return g
}

// um material só para quase tudo; é refeito a cada cena para poder ser solto inteiro
let tinta: MeshLambertMaterial | undefined
const TINTA = () => (tinta ??= new MeshLambertMaterial({ vertexColors: true }))
export function poeSombra<M extends Mesh>(m: M, v = true) { m.castShadow = v; m.receiveShadow = true; return m }
export const grupo = (...f: Object3D[]) => { const g = new Group(); if (f.length) g.add(...f); return g }
export const em = <O extends Object3D>(o: O, [x, y, z]: Ponto | [number, number, number]) => { o.position.set(x, z, y); return o }
/** Tamanho com sumiço: perto de zero a peça sai do desenho. */
export const cresce = (o: Object3D, k: number, alto = k) => { o.visible = k > 0.004; o.scale.set(k || 1e-3, alto || 1e-3, k || 1e-3) }

/** Pessoa: o mesmo peão dos desenhos, com um braço que levanta. */
export type Pessoa = Group & { braco: Object3D }
const corpos = new Map<string, BufferGeometry>()
export function pessoa(roupa: string, pele: string, tam = 1): Pessoa {
  const k = roupa + pele
  let g = corpos.get(k)
  if (!g) corpos.set(k, (g = new Forma().cil(0, 0, 0, 3.6, 9.4, roupa, 1.9).cil(0, 0, 0, 3.6, 0.6, roupa, 3.6).bola(0, 0, 11.6, 2.9, pele).geometria()))
  let b = corpos.get('braco' + k)
  if (!b) corpos.set('braco' + k, (b = new Forma().cil(0, 0, 0, 1, 8.4, roupa, 0.85, 8).bola(0, 0, 9.2, 1.35, pele).geometria()))
  const p = grupo() as Pessoa
  const corpo = grupo(poeSombra(new Mesh(g, TINTA())))
  corpo.scale.setScalar(tam)
  p.braco = em(poeSombra(new Mesh(b, TINTA())), [1.6, -1.2, 7.2])
  p.braco.rotation.set(-0.36, 0, -0.42)
  corpo.add(p.braco)
  p.add(corpo)
  return p
}
export const levanta = (p: Pessoa, k: number) => cresce(p.braco, k)

/** Marca amarela de "é aqui". */
export function anel(r: number) {
  const m = new Mesh(new RingGeometry(r - 2.2, r, 48).rotateX(-Math.PI / 2), new MeshBasicMaterial({ color: '#f6c026', transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }))
  m.renderOrder = 1
  return m
}
export function clarao(r: number, opacidade = 0.35) {
  return new Mesh(new SphereGeometry(r, 16, 12), new MeshBasicMaterial({ color: '#ffe08a', transparent: true, opacity: opacidade, depthWrite: false }))
}

/** Luz que a lâmpada joga no chão. */
export function luz(r: number, opacidade = 0.4) {
  const m = new Mesh(new CircleGeometry(r, 32).rotateX(-Math.PI / 2), new MeshBasicMaterial({ color: '#ffd968', transparent: true, opacity: opacidade, depthWrite: false }))
  m.renderOrder = 1
  return m
}

/** Cartaz que sempre olha para a pessoa: balões, números, sinais. Desenhado em código, num quadro de 256. */
export function cartaz(largura: number, desenha: (c: CanvasRenderingContext2D) => void, alto = 1) {
  const tela = document.createElement('canvas')
  tela.width = 256
  tela.height = 256 * alto
  const c = tela.getContext('2d')!
  c.lineJoin = c.lineCap = 'round'
  desenha(c)
  const textura = new CanvasTexture(tela)
  textura.colorSpace = SRGBColorSpace
  const s = new Sprite(new SpriteMaterial({ map: textura, transparent: true, depthWrite: false }))
  s.center.set(0.5, 0)
  s.userData.largura = largura
  s.userData.alto = alto
  s.renderOrder = 3
  poeCartaz(s, 1)
  return s
}
export const poeCartaz = (s: Sprite, k: number) => { s.visible = k > 0.01; const w = (s.userData.largura as number) * (k || 1e-3); s.scale.set(w, w * (s.userData.alto as number), 1) }

/** Solta tudo o que a cena pediu à placa de vídeo. */
export function solta(raiz: Scene) {
  const feito = new Set<unknown>()
  const larga = (x?: { dispose(): void } | null) => { if (x && !feito.has(x)) { feito.add(x); x.dispose() } }
  raiz.traverse((o) => {
    const m = o as Mesh & Partial<InstancedMesh>
    if (m.isInstancedMesh) m.dispose!()
    larga(m.geometry as BufferGeometry | undefined)
    for (const k of [m.material].flat() as (Material & { map?: CanvasTexture | null })[]) { larga(k?.map); larga(k) }
  })
  corpos.forEach(larga)
  corpos.clear()
  tinta = undefined
  raiz.clear()
}
