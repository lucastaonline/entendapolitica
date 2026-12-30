import { useEffect, useSyncExternalStore } from 'react'
import { idioma } from './idioma'

/** Um lugar do caminho "Você está aqui": Bahia › Salvador › pessoa. "porta" é o item do menu a que ele pertence. */
export type Passo = { nome: string; para: string; porta: 'brasil' | 'estado' | 'cidade' }
type Trilha = { l: Passo[]; atual: string }
const VAZIA: Trilha = { l: [], atual: '' }
let trilha = VAZIA
const ouvintes = new Set<() => void>()
const poe = (t: Trilha) => {
  trilha = t
  ouvintes.forEach((f) => f())
}
const ouve = (f: () => void) => {
  ouvintes.add(f)
  return () => void ouvintes.delete(f)
}
export const useTrilhaAtual = () => useSyncExternalStore(ouve, () => trilha)

/** A página diz onde está; o caminho aparece na barra do topo. */
export function useTrilha(l: Passo[], atual: string, vale = true) {
  const chave = JSON.stringify([l, atual, idioma.en])
  useEffect(() => {
    if (!vale) return
    const minha: Trilha = { l: (JSON.parse(chave) as [Passo[]])[0], atual }
    poe(minha)
    return () => {
      if (trilha === minha) poe(VAZIA)
    }
  }, [chave, atual, vale])
}
