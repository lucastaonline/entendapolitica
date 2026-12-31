import type { ReactNode } from 'react'
import { ArrowDown, ArrowRight, ArrowUp, ArrowUpRight, ChevronDown, Map as MapaIcone } from 'lucide-react'
import { cn } from 'cn'
import { Ir, OutraAba } from '@/componentes/basico'
import { Button } from '@/components/ui/button'
import { Explica } from '@/diagramas/pecas'
import { t } from '@/lib/idioma'
import type { Andar } from './andar'
import type { FonteAula } from './conteudo'
import { Texto } from './Texto'

type Extras = { k: number; aberto: boolean; aoSaberMais?(): void; fontes: FonteAula[]; tabIndex?: number; oculto?: boolean }
/** "Saber mais" e "De onde vem isso?": sempre no mesmo lugar, mais discretos que "Continuar". */
export function Extras({ k, aberto, aoSaberMais, fontes, tabIndex, oculto }: Extras) {
  const titulo = t('De onde vem isso?', 'Where is this from?')
  const jeito = 'min-h-11 rounded-md px-1 text-base underline decoration-dotted decoration-2 underline-offset-4 outline-none hover:decoration-solid focus-visible:ring-3 focus-visible:ring-ring/60'
  return (
    <div className={cn('extras', oculto && 'invisible')}>
      {aoSaberMais && (
        <button id={`abre-${k}`} type="button" tabIndex={tabIndex} aria-expanded={aberto} aria-controls={`mais-${k}`} onClick={aoSaberMais} className={cn(jeito, 'inline-flex items-center gap-1 font-bold no-underline hover:underline')}>
          {t('Saber mais', 'Learn more')}<ChevronDown aria-hidden="true" className={cn('size-5', aberto && 'rotate-180')} />
        </button>
      )}
      {fontes.length > 0 && (
        <Explica key={k} titulo={titulo} gatilho={<button type="button" tabIndex={tabIndex} className={jeito}>{titulo}</button>}>
          <ul className="space-y-1.5">
            {fontes.map((f) => <li key={f.id}><a href={f.url} target="_blank" rel="noopener noreferrer" className="inline-block rounded-sm py-0.5 leading-snug underline underline-offset-4 outline-none hover:decoration-2 focus-visible:ring-3 focus-visible:ring-ring/60"><b><Texto de={f.veiculo} /></b>: <Texto de={f.titulo} /><ArrowUpRight aria-hidden="true" className="ml-0.5 inline size-4" /><OutraAba /></a></li>)}
          </ul>
        </Explica>
      )}
    </div>
  )
}

/** Os botões da história: ficam sempre no mesmo lugar da tela, em todos os momentos. */
export function Controles({ andar, lugar, prox, aoFim, extras, dica, coberto }: {
  andar: Andar; lugar: 'comeco' | 'meio' | 'pergunta' | 'fim'; prox?: { n: number; nome: string }; aoFim(): void; extras?: Extras; dica: boolean; coberto: boolean
}) {
  const forma = 'h-auto min-h-14 max-w-full shrink gap-2 px-4 py-2 pointer-coarse:h-auto whitespace-normal text-center text-balance rounded-2xl transition-colors '
  const cheio = forma + 'principal bg-destaque text-xl font-extrabold text-destaque-texto shadow-[0_4px_0_#b98a0f] hover:bg-destaque/90 active:translate-y-0.5 active:shadow-[0_2px_0_#b98a0f]'
  const volta = forma + 'text-lg border-foreground/25 bg-transparent font-bold hover:bg-foreground/8 dark:border-white/30 dark:bg-transparent dark:hover:bg-white/10'
  const naoAinda = (e: { preventDefault(): void }) => { if (andar.cedo()) e.preventDefault() }
  return (
    <div role="group" aria-label={t('Andar na história', 'Move through the story')} className="doca" data-lugar={lugar} inert={coberto}>
      <div className="andar">
        {lugar === 'comeco'
          ? <Button asChild variant="outline" className={cn(volta, 'lateral min-w-30 max-[359px]:min-w-24 max-[359px]:gap-1.5 max-[359px]:px-2.5 max-[359px]:text-base')}><Ir para="entenda.html"><MapaIcone aria-hidden="true" /><span className="nome">{t('Mapa', 'Map')}</span></Ir></Button>
          : <Button variant="outline" className={cn(volta, 'lateral min-w-30 max-[359px]:min-w-24 max-[359px]:gap-1.5 max-[359px]:px-2.5 max-[359px]:text-base')} onClick={() => andar.anda(-1)}><ArrowUp aria-hidden="true" /><span className="nome">{t('Voltar', 'Back')}</span></Button>}
        {lugar === 'fim' && prox
          ? <Button asChild className={cn(cheio, 'px-3 py-1.5 text-base leading-tight')}><Ir para={`entenda.html#parte-${prox.n}`} onClick={naoAinda}><span>{t('Próxima parada: ', 'Next stop: ')}{prox.nome}</span><ArrowRight aria-hidden="true" className="size-6" strokeWidth={2.6} /></Ir></Button>
          : (
            <Button variant={lugar === 'pergunta' ? 'outline' : 'default'} className={lugar === 'pergunta' ? cn(volta, 'principal px-2 max-[359px]:gap-1') : cheio} onClick={() => (lugar === 'fim' ? aoFim() : andar.anda(1))}>
              {lugar === 'comeco' ? t('Começar', 'Start') : lugar === 'pergunta' ? t('Pular pergunta', 'Skip question') : t('Continuar', 'Continue')}
              <ArrowDown aria-hidden="true" className="size-6" strokeWidth={2.6} />
            </Button>
          )}
      </div>
      {extras && <Extras {...extras} oculto={lugar === 'fim'} />}
      {dica && <Dica className="na-doca" />}
      <p role="status" className="sr-only">{andar.aviso}</p>
    </div>
  )
}

/** Mostra que a página também anda com o dedo ou com a rodinha. */
export function Dica({ className }: { className: string }): ReactNode {
  const dedo = matchMedia('(pointer: coarse)').matches
  return (
    <p className={cn('dica', className)}>
      <svg aria-hidden="true" viewBox="0 0 32 44" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
        {dedo ? (
          <>
            <path d="M6 16V3M2 7l4-4 4 4" />
            <g className="mexe-dedo"><path fill="var(--ceu)" d="M15 30V15.500a3 3 0 0 1 6 0V25l6.500 1.600a3.500 3.500 0 0 1 2.500 3.600L29 37a5 5 0 0 1-5 4h-4.500a6 6 0 0 1-4.600-2.200L9.600 32a2.600 2.600 0 0 1 3.900-3.300z" /></g>
          </>
        ) : (
          <>
            <rect x="5" y="3" width="22" height="34" rx="11" />
            <path className="mexe-roda" d="M16 10v6" strokeWidth="3.600" />
          </>
        )}
      </svg>
      <span>{dedo ? t('Toque em Começar ou deslize o dedo para cima.', 'Tap Start or slide your finger up.') : t('Clique em Começar ou gire a rodinha do mouse.', 'Click Start or turn the mouse wheel.')}</span>
    </p>
  )
}
