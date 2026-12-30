import { useEffect } from 'react'
import { useLocation } from 'react-router'
import { Square, Volume2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { t } from '@/lib/idioma'
import { cala, le, temVoz, useLendo } from '@/lib/voz'

/** Liga e desliga a leitura em voz alta. Mudar de página para a leitura. */
export function Ouvir({ className, texto }: { className?: string; texto?: boolean }) {
  const lendo = useLendo()
  const { pathname, search } = useLocation()
  useEffect(() => cala, [pathname, search])
  useEffect(() => {
    addEventListener('pagehide', cala)
    return () => removeEventListener('pagehide', cala)
  }, [])
  if (!temVoz()) return null
  const nome = lendo ? t('Parar de ler', 'Stop reading') : t('Ouvir esta página', 'Listen to this page')
  return (
    <Button variant={texto ? 'outline' : 'ghost'} size={texto ? undefined : 'icon'} className={className} onClick={lendo ? cala : le} aria-label={texto ? undefined : nome} title={texto ? undefined : nome}>
      {lendo ? <Square aria-hidden="true" className="fill-current" /> : <Volume2 aria-hidden="true" />}
      {texto && nome}
    </Button>
  )
}
