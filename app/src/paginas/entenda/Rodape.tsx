import { ArrowRight, ArrowUpRight, ChevronDown, FastForward } from 'lucide-react'
import { cn } from 'cn'
import { Ir, NoSiteAtual, OutraAba } from '@/componentes/basico'
import { Button } from '@/components/ui/button'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible'
import { Explica } from '@/diagramas/pecas'
import { data } from '@/lib/formato'
import { t } from '@/lib/idioma'
import { fontesDo, palavrasDo, type Parte, type Slide } from './conteudo'
import { Texto } from './Texto'

const INTERNO = /^(index|entenda|brasil|estado|cidade|votacoes|votacao|dados|imparcialidade)\.html(\?[\w=&%.-]*)?(#[\w-]*)?$/
const PRONTAS = /^(index|entenda|brasil|estado|cidade|votacoes|votacao)\.html/
function Atalho({ l }: { l: NonNullable<Slide['link']> }) {
  const dentro = INTERNO.test(l.url)
  if (!dentro && !l.url.startsWith('https://')) return null
  const miolo = <><Texto de={l.txt.replace(/\s*[▶►→]\s*$/u, '')} /><ArrowRight aria-hidden="true" /></>
  return (
    <Button asChild className="mt-5 h-auto max-w-full shrink pointer-coarse:h-auto min-h-11 px-4 py-2 text-base font-bold whitespace-normal">
      {PRONTAS.test(l.url) ? <Ir para={l.url}>{miolo}</Ir> : dentro ? <NoSiteAtual caminho={'/' + l.url}>{miolo}</NoSiteAtual> : <a href={l.url} target="_blank" rel="noopener noreferrer">{miolo}<OutraAba /></a>}
    </Button>
  )
}

/** Palavras difíceis e fontes: em todo passo, no mesmo lugar. */
export function Rodape({ s, p, escuro, aoFim }: { s: Slide; p: Parte; escuro?: boolean; aoFim?: () => void }) {
  const palavras = palavrasDo(s, p)
  const fontes = fontesDo(s, p)
  const chip = cn('min-h-11 rounded-md px-1 font-bold outline-none focus-visible:ring-3 focus-visible:ring-ring/60', escuro ? 'text-palco-texto focus-visible:ring-destaque' : 'text-foreground')
  return (
    <>
      {s.link && <Atalho l={s.link} />}
      {s.pular && aoFim && <Button variant="outline" className="mt-5 h-auto max-w-full shrink pointer-coarse:h-auto min-h-11 whitespace-normal" onClick={aoFim}><FastForward aria-hidden="true" />{t('Pular a parte técnica e ir para o fim', 'Skip the technical part and go to the end')}</Button>}
      {(palavras.length > 0 || fontes.length > 0) && (
        <div className={cn('mt-5 text-[0.9375rem]', escuro ? 'text-palco-suave' : 'text-muted-foreground')}>
          {palavras.length > 0 && (
            <div className="flex flex-wrap items-center gap-x-2 max-sm:-ml-1">
              <span className="max-sm:ml-1">{t('O que quer dizer:', 'What it means:')}</span>
              {palavras.map((g) => (
                <Explica key={g.termo} titulo={g.termo.replace(/[{}*]/g, '')} gatilho={<button type="button" className={cn(chip, 'underline decoration-dotted decoration-2 underline-offset-4 hover:decoration-solid')}><Texto de={g.termo} /></button>}>
                  <p><Texto de={g.simples} /></p>
                </Explica>
              ))}
            </div>
          )}
          {fontes.length > 0 && (
            <Collapsible>
              <CollapsibleTrigger className={cn(chip, 'group -ml-1 inline-flex items-center gap-1 text-left')}>
                {t('De onde veio isso?', 'Where does this come from?')} <span className="font-normal">({fontes.length})</span><ChevronDown aria-hidden="true" className="size-4 transition-transform group-data-[state=open]:rotate-180" />
              </CollapsibleTrigger>
              <CollapsibleContent>
                <ul className="max-w-3xl space-y-1 pb-2">
                  {fontes.map((f) => (
                    <li key={f.id}>
                      <a href={f.url} target="_blank" rel="noopener noreferrer" className={cn('inline-block rounded-sm py-1 leading-snug underline underline-offset-4 outline-none hover:decoration-2 focus-visible:ring-3 focus-visible:ring-ring/60', escuro ? 'text-palco-texto' : 'text-foreground')}>
                        <b><Texto de={f.veiculo} /></b>: <Texto de={f.titulo} /><ArrowUpRight aria-hidden="true" className="ml-0.5 inline size-4" /><OutraAba />
                      </a>
                      {f.data && <span> · {data(f.data)}</span>}
                    </li>
                  ))}
                </ul>
              </CollapsibleContent>
            </Collapsible>
          )}
        </div>
      )}
    </>
  )
}
