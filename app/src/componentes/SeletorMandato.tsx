import { cn } from 'cn'
import { NativeSelect, NativeSelectOption } from '@/components/ui/native-select'
import { t } from '@/lib/idioma'
import { faltaPosse, quando, rotulo, type Quando } from '@/lib/gente'
import { useTrocaParams } from '@/lib/urls'
import type { Termo } from '@/lib/tipos'

export function SeletorMandato({ termos, termo, modo, className, guardaUf }: { termos: Termo[]; termo?: Termo; /** qual parte do mandato está na tela */ modo?: Quando; className?: string; /** na página do estado, ?uf= é o estado e não um filtro */ guardaUf?: boolean }) {
  const troca = useTrocaParams()
  if (!termo) return <span className={cn('h-10 w-40', className)} />
  return (
    <NativeSelect
      className={className}
      aria-label={t('Mandato', 'Term')}
      value={(modo ?? quando(termo)) === 'agora' ? '' : termo.id}
      onChange={(e) => troca({ mandato: e.target.value, partido: '', ...(guardaUf ? {} : { uf: '' }) })}
    >
      {termos.flatMap((x) => {
        const q = quando(x)
        const opcao = (valor: string, resto: string) => <NativeSelectOption key={valor} value={valor}>{rotulo(x)}{resto}</NativeSelectOption>
        return [
          ...(faltaPosse(x) ? [opcao(x.id, q === 'agora' ? t(' (quem ainda vai assumir)', ' (taking office soon)') : t(' (vai começar)', ' (upcoming)'))] : []),
          ...(q === 'agora' ? [opcao('', t(' (agora)', ' (now)'))] : q === 'passado' ? [opcao(x.id, '')] : []),
        ]
      })}
    </NativeSelect>
  )
}
