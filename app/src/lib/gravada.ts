import { useSyncExternalStore } from 'react'
import { guarda, lembra } from './contexto'
import { cala, fala, tomaVez, type Frase } from './voz'

/** A história do Entenda tem voz gravada (scripts/voz/gravar.py). Os arquivos só são baixados quando a pessoa toca em Ouvir. */
export const VOZES = ['1', '2', '3'] as const
export type Voz = (typeof VOZES)[number]
let voz: Voz = VOZES.find((v) => v === lembra('ep-voz')) ?? '1'
let falhou = false
const ouvintes = new Set<() => void>()
const avisa = () => ouvintes.forEach((f) => f())
const assina = (f: () => void) => { ouvintes.add(f); return () => void ouvintes.delete(f) }
export const useVoz = () => useSyncExternalStore(assina, () => voz)
/** A amostra da voz escolhida não tocou. */
export const useVozFalhou = () => useSyncExternalStore(assina, () => falhou)

type Trecho = [arquivo: string, inicio: number, fim: number]
type Leitura = { fila: Frase[]; k: number; /** "10a" é a trilha avançada da parte 10. */ parte: string; en: boolean }
/** A história que está sendo lida agora com a voz gravada. */
let agora: Leitura | undefined

const ESPERA = 8000
const PAUSA = 350
const listas = new Map<string, Promise<Record<string, Trecho>>>()
const chave = (f: string) => f.replace(/\s+/g, ' ').trim()
async function pega(url: string) {
  const r = await fetch(url, { signal: AbortSignal.timeout(ESPERA) })
  if (!r.ok) throw new Error(String(r.status))
  return r
}
function lista(pasta: string, parte: string) {
  const url = `${pasta}parte-${parte}.json`
  const vai = listas.get(url) ?? pega(url).then((r) => r.json()).then((j: { frases: Record<string, Trecho> }) => j.frases)
  listas.set(url, vai)
  vai.catch(() => listas.delete(url))
  return vai
}

let som: HTMLAudioElement | undefined
/** Um instante de silêncio, tocado ainda no toque da pessoa: sem isso, o Safari não deixa o som começar depois do download. */
function desperta() {
  som ??= new Audio()
  const b = new Uint8Array(44 + 80).fill(128)
  const d = new DataView(b.buffer)
  const txt = (i: number, s: string) => [...s].forEach((c, j) => d.setUint8(i + j, c.charCodeAt(0)))
  txt(0, 'RIFF'); d.setUint32(4, 116, true); txt(8, 'WAVEfmt '); d.setUint32(16, 16, true); d.setUint16(20, 1, true); d.setUint16(22, 1, true)
  d.setUint32(24, 8000, true); d.setUint32(28, 8000, true); d.setUint16(32, 1, true); d.setUint16(34, 8, true); txt(36, 'data'); d.setUint32(40, 80, true)
  const url = URL.createObjectURL(new Blob([b], { type: 'audio/wav' }))
  som.src = url
  som.play().catch(() => {}).finally(() => URL.revokeObjectURL(url))
  return som
}
const chegou = (a: HTMLAudioElement) => new Promise<void>((ok, erro) => {
  const fim = (f: () => void) => () => { clearTimeout(relogio); a.removeEventListener('loadedmetadata', foi); a.removeEventListener('error', nao); f() }
  const foi = fim(ok)
  const nao = fim(() => erro(new Error('som')))
  const relogio = setTimeout(nao, ESPERA)
  a.addEventListener('loadedmetadata', foi)
  a.addEventListener('error', nao)
})

/** Toca as frases em ordem. Se faltar uma frase ou um arquivo, nada é tocado aqui: `semSom` decide o que fazer. */
async function toca(l: Leitura, semSom: () => void) {
  const urls = new Map<string, string>()
  let relogio: number | undefined
  let tocando = false
  const { vale, acaba } = tomaVez(() => {
    clearInterval(relogio)
    tocando = false
    som?.pause()
    urls.forEach((u) => URL.revokeObjectURL(u))
    if (agora === l) agora = undefined
  })
  const a = desperta()
  try {
    const pasta = `/audio/${l.en ? 'en' : 'pt'}/${voz}/`
    const onde = await lista(pasta, l.parte)
    const trechos = l.fila.map(({ f }) => onde[chave(f)])
    if (trechos.some((x) => !x)) throw new Error('frase sem gravação')
    await Promise.all([...new Set(trechos.slice(l.k).map((x) => x[0]))].map(async (n) => {
      const b = await (await pega(pasta + n)).blob()
      if (vale()) urls.set(n, URL.createObjectURL(b))
    }))
    let posto = ''
    while (vale() && l.k < trechos.length) {
      const [arquivo, inicio] = trechos[l.k]
      if (posto !== arquivo) {
        a.src = urls.get(arquivo)!
        await chegou(a)
        posto = arquivo
      }
      if (!vale()) return
      if (Math.abs(a.currentTime - inicio) > 0.05) a.currentTime = inicio
      await a.play()
      if (!vale()) return
      tocando = true
      l.fila[l.k].aoFalar?.()
      // frases seguidas no mesmo arquivo tocam sem parar: a pausa entre elas já está gravada
      const parou = await new Promise<boolean>((ok) => {
        relogio = window.setInterval(() => {
          if (!vale()) return ok(true)
          const [, , fim] = trechos[l.k]
          const acabou = a.ended || a.currentTime >= fim
          if (!acabou) return a.paused && tocando ? ok(true) : undefined
          const prox = trechos[++l.k]
          if (prox && prox[0] === arquivo && !a.ended && prox[1] >= fim && prox[1] - fim < 0.6) return l.fila[l.k].aoFalar?.()
          ok(false)
        }, 40)
      })
      clearInterval(relogio)
      if (!vale()) return
      // o telefone tocou ou a pessoa pausou pelo fone: a leitura para
      if (parou) return cala()
      tocando = false
      a.pause()
      if (l.k < trechos.length) await new Promise((r) => setTimeout(r, PAUSA))
    }
    acaba()
  } catch (e) {
    if (!vale()) return
    if ((e as Error).name === 'NotAllowedError') return cala()
    semSom()
  }
}

/** Lê um passo da história. Sem a gravação, o passo inteiro sai na voz do navegador, para não misturar vozes. */
export function conta(fila: Frase[], parte: string, en: boolean, k = 0) {
  if (!fila.length) return
  const l = { fila, k, parte, en }
  void toca(l, () => fala(fila.slice(k)))
  agora = l
}

const AMOSTRA = { pt: 'Oi! Eu leio a história para você.', en: 'Hi! I read the story to you.' }
/** Troca a voz. No meio da história, segue da mesma frase; fora dela, a voz se apresenta. */
export function escolheVoz(v: Voz, en: boolean) {
  voz = v
  guarda('ep-voz', v)
  falhou = false
  avisa()
  if (agora) return conta(agora.fila, agora.parte, agora.en, agora.k)
  void toca({ fila: [{ f: AMOSTRA[en ? 'en' : 'pt'], en }], k: 0, parte: '0', en }, () => { cala(); falhou = true; avisa() })
}
