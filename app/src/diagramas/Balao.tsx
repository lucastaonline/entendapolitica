import { useId } from 'react'
import { cn } from 'cn'
import { Fonte } from '@/componentes/basico'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { t } from '@/lib/idioma'
import type { Explicacao } from './pecas'

/** O balão de Explica (pecas.tsx), já aberto quando chega. */
export default function Balao({ gatilho, titulo, children, fontes, className, lado, aberto, troca }: Explicacao & { aberto: boolean; troca(v: boolean): void }) {
  const id = useId()
  return (
    <Popover open={aberto} onOpenChange={troca}>
      <PopoverTrigger asChild>{gatilho}</PopoverTrigger>
      <PopoverContent side={lado} aria-labelledby={titulo && id} aria-label={titulo ? undefined : t('Explicação', 'Explanation')} collisionPadding={12} className={cn('w-72 max-w-[calc(100vw-1.5rem)] gap-1.5 p-4 text-[0.9375rem] leading-snug', className)}>
        {titulo && <p id={id} className="leading-tight font-extrabold">{titulo}</p>}
        {children}
        {fontes && <Fonte de={fontes} />}
      </PopoverContent>
    </Popover>
  )
}
