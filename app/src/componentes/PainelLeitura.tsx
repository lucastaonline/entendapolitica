import { useId, useState, type ReactNode } from 'react'
import { cn } from 'cn'
import { Hand } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { Switch } from '@/components/ui/switch'
import { t } from '@/lib/idioma'
import { ESCALAS, mudaLeitura, useLeitura } from '@/lib/leitura'
import { useTema } from '@/lib/tema'
import { temVoz } from '@/lib/voz'
import { useSite } from '@/lib/contexto'
import { Compartilhar } from './Compartilhar'
import { EscolheVoz } from './EscolheVoz'
import { BotaoLeitura } from './Leitura'
import { Ouvir } from './Ouvir'

function Chave({ nome, txt, valor, troca }: { nome: string; txt?: string; valor: boolean; troca(v: boolean): void }) {
  const id = useId()
  return (
    <div className="flex min-h-11 items-center gap-4 py-1.5">
      <label htmlFor={id} className="min-w-0 flex-1 cursor-pointer">
        <span className="block leading-tight font-bold">{nome}</span>
        {txt && <span id={id + 't'} className="block text-sm leading-snug text-muted-foreground">{txt}</span>}
      </label>
      <Switch id={id} checked={valor} onCheckedChange={troca} aria-describedby={txt ? id + 't' : undefined} />
    </div>
  )
}
const Tecla = ({ children }: { children: ReactNode }) => <kbd className="rounded border bg-muted px-1.5 font-sans text-xs whitespace-nowrap">{children}</kbd>

export default function PainelLeitura({ aberto, troca, className }: { aberto: boolean; troca(v: boolean): void; className?: string }) {
  const l = useLeitura()
  const { en } = useSite()
  const [escuro, trocaTema] = useTema()
  const nomes = [t('Normal', 'Normal'), t('Maior', 'Bigger'), t('Bem maior', 'Even bigger'), t('Enorme', 'Biggest')]
  const [libras, setLibras] = useState<'nada' | 'vindo' | 'erro'>('nada')
  const abreLibras = async () => {
    setLibras('vindo')
    try {
      await (await import('@/lib/libras')).abreLibras()
      setLibras('nada')
      troca(false)
    } catch {
      setLibras('erro')
    }
  }
  return (
    <Popover open={aberto} onOpenChange={troca}>
      <PopoverTrigger asChild><BotaoLeitura className={className} /></PopoverTrigger>
      <PopoverContent data-painel="" align="end" aria-label={t('Letra e leitura', 'Text and reading')} className="max-h-[var(--radix-popover-content-available-height)] w-[22rem] max-w-[calc(100vw-1rem)] gap-0 overflow-y-auto overscroll-contain text-base">
        <fieldset>
          <legend className="font-bold">{t('Tamanho da letra', 'Text size')}</legend>
          <div className="mt-1.5 grid grid-cols-4 gap-1.5">
            {ESCALAS.map((x, i) => (
              <label key={x} className={cn('relative flex min-h-14 cursor-pointer flex-col items-center justify-end rounded-lg border px-1 pb-1 text-center text-xs leading-tight has-focus-visible:ring-3 has-focus-visible:ring-ring/60', l.escala === x && 'border-primary bg-primary text-primary-foreground')}>
                <input type="radio" name="escala" checked={l.escala === x} onChange={() => mudaLeitura({ escala: x })} className="absolute inset-0 cursor-pointer opacity-0" />
                <span aria-hidden="true" className="font-extrabold" style={{ fontSize: `${16 * x}px`, lineHeight: 1.2 }}>A</span>
                {nomes[i]}
              </label>
            ))}
          </div>
        </fieldset>
        <div className="mt-3 divide-y border-t">
          <Chave nome={t('Tema escuro', 'Dark theme')} valor={escuro} troca={trocaTema} />
          <Chave nome={t('Alto contraste', 'High contrast')} txt={t('Preto e branco, com bordas fortes.', 'Black and white, with strong borders.')} valor={l.contraste} troca={(contraste) => mudaLeitura({ contraste })} />
          <Chave nome={t('Menos movimento', 'Less motion')} txt={t('Desliga as animações.', 'Turns animations off.')} valor={l.movimento} troca={(movimento) => mudaLeitura({ movimento })} />
          <Chave nome={t('Mais espaço no texto', 'More space in the text')} txt={t('Mais espaço entre letras, palavras e linhas.', 'More space between letters, words and lines.')} valor={l.espaco} troca={(espaco) => mudaLeitura({ espaco })} />
        </div>
        <div className="mb-3 border-t pt-3"><EscolheVoz en={en} titulo={t('Voz das histórias do Entenda', 'Voice of the Learn stories')} txt={t('Vale só para as histórias.', 'Only for the stories.')} /></div>
        <div className="grid gap-2 border-t pt-3">
          {temVoz() && <Ouvir texto className="h-11 w-full justify-start" />}
          {!en && (
            <Button variant="outline" className="h-11 w-full justify-start" onClick={() => void abreLibras()} aria-describedby="libras-txt" disabled={libras === 'vindo'}>
              <Hand aria-hidden="true" />{libras === 'vindo' ? 'Abrindo o tradutor de Libras' : 'Libras'}
            </Button>
          )}
          {!en && <p id="libras-txt" className="-mt-1 text-sm leading-snug text-muted-foreground">Tradução para a Língua Brasileira de Sinais (VLibras, do governo federal).</p>}
          {libras === 'erro' && <p role="alert" className="text-sm font-semibold text-destructive">Não foi possível carregar o tradutor de Libras (VLibras) agora. Tente de novo mais tarde.</p>}
          <Compartilhar origem="leitura" variant="outline" className="h-11 w-full justify-start" antes={() => troca(false)} />
        </div>
        <div className="mt-3 border-t pt-3 pointer-coarse:hidden">
          <p className="font-bold">{t('Atalhos do teclado', 'Keyboard shortcuts')}</p>
          <ul className="mt-1 space-y-1 text-sm text-muted-foreground">
            <li><Tecla>Ctrl K</Tecla> {t('ou', 'or')} <Tecla>/</Tecla> {t('procurar', 'search')}</li>
            <li><Tecla>Tab</Tecla> {t('ir para o próximo botão ou link', 'go to the next button or link')}</li>
            <li><Tecla>Enter</Tecla> {t('abrir', 'open')} · <Tecla>Esc</Tecla> {t('fechar', 'close')}</li>
          </ul>
        </div>
      </PopoverContent>
    </Popover>
  )
}
