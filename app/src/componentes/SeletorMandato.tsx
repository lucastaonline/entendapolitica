import { cn } from 'cn'
import { NativeSelect, NativeSelectOption } from '@/components/ui/native-select'
import { t } from '@/lib/idioma'
import { quando, rotulo } from '@/lib/gente'
import { useTrocaParams } from '@/lib/urls'
import type { Termo } from '@/lib/tipos'

export function SeletorMandato({ termos, termo, className }: { termos: Termo[]; termo?: Termo; className?: string }) {
  const troca = useTrocaParams()
  if (!termo) return <span className={cn('h-10 w-40', className)} />
  return (
    <NativeSelect
      className={className}
      aria-label={t('Mandato', 'Term')}
      value={termo.id}
      onChange={(e) => {
        const x = termos.find((k) => k.id === e.target.value)!
        troca({ mandato: quando(x) === 'agora' ? '' : x.id, partido: '', uf: '' })
      }}
    >
      {termos.map((x) => (
        <NativeSelectOption key={x.id} value={x.id}>
          {rotulo(x)}
          {quando(x) === 'agora' ? t(' (agora)', ' (now)') : quando(x) === 'futuro' ? t(' (vai começar)', ' (upcoming)') : ''}
        </NativeSelectOption>
      ))}
    </NativeSelect>
  )
}
