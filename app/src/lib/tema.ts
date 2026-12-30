import { useState } from 'react'
import { guarda } from './contexto'

export function useTema(): [boolean, () => void] {
  const [escuro, setEscuro] = useState(() => document.documentElement.classList.contains('dark'))
  return [
    escuro,
    () => {
      document.documentElement.classList.toggle('dark', !escuro)
      guarda('ep-tema', escuro ? 'claro' : 'escuro')
      setEscuro(!escuro)
    },
  ]
}
