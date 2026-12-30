import { useSyncExternalStore } from 'react'

/** O aparelho lê a página em voz alta. O texto vem do que está na tela, na ordem, no idioma de cada pedaço. */
export const temVoz = () => 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window

let lendo = false
let vez = 0
const ouvintes = new Set<() => void>()
const poe = (v: boolean) => {
  if (lendo === v) return
  lendo = v
  ouvintes.forEach((f) => f())
}
export const useLendo = () => useSyncExternalStore((f) => { ouvintes.add(f); return () => void ouvintes.delete(f) }, () => lendo)

export function cala() {
  if (!lendo) return
  vez++
  speechSynthesis.cancel()
  poe(false)
}

const PULA = 'svg, script, style, select, input, textarea, [aria-hidden="true"], [hidden], [inert], [data-nao-ler]'
const BLOCO = /^(P|LI|H[1-6]|DIV|SECTION|TR|DT|DD|UL|OL|DL|TABLE|HEADER|FOOTER|NAV|BUTTON|SUMMARY|DETAILS|FIGURE|FIGCAPTION|ARTICLE|BLOCKQUOTE)$/

/** Os pedaços de texto visíveis, juntando o que está na mesma linha e separando por bloco e por idioma. */
function pedacos(raiz: Element) {
  const l: { txt: string; en: boolean }[] = []
  let quebra = true
  const anda = (no: Node, en: boolean) => {
    if (no.nodeType === Node.TEXT_NODE) {
      const txt = no.nodeValue!.replace(/\s+/g, ' ')
      const ult = l.at(-1)
      if (!txt.trim()) {
        if (ult && !quebra && ult.en === en) ult.txt += ' '
        return
      }
      if (quebra || !ult || ult.en !== en) l.push({ txt, en })
      else ult.txt += txt
      quebra = false
      return
    }
    if (!(no instanceof Element) || no.matches(PULA) || !no.checkVisibility({ visibilityProperty: true })) return
    const lingua = no.getAttribute('lang')
    const bloco = BLOCO.test(no.tagName) || !/^inline/.test(getComputedStyle(no).display)
    if (bloco) quebra = true
    no.childNodes.forEach((f) => anda(f, lingua ? lingua.startsWith('en') : en))
    if (bloco) quebra = true
  }
  anda(raiz, document.documentElement.lang.startsWith('en'))
  return l
}
/** Frases de até 200 letras: há navegadores que param de falar no meio de um texto comprido. */
function frases(txt: string) {
  const l: string[] = []
  for (const frase of txt.trim().match(/[^.!?;:]+[.!?;:]*\s*/g) ?? []) {
    let resto = frase.trim()
    while (resto.length > 200) {
      const corte = resto.lastIndexOf(' ', 200)
      const n = corte > 60 ? corte : 200
      l.push(resto.slice(0, n))
      resto = resto.slice(n).trim()
    }
    if (/[\p{L}\p{N}]/u.test(resto)) l.push(resto)
  }
  return l
}

export function le() {
  const alvo = document.querySelector('[role="dialog"][data-state="open"]:not([data-painel])') ?? document.getElementById('conteudo')
  if (!alvo) return
  speechSynthesis.cancel()
  const fila = pedacos(alvo).flatMap(({ txt, en }) => frases(txt).map((f) => ({ f, en })))
  if (!fila.length) return
  const minha = ++vez
  const vozes = speechSynthesis.getVoices()
  let k = 0
  const proxima = () => {
    if (minha !== vez) return
    if (k >= fila.length) return poe(false)
    const { f, en } = fila[k++]
    const u = new SpeechSynthesisUtterance(f)
    u.lang = en ? 'en-US' : 'pt-BR'
    u.voice = vozes.find((v) => v.lang.replace('_', '-') === u.lang) ?? vozes.find((v) => v.lang.startsWith(en ? 'en' : 'pt')) ?? null
    u.rate = 0.95
    u.onend = proxima
    u.onerror = (e) => {
      if (minha !== vez) return
      if (e.error === 'interrupted' || e.error === 'canceled' || e.error === 'not-allowed') poe(false)
      else proxima()
    }
    speechSynthesis.speak(u)
  }
  poe(true)
  proxima()
}
