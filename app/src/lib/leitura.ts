import { useSyncExternalStore } from 'react'
import { guarda, lembra } from './contexto'

declare global {
  interface Window { /** no index.html: aplica o tamanho da letra */ epLetra(escala: number): void }
}

/** Letra e leitura: as escolhas ficam em "ep-a11y" (a mesma chave do site antigo) e o index.html as aplica antes da primeira pintura. */
export type Leitura = { contraste: boolean; movimento: boolean; espaco: boolean; escala: number }
export const ESCALAS = [1, 1.15, 1.3, 1.5]
const CLASSES = { contraste: 'alto-contraste', movimento: 'sem-movimento', espaco: 'espacado' } as const

function le(): Leitura {
  try {
    const x = JSON.parse(lembra('ep-a11y') ?? '{}') as Partial<Leitura>
    return { contraste: !!x.contraste, movimento: !!x.movimento, espaco: !!x.espaco, escala: ESCALAS.includes(x.escala ?? 1) ? (x.escala ?? 1) : 1 }
  } catch {
    return { contraste: false, movimento: false, espaco: false, escala: 1 }
  }
}
let agora = le()
const ouvintes = new Set<() => void>()
export function mudaLeitura(m: Partial<Leitura>) {
  agora = { ...agora, ...m }
  guarda('ep-a11y', JSON.stringify(agora))
  const h = document.documentElement
  for (const k of ['contraste', 'movimento', 'espaco'] as const) h.classList.toggle(CLASSES[k], agora[k])
  window.epLetra(agora.escala)
  ouvintes.forEach((f) => f())
}
export const useLeitura = () => useSyncExternalStore((f) => { ouvintes.add(f); return () => void ouvintes.delete(f) }, () => agora)

/** A pessoa pediu menos movimento, no aparelho ou aqui no site. */
export const semMovimento = () => agora.movimento || matchMedia('(prefers-reduced-motion: reduce)').matches
