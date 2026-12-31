import { useCallback, useEffect } from 'react'
import { ChevronDown, Square, Volume2 } from 'lucide-react'
import { cn } from 'cn'
import { EscolheVoz } from '@/componentes/EscolheVoz'
import { Button } from '@/components/ui/button'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { t } from '@/lib/idioma'
import { conta } from '@/lib/gravada'
import { cala, leitorDaPagina, useLendo } from '@/lib/voz'

/** Lê em voz alta as frases curtas do passo, a partir da que está na tela, com a voz gravada que a pessoa escolheu. Nunca começa sozinho. */
export function Ouvir({ parte, falas, doJogo, de = 0, en, aoFalar, enxuto, className }: { parte: string; enxuto?: boolean; falas: string[]; /** No jogo, o texto muda a cada resposta: vale o que está na tela. */ doJogo?(): string[]; de?: number; en: boolean; aoFalar(i: number, inicio: boolean): void; className?: string }) {
  const lendo = useLendo()
  const comeca = useCallback(() => {
    const naTela = doJogo?.() ?? []
    conta((naTela.length ? naTela : falas).slice(de).map((f, i) => ({ f, en, aoFalar: () => aoFalar(de + i, !i) })), parte, en)
  }, [parte, falas, doJogo, de, en, aoFalar])
  // o botão do alto da página lê a mesma coisa
  useEffect(() => leitorDaPagina(comeca), [comeca])
  useEffect(() => cala, [])
  return (
    <Button variant="ghost" className={cn('px-2.5', className)} aria-pressed={lendo} aria-label={lendo ? t('Parar de ouvir', 'Stop listening') : t('Ouvir este passo', 'Listen to this step')} onClick={lendo ? cala : comeca}>
      {lendo ? <Square aria-hidden="true" fill="currentColor" /> : <Volume2 aria-hidden="true" className="size-5" />}{!enxuto && <span className="max-[359px]:sr-only">{lendo ? t('Parar', 'Stop') : t('Ouvir', 'Listen')}</span>}
    </Button>
  )
}

/** Fica ao lado de "Ouvir" e continua aberto quando a leitura muda de passo. */
export function BotaoVoz({ en, className }: { en: boolean; className?: string }) {
  return (
    <Popover>
      <PopoverTrigger asChild><Button variant="ghost" className={cn('gap-0.5 px-1.5 aria-expanded:bg-white/15 aria-expanded:text-palco-texto', className)} aria-label={t('Voz: escolher quem lê', 'Voice: choose who reads')}>{t('Voz', 'Voice')}<ChevronDown aria-hidden="true" /></Button></PopoverTrigger>
      <PopoverContent data-painel="" align="end" aria-label={t('Voz', 'Voice')} className="w-[19rem] max-w-[calc(100vw-1rem)] text-base"><EscolheVoz en={en} /></PopoverContent>
    </Popover>
  )
}
