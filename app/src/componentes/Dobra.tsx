import { useEffect, useLayoutEffect, useRef, type ReactNode } from 'react'
import { useLocation } from 'react-router'
import { ChevronDown, Pointer } from 'lucide-react'
import { cn } from 'cn'
import { t } from '@/lib/idioma'
import { semMovimento } from '@/lib/leitura'

/** Abre a dobra em volta de um pedaço da página e leva até ele. Serve para os botões "ver…" de fora dela. */
export function abreDobra(id: string) {
  const alvo = document.getElementById(id)
  if (!alvo) return
  const d = alvo.closest('details')
  if (d) d.open = true
  const topo = alvo === d?.parentElement ? d : alvo
  topo.scrollIntoView({ block: 'start', behavior: semMovimento() ? 'auto' : 'smooth' })
  d?.querySelector('summary')?.focus({ preventScroll: true })
}

/**
 * Um assunto guardado atrás do próprio nome. É o <details> do navegador: funciona com o teclado, e a busca da página (Ctrl+F)
 * acha o que está dentro. Abre sozinha quando o endereço (#…) aponta para ela ou para algo dela.
 */
export function Dobra({ id, titulo, dica, H = 'h2', aberta, children, className }: {
  id?: string; titulo: ReactNode; /** o que tem dentro, em poucas palavras */ dica?: ReactNode; H?: 'h2' | 'h3' | 'h4'; /** quando passa a valer, a dobra abre (não fecha quando deixa de valer) */ aberta?: boolean; children: ReactNode; className?: string
}) {
  const cx = useRef<HTMLDetailsElement>(null)
  const { hash, key } = useLocation()
  useLayoutEffect(() => { if (aberta && cx.current) cx.current.open = true }, [aberta])
  useEffect(() => {
    const h = hash.slice(1)
    if (h && cx.current && (h === id || cx.current.querySelector('#' + CSS.escape(h)))) cx.current.open = true
  }, [hash, key, id])
  return (
    <details ref={cx} id={id} className={cn('dobra group/dobra scroll-mt-4', className)}>
      <summary className="flex min-h-16 cursor-pointer list-none items-center gap-4 rounded-lg py-3 outline-none focus-visible:ring-3 focus-visible:ring-ring/60 [&::-webkit-details-marker]:hidden">
        <span className="min-w-0 flex-1">
          <H className="text-lg leading-tight font-extrabold underline-offset-4 group-hover/dobra:[summary:hover_&]:underline md:text-xl">{titulo}</H>
          {dica && <span className="mt-0.5 block text-sm leading-snug text-muted-foreground md:text-base">{dica}</span>}
        </span>
        <span aria-hidden="true" className="grid size-9 shrink-0 place-items-center rounded-full bg-secondary"><ChevronDown className="size-5 transition-transform group-open/dobra:rotate-180" /></span>
      </summary>
      <div className="pt-1 pb-8">{children}</div>
    </details>
  )
}

/** A lista de dobras: "Saber mais" e um assunto por linha. */
export const SaberMais = ({ children, className }: { children: ReactNode; className?: string }) => (
  <div className={cn('mt-10 not-has-[details]:hidden', className)}>
    <p className="text-sm font-bold text-muted-foreground">{t('Saber mais', 'Learn more')}</p>
    <div className="mt-1 divide-y border-y">{children}</div>
  </div>
)

/** O botão principal da tela: um só por tela. */
export const botaoGrande =
  'h-auto min-h-14 max-w-full shrink gap-2 px-5 py-2 pointer-coarse:h-auto whitespace-normal text-center text-balance rounded-2xl transition-colors bg-destaque text-xl font-extrabold text-destaque-texto shadow-[0_4px_0_#b98a0f] hover:bg-destaque/90 active:translate-y-0.5 active:shadow-[0_2px_0_#b98a0f]'
/** "O que é PEC?", "De onde vem isso?": o mesmo jeito das páginas do Entenda. */
export const linkPontilhado =
  'inline-flex min-h-11 items-center rounded-md px-1 -mx-1 text-base text-left underline decoration-dotted decoration-2 underline-offset-4 outline-none hover:decoration-solid focus-visible:ring-3 focus-visible:ring-ring/60'
/** A frase que diz, sozinha, do que a tela trata. */
export const fraseGrande = 'text-[1.625rem] leading-[1.15] font-extrabold tracking-[-0.02em] text-balance md:text-[2.25rem] md:leading-[1.1]'
/** A mesma frase nas telas que já têm um título em cima (Brasil, Estado, Cidade). */
export const fraseTela = 'text-[1.375rem] leading-[1.2] font-extrabold tracking-[-0.015em] text-balance md:text-[1.75rem] md:leading-[1.15]'
/** O que fazer com o desenho: "Toque num prédio…". É a ação principal das telas em que o desenho é o menu. */
export const Toque = ({ children, className }: { children: ReactNode; className?: string }) => (
  <p className={cn('flex items-center gap-2.5 text-base leading-snug font-bold md:text-lg', className)}>
    <span aria-hidden="true" className="grid size-8 shrink-0 place-items-center rounded-full bg-destaque text-destaque-texto"><Pointer className="size-5" strokeWidth={2.4} /></span>
    <span>{children}</span>
  </p>
)
