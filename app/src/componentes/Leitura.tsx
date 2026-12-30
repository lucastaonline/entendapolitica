import { lazy, Suspense, useState, type ComponentProps } from 'react'
import { ALargeSmall } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { t } from '@/lib/idioma'

const carrega = () => import('./PainelLeitura')
const Painel = lazy(carrega)

export const BotaoLeitura = (p: ComponentProps<typeof Button>) => (
  <Button variant="ghost" size="icon" aria-haspopup="dialog" aria-label={t('Letra e leitura', 'Text and reading')} title={t('Letra e leitura', 'Text and reading')} {...p}>
    <ALargeSmall aria-hidden="true" className="size-6" />
  </Button>
)
/** O botão "Aa". O painel só é baixado quando alguém chega perto dele. */
export function Leitura({ className }: { className?: string }) {
  const [aberto, setAberto] = useState<boolean>()
  const simples = <BotaoLeitura className={className} aria-expanded={false} onPointerEnter={() => void carrega()} onFocus={() => void carrega()} onClick={() => setAberto(true)} />
  if (aberto === undefined) return simples
  return <Suspense fallback={simples}><Painel aberto={aberto} troca={setAberto} className={className} /></Suspense>
}
