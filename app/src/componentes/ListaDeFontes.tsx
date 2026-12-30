import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { t } from '@/lib/idioma'
import type { Fonte } from '@/lib/tipos'
import { Externo, GatilhoFontes } from './basico'

/** A lista que abre no botão "N fontes oficiais". Só é baixada quando alguém chega perto do botão. */
export default function ListaDeFontes({ l, aberta, troca }: { l: Fonte[]; aberta: boolean; troca(v: boolean): void }) {
  return (
    <Popover open={aberta} onOpenChange={troca}>
      <PopoverTrigger asChild><GatilhoFontes n={l.length} /></PopoverTrigger>
      <PopoverContent align="start" aria-label={t('Fontes', 'Sources')} className="max-h-80 w-80 max-w-[calc(100vw-2rem)] overflow-y-auto">
        <ul className="space-y-3 text-sm">
          {l.map((f) => (
            <li key={f.url}>
              <Externo href={f.url} className="inline font-medium">{f.veiculo}</Externo>
              <span lang="pt-BR" className="block text-muted-foreground">{f.titulo}</span>
            </li>
          ))}
        </ul>
      </PopoverContent>
    </Popover>
  )
}
