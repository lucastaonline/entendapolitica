import { useId, useMemo, type CSSProperties, type ReactNode } from 'react'
import { cn } from 'cn'
import { LayoutGrid, List } from 'lucide-react'
import { useSearchParams } from 'react-router'
import { Fonte } from '@/componentes/basico'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import { idioma, t } from '@/lib/idioma'
import type { Fonte as TipoFonte } from '@/lib/tipos'
import { useTrocaParams } from '@/lib/urls'
import './diagramas.css'

/** Um desenho isométrico pronto (texto SVG de modelos.ts). Sempre ao lado de um texto que diz a mesma coisa. */
export function Iso({ svg, caixa, className, style }: { svg: string | (() => string); caixa: string; className?: string; style?: CSSProperties }) {
  const html = useMemo(() => ({ __html: typeof svg === 'string' ? svg : svg() }), [svg])
  return <svg aria-hidden="true" viewBox={caixa} className={cn('pointer-events-none block h-auto w-full overflow-visible', className)} style={style} dangerouslySetInnerHTML={html} />
}

const CF = 'https://www.planalto.gov.br/ccivil_03/constituicao/constituicao.htm'
export const constituicao = (art: string, pt: string, en: string): TipoFonte => ({
  veiculo: t('Constituição, ', 'Constitution, ') + art,
  titulo: idioma.en ? `Federal Constitution, ${art}: ${en} (in Portuguese)` : `Constituição Federal, ${art}: ${pt}`,
  url: CF + '#' + art.replace(/\W/g, '').toLowerCase(),
})

/** Uma parte do diagrama que se explica quando alguém toca: uma frase e a fonte. */
export function Explica({ gatilho, titulo, children, fontes, className, lado }: { gatilho: ReactNode; titulo?: string; children: ReactNode; fontes?: TipoFonte[]; className?: string; lado?: 'top' | 'bottom' | 'left' | 'right' }) {
  const id = useId()
  return (
    <Popover>
      <PopoverTrigger asChild>{gatilho}</PopoverTrigger>
      <PopoverContent side={lado} aria-labelledby={titulo && id} aria-label={titulo ? undefined : t('Explicação', 'Explanation')} collisionPadding={12} className={cn('w-72 max-w-[calc(100vw-1.5rem)] gap-1.5 p-4 text-[0.9375rem] leading-snug', className)}>
        {titulo && <p id={id} className="font-extrabold">{titulo}</p>}
        {children}
        {fontes && <Fonte de={fontes} />}
      </PopoverContent>
    </Popover>
  )
}

/** Seta larga com o verbo escrito nela: "escolhe", "manda para". Tocar explica a regra. */
export function Seta({ verbo, para = 'direita', titulo, children, fontes, className }: { verbo: string; para?: 'direita' | 'baixo' | 'cima' | 'dois' | 'dois-baixo'; titulo: string; children: ReactNode; fontes?: TipoFonte[]; className?: string }) {
  return (
    <Explica
      titulo={titulo}
      fontes={fontes}
      gatilho={
        <button type="button" className={cn('seta group', /baixo|cima/.test(para) && 'seta-baixo', para === 'cima' && 'seta-cima', className)}>
          <span className="seta-verbo">{verbo}</span>
          <svg aria-hidden="true" viewBox="0 0 64 22" className="seta-ponta"><path d={para.startsWith('dois') ? 'M2 11L18 1v6h28V1l16 10-16 10v-6H18v6z' : 'M2 7h42V1l18 10-18 10v-6H2z'} /></svg>
        </button>
      }
    >
      {children}
    </Explica>
  )
}

export type Modo = 'desenho' | 'lista'
export function useModo() {
  const [q] = useSearchParams()
  const troca = useTrocaParams()
  return [q.get('modo') === 'lista' ? 'lista' : 'desenho', (m: Modo) => troca({ modo: m === 'lista' ? m : '' })] as const
}
/** O diagrama vem primeiro; a lista, com busca, fica a um toque. */
export function DesenhoOuLista({ modo, muda, className }: { modo: Modo; muda(m: Modo): void; className?: string }) {
  return (
    <ToggleGroup type="single" spacing={0} variant="outline" value={modo} onValueChange={(v) => v && muda(v as Modo)} aria-label={t('Como mostrar', 'How to show it')} className={cn('pointer-coarse:[&>button]:h-11', className)}>
      <ToggleGroupItem value="desenho" className="px-3! data-[state=on]:bg-primary data-[state=on]:text-primary-foreground"><LayoutGrid aria-hidden="true" />{t('Desenho', 'Diagram')}</ToggleGroupItem>
      <ToggleGroupItem value="lista" className="px-3! data-[state=on]:bg-primary data-[state=on]:text-primary-foreground"><List aria-hidden="true" />{t('Lista', 'List')}</ToggleGroupItem>
    </ToggleGroup>
  )
}
