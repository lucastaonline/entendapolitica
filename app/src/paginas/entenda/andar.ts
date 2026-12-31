import { useCallback, useEffect, useRef, useState, type RefObject } from 'react'

/** Celular deitado e computador: a cena fica ao lado do texto. A mesma regra está em entenda.css. */
export const LADO = '(min-width: 1024px), (min-width: 560px) and (max-height: 480px)'
const calmo = () => matchMedia('(prefers-reduced-motion: reduce)').matches
const doca = () => document.querySelector<HTMLElement>('.doca')

/** O pedaço da tela onde se lê: depois da cena, antes dos botões. */
export function janela() {
  const lado = matchMedia(LADO).matches
  const barra = document.querySelector<HTMLElement>('.barra-historia')
  const topo = barra && getComputedStyle(barra).position === 'sticky' ? barra.offsetHeight : 0
  const d = doca()
  const de = topo + (lado ? 0 : (document.querySelector<HTMLElement>('.cena')?.offsetHeight ?? 0))
  return { lado, de, ate: d ? innerHeight - (parseFloat(getComputedStyle(d).bottom) || 0) - d.offsetHeight : innerHeight }
}
export const momentos = () => [...document.querySelectorAll<HTMLElement>('.momento')]
/** A linha dos olhos: o que passou dela é o que a pessoa está lendo. */
export const linhaDosOlhos = () => { const { de, ate } = janela(); return de + (ate - de) / 2 }
export function momentoAtual() {
  const ms = momentos()
  if (innerHeight + scrollY >= document.documentElement.scrollHeight - 4) return ms.length - 1
  const linha = linhaDosOlhos()
  let k = 0
  ms.forEach((m, i) => { if (m.getBoundingClientRect().top <= linha) k = i })
  return k
}
/** No celular, uma pergunta comprida toma um pedaço do lugar da cena, para as respostas caberem. */
export function sobeDe(m?: HTMLElement) {
  const { lado, de, ate } = janela()
  if (!m || lado || !m.querySelector('[role=group] button')) return 0
  const cena = document.querySelector<HTMLElement>('.cena')?.offsetHeight ?? 0
  return Math.round(Math.max(0, Math.min(Math.max(cena * 0.5, Math.min(cena * 0.66, 90), cena - (innerHeight < 600 ? 46 : innerHeight * 0.14)), (m.firstElementChild as HTMLElement).offsetHeight + 20 - (ate - de))))
}
/** O primeiro momento é o começo da página, com o cabeçalho do site. */
export const ondeFica = (m: HTMLElement) => (m === momentos()[0] ? 0 : m.getBoundingClientRect().top + scrollY - janela().de + sobeDe(m))
/** Pergunta e fim: ali os toques seguidos param, para ninguém pular sem querer. */
const segura = (m?: HTMLElement) => m?.dataset.segura !== undefined

let salto = 0
/** Muda a altura das coisas sem tirar do lugar a frase que está sendo lida. */
export function semPular(muda: () => void) {
  const m = momentos()[momentoAtual()]
  const y = scrollY
  const antes = m.getBoundingClientRect().top
  muda()
  const acerta = () => scrollBy({ top: m.getBoundingClientRect().top - antes, behavior: 'instant' })
  acerta()
  // com "menos movimento", o site troca as medidas numa transição de 0,01 ms: a altura nova só vale depois do quadro
  if (calmo()) requestAnimationFrame(() => requestAnimationFrame(acerta))
  salto += scrollY - y
}

export type Andar = {
  /** `gesto`: a roda ou o dedo, que já contam um por vez. */
  anda(d: 1 | -1, gesto?: boolean): void
  /** Vai direto para um momento, sem anunciar. */
  leva(i: number): void
  para(): void
  /** Os botões acabaram de mudar embaixo do dedo: um toque agora ainda era do botão de antes. */
  cedo(): boolean
  /** A página está indo para um momento agora. */
  viaja(): boolean
  aviso: string
  vezes: number
}

/** Os botões rolam a página de verdade, uma frase por vez. Os gestos (gestos.ts) passam por aqui também. */
export function useAndar(aoSair: RefObject<(d: 1 | -1, i: number) => void>): Andar {
  const [aviso, setAviso] = useState('')
  const [vezes, setVezes] = useState(0)
  const alvo = useRef<number>(undefined)
  const id = useRef(0)
  const chegou = useRef(-1e4)
  const para = useCallback(() => {
    cancelAnimationFrame(id.current)
    id.current = 0
    alvo.current = undefined
  }, [])
  const desliza = useCallback((destino: () => number) => {
    const correndo = !!id.current
    cancelAnimationFrame(id.current)
    const fim = () => { id.current = 0; alvo.current = undefined; chegou.current = performance.now() }
    if (calmo()) {
      scrollTo({ top: destino(), behavior: 'instant' })
      return fim()
    }
    let y0 = scrollY
    const dura = Math.abs(destino() - y0) < innerHeight * 0.2 ? 420 : correndo ? 750 : 880
    let t0 = 0
    let posto = y0
    salto = 0
    const passo = (t: number) => {
      y0 += salto
      posto += salto
      salto = 0
      // alguém mexeu na página no meio do caminho: ela fica onde a pessoa pôs
      if (Math.abs(scrollY - posto) > 3) return para()
      t0 ||= t
      const x = Math.min(1, (t - t0) / dura)
      const e = 1 - (1 - x) ** 2.2
      const k = correndo ? 1 - (1 - x) ** 3 : (e + e * e * (3 - 2 * e)) / 2
      scrollTo({ top: y0 + (destino() - y0) * k, behavior: 'instant' })
      posto = scrollY
      if (x < 1) id.current = requestAnimationFrame(passo)
      else fim()
    }
    id.current = requestAnimationFrame(passo)
  }, [para])
  const leva = useCallback((i: number) => {
    const m = momentos()[i]
    if (!m) return
    alvo.current = i
    desliza(() => ondeFica(m))
  }, [desliza])
  const viaja = useCallback(() => !!id.current, [])
  const cedo = useCallback(() => alvo.current !== undefined || performance.now() - chegou.current < 450, [])

  const anda = useCallback((d: 1 | -1, gesto = false) => {
    const ms = momentos()
    const { de, ate } = janela()
    const indo = alvo.current
    const i = indo ?? momentoAtual()
    let j = i + d
    if (d > 0 && segura(ms[i]) && (gesto ? indo !== undefined : cedo())) return
    if (indo === undefined && d > 0) {
      const falta = ms[i].getBoundingClientRect().top - de
      const sobra = ([...ms[i].querySelectorAll('[data-fala]')].pop()?.getBoundingClientRect().bottom ?? 0) - ate
      if (i && falta > (ate - de) * 0.3) j = i
      else if (sobra > 6 && !segura(ms[i])) {
        // letra muito grande: primeiro mostra o resto da frase
        const y = scrollY + Math.min(sobra + 16, (ate - de) * 0.8)
        return desliza(() => y)
      }
    }
    // depois de rolar muito num momento comprido, voltar mostra primeiro o começo dele
    if (indo === undefined && d < 0 && de - sobeDe(ms[i]) - ms[i].getBoundingClientRect().top > (ate - de) * 0.3) j = i
    if (j < 0 || j >= ms.length) return
    aoSair.current(d, i)
    const m = ms[j]
    const foca = segura(m) || j === 0
    setVezes((v) => v + 1)
    setAviso([...m.querySelectorAll<HTMLElement>(foca ? '[data-fala]' : 'h1, h2, [data-fala]')].map((x) => x.innerText).join('. '))
    if (foca) m.closest<HTMLElement>('section')?.focus({ preventScroll: true })
    alvo.current = j
    desliza(() => ondeFica(m))
  }, [aoSair, cedo, desliza])

  useEffect(() => para, [para])
  return { anda, leva, para, cedo, viaja, aviso, vezes }
}
