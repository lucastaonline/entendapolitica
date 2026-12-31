import { useId } from 'react'
import { cn } from 'cn'
import { escolheVoz, useVoz, useVozFalhou, VOZES } from '@/lib/gravada'
import { t } from '@/lib/idioma'

/** Quem lê as histórias do Entenda. Tocar numa voz faz ela falar. */
export function EscolheVoz({ en, titulo, txt }: { en: boolean; titulo?: string; txt?: string }) {
  const voz = useVoz()
  const falhou = useVozFalhou()
  const id = useId()
  const nomes = [t('Mulher', 'Woman'), t('Homem 1', 'Man 1'), t('Homem 2', 'Man 2')]
  return (
    <fieldset role="radiogroup" aria-describedby={id}>
      <legend className="font-bold">{titulo ?? t('Voz', 'Voice')}</legend>
      <div className="mt-1.5 grid grid-cols-3 gap-1.5">
        {VOZES.map((v, i) => (
          <label key={v} className={cn('relative grid min-h-11 cursor-pointer place-items-center rounded-lg border px-1 py-1.5 text-center text-base leading-tight font-bold has-focus-visible:ring-3 has-focus-visible:ring-ring/60', voz === v && 'border-primary bg-primary text-primary-foreground')}>
            <input type="radio" name={id + 'voz'} checked={voz === v} onChange={() => escolheVoz(v, en)} onClick={() => { if (voz === v) escolheVoz(v, en) }} className="absolute inset-0 cursor-pointer opacity-0" />
            {nomes[i]}
          </label>
        ))}
      </div>
      <p id={id} className="mt-1.5 text-sm leading-snug text-muted-foreground">{txt} {t('Vozes feitas por computador.', 'Voices made by computer.')}</p>
      <p role="status" className={cn('text-sm font-semibold text-destructive', !falhou && 'sr-only')}>{falhou && t('Esta voz não tocou agora. Tente de novo mais tarde.', 'This voice did not play. Try again later.')}</p>
    </fieldset>
  )
}
