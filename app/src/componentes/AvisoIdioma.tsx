import { useState } from 'react'
import { useLocation } from 'react-router'
import { Button } from '@/components/ui/button'
import { guarda, lembra, useSite } from '@/lib/contexto'

const CHAVE = 'ep-lang-aviso'
/** Quem chega com o navegador em outra língua fica sabendo que há inglês. Aparece uma vez por visita, até a pessoa escolher. */
function precisa() {
  try {
    if (lembra('ep-lang') || sessionStorage.getItem(CHAVE)) return false
    if ((navigator.languages ?? [navigator.language]).some((x) => /^pt/i.test(x))) return false
    sessionStorage.setItem(CHAVE, '1')
    return true
  } catch {
    return false
  }
}
let mostra: boolean | undefined
export function AvisoIdioma() {
  const { en, trocaIdioma } = useSite()
  const { search } = useLocation()
  const [aberto, setAberto] = useState(() => (mostra ??= !en && !new URLSearchParams(search).has('lang') && precisa()))
  if (!aberto || en) return null
  const fecha = () => {
    mostra = false
    setAberto(false)
  }
  return (
    <div role="region" aria-label="Language" lang="en" className="flex flex-wrap items-center gap-x-4 gap-y-2 border-b bg-background px-4 text-foreground py-2 md:px-6">
      <p className="min-w-60 flex-1">This site is about Brazilian politics and it is also available in English.</p>
      <Button className="h-11" onClick={() => { fecha(); trocaIdioma(true) }}>Read in English</Button>
      <Button variant="outline" className="h-11" lang="pt-BR" onClick={() => { guarda('ep-lang', 'pt'); fecha() }}>Continuar em português</Button>
    </div>
  )
}
