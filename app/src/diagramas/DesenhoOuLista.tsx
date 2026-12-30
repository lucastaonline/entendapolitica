import { cn } from 'cn'
import { LayoutGrid, List } from 'lucide-react'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import { t } from '@/lib/idioma'
import type { Modo } from './pecas'

export default function DesenhoOuLista({ modo, muda, className }: { modo: Modo; muda(m: Modo): void; className?: string }) {
  return (
    <ToggleGroup type="single" spacing={0} variant="outline" value={modo} onValueChange={(v) => v && muda(v as Modo)} aria-label={t('Como mostrar', 'How to show it')} className={cn('pointer-coarse:[&>button]:h-11', className)}>
      <ToggleGroupItem value="desenho" className="px-3! data-[state=on]:bg-primary data-[state=on]:text-primary-foreground"><LayoutGrid aria-hidden="true" />{t('Desenho', 'Diagram')}</ToggleGroupItem>
      <ToggleGroupItem value="lista" className="px-3! data-[state=on]:bg-primary data-[state=on]:text-primary-foreground"><List aria-hidden="true" />{t('Lista', 'List')}</ToggleGroupItem>
    </ToggleGroup>
  )
}
