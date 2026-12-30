import { useEffect, useRef, useState } from 'react'
import { ArrowRight, ChevronDown, List } from 'lucide-react'
import { cn } from 'cn'
import { Vizinhas } from '@/componentes/Vizinhas'
import { Ir } from '@/componentes/basico'
import { Palco } from '@/componentes/Palco'
import { Button } from '@/components/ui/button'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible'
import { Bola, Mapa } from '@/diagramas/entenda/Mapa'
import { useCabecaFixa } from '@/lib/cabeca'
import { t } from '@/lib/idioma'
import { semMovimento } from '@/lib/leitura'
import { cabeca } from './cabeca'
import { useMonta, url } from '@/lib/urls'
import { paradas } from './conteudo'
import { Portas } from './Fim'
import { useFeitos } from './progresso'

export function Mapinha({ naoAchou }: { naoAchou?: boolean }) {
  useCabecaFixa(cabeca, url.entenda)
  const feitos = useFeitos()
  const monta = useMonta()
  const [lendo, setLendo] = useState(false)
  const botaoLista = useRef<HTMLButtonElement>(null)
  // a lista abre logo abaixo do botão: se ele está no pé da tela, sobe para ela aparecer
  useEffect(() => {
    const b = botaoLista.current
    if (lendo && b && b.getBoundingClientRect().bottom > innerHeight * 0.6) b.scrollIntoView({ block: 'start', behavior: semMovimento() ? 'auto' : 'smooth' })
  }, [lendo])
  const lista = paradas()
  const quantos = lista.filter((p) => feitos[p.n]).length
  const falta = lista.find((p) => !feitos[p.n])
  const lugares = lista.map((p) => ({ n: p.n, nome: p.nome, curto: p.curto, para: monta(`entenda.html#parte-${p.n}`), feito: !!feitos[p.n], proximo: p.n === falta?.n, comeca: !quantos }))
  // o conteúdo da próxima parada começa a chegar enquanto a pessoa olha o mapa
  useEffect(() => {
    const id = setTimeout(() => void import('./Parte'), 1200)
    return () => clearTimeout(id)
  }, [])
  return (
    <Collapsible open={lendo} onOpenChange={setLendo}>
      <Palco className="max-w-7xl pt-6 pb-6 md:pt-8 md:pb-8">
        <h1 className="text-3xl leading-tight font-extrabold tracking-tight text-balance md:text-4xl">{t('Mapa da Política', 'Politics Map')}</h1>
        {naoAchou && <p role="alert" className="mt-3 w-fit rounded-lg bg-destaque px-4 py-2.5 font-bold text-destaque-texto">{t('Essa parada não existe. Escolha uma das 10 paradas do mapa!', 'That stop does not exist. Pick one of the 10 stops on the map!')}</p>}
        <div className="mt-3 flex flex-wrap items-center gap-x-6 gap-y-4 md:mt-4">
          {falta && (
            <Button asChild className="h-auto min-h-14 max-w-full shrink rounded-2xl bg-destaque px-6 py-3 text-xl font-extrabold whitespace-normal text-destaque-texto hover:bg-destaque/90 pointer-coarse:h-auto">
              <Ir para={`entenda.html#parte-${falta.n}`}><span>{quantos ? t('Continuar: ', 'Continue: ') + falta.nome : t('Começar', 'Start')}</span><ArrowRight aria-hidden="true" className="size-6" /></Ir>
            </Button>
          )}
          <p className="text-lg">{t('Ou toque em um lugar do mapa.', 'Or tap a place on the map.')}</p>
        </div>
        <Mapa lugares={lugares} className="mx-auto mt-4 max-w-md min-[720px]:mt-6 min-[720px]:max-w-6xl" />
        <CollapsibleTrigger asChild>
          <Button ref={botaoLista} variant="outline" className="mx-auto mt-5 flex h-12 scroll-mt-24 border-white/40 bg-transparent px-5 text-lg font-bold text-palco-texto hover:bg-palco-2 hover:text-palco-texto aria-expanded:bg-palco-2 aria-expanded:text-palco-texto dark:border-white/40 dark:bg-transparent dark:hover:bg-palco-2"><List aria-hidden="true" />{t('Ver em lista', 'See as a list')}<ChevronDown aria-hidden="true" className={cn('size-5', lendo && 'rotate-180')} /></Button>
        </CollapsibleTrigger>
      </Palco>
      <CollapsibleContent className="mx-auto max-w-6xl px-4 md:px-6">
        <ol className="mt-3 grid gap-x-10 md:grid-cols-2">
          {lista.map((p) => (
            <li key={p.n} className="border-b">
              <Ir para={`entenda.html#parte-${p.n}`} className="group flex h-full gap-3 rounded-lg py-3.5 outline-none focus-visible:ring-3 focus-visible:ring-ring/60">
                <Bola n={p.n} feito={!!feitos[p.n]} className="mt-0.5 h-7 min-w-7 text-base" />
                <span className="min-w-0">
                  <span className="font-bold group-hover:underline">{p.nome}</span>
                  {feitos[p.n] ? <span className="ml-2 text-sm text-muted-foreground">{t('já fez', 'done')}</span> : p.n === falta?.n && <span className="ml-2 rounded-full bg-[#f6c026] px-2 py-0.5 text-xs font-bold text-[#1b2b47]">{quantos ? t('próxima', 'next') : t('comece aqui', 'start here')}</span>}
                  <span className="mt-0.5 block text-[0.9375rem] leading-snug text-muted-foreground">{p.resumo}</span>
                </span>
              </Ir>
            </li>
          ))}
        </ol>
      </CollapsibleContent>
      {falta ? <Vizinhas rotulo={t('Antes e depois', 'Before and after')} depois={{ n: 2, nome: t('Brasil', 'Brazil'), para: url.brasil() }} /> : <Portas />}
    </Collapsible>
  )
}