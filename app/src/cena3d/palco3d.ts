import { DirectionalLight, HemisphereLight, PCFShadowMap, PerspectiveCamera, Scene, SRGBColorSpace, Vector3, WebGLRenderer, type Object3D } from 'three'
import { solta } from './pecas3d'
import { semMovimento } from '@/lib/leitura'

/** Para onde a câmera olha (chão x e y, altura z), quanto precisa caber na tela e o giro em graus. */
export type Vista = readonly [x: number, y: number, z: number, largura: number, altura: number, giro: number]
export type Sinais = Record<string, number>
/** Uma cena é uma conta: o mesmo T dá sempre o mesmo desenho, indo ou voltando. `vida` soma, por cima, o que se mexe sozinho com o relógio t. */
/** `folga`: no computador, onde a esquerda da cena some no azul, o desenho fica centrado no pedaço que se vê. */
export type CenaPronta = { folga?: boolean; raiz: Object3D; quadro(T: number, sinais: Sinais): Vista; vida?(T: number, t: number, forca: number, sinais: Sinais): void; tema?(escuro: boolean): void }
export type Montador = (o: { en: boolean }) => CenaPronta
export type Palco3d = {
  vai(T: number, sinais?: Sinais): void
  tema(escuro: boolean): void
  mostra(v: boolean): void
  /** Os detalhes cobrem a cena: ninguém vê, nada se mexe sozinho. */
  cobre(v: boolean): void
  fim(): void
  /** Só para os testes: prende o relógio da vida num instante, ou solta. */
  relogio(t?: number): void
  mede(): { T: number; parado: boolean; quadros: number; triangulos: number; chamadas: number; geometrias: number; texturas: number; simples: boolean; ms: number[]; olho: number[]; vida: { t: number; forca: number; cansou: boolean } }
}

const FOV = 16
const chega = (de: number, para: number, k: number, perto: number) => (Math.abs(para - de) < perto ? para : de + (para - de) * k)

export function criaPalco(el: HTMLElement, monta: Montador, o: { en: boolean; escuro: boolean; forca: boolean; insiste?: boolean; T: number; sinais: Sinais; aoCair(): void }): Palco3d {
  const tela = document.createElement('canvas')
  tela.className = 'block size-full'
  const r = new WebGLRenderer({ canvas: tela, antialias: true, alpha: true, powerPreference: 'low-power', failIfMajorPerformanceCaveat: !o.forca })
  r.outputColorSpace = SRGBColorSpace
  r.shadowMap.enabled = true
  r.shadowMap.type = PCFShadowMap
  r.setClearColor(0, 0)

  const mundo = new Scene()
  const ceu = new HemisphereLight()
  const sol = new DirectionalLight()
  sol.position.set(60, 230, 150)
  sol.castShadow = true
  sol.shadow.mapSize.set(1024, 1024)
  sol.shadow.bias = -0.0006
  sol.shadow.normalBias = 0.6
  mundo.add(ceu, sol, sol.target)
  const cena = monta(o)
  mundo.add(cena.raiz)
  const camera = new PerspectiveCamera(FOV, 1, 60, 6000)
  const alvo = new Vector3()

  let T = o.T
  let quer = o.T
  const agora: Sinais = { ...o.sinais }
  let querSinais = o.sinais
  let id = 0
  let antes = 0
  let naTela = true
  let vivo = true
  let simples = false
  let quadros = 0
  let lentos = 0
  const ms: number[] = []
  // a vida: um relógio próprio, a uns 30 quadros por segundo, que só anda quando há quem veja
  let relogio = 0
  let preso = false
  let forca = 0
  let coberto = false
  let cansou = false
  let espera = 0
  let quieto = true
  const animado = () => !!cena.vida && !semMovimento() && !cansou && !preso

  function tema(escuro: boolean) {
    ceu.color.set(escuro ? '#c3d4f5' : '#ffffff')
    ceu.groundColor.set(escuro ? '#33446b' : '#a9bddb')
    ceu.intensity = escuro ? 1.05 : 1.5
    sol.color.set(escuro ? '#e8eeff' : '#fff7e6')
    sol.intensity = escuro ? 2.1 : 2.5
    cena.tema?.(escuro)
    pede()
  }
  let folga = 1
  // no celular a cena não some na beirada: dá para chegar um pouco mais perto
  let perto = 1
  function tamanho() {
    const w = el.clientWidth
    const h = el.clientHeight
    if (!w || !h) return
    r.setPixelRatio(simples ? 1 : Math.min(devicePixelRatio, 2, Math.sqrt(1_600_000 / (w * h))))
    r.setSize(w, h, false)
    camera.aspect = w / h
    const some = cena.folga && getComputedStyle(el.parentElement!).maskImage !== 'none'
    folga = some ? 1.08 : 1
    if (some) camera.setViewOffset(w, h, -0.055 * w, 0, w, h)
    else camera.clearViewOffset()
    // quem pediu folga já tem placas até a beirada
    perto = !cena.folga && w < 560 && getComputedStyle(el.parentElement!).maskImage === 'none' ? 0.93 : 1
    camera.updateProjectionMatrix()
    pede()
  }
  function desenha() {
    const [x, y, z, largura, altura, giro] = cena.quadro(T, agora)
    cena.vida?.(T, relogio, forca, agora)
    const meia = Math.tan((FOV / 2) * (Math.PI / 180))
    const longe = Math.max(altura / 2 / meia, (largura * folga * perto) / 2 / meia / camera.aspect)
    const a = Math.PI / 4 + (giro * Math.PI) / 180
    const sobe = 0.6155
    alvo.set(x, z, y)
    camera.position.set(x + Math.sin(a) * Math.cos(sobe) * longe, z + Math.sin(sobe) * longe, y + Math.cos(a) * Math.cos(sobe) * longe)
    camera.lookAt(alvo)
    // a sombra acompanha o pedaço do mundo que aparece
    const s = Math.min(230, Math.max(largura, altura) * 0.75)
    sol.position.set(x + s * 0.5, z + s * 2, y + s * 1.25)
    sol.target.position.copy(alvo)
    const c = sol.shadow.camera
    c.left = c.bottom = -s
    c.right = c.top = s
    c.near = 1
    c.far = s * 5
    c.updateProjectionMatrix()
    r.render(mundo, camera)
    quadros++
  }
  function roda(t: number) {
    id = 0
    if (!vivo) return
    const passou = antes ? t - antes : 16
    const k = 1 - Math.exp(-Math.min(passou, 60) / 110)
    // um pulo grande (menu, link) troca de cena de uma vez: a câmera não atravessa a história correndo
    T = Math.abs(quer - T) > 1.6 ? quer : chega(T, quer, k, 0.002)
    let parado = T === quer
    for (const n in querSinais) {
      agora[n] = chega(agora[n] ?? 0, querSinais[n], k * 0.6, 0.004)
      parado &&= agora[n] === querSinais[n]
    }
    if (!preso) {
      relogio += Math.min(passou, 100) / 1000
      forca = chega(forca, animado() ? 1 : 0, 1 - Math.exp(-Math.min(passou, 100) / 350), 0.004)
    }
    const c = performance.now()
    desenha()
    ms.push(performance.now() - c)
    if (ms.length > 240) ms.shift()
    // aparelho que não acompanha: tira a sombra e baixa a nitidez; se ainda pesar, a vida para e a história continua
    if (antes && quadros > 12) {
      lentos = passou > (quieto ? 75 : 38) ? lentos + 1 : Math.max(0, lentos - 1)
      if (lentos > 14) {
        lentos = 0
        if (!simples) {
          simples = true
          r.shadowMap.enabled = false
          sol.castShadow = false
          tamanho()
        } else if (quieto && !o.insiste) cansou = true
      }
    }
    if (quieto !== parado) lentos = 0
    quieto = parado
    const mexe = animado() ? !coberto : !preso && forca > 0
    antes = parado && !mexe ? 0 : t
    if (!parado) pede()
    else if (mexe) espera = setTimeout(pede, 28)
  }
  function pede() {
    clearTimeout(espera)
    if (vivo && naTela && !document.hidden) id ||= requestAnimationFrame(roda)
  }
  function dorme() {
    clearTimeout(espera)
    cancelAnimationFrame(id)
    id = 0
  }
  const olha = () => { antes = 0; if (document.hidden) dorme(); else pede() }
  const caiu = (e: Event) => { e.preventDefault(); fim(); o.aoCair() }
  const medidor = new ResizeObserver(tamanho)
  function fim() {
    if (!vivo) return
    vivo = false
    dorme()
    medidor.disconnect()
    document.removeEventListener('visibilitychange', olha)
    tela.removeEventListener('webglcontextlost', caiu)
    solta(mundo)
    sol.shadow.dispose()
    r.dispose()
    r.forceContextLoss()
    tela.remove()
  }
  tela.addEventListener('webglcontextlost', caiu)
  document.addEventListener('visibilitychange', olha)
  try {
    tema(o.escuro)
    tamanho()
    dorme()
    desenha()
  } catch (e) {
    fim()
    throw e
  }
  el.append(tela)
  medidor.observe(el)
  return {
    vai(t, s) { quer = t; if (s) querSinais = s; if (T !== quer || s) quieto = false; pede() },
    tema,
    mostra(v) { naTela = v; if (v) olha(); else dorme() },
    cobre(v) { if (v !== coberto) { coberto = v; olha() } },
    relogio(t) { preso = t !== undefined; if (preso) { relogio = t!; forca = 1 } olha() },
    fim,
    mede: () => ({ T, parado: T === quer && quieto, quadros, triangulos: r.info.render.triangles, chamadas: r.info.render.calls, geometrias: r.info.memory.geometries, texturas: r.info.memory.textures, simples, ms: [...ms], olho: [...camera.position.toArray(), ...cena.raiz.children.flatMap((c) => (c.visible ? [...c.position.toArray(), c.scale.x] : [-1]))].map((v) => +v.toFixed(3)), vida: { t: relogio, forca, cansou } }),
  }
}
