import { lazy, Suspense, useEffect, useState, type ReactNode } from 'react'
import { useLocation } from 'react-router'
import { Compass, Landmark, Languages, Map, MapPin, Moon, Search, Sun, type LucideIcon } from 'lucide-react'
import { cn } from 'cn'
import { Button } from '@/components/ui/button'
import { lembra, useSite } from '@/lib/contexto'
import { t } from '@/lib/idioma'
import { useTema } from '@/lib/tema'
import { url } from '@/lib/urls'
import { Ir, NoSiteAtual } from './basico'

const Busca = lazy(() => import('./Busca'))
// uma página aberta direto em #procurar pede a busca antes de a moldura começar a ouvir
let pedida = false
export const abreBusca = () => {
  pedida = true
  window.dispatchEvent(new Event('ep-busca'))
}

type Destino = { nome: string; para: string; Icone: LucideIcon; caminhos: string[] }
export const destinos = (): Destino[] => [
  { nome: t('Entenda', 'Learn'), para: url.entenda, Icone: Compass, caminhos: ['/entenda.html'] },
  { nome: t('Brasil', 'Brazil'), para: url.brasil(), Icone: Landmark, caminhos: ['/brasil.html', '/votacoes.html', '/votacao.html'] },
  { nome: t('Estado', 'State'), para: url.estado(), Icone: Map, caminhos: ['/estado.html'] },
  { nome: t('Cidade', 'City'), para: url.cidade(lembra('ep-cidade') ?? undefined), Icone: MapPin, caminhos: ['/cidade.html'] },
]

export function Moldura({ children }: { children: ReactNode }) {
  const [busca, setBusca] = useState<boolean | null>(null)
  useEffect(() => {
    const abre = () => {
      pedida = false
      setBusca(true)
    }
    const tecla = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && !e.shiftKey && !e.altKey && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setBusca((v) => !v)
      }
    }
    addEventListener('ep-busca', abre)
    addEventListener('keydown', tecla)
    if (pedida) abre()
    return () => {
      removeEventListener('ep-busca', abre)
      removeEventListener('keydown', tecla)
    }
  }, [])
  return (
    <>
      <a href="#conteudo" className="sr-only z-50 rounded-md bg-primary px-4 py-2 text-primary-foreground focus:not-sr-only focus:fixed focus:top-2 focus:left-2">
        {t('Pular para o conteúdo', 'Skip to content')}
      </a>
      <Tela>{children}</Tela>
      <BarraDeBaixo />
      {busca !== null && (
        <Suspense>
          <Busca aberta={busca} troca={setBusca} />
        </Suspense>
      )}
    </>
  )
}

const Conteudo = ({ children, className }: { children: ReactNode; className?: string }) => (
  <main id="conteudo" tabIndex={-1} className={cn('min-w-0 flex-1 outline-none', className)}>
    {children}
  </main>
)

function Marca({ className }: { className?: string }) {
  return (
    <Ir para={url.inicio} className={cn('flex items-center gap-2 rounded-md font-semibold tracking-tight whitespace-nowrap', className)}>
      <img src="/img/icone.svg" alt="" width={26} height={26} />
      Entenda Política
    </Ir>
  )
}
function Ajustes({ className }: { className?: string }) {
  const { en, trocaIdioma } = useSite()
  const [escuro, trocaTema] = useTema()
  return (
    <>
      <Button variant="ghost" className={cn('px-2.5', className)} onClick={() => trocaIdioma(!en)} aria-label={en ? 'Mudar para português' : 'Switch to English'} lang={en ? 'pt-BR' : 'en'}>
        <Languages aria-hidden="true" />
        {en ? 'PT' : 'EN'}
      </Button>
      <Button variant="ghost" size="icon" className={className} onClick={trocaTema} aria-label={escuro ? t('Usar tema claro', 'Use light theme') : t('Usar tema escuro', 'Use dark theme')}>
        {escuro ? <Sun aria-hidden="true" /> : <Moon aria-hidden="true" />}
      </Button>
    </>
  )
}
export function CampoBusca({ className, grande }: { className?: string; grande?: boolean }) {
  return (
    <button
      type="button"
      onClick={abreBusca}
      className={cn(
        'flex items-center gap-2 rounded-lg border border-input text-left text-muted-foreground outline-none transition-colors hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50',
        grande ? 'h-14 px-4 text-base' : 'h-9 px-3 text-sm',
        className,
      )}
    >
      <Search aria-hidden="true" className={grande ? 'size-5' : 'size-4'} />
      <span className="flex-1 truncate">{grande ? t('Procure uma pessoa ou uma cidade', 'Search for a person or a city') : t('Procurar', 'Search')}</span>
      <kbd aria-hidden="true" className="hidden rounded border bg-muted px-1.5 font-sans text-xs md:inline">Ctrl K</kbd>
    </button>
  )
}

function LinkDestino({ d, className, ativo, children }: { d: Destino; className: string; ativo: string; children: ReactNode }) {
  const { pathname } = useLocation()
  const aqui = d.caminhos.includes(pathname)
  return <Ir para={d.para} aria-current={aqui ? 'page' : undefined} className={cn(className, aqui && ativo)}>{children}</Ir>
}

function Rodape({ className }: { className?: string }) {
  const link = 'inline-flex items-center gap-1.5 underline decoration-current/30 underline-offset-3 hover:decoration-current'
  return (
    <footer className={cn('mt-16 border-t text-sm text-muted-foreground', className)}>
      <div className="mx-auto flex max-w-6xl flex-wrap gap-x-6 gap-y-3 px-4 pt-6 pb-36 md:px-6 md:pb-20">
        <p className="w-full md:w-auto md:flex-1">{t('Tudo tem fonte, e ninguém aqui diz em quem você deve votar.', 'Everything has a source, and nobody here tells you who to vote for.')}</p>
        <NoSiteAtual caminho={url.imparcialidade} className={link}>{t('Nossas regras', 'Our rules')}</NoSiteAtual>
        <Ir para={url.votacoes} className={link}>{t('Todas as votações', 'All votes')}</Ir>
      </div>
    </footer>
  )
}

function Tela({ children }: { children: ReactNode }) {
  // o começo já tem o campo grande de busca: não precisa de dois na mesma tela
  const { pathname } = useLocation()
  const semBusca = pathname === url.inicio
  return (
    <div className="flex min-h-dvh">
      <aside className="sticky top-0 hidden h-dvh w-[5.5rem] shrink-0 flex-col items-center gap-1 bg-palco py-4 text-palco-texto md:flex">
        <Ir para={url.inicio} className="mb-3 rounded-2xl bg-white p-2" aria-label={t('Entenda Política: início', 'Entenda Política: home')}>
          <img src="/img/icone.svg" alt="" width={36} height={36} />
        </Ir>
        <nav aria-label={t('Principal', 'Main')} className="flex w-full flex-col items-center gap-1.5 px-1.5">
          {destinos().map((d) => (
            <LinkDestino key={d.para} d={d} ativo="bg-destaque! text-destaque-texto!" className="flex w-full flex-col items-center gap-0.5 rounded-2xl px-1 py-2.5 text-center text-sm font-bold text-palco-texto outline-none hover:bg-palco-2 focus-visible:ring-3 focus-visible:ring-destaque">
              <d.Icone aria-hidden="true" className="size-6" />
              {d.nome}
            </LinkDestino>
          ))}
        </nav>
      </aside>
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="bg-palco text-palco-texto">
          <div className="mx-auto flex h-14 max-w-6xl items-center px-4 max-[22.4rem]:pr-1 max-[22.4rem]:pl-3 sm:gap-1 md:h-16 md:px-6">
            <Marca className="text-lg font-extrabold max-[22.4rem]:gap-1.5 max-[22.4rem]:text-base [&_img]:rounded-lg [&_img]:bg-white [&_img]:p-0.5 md:[&_img]:hidden" />
            <CampoBusca className={cn('ml-auto hidden w-72 rounded-full border-white/25 text-palco-suave hover:bg-palco-2 md:flex [&_kbd]:border-white/25 [&_kbd]:bg-transparent', semBusca && 'md:invisible')} />
            <Button variant="ghost" size="icon" className={cn('ml-auto text-palco-texto hover:bg-palco-2 hover:text-palco-texto md:hidden', semBusca && 'invisible')} onClick={abreBusca} aria-label={t('Procurar', 'Search')}><Search aria-hidden="true" /></Button>
            <Ajustes className="text-palco-texto hover:bg-palco-2 hover:text-palco-texto dark:hover:bg-palco-2" />
          </div>
        </header>
        <Conteudo>{children}</Conteudo>
        <Rodape />
      </div>
    </div>
  )
}

function BarraDeBaixo() {
  return (
    <nav aria-label={t('Principal', 'Main')} className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-4 border-t border-white/15 bg-palco pb-[env(safe-area-inset-bottom)] text-palco-texto md:hidden">
      {destinos().map((d) => (
        <LinkDestino
          key={d.para}
          d={d}
          ativo="text-destaque! font-bold"
          className="flex h-16 flex-col items-center justify-center gap-0.5 text-xs text-palco-texto"
        >
          <d.Icone aria-hidden="true" className="size-5" />
          {d.nome}
        </LinkDestino>
      ))}
    </nav>
  )
}
