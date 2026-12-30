import { useSyncExternalStore } from 'react'
import { lembra } from '@/lib/contexto'
import { PARADAS } from './conteudo'

// a mesma chave do site atual: quem já fez uma parada lá continua com ela feita aqui
const CHAVE = 'ep-mapa-feitos'
type Feitos = Record<string, boolean>
const le = (): Feitos => {
  try {
    return (JSON.parse(lembra(CHAVE) ?? '{}') as Feitos | null) ?? {}
  } catch {
    return {}
  }
}
let feitos = le()
const ouvintes = new Set<() => void>()
const avisa = () => ouvintes.forEach((f) => f())
const assina = (f: () => void) => {
  const deOutraAba = (e: StorageEvent) => {
    if (e.key !== CHAVE) return
    feitos = le()
    avisa()
  }
  ouvintes.add(f)
  addEventListener('storage', deOutraAba)
  return () => {
    ouvintes.delete(f)
    removeEventListener('storage', deOutraAba)
  }
}

export function useFeitos() {
  return useSyncExternalStore(assina, () => feitos)
}
export function marcaFeita(n: number) {
  if (feitos[n]) return
  feitos = { ...feitos, [n]: true }
  try {
    localStorage.setItem(CHAVE, JSON.stringify(feitos))
  } catch {
    /* navegação privada: vale só até fechar a aba */
  }
  avisa()
}
/** A primeira que falta depois desta, dando a volta. */
export function proximaDe(n: number, f: Feitos) {
  const ordem = [...PARADAS.filter((p) => p > n), ...PARADAS.filter((p) => p < n)]
  return ordem.find((p) => !f[p]) ?? null
}