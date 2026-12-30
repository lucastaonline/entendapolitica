import type { Mesh, Object3D, Sprite } from 'three'
import { entre, macio, mistura, vistaEm, vive, type Ponto } from './linha'
import type { CenaPronta, Sinais, Vista } from './palco3d'
import { cresce, em, Forma, grupo, levanta, PELE, pessoa, poeCartaz, ROUPAS, T3, type Pessoa } from './pecas3d'
import { balanca, ciclo, morro, peso, respira } from './vivo'

/** Lugar visto por quem olha, a partir de um centro: d para a direita da tela, f para perto. */
export const daqui = ([x, y, z]: Ponto) => (d: number, f: number, alto = 0): Ponto => [x + (d + f) * Math.SQRT1_2, y + (f - d) * Math.SQRT1_2, z + alto]
/** n lugares em meia roda, abertos para quem olha. */
export const meiaRoda = (la: ReturnType<typeof daqui>, n: number, r: number, i: number, abre = 0.5, alto = 0): Ponto => { const a = Math.PI * (1 + abre / 2 - ((1 + abre) * i) / Math.max(1, n - 1)); return la(Math.cos(a) * r, -Math.sin(a) * r * 0.8, alto) }

type Lugar = Ponto | ((T: number, s: Sinais) => Ponto)
/** De que momento até que momento a peça está em cena. */
export type Faixa = readonly [de: number, ate?: number]
type Peca = { o: Object3D; lugar: Lugar; faixas: readonly Faixa[]; tam: number; giro: [number, number, number]; quando?: (T: number, s: Sinais) => number }
export type Momento = {
  /** Câmera: chão x e y, altura z, largura e altura que precisam caber, giro. */
  v: Vista
  /** Onde cada pessoa está. Sem lista, fica quem estava; null, sai de cena. */
  g?: readonly (Ponto | null)[]
  /** Quem está com a mão levantada. */
  maos?: (i: number) => boolean
  /** Pergunta: com a resposta certa, todos levantam a mão. */
  q?: string
  /** O que se repete enquanto a pessoa lê. k é a força, de 0 a 1. */
  vida?: (k: number, t: number, s: Sinais) => void
}

/** Roteiro: cada peça diz quando está em cena, cada momento diz a câmera, as pessoas e o gesto que se repete. */
export function roteiro(n: number, veste: Record<number, string> = {}) {
  const raiz = grupo()
  const pecas: Peca[] = []
  const matas: Mesh[] = []
  const gente: Pessoa[] = Array.from({ length: n }, (_, i) => pessoa(veste[i] ?? ROUPAS[(i * 3) % ROUPAS.length], PELE[(i * 2 + 1) % PELE.length]))
  raiz.add(...gente)
  const tem = <O extends Object3D>(o: O, lugar: Lugar, faixas: readonly Faixa[] = [[-9]], mais: { tam?: number; gira?: number; quando?: Peca['quando'] } = {}) => {
    pecas.push({ o, lugar, faixas, tam: mais.tam ?? 1, giro: [o.rotation.x, mais.gira ?? o.rotation.y, o.rotation.z], quando: mais.quando })
    raiz.add(o)
    return o
  }
  /** Peça que só aparece quando a vida a chama. */
  const solto = <O extends Object3D>(o: O) => tem(o, [0, 0, 0], [])
  const soltos = <O extends Object3D>(o: O, n: number) => Array.from({ length: n }, (_, i) => solto(i ? (o.clone() as O) : o))
  const arvores = (l: readonly (readonly [number, number, number?])[]) => l.forEach(([x, y, k = 1]) => matas.push(tem(new Forma().cil(0, 0, 0, 1.5 * k, 7 * k, T3.madeira, 1.2 * k, 8).bola(0, 0, 12.5 * k, 6.4 * k, T3.folha).bola(2 * k, 1.5 * k, 17 * k, 4.4 * k, '#86c684').peca(), [x, y, 0])))

  function pronta(momentos: readonly Momento[], pisos: readonly Mesh[] = []): CenaPronta {
    const vistas = momentos.map((m) => m.v)
    const poses: (readonly (Ponto | null)[])[] = []
    momentos.forEach((m, i) => poses.push(m.g ?? poses[i - 1] ?? []))
    const ultimo = momentos.length - 1
    function quadro(T: number, s: Sinais): Vista {
      for (const { o, lugar, faixas, tam, giro, quando } of pecas) {
        let k = 0
        for (const [de, ate] of faixas) k = Math.max(k, de < 0 && ate === undefined ? 1 : vive(T, de - 0.55, ate === undefined ? 1e6 : ate + 0.2, 0.4))
        if (quando) k *= quando(T, s)
        em(o, typeof lugar === 'function' ? lugar(T, s) : lugar)
        o.rotation.set(...giro)
        if ((o as unknown as Sprite).isSprite) poeCartaz(o as unknown as Sprite, k * tam)
        else cresce(o, k * tam)
      }
      const i = Math.min(Math.floor(T), ultimo)
      const j = Math.min(i + 1, ultimo)
      const anda = macio((T - i - 0.12) / 0.74)
      gente.forEach((g, n) => {
        const de = poses[i][n]
        const ate = poses[j][n]
        const a = de ?? ate
        const b = ate ?? de
        if (!a || !b) { g.visible = false; return }
        const longe = Math.hypot(b[0] - a[0], b[1] - a[1])
        // longe demais para ir a pé: some de um lugar e aparece no outro
        const pula = longe > 150
        const pulo = longe > 3 && !pula ? Math.abs(Math.sin(anda * Math.PI * 3)) * 1.8 : 0
        em(g, pula ? (anda < 0.5 ? a : b) : [mistura(a[0], b[0], anda), mistura(a[1], b[1], anda), mistura(a[2], b[2], anda) + pulo])
        cresce(g, pula ? Math.abs(1 - 2 * anda) : !de ? anda : !ate ? 1 - anda : 1)
        const mao = (m: number) => (momentos[m].maos?.(n) ? 1 : momentos[m].q ? Math.max(0, s[momentos[m].q!] ?? 0) : 0)
        levanta(g, mistura(mao(i), mao(j), anda))
      })
      return vistaEm(T, vistas)
    }
    function vida(T: number, t: number, forca: number, s: Sinais) {
      gente.forEach((g, n) => { if (g.visible) respira(g, n, t, forca) })
      matas.forEach((a, n) => { if (a.visible) balanca(a, n, t, forca) })
      for (let m = Math.max(0, Math.floor(T)); m <= Math.min(ultimo, Math.ceil(T)); m++) {
        const k = peso(T, m) * forca
        if (k > 0.004) momentos[m].vida?.(k, t, s)
      }
    }
    const tema = (escuro: boolean) => pisos.forEach((p) => (p.material as unknown as { color: { set(c: string): void } }).color.set(escuro ? '#5c6f96' : '#ffffff'))
    return { raiz, quadro, vida, tema }
  }
  return { raiz, gente, tem, solto, soltos, arvores, pronta }
}

// ---- gestos que se repetem, para qualquer cena ----
/** Mostra a peça no tamanho dado, na força k. */
export const mostra = (o: Object3D, k: number, tam = 1) => { if ((o as unknown as Sprite).isSprite) poeCartaz(o as unknown as Sprite, k * tam); else cresce(o, k * tam) }
export const poe = (o: Object3D, p: Ponto) => em(o, p)
/** Peça que chega por um caminho, fica um pouco e some; e de novo. */
export function chegaEFica(o: Object3D, k: number, x: number, de: Ponto, ate: Ponto, alto: number, tam = 1, ida = 0.4) {
  const v = macio(x / ida)
  em(o, [mistura(de[0], ate[0], v), mistura(de[1], ate[1], v), mistura(de[2], ate[2], v) + Math.sin(Math.PI * v) * alto])
  mostra(o, k * entre(x, 0, 0.08) * (1 - entre(x, 0.9, 1)), tam)
}
/** Sinal que bate no papel: cresce, fica, some. */
export const carimba = (o: Object3D, k: number, x: number, a: number, b = 0.92, tam = 1) => mostra(o, k * morro(x, a, a + 0.07, b, b + 0.07) * (1 + 0.25 * morro(x, a, a + 0.05, a + 0.05, a + 0.12)), tam)
/** Um anel que passa de lugar em lugar. */
export function passaAnel(o: Object3D, k: number, t: number, lugares: readonly Ponto[], dura = 2.4) {
  const x = ciclo(t, dura * lugares.length) * lugares.length
  const i = Math.floor(x) % lugares.length
  em(o, lugares[i])
  mostra(o, k * morro(x - i, 0, 0.16, 0.84, 1))
  return i
}
/** Pula de leve quando é a vez dela. */
export const salta = (o: Object3D, k: number, alto = 3) => { o.position.y += k * alto }
