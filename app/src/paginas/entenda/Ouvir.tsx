import { useCallback, useEffect } from 'react'
import { Square, Volume2 } from 'lucide-react'
import { cn } from 'cn'
import { Button } from '@/components/ui/button'
import { t } from '@/lib/idioma'
import { cala, fala, leitorDaPagina, temVoz, useLendo } from '@/lib/voz'

/** Lê em voz alta as frases curtas do passo, a partir da que está na tela, com a voz do próprio aparelho. Nunca começa sozinho. */
export function Ouvir({ falas, doJogo, de = 0, en, aoFalar, enxuto, className }: { enxuto?: boolean; falas: string[]; /** No jogo, o texto muda a cada resposta: vale o que está na tela. */ doJogo?(): string[]; de?: number; en: boolean; aoFalar(i: number, inicio: boolean): void; className?: string }) {
  const lendo = useLendo()
  const comeca = useCallback(() => {
    const naTela = doJogo?.() ?? []
    fala((naTela.length ? naTela : falas).slice(de).map((f, i) => ({ f, en, aoFalar: () => aoFalar(de + i, !i) })))
  }, [falas, doJogo, de, en, aoFalar])
  // o botão do alto da página lê a mesma coisa
  useEffect(() => (temVoz() ? leitorDaPagina(comeca) : undefined), [comeca])
  useEffect(() => cala, [])
  if (!temVoz()) return null
  return (
    <Button variant="ghost" className={cn('px-2.5', className)} aria-pressed={lendo} aria-label={lendo ? t('Parar de ouvir', 'Stop listening') : t('Ouvir este passo', 'Listen to this step')} onClick={lendo ? cala : comeca}>
      {lendo ? <Square aria-hidden="true" fill="currentColor" /> : <Volume2 aria-hidden="true" className="size-5" />}{!enxuto && (lendo ? t('Parar', 'Stop') : t('Ouvir', 'Listen'))}
    </Button>
  )
}
