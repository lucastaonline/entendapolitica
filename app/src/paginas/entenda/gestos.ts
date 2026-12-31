import { useEffect, useRef } from 'react'
import { janela, momentoAtual, momentos, ondeFica, type Andar } from './andar'

const DELA = '[role=dialog], [data-radix-popper-content-wrapper], [role=listbox], [role=menu], textarea, select, input'
const detalhes = () => [...document.querySelectorAll<HTMLElement>('.detalhes:not([hidden])')]
const LARGAM = ['wheel', 'touchstart', 'keydown', 'pointerdown']
const ampliado = () => (window.visualViewport?.scale ?? 1) > 1.05
/** Quanto da tela está tomado por um "Saber mais" aberto. */
const lendo = () => detalhes().reduce((s, d) => { const r = d.getBoundingClientRect(); return s + Math.max(0, Math.min(r.bottom, innerHeight) - Math.max(r.top, 0)) }, 0) / innerHeight
/** Até onde a página desce dentro de um momento que não cabe na tela. */
const faixaDe = (m: HTMLElement) => {
  const de = ondeFica(m)
  const miolo = (m === momentos()[0] ? [...m.querySelectorAll('[data-fala]')].pop() : m.firstElementChild)?.getBoundingClientRect().bottom ?? 0
  return [de, Math.max(de, scrollY + miolo - janela().ate)] as const
}
const temRolagem = (alvo: EventTarget | null, d: number) => {
  for (let e = alvo as HTMLElement | null; e && e !== document.body && e instanceof Element; e = e.parentElement) {
    if (e.matches(DELA)) return true
    if (e.scrollHeight > e.clientHeight + 1 && /auto|scroll/.test(getComputedStyle(e).overflowY) && (d > 0 ? e.scrollTop + e.clientHeight < e.scrollHeight - 1 : e.scrollTop > 0)) return true
  }
  return false
}

/** Quem cuida do gesto: a história (um momento), o texto comprido (até o fim dele) ou o navegador. */
function dono(d: 1 | -1, alvo: EventTarget | null): 'historia' | 'texto' | 'pagina' {
  if (ampliado() || temRolagem(alvo, d) || lendo() > 0.4) return 'pagina'
  const ms = momentos()
  const i = momentoAtual()
  const m = ms[i]
  if (!m) return 'pagina'
  const ultimo = ms.length - 1
  if (i === ultimo && scrollY > faixaDe(m)[1] + 6) return 'pagina'
  const vizinho = d > 0 ? m.closest('.passinho')?.querySelector('.detalhes') : m.closest('.passinho')?.previousElementSibling?.querySelector('.detalhes')
  const naBeira = d > 0 ? ms[i + 1]?.closest('.passinho') !== m.closest('.passinho') : ms[i - 1]?.closest('.passinho') !== m.closest('.passinho')
  if (vizinho && naBeira && !vizinho.hasAttribute('hidden')) return 'pagina'
  const [de, ate] = faixaDe(m)
  if (ate > de + 6 && scrollY >= de - 6 && (d > 0 ? scrollY < ate - 6 : scrollY > de + 6)) return 'texto'
  return (d > 0 ? i === ultimo : i === 0 && scrollY < 6) ? 'pagina' : 'historia'
}

/**
 * Um gesto, um momento. Roda, touchpad, dedo e teclas fazem o mesmo que Continuar e Voltar, e a página
 * só descansa num momento inteiro. O encaixe do navegador (scroll-snap) não serve: medido no Edge, um clique
 * da roda volta para trás e um empurrão no touchpad pula cinco momentos.
 */
export function useGestos(ligado: boolean, andar: Andar) {
  const a = useRef(andar)
  useEffect(() => { a.current = andar })
  useEffect(() => {
    if (!ligado) return
    let saiu = -1e4
    let rumo = 0
    let quem: ReturnType<typeof dono> = 'historia'
    const anda = (d: 1 | -1) => {
      saiu = performance.now()
      rumo = d
      a.current.anda(d, true)
    }
    const viaja = () => a.current.viaja()
    // quem sai de um "Saber mais" no embalo para no primeiro momento, sem passar correndo pelos outros
    let margem: [number, number] | undefined
    let preso = false
    // batidas sem nenhum giro. Página travada não bate: assim um engasgo no meio do embalo não parece uma pausa da pessoa
    let calado = 9
    let relogio = 0
    const conta = () => {
      calado = 0
      relogio ||= window.setInterval(() => {
        if (++calado < 4) return
        clearInterval(relogio)
        relogio = 0
        if (preso) solta()
      }, 45)
    }
    const raiz = document.documentElement
    const solta = () => { preso = false; margem = undefined; raiz.style.overflowY = raiz.style.scrollbarGutter = '' }
    const segura = () => { preso = true; conta() }
    const marcaMargem = () => {
      margem = undefined
      const ms = momentos()
      const d = detalhes().find((x) => { const r = x.getBoundingClientRect(); return r.bottom > 0 && r.top < innerHeight })
      if (ampliado()) return
      // quem volta do rodapé para no último momento
      if (!d) {
        const fim = ondeFica(ms[ms.length - 1])
        if (momentoAtual() === ms.length - 1 && scrollY >= fim - 3) margem = [fim, Infinity]
        return
      }
      const depois = ms.findIndex((m) => d.compareDocumentPosition(m) & Node.DOCUMENT_POSITION_FOLLOWING)
      if (depois > 0) margem = [ondeFica(ms[depois - 1]), ondeFica(ms[depois])]
    }
    const cabe = (y: number) => { const [de, ate] = faixaDe(momentos()[momentoAtual()]); return Math.max(de, Math.min(ate, y)) }

    // roda e touchpad: a sobra do embalo faz parte do mesmo gesto
    let ultimo = -1e4
    let sentido = 0
    let soma = 0
    // [mais forte, mais fraco desde então], por evento e por quadro: num aparelho lento, vários empurrõezinhos chegam somados num só
    let picos = [0, 0]
    let vales = [0, 0]
    let gasto = false
    let meta = 0
    const roda = (e: WheelEvent) => {
      if (e.ctrlKey || e.metaKey || e.shiftKey || e.defaultPrevented || Math.abs(e.deltaX) >= Math.abs(e.deltaY)) return
      const y = e.deltaY * (e.deltaMode === 1 ? 33 : e.deltaMode === 2 ? innerHeight : 1)
      const d = y > 0 ? 1 : -1
      const forca = Math.abs(y)
      const agora = performance.now()
      const outro = d !== sentido
      const passou = e.timeStamp - ultimo
      const parou = passou > 170 && calado > 2
      const agoras = [forca, forca * 16 / Math.max(16, passou)]
      // o embalo só diminui: se a força voltou a crescer, ou não caiu, é a pessoa de novo
      const empurrou = gasto && !viaja() && agora - saiu > 800 && forca > 10 && (agoras.every((f, i) => f > vales[i] * 1.8 + 6) || agoras.every((f, i) => f >= picos[i] * 0.8))
      ultimo = e.timeStamp
      conta()
      if (outro || parou || empurrou) {
        sentido = d
        soma = 0
        picos = [0, 0]
        vales = [0, 0]
        gasto = false
        quem = viaja() ? 'historia' : dono(d, e.target)
        meta = scrollY
        if (quem === 'pagina' && !preso) marcaMargem()
      } else {
        vales = agoras.map((f, i) => (f >= picos[i] ? f : Math.min(vales[i], f)))
        picos = agoras.map((f, i) => Math.max(picos[i], f))
      }
      if (quem === 'pagina') {
        if (!preso) a.current.para()
        return
      }
      if (e.cancelable) e.preventDefault()
      soma += forca
      if (quem === 'texto') {
        meta = cabe(meta + y)
        scrollTo({ top: meta, behavior: forca >= 40 ? 'smooth' : 'instant' })
        return
      }
      if (gasto || soma < 8) return
      gasto = true
      if (viaja() && rumo === d && agora - saiu < 450) return
      anda(d)
    }

    // dedo: anda assim que dá para saber o rumo, sem esperar soltar
    let x0 = 0
    let y0 = 0
    let y1 = 0
    let v = 0
    let t1 = 0
    let dedo: 'espera' | 'historia' | 'texto' | 'solto' = 'solto'
    let foi = 0
    let tocando = false
    const poe = (e: TouchEvent) => {
      tocando = true
      dedo = e.touches.length === 1 && !ampliado() ? 'espera' : 'solto'
      foi = 0
      v = 0
      const t = e.touches[0]
      x0 = t.clientX
      y0 = y1 = t.clientY
      t1 = e.timeStamp
    }
    const mexe = (e: TouchEvent) => {
      if (dedo === 'solto') return
      if (e.touches.length > 1) { dedo = 'solto'; return }
      const t = e.touches[0]
      const dy = y0 - t.clientY
      if (dedo === 'espera') {
        if (Math.abs(dy) < 3 && Math.abs(t.clientX - x0) < 3) return
        if (Math.abs(t.clientX - x0) > Math.abs(dy)) { dedo = 'solto'; return }
        const q = viaja() ? 'historia' : dono(dy > 0 ? 1 : -1, e.target)
        if (q === 'pagina') { dedo = 'solto'; a.current.para(); marcaMargem(); return }
        dedo = q
      }
      if (e.cancelable) e.preventDefault()
      if (dedo === 'texto') {
        scrollTo({ top: cabe(scrollY + y1 - t.clientY), behavior: 'instant' })
        v = (y1 - t.clientY) / Math.max(1, e.timeStamp - t1)
        y1 = t.clientY
        t1 = e.timeStamp
        return
      }
      const d = dy > 0 ? 1 : -1
      if (Math.abs(dy) < 22) return
      if (d !== foi) anda(d)
      foi = d
      // daqui, só conta se o dedo mudar de rumo
      y0 = d > 0 ? Math.min(y0, t.clientY + 22) : Math.max(y0, t.clientY - 22)
    }
    const tira = (e: TouchEvent) => {
      if (e.touches.length) return
      tocando = false
      if (dedo === 'texto' && Math.abs(v) > 0.3) scrollTo({ top: cabe(scrollY + v * 260), behavior: 'smooth' })
      dedo = 'solto'
      assenta()
    }

    const tecla = (e: KeyboardEvent) => {
      if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey) return
      const espaco = e.key === ' '
      const d = e.key === 'ArrowDown' || e.key === 'PageDown' || (espaco && !e.shiftKey) ? 1 : e.key === 'ArrowUp' || e.key === 'PageUp' || espaco ? -1 : 0
      const el = e.target as HTMLElement
      if (!d || (e.shiftKey && !espaco) || el.closest?.(`${DELA}, [role=radio], [contenteditable]`) || document.querySelector('[role=dialog][data-state=open]')) return
      if (espaco && el.closest?.('a, button, summary, [role=button], [role=switch]')) return
      const q = viaja() ? 'historia' : dono(d, null)
      if (q === 'pagina') return a.current.para()
      e.preventDefault()
      if (q === 'texto') return scrollTo({ top: cabe(scrollY + d * (e.key.startsWith('Arrow') ? 60 : innerHeight * 0.4)), behavior: 'smooth' })
      if (!e.repeat || !viaja()) anda(d)
    }

    // a barra de rolagem, o foco e a saída de um "Saber mais" param em qualquer lugar: a página vai ao momento mais próximo
    let y9 = scrollY
    let desceu = 0
    let id = 0
    // girou o celular, mudou a janela ou a letra: as alturas mudam todas, e a página volta para onde a pessoa lia
    let ficou: { el: HTMLElement; momento: boolean; y: number } | undefined
    let firme = 0
    const anota = () => {
      const ms = momentos()
      if (!ms.length) return
      const meio = document.elementFromPoint(innerWidth / 2, innerHeight / 2) as HTMLElement | null
      if (meio?.closest('.detalhes')) {
        ficou = { el: meio, momento: false, y: meio.getBoundingClientRect().top / innerHeight }
        return
      }
      const el = ms[momentoAtual()]
      const [de, ate] = faixaDe(el)
      ficou = scrollY >= de - 6 && scrollY <= ate + 6 ? { el, momento: true, y: 0 } : undefined
    }
    const larga = () => { cancelAnimationFrame(firme); firme = 0 }
    const tamanho = () => [innerWidth, innerHeight, parseFloat(getComputedStyle(raiz).fontSize)]
    let era = tamanho()
    const mudou = () => {
      const e = tamanho()
      const [l, a, f] = e.map((x, i) => Math.abs(x - era[i]))
      if (!l && !a && !f) return
      era = e
      // a barra de endereço do celular que some e volta não conta
      if (!ficou?.el.isConnected || tocando || ampliado() || (!l && !f && a < 130)) return
      larga()
      const fim = performance.now() + 450
      const poe = () => {
        if (!ficou || viaja()) return larga()
        scrollTo({ top: ficou.momento ? ondeFica(ficou.el) : scrollY + ficou.el.getBoundingClientRect().top - ficou.y * innerHeight, behavior: 'instant' })
        firme = performance.now() < fim ? requestAnimationFrame(poe) : 0
        if (!firme) assenta()
      }
      poe()
    }
    const olheiro = new ResizeObserver(mudou)
    const historinha = document.querySelector('.historinha')
    if (historinha) olheiro.observe(historinha)
    const assenta = () => { clearTimeout(id); id = window.setTimeout(pousa, 160) }
    const pousa = () => {
      if (firme || tocando || viaja() || ampliado() || !momentos().length) return
      anota()
      if (lendo() > 0.1) return
      const ms = momentos()
      const i = momentoAtual()
      const [de, ate] = faixaDe(ms[i])
      if (scrollY >= de - 3 && (scrollY <= ate + 3 || i === ms.length - 1)) return
      const passou = scrollY - (scrollY < de ? de : ate)
      const muito = Math.abs(passou) > innerHeight * 0.12 && Math.sign(passou) === desceu
      a.current.leva(Math.max(0, Math.min(ms.length - 1, i + (muito ? desceu : 0))))
    }
    const rola = () => {
      if (Math.abs(scrollY - y9) > 1) desceu = Math.sign(scrollY - y9)
      y9 = scrollY
      if (margem && !preso && !viaja() && (scrollY > margem[1] + 1 || scrollY < margem[0] - 1)) {
        raiz.style.scrollbarGutter = 'stable'
        raiz.style.overflowY = 'hidden'
        scrollTo({ top: scrollY > margem[1] ? margem[1] : margem[0], behavior: 'instant' })
        segura()
      }
      if (!viaja()) assenta()
    }

    addEventListener('wheel', roda, { passive: false })
    addEventListener('touchstart', poe, { passive: true })
    addEventListener('touchmove', mexe, { passive: false })
    addEventListener('touchend', tira)
    addEventListener('touchcancel', tira)
    addEventListener('keydown', tecla)
    addEventListener('scroll', rola, { passive: true })
    addEventListener('resize', mudou)
    addEventListener('resize', assenta)
    for (const n of LARGAM) addEventListener(n, larga, { passive: true, capture: true })
    assenta()
    return () => {
      clearTimeout(id)
      clearInterval(relogio)
      solta()
      larga()
      olheiro.disconnect()
      for (const n of LARGAM) removeEventListener(n, larga, { capture: true })
      removeEventListener('resize', mudou)
      removeEventListener('wheel', roda)
      removeEventListener('touchstart', poe)
      removeEventListener('touchmove', mexe)
      removeEventListener('touchend', tira)
      removeEventListener('touchcancel', tira)
      removeEventListener('keydown', tecla)
      removeEventListener('scroll', rola)
      removeEventListener('resize', assenta)
    }
  }, [ligado])
}
