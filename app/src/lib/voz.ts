import { useSyncExternalStore } from 'react'

/** O navegador lê a página em voz alta. As vozes naturais costumam ser da internet: o texto vai para quem faz o navegador. O texto vem do que está na tela, na ordem, no idioma de cada pedaço. */
export const temVoz = () => 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window

let lendo = false
let vez = 0
const ouvintes = new Set<() => void>()
const poe = (v: boolean) => {
  if (lendo === v) return
  lendo = v
  ouvintes.forEach((f) => f())
}
/** O aparelho não tem voz para ler. */
let mudo = false
const poeMudo = (v: boolean) => {
  if (mudo === v) return
  mudo = v
  ouvintes.forEach((f) => f())
}
export const useSemVoz = () => useSyncExternalStore((f) => { ouvintes.add(f); return () => void ouvintes.delete(f) }, () => mudo)
export const useLendo = () => useSyncExternalStore((f) => { ouvintes.add(f); return () => void ouvintes.delete(f) }, () => lendo)

/** Como parar o som de quem não usa a voz do navegador. */
let para: (() => void) | undefined
function paraTudo() {
  vez++
  const p = para
  para = undefined
  p?.()
  if (temVoz()) speechSynthesis.cancel()
}
export function cala() {
  if (!lendo) return
  paraTudo()
  poe(false)
}
/** A voz gravada entra na mesma fila: só uma coisa fala de cada vez, e qualquer botão de parar vale para ela. */
export function tomaVez(aoParar: () => void) {
  paraTudo()
  para = aoParar
  const minha = vez
  poeMudo(false)
  poe(true)
  const vale = () => minha === vez
  return { vale, acaba: () => { if (vale()) cala() } }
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
    const escondido = no.matches('span.sr-only')
    const bloco = !escondido && (BLOCO.test(no.tagName) || !/^inline/.test(getComputedStyle(no).display))
    if (bloco) quebra = true
    // o complemento que só o leitor de tela vê ("Saber mais" + ": a eleição") continua a mesma frase
    if (escondido && l.length && !quebra && /^[\p{L}\p{N}]/u.test(no.textContent ?? '')) l.at(-1)!.txt += ' '
    no.childNodes.forEach((f) => anda(f, lingua ? lingua.startsWith('en') : en))
    if (bloco) quebra = true
  }
  anda(raiz, document.documentElement.lang.startsWith('en'))
  return l
}
/** Frases de até 160 letras: há vozes da internet que param depois de uns 15 segundos. "5.569" e "art. 66" não são fim de frase. */
const ABREVIA = /(^|[\s(“"])(arts?|nº|drs?|dra|srs?|sra|inc|pág|p|vs)\.\s*$/i
function frases(txt: string) {
  const l: string[] = []
  let junta = ''
  for (const pedaco of txt.trim().match(/(?:[^.!?]|[.!?](?!["”’)]*(?:\s|$)))+[.!?]*["”’)]*\s*/g) ?? [txt]) {
    junta += pedaco
    if (ABREVIA.test(junta)) continue
    poeFrase(l, junta.trim())
    junta = ''
  }
  poeFrase(l, junta.trim())
  return l
}
function poeFrase(l: string[], resto: string) {
  while (resto.length > 160) {
    const pausa = Math.max(...[', ', '; ', ': '].map((x) => resto.lastIndexOf(x, 158))) + 1
    const corte = pausa > 60 ? pausa : resto.lastIndexOf(' ', 160)
    const n = corte > 60 ? corte : 160
    l.push(resto.slice(0, n).trim())
    resto = resto.slice(n).trim()
  }
  if (/[\p{L}\p{N}]/u.test(resto)) l.push(resto)
}

export type Frase = { f: string; en: boolean; aoFalar?(): void }
/** Uma página que tem o próprio jeito de ser lida (a história do Entenda, frase por frase) diz aqui como. */
let daPagina: (() => void) | undefined
export function leitorDaPagina(f: () => void) {
  daPagina = f
  return () => { if (daPagina === f) daPagina = undefined }
}

export function le() {
  const janela = document.querySelector('[role="dialog"][data-state="open"]:not([data-painel])')
  if (!janela && daPagina) return daPagina()
  const alvo = janela ?? document.getElementById('conteudo')
  if (alvo) fala(pedacos(alvo).flatMap(({ txt, en }) => frases(txt).map((f) => ({ f, en }))))
}

/** Quanto menor, mais a voz parece a de uma pessoa. As naturais costumam vir pela internet; as do aparelho ficam de reserva. */
const robotica = (v: SpeechSynthesisVoice) =>
  /natural|neural|premium|enhanced|aprimorada/i.test(v.name) ? 0
    : /google/i.test(v.name) ? 1
      : !v.localService ? 2
        // vozes antigas da Apple, que vêm antes da boa na lista
        : /^(Eddy|Flo|Grandma|Grandpa|Reed|Rocko|Sandy|Shelley)\b/.test(v.name) ? 4 : 3
function acha(l: string, soDoAparelho: boolean) {
  const vozes = speechSynthesis.getVoices().filter((v) => v.lang.slice(0, 2).toLowerCase() === l.slice(0, 2) && (!soDoAparelho || v.localService))
  const exata = vozes.filter((v) => v.lang.replace('_', '-') === l)
  return (exata.length ? exata : vozes).sort((a, b) => robotica(a) - robotica(b))[0] ?? null
}
/** Na primeira vez, o navegador pode ainda estar buscando a lista de vozes. */
function comVozes(f: () => void) {
  if (speechSynthesis.getVoices().length) return f()
  let foi = false
  const vai = () => {
    if (foi) return
    foi = true
    speechSynthesis.removeEventListener?.('voiceschanged', vai)
    f()
  }
  speechSynthesis.addEventListener?.('voiceschanged', vai)
  setTimeout(vai, 600)
}
if (temVoz()) speechSynthesis.getVoices()

const ESPERA = 3000
/** Fica guardada: há navegadores que esquecem a fala no meio se ninguém a segura. */
let atual: SpeechSynthesisUtterance | undefined

/** Fala as frases em ordem, no idioma de cada uma. Se a voz da internet falhar, a do aparelho repete a frase e segue até o fim. */
export function fala(fila: Frase[]) {
  paraTudo()
  poeMudo(!temVoz())
  if (!temVoz() || !fila.length) return poe(false)
  const minha = vez
  let k = 0
  let falou = false
  let soDoAparelho = false
  const proxima = () => {
    if (minha !== vez) return
    if (k >= fila.length) {
      if (!falou) poeMudo(true)
      return poe(false)
    }
    const { f, en, aoFalar } = fila[k++]
    const u = new SpeechSynthesisUtterance(f)
    u.lang = en ? 'en-US' : 'pt-BR'
    u.voice = acha(u.lang, soDoAparelho)
    u.rate = 0.93
    const reserva = !!u.voice && !u.voice.localService && !!acha(u.lang, true)
    let vale = true
    const troca = () => {
      vale = false
      soDoAparelho = true
      k--
      speechSynthesis.cancel()
      setTimeout(proxima, 60)
    }
    let relogio: number | undefined
    const espera = (ms: number) => {
      clearTimeout(relogio)
      if (reserva) relogio = window.setTimeout(() => { if (vale && minha === vez) troca() }, ms)
    }
    espera(ESPERA)
    const acaba = () => {
      clearTimeout(relogio)
      const v = vale && minha === vez
      if (v) vale = false
      return v
    }
    u.onstart = () => {
      if (!vale || minha !== vez) return
      // a internet também pode cair com a frase já começada
      espera(5000 + f.length * 160)
      aoFalar?.()
    }
    u.onend = () => { if (acaba()) { falou = true; proxima() } }
    u.onerror = (e) => {
      if (!acaba()) return
      if (e.error === 'interrupted' || e.error === 'canceled' || e.error === 'not-allowed') poe(false)
      else if (reserva) troca()
      else if (/^(voice|language|synthesis)-unavailable$/.test(e.error)) { poeMudo(true); poe(false) }
      else proxima()
    }
    atual = u
    speechSynthesis.speak(atual)
  }
  poe(true)
  comVozes(proxima)
}
