import type { ElementType, ReactNode } from 'react'
import { ArrowDown } from 'lucide-react'
import { cn } from 'cn'
import { Button } from '@/components/ui/button'
import { comAspas } from '@/componentes/basico'
import { abreDobra, botaoGrande, fraseGrande, linkPontilhado } from '@/componentes/Dobra'
import type { Frase } from '@/lib/fraseVoto'
import { trecho } from '@/lib/fraseVoto'
import { t } from '@/lib/idioma'

type Props = {
  Titulo: ElementType; H: 'h2' | 'h3'; pagina?: boolean
  sigla?: string | null; quando: ReactNode; frase: Frase
  /** O texto oficial do que foi votado. A tela mostra só um trecho, palavra por palavra. */ texto?: string
  /** O trecho ainda está sendo conferido. */ espera?: boolean
  /** O que a Casa escreveu sobre esta votação: aparece quando a frase sozinha não basta. */ registro?: ReactNode
  /** Quando o número da proposta precisa de explicação. */ numero?: ReactNode
  oque?: ReactNode; torres: ReactNode; fontes: ReactNode; aviso?: ReactNode
}
/** O alto da janela de uma votação: o que foi votado, o que deu, as torres de votos e um botão. O resto fica nas dobras. */
export function Primeira({ Titulo, H, pagina, sigla, quando, frase, texto, espera, registro, numero, oque, torres, fontes, aviso }: Props) {
  const ancora = (x: string) => (pagina ? x : undefined)
  return (
    <>
      <header id={ancora('o-que')} className={cn('scroll-mt-4 pt-5 sm:pt-7', !pagina && 'pr-11 sm:pr-22')}>
        <Titulo>
          <span className="block text-base font-bold text-muted-foreground">{sigla ? <span lang="pt-BR">{sigla}</span> : t('Votação no Plenário', 'Vote in the full house')}<span className="sr-only">. </span></span>
          <span className={cn('mt-1 block', fraseGrande)}>{frase.oque}</span>
        </Titulo>
        <p className="mt-2 text-sm text-muted-foreground sm:text-base">{quando}</p>
      </header>
      {espera && <div aria-hidden="true" className="mt-3 h-20 max-w-prose animate-pulse border-l-4 border-destaque bg-muted motion-reduce:animate-none" />}
      {texto && (
        <blockquote className="mt-3 max-w-prose border-l-4 border-destaque pl-3 leading-snug sm:text-lg">
          <span lang="pt-BR">“{trecho(texto)}”</span>
          <span className="block text-sm text-muted-foreground">{t('Trecho do texto oficial da proposta', 'From the official text of the proposal (in Portuguese)')}</span>
        </blockquote>
      )}
      {frase.mostra && registro}
      {numero && <p className="mt-3 max-w-prose leading-snug">{numero}</p>}
      <p className="mt-1 flex flex-wrap gap-x-6">
        {oque}
        <button type="button" className={linkPontilhado} onClick={() => abreDobra('texto-oficial')}>{t('Ver o texto oficial', 'See the official text')}</button>
      </p>
      <section id={ancora('resultado')} className="-mx-4 mt-4 grid scroll-mt-4 gap-x-6 gap-y-6 bg-secondary px-4 py-6 sm:-mx-8 sm:grid-cols-2 sm:grid-rows-[auto_1fr] sm:px-8">
        <div>
          <H className="text-[1.375rem] leading-[1.2] font-extrabold tracking-[-0.01em] text-balance md:text-[1.75rem]">{comAspas(frase.deu.replace(/(\d) (?=votos|votes|“)/g, '$1\u00a0'))}</H>
          {frase.precisava && <p className="mt-2 text-lg font-semibold md:text-xl">{frase.precisava}</p>}
          {frase.nota && <p className="mt-2 max-w-prose">{frase.nota}</p>}
          {aviso && <p className="mt-3 max-w-prose text-sm">{aviso}</p>}
        </div>
        <div className="self-center sm:col-start-2 sm:row-span-2 sm:row-start-1">{torres}</div>
        <div className="flex flex-col items-start gap-3">
          <Button className={cn(botaoGrande, 'max-sm:w-full')} onClick={() => abreDobra('votos')}>{t('Ver quem votou o quê', 'See who voted for what')}<ArrowDown aria-hidden="true" className="size-6" strokeWidth={2.6} /></Button>
          {fontes}
        </div>
      </section>
    </>
  )
}
