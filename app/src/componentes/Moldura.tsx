import { lazy, Suspense, useEffect, useState, type ReactNode } from 'react'
import { useLocation, useSearchParams } from 'react-router'
import { Compass, Landmark, Languages, Map, MapPin, Moon, Search, Sun, type LucideIcon } from 'lucide-react'
import { cn } from 'cn'
import { Button } from '@/components/ui/button'
import { lembra, useSite } from '@/lib/contexto'
import { t } from '@/lib/idioma'
import { useTema } from '@/lib/tema'
import { url } from '@/lib/urls'
import { formularios } from '@/lib/avisos'
import { AvisoIdioma } from './AvisoIdioma'
import { Externo, Ir } from './basico'
import { Compartilhar } from './Compartilhar'
import { Leitura } from './Leitura'
import { AvisoSemVoz, Ouvir } from './Ouvir'
import { Trilha } from './Trilha'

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
  // /?q=nome: o endereço de busca do site já abre procurando
  const [q] = useSearchParams()
  const { pathname } = useLocation()
  const pedido = pathname === url.inicio ? q.get('q') : null
  useEffect(() => {
    if (pedido) abreBusca()
  }, [pedido])
  useEffect(() => {
    const abre = () => {
      pedida = false
      setBusca(true)
    }
    const tecla = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && !e.shiftKey && !e.altKey && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setBusca((v) => !v)
      } else if (e.key === '/' && !e.ctrlKey && !e.metaKey && !e.altKey) {
        const onde = e.target as HTMLElement
        if (onde.closest('input, textarea, select, [contenteditable]') || document.querySelector('[role="dialog"]')) return
        e.preventDefault()
        setBusca(true)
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
          <Busca aberta={busca} troca={setBusca} inicial={pedido ?? ''} />
        </Suspense>
      )}
    </>
  )
}

const Conteudo = ({ children, className }: { children: ReactNode; className?: string }) => (
  <main id="conteudo" tabIndex={-1} className={cn('min-w-0 outline-none', className)}>
    {children}
  </main>
)

function Marca({ className }: { className?: string }) {
  return (
    <Ir para={url.inicio} className={cn('flex items-center gap-2 rounded-md font-semibold tracking-tight whitespace-nowrap', className)}>
      <img src="/img/icone.svg" alt="" width={26} height={26} />
      <span className="letrona:max-sm:sr-only">Entenda Política</span>
    </Ir>
  )
}
function Ajustes({ className }: { className?: string }) {
  const { en, trocaIdioma } = useSite()
  const [escuro, trocaTema] = useTema()
  return (
    <>
      <Button variant="ghost" className={cn('px-2.5', className)} onClick={() => trocaIdioma(!en)} aria-label={en ? 'Mudar para português' : 'Switch to English'} lang={en ? 'pt-BR' : 'en'}>
        <Languages aria-hidden="true" className="max-sm:hidden" />
        {en ? 'PT' : 'EN'}
      </Button>
      <Leitura className={className} />
      <Button variant="ghost" size="icon" className={cn(className, 'max-lg:hidden')} onClick={trocaTema} aria-label={escuro ? t('Usar tema claro', 'Use light theme') : t('Usar tema escuro', 'Use dark theme')}>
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
  const { pathname } = useLocation()
  const link = 'inline-flex items-center gap-1.5 rounded-sm text-palco-texto underline decoration-current/40 underline-offset-3 outline-none hover:decoration-current focus-visible:ring-3 focus-visible:ring-destaque'
  return (
    <footer className={cn('rodape palco relative z-20 flex-1 border-t border-white/15 bg-palco text-sm text-palco-suave', className)}>
      <div className="mx-auto flex max-w-6xl flex-wrap gap-x-6 gap-y-3 px-4 pt-7 pb-[calc(7rem+env(safe-area-inset-bottom))] md:px-6 md:pb-10">
        <p className="w-full md:w-auto md:flex-1">{t('Tudo tem fonte, e ninguém aqui diz em quem você deve votar.', 'Everything has a source, and nobody here tells you who to vote for.')}</p>
        <Ir para={url.votacoes} className={link}>{t('Todas as votações', 'All votes')}</Ir>
        <Ir para={url.dados} className={link}>{t('De onde vêm os dados', 'Where the data comes from')}</Ir>
        <Ir para={url.imparcialidade} className={link}>{t('Nossas regras', 'Our rules')}</Ir>
        {formularios.erros ? <Externo href={formularios.erros} className={link}>{t('Avisar um erro', 'Report a mistake')}</Externo> : <Ir para={url.imparcialidade + '#avisar'} className={link}>{t('Avisar um erro', 'Report a mistake')}</Ir>}
        {/* o começo já termina com esse mesmo convite, em botão */}
        {pathname !== url.inicio && <Compartilhar origem="rodape" caminho="/" variant="link" className="h-auto min-h-0! p-0 font-normal text-palco-texto underline decoration-current/40 underline-offset-3 hover:decoration-current focus-visible:ring-destaque pointer-coarse:h-auto">{t('Compartilhar o site', 'Share the site')}</Compartilhar>}
        <p className="w-full max-w-3xl">{t('Feito por um cidadão, como pessoa física, sem patrocínio, sem ligação com partidos e sem impulsionamento pago. Quase todos os dados vêm de órgãos oficiais e são atualizados automaticamente.', 'Made by a citizen, as a private individual, with no sponsorship, no ties to any party and no paid promotion. Almost all the data comes from official bodies and is updated automatically.')}</p>
      </div>
    </footer>
  )
}

const noPalco = 'text-palco-texto hover:bg-palco-2 hover:text-palco-texto dark:hover:bg-palco-2 aria-expanded:bg-palco-2 aria-expanded:text-palco-texto'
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
          <AvisoIdioma />
          <div className="mx-auto flex min-h-14 max-w-6xl flex-wrap items-center px-4 max-[358px]:pr-1 max-[358px]:pl-3 sm:gap-1 md:min-h-16 md:px-6">
            <Marca className="text-lg font-extrabold max-[358px]:gap-1.5 max-[358px]:text-base [&_img]:rounded-lg [&_img]:bg-white [&_img]:p-0.5 md:[&_img]:hidden" />
            <Trilha className="flex-1 max-lg:hidden" />
            <CampoBusca className={cn('ml-auto hidden w-56 xl:w-72 rounded-full border-white/25 text-palco-suave hover:bg-palco-2 md:flex [&_kbd]:border-white/25 [&_kbd]:bg-transparent', semBusca && 'md:invisible')} />
            <Button variant="ghost" size="icon" className={cn('ml-auto text-palco-texto hover:bg-palco-2 hover:text-palco-texto md:hidden', semBusca && 'invisible')} onClick={abreBusca} aria-label={t('Procurar', 'Search')}><Search aria-hidden="true" /></Button>
            <Ouvir className={cn(noPalco, 'max-[368px]:hidden')} />
            <Ajustes className={noPalco} />
          </div>
          <Trilha className="mx-auto -mt-2 max-w-6xl px-4 md:px-6 lg:hidden" />
        </header>
        <Conteudo>{children}</Conteudo>
        <Rodape />
        <AvisoSemVoz />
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
          className="flex h-16 flex-col items-center justify-center gap-0.5 text-xs text-palco-texto letrona:max-[359px]:text-[0.65rem]"
        >
          <d.Icone aria-hidden="true" className="size-5" />
          {d.nome}
        </LinkDestino>
      ))}
    </nav>
  )
}
