import { lazy, Suspense, useState, type ComponentProps, type ReactNode } from 'react'
import { Link } from 'react-router'
import { Armchair, ArrowUpRight, FileText, Info } from 'lucide-react'
import { cn } from 'cn'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { useSite } from '@/lib/contexto'
import { t } from '@/lib/idioma'
import { data, quantos } from '@/lib/formato'
import { listaFontes, texto2026 } from '@/lib/gente'
import { noSiteAtual, url, useMonta, useVer } from '@/lib/urls'
import type { Fontes, Gente } from '@/lib/tipos'

const inicial = (nome: string) => nome.replace(/^(Dr|Dra|Pr|Pra|Prof|Profa|Cel|Cap|Sgt|Pe)\.?\s+/i, '').charAt(0).toUpperCase() || '?'

/** Foto oficial; sem foto (ou se ela falhar), a primeira letra do nome. Decorativa: o nome vem sempre ao lado. */
export function Foto({ p, className, logo, vago }: { p: Pick<Gente, 'nome' | 'foto'>; className?: string; logo?: boolean; vago?: boolean }) {
  const [falhou, setFalhou] = useState<string>()
  const src = p.foto && (/^https?:/.test(p.foto) ? p.foto : '/' + p.foto)
  return (
    <span aria-hidden="true" className={cn('@container relative block shrink-0 overflow-hidden bg-secondary text-secondary-foreground', className)}>
      {src && falhou !== src ? (
        <img src={src} alt="" loading={logo ? 'eager' : 'lazy'} decoding="async" referrerPolicy="no-referrer" onError={() => setFalhou(src)} className="size-full object-cover object-[50%_18%]" />
      ) : vago ? (
        <span className="grid size-full place-items-center"><Armchair strokeWidth={1.25} className="size-1/2 opacity-70" /></span>
      ) : (
        <span className="grid size-full place-items-center text-[45cqw] font-semibold leading-none opacity-70">{inicial(p.nome)}</span>
      )}
    </span>
  )
}

export function Ir({ para, ...r }: Omit<ComponentProps<typeof Link>, 'to'> & { para: string }) {
  const monta = useMonta()
  return <Link to={monta(para)} state={{ topo: true }} {...r} />
}

/** Link de texto para outra página do site. */
export const Elo = ({ className, ...r }: ComponentProps<typeof Ir>) => (
  <Ir className={cn('inline-flex items-center rounded-sm font-bold underline decoration-current/40 underline-offset-3 outline-none hover:decoration-current focus-visible:ring-3 focus-visible:ring-ring/60 pointer-coarse:min-h-11', className)} {...r} />
)

/** Nome que abre a gaveta. É um link de verdade para o perfil: abrir em outra aba também funciona. */
export function LinkPessoa({ p, className, children, ...r }: { p: Gente; className?: string; children?: ReactNode } & Omit<ComponentProps<'a'>, 'href'>) {
  const { abre } = useVer()
  const monta = useMonta()
  if (!p.id) return <span className={className} lang="pt-BR">{children ?? p.nome}</span>
  return (
    <a
      href={monta(url.pessoa(p.id))}
      lang="pt-BR"
      className={cn('rounded-sm outline-none focus-visible:ring-3 focus-visible:ring-ring/60', className)}
      {...r}
      onClick={(e) => {
        if (e.ctrlKey || e.metaKey || e.shiftKey || e.button) return
        e.preventDefault()
        e.currentTarget.focus()
        abre(p.id!)
      }}
    >
      {children ?? p.nome}
    </a>
  )
}

export const OutraAba = () => <span className="sr-only"> {t('(abre em outra aba)', '(opens in a new tab)')}</span>

export function Externo({ href, children, className }: { href: string; children: ReactNode; className?: string }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className={cn('rounded-sm underline decoration-current/30 underline-offset-3 hover:decoration-current', className)}>
      {children}
      <ArrowUpRight aria-hidden="true" className="ml-0.5 inline size-3.5 align-[-0.15em]" />
      <OutraAba />
    </a>
  )
}

export function GatilhoFontes({ n, ...r }: { n: number } & ComponentProps<'button'>) {
  return (
    <button type="button" aria-haspopup="dialog" {...r} className="relative pointer-coarse:after:absolute pointer-coarse:after:inset-x-0 pointer-coarse:after:-inset-y-3.5 inline-flex items-baseline gap-1 rounded-sm underline decoration-current/30 underline-offset-3 outline-none hover:decoration-current focus-visible:ring-3 focus-visible:ring-ring/60">
      <FileText aria-hidden="true" className="size-3.5 self-center" />
      {quantos(n, 'fonte', 'fontes', 'source', 'sources')}
    </button>
  )
}
const carregaLista = () => import('./ListaDeFontes')
const ListaDeFontes = lazy(carregaLista)
/** Um botão simples até o primeiro clique; aí entra a janelinha de verdade, já aberta e com o foco dentro. */
function VariasFontes({ l }: { l: ReturnType<typeof listaFontes> }) {
  const [aberta, setAberta] = useState<boolean>()
  const simples = <GatilhoFontes n={l.length} aria-expanded={false} onPointerEnter={carregaLista} onFocus={carregaLista} onClick={() => setAberta(true)} />
  if (aberta === undefined) return simples
  return <Suspense fallback={simples}><ListaDeFontes l={l} aberta={aberta} troca={setAberta} /></Suspense>
}

/** Uma fonte: o link aparece. Várias: um botão com a lista. */
export function Fonte({ de, className, atualizado }: { de: Fontes; className?: string; atualizado?: string }) {
  const vistas = new Set<string>()
  const l = listaFontes(de).filter((f) => f?.url && !vistas.has(f.url) && vistas.add(f.url))
  if (!l.length) return null
  const quando = atualizado && <> · {t('atualizado em', 'updated on')} {data(atualizado)}</>
  if (l.length === 1)
    return (
      <span className={cn('text-xs text-muted-foreground', className)}>
        {t('Fonte:', 'Source:')} <Externo href={l[0].url}>{l[0].veiculo}</Externo>
        {quando}
      </span>
    )
  return (
    <span className={cn('text-xs text-muted-foreground', className)}>
      <VariasFontes l={l} />
      {quando}
    </span>
  )
}

export function Selo2026({ p, className }: { p: Gente; className?: string }) {
  const txt = texto2026(p.eleicao2026, p.genero, true)
  return txt ? <Badge variant="secondary" className={cn('font-normal', className)}>{txt}</Badge> : null
}

export function Aviso({ children, className, titulo }: { children: ReactNode; className?: string; titulo?: string }) {
  return (
    <div className={cn('flex gap-3 rounded-lg bg-muted px-4 py-3 text-sm leading-relaxed', className)}>
      <Info aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
      <div className="min-w-0">
        {titulo && <p className="font-semibold">{titulo}</p>}
        {children}
      </div>
    </div>
  )
}

export function Falhou({ erro }: { erro?: Error }) {
  return (
    <Aviso titulo={t('Não deu para carregar esta parte', 'This part could not be loaded')}>
      <p>
        {erro?.message === '404'
          ? t('Esta informação não foi encontrada.', 'This information was not found.')
          : t('Confira a internet e tente de novo.', 'Check your connection and try again.')}
      </p>
      {erro?.message !== '404' && <Button variant="outline" size="sm" className="mt-2" onClick={() => location.reload()}>{t('Tentar de novo', 'Try again')}</Button>}
    </Aviso>
  )
}

export function Carregando({ linhas = 6, className }: { linhas?: number; className?: string }) {
  return (
    <div className={cn('space-y-3', className)}>
      <span className="sr-only" role="status">{t('Carregando', 'Loading')}</span>
      {Array.from({ length: linhas }, (_, i) => (
        <div key={i} className="flex items-center gap-3">
          <Skeleton className="size-10 rounded-full" />
          <Skeleton className="h-4 max-w-72 flex-1" />
        </div>
      ))}
    </div>
  )
}

/** Tela que ainda não foi migrada: leva para a mesma página do site atual, e avisa antes. */
export function NoSiteAtual({ caminho, children, className, selo = true }: { caminho: string; children: ReactNode; className?: string; selo?: boolean }) {
  const { en } = useSite()
  return (
    <a href={noSiteAtual(caminho, en)} target="_blank" rel="noopener noreferrer" className={className}>
      {children}
      {selo && <SeloSiteAtual />}
      <OutraAba />
    </a>
  )
}
export const SeloSiteAtual = () => (
  <span className="inline-flex items-center gap-0.5 whitespace-nowrap text-[0.6875rem] font-normal">
    {t('site atual', 'current site')}
    <ArrowUpRight aria-hidden="true" className="size-3" />
  </span>
)

export function Mais({ resta, passo, mais, todos }: { resta: number; passo: number; mais(): void; todos?(): void }) {
  if (resta <= 0) return null
  return (
    <div className="flex flex-wrap gap-2">
      <Button variant="outline" onClick={mais}>{t(`Mostrar mais ${Math.min(passo, resta)}`, `Show ${Math.min(passo, resta)} more`)}</Button>
      {todos && resta > passo && <Button variant="ghost" onClick={todos}>{t(`Mostrar todos (faltam ${resta})`, `Show all (${resta} left)`)}</Button>}
    </div>
  )
}
