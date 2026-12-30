import type { ReactNode } from 'react'
import { Plus } from 'lucide-react'
import { cn } from 'cn'
import { t } from '@/lib/idioma'
import type { Fonte } from '@/lib/tipos'
import { constituicao, Explica } from './pecas'

export type Saiba = { titulo: string; txt: ReactNode; fontes?: Fonte[]; /** o que o botão diz, quando não é "Saber mais" */ rotulo?: string }
/** O botão "Saber mais" ao lado de uma frase: a regra, a explicação e a fonte. */
export const BotaoSaiba = ({ s, className }: { s: Saiba; className?: string }) => (
  <Explica
    titulo={s.titulo} fontes={s.fontes} className="w-80"
    gatilho={
      <button type="button" className={cn('saiba inline-flex min-h-11 items-center gap-1.5 rounded-full border-2 border-current/35 py-1.5 pr-4 pl-3 text-base leading-tight font-bold transition-colors outline-none hover:border-current focus-visible:ring-3 focus-visible:ring-ring in-[.palco]:focus-visible:ring-destaque aria-expanded:border-destaque aria-expanded:bg-destaque aria-expanded:text-destaque-texto', className)}>
        <Plus aria-hidden="true" className="size-5" strokeWidth={2.6} />{s.rotulo ?? <>{t('Saber mais', 'Learn more')}<span className="sr-only">: {s.titulo}</span></>}
      </button>
    }
  >
    {typeof s.txt === 'string' ? <p>{s.txt}</p> : s.txt}
  </Explica>
)

/**
 * Quem faz o quê, e com quem: sempre em frases inteiras, ao lado do desenho que elas explicam. Quem lê só as frases entende a
 * página; nenhuma relação depende de seta nem de verbo solto.
 */
export function Relacao({ desenho, frases, saiba, children, className, grande }: { /** quem age, antes da frase */ desenho?: ReactNode; frases: ReactNode[]; saiba?: Saiba; children?: ReactNode; className?: string; /** a relação que abre a tela */ grande?: boolean }) {
  return (
    <div className={cn('relacao flex items-center gap-x-4', className)}>
      {desenho && <div className="shrink-0">{desenho}</div>}
      <div className="min-w-0">
        <div className={cn('space-y-1.5 leading-[1.2] font-extrabold text-balance', grande ? 'text-[1.375rem] md:text-[1.625rem]' : 'text-lg md:text-xl')}>
          {frases.map((f, i) => <p key={i}>{f}</p>)}
        </div>
        {children}
        {saiba && <BotaoSaiba s={saiba} className="mt-2.5" />}
      </div>
    </div>
  )
}

/** O que liga o presidente aos ministros, com a regra. */
export const ministroNaoEEleito = () => ({
  titulo: t('Ministro não é eleito', 'Ministers are not elected'),
  txt: t('O presidente escolhe os ministros e pode trocar quando quiser.', 'The president picks the ministers and may replace them at any time.'),
  fontes: [constituicao('art. 84, I', 'o presidente nomeia e exonera os ministros de Estado', 'the president appoints and dismisses the ministers')],
})
