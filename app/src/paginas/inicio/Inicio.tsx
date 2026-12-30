import { lazy, Suspense, type ReactNode } from 'react'
import { ArrowRight } from 'lucide-react'
import { cn } from 'cn'
import { Carregando, Falhou, Fonte, Foto, Ir, LinkPessoa, NoSiteAtual, SeloSiteAtual } from '@/componentes/basico'
import { Cena3d } from '@/componentes/Cena3d'
import { CampoBusca, destinos } from '@/componentes/Moldura'
import { Folha, h2de3, Palco } from '@/componentes/Palco'
import { LinhaVotacao, useRecentes } from '@/componentes/Votacoes'
import { useSite } from '@/lib/contexto'
import { num, partido } from '@/lib/formato'
import { useBrasil } from '@/lib/gente'
import { t } from '@/lib/idioma'
import { url, useTitulo } from '@/lib/urls'

const Inicio4 = lazy(() => import('@/diagramas/Inicio4'))

export const titulo = () => t('Entenda a política sem complicação', 'Understand Brazilian politics, the easy way')
export const promessa = () => t('Tudo tem fonte oficial, e ninguém aqui diz em quem você deve votar.', 'Everything has an official source, and nobody here tells you who to vote for.')
export const paraQue = () => [
  t('Como o Brasil funciona, em paradas curtas com desenhos 3D.', 'How Brazil works, in short stops with 3D drawings.'),
  t('Quem governa, quem faz as leis e quem julga o país.', 'Who governs, who makes the laws and who judges the country.'),
  t('O governador e os deputados do seu estado.', 'The governor and the deputies of your state.'),
  t('O prefeito e os vereadores da sua cidade.', 'The mayor and the city councilors of your city.'),
]
type D = ReturnType<typeof destinos>[number]
export function Vai({ d, className, children }: { d: D; className?: string; children: ReactNode }) {
  return d.pronto ? <Ir para={d.para} className={className}>{children}</Ir> : <NoSiteAtual caminho={d.para} selo={false} className={className}>{children}</NoSiteAtual>
}

export default function Inicio() {
  const { layout, quatro } = useSite()
  useTitulo('')
  if (quatro) return <Suspense fallback={<Palco className="min-h-[40rem]"><h1 className="text-[1.75rem] leading-[1.08] font-extrabold md:text-[2.75rem]">{titulo()}</h1></Palco>}><Inicio4 /></Suspense>
  return layout === 1 ? <Inicio1 /> : layout === 2 ? <Inicio2 /> : <Inicio3 />
}

function Recentes({ n, cartao }: { n: number; cartao?: boolean }) {
  const { lista, erro, fontes } = useRecentes()
  if (erro) return <Falhou erro={erro} />
  if (!lista) return <Carregando linhas={3} />
  return (
    <>
      <ul className={cartao ? 'mt-5 grid gap-4 md:grid-cols-3' : 'mt-2 divide-y border-y'}>
        {lista.slice(0, n).map((v) => <LinhaVotacao key={v.casa + v.chave} v={v} cartao={cartao} />)}
      </ul>
      <Fonte de={fontes} className="mt-3 block" />
    </>
  )
}
const VerMais = ({ para, children }: { para: string; children: ReactNode }) => (
  <Ir para={para} className="inline-flex items-center gap-1 rounded-sm font-medium text-primary underline-offset-4 hover:underline">
    {children}<ArrowRight aria-hidden="true" className="size-4" />
  </Ir>
)
export function UltimasVotacoes({ n }: { n: number }) {
  return (
    <section aria-labelledby="ultimas">
      <h2 id="ultimas" className={h2de3}>{t('O que o Congresso acabou de votar', 'What Congress has just voted on')}</h2>
      <Recentes n={n} />
      <p className="mt-3"><VerMais para={url.brasil('votacoes')}>{t('Ver mais votações', 'See more votes')}</VerMais></p>
    </section>
  )
}

/** Layout 1: procurar primeiro; depois, os quatro caminhos numa lista. */
function Inicio1() {
  const { governo } = useBrasil('', { senado: false, camara: false })
  const h2 = 'text-xl font-semibold tracking-tight'
  return (
    <div className="mx-auto max-w-6xl px-4 md:px-6">
      <div className="grid items-center gap-x-10 pt-6 md:grid-cols-[1.1fr_1fr] md:pt-10">
        <div>
          <h1 className="text-3xl leading-[1.1] font-semibold tracking-tight md:text-5xl">{titulo()}</h1>
          <p className="mt-3 max-w-md text-lg text-pretty text-muted-foreground">{promessa()}</p>
          <CampoBusca grande className="mt-5 w-full max-w-lg shadow-sm" />
        </div>
        <Cena3d nome="congresso" opcoes={{ rotulos: true }} className="hidden h-80 md:block" />
      </div>
      <section aria-labelledby="comecar" className="mt-8 md:mt-6">
        <h2 id="comecar" className={h2}>{t('Por onde você quer começar?', 'Where do you want to start?')}</h2>
        <ol className="mt-2 grid border-t md:grid-cols-2 md:gap-x-12">
          {destinos().map((d, i) => (
            <li key={d.para} className="border-b">
              <Vai d={d} className="group flex h-full items-center gap-4 py-4 outline-none hover:bg-muted/60 focus-visible:ring-3 focus-visible:ring-ring/50 sm:px-2">
                <span aria-hidden="true" className="w-6 shrink-0 text-3xl font-semibold text-primary tabular-nums">{i + 1}</span>
                <span className="min-w-0 flex-1">
                  <span className="flex flex-wrap items-baseline gap-x-2 text-lg font-semibold">
                    {d.nome}
                    {i === 0 && <span className="text-sm font-normal text-primary">{t('comece por aqui', 'start here')}</span>}
                    {!d.pronto && <span className="text-muted-foreground"><SeloSiteAtual /></span>}
                  </span>
                  <span className="block text-[0.9375rem] text-pretty text-muted-foreground">{paraQue()[i]}</span>
                </span>
                <ArrowRight aria-hidden="true" className="size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5" />
              </Vai>
            </li>
          ))}
        </ol>
      </section>
      <section aria-labelledby="governa" className="mt-11">
        <h2 id="governa" className={h2}>{t('Quem governa o Brasil hoje', 'Who governs Brazil today')}</h2>
        {governo.erro ? <Falhou erro={governo.erro} /> : !governo.lista ? <Carregando linhas={2} /> : (
          <ul className="mt-4 grid gap-x-12 gap-y-5 sm:grid-cols-2">
            {governo.lista.map((p) => (
              <li key={p.nome} className="group relative flex items-center gap-4">
                <Foto p={p} className="size-20 rounded-xl" />
                <div className="min-w-0">
                  <p className="text-sm text-muted-foreground">{p.cargo}</p>
                  <LinkPessoa p={p} className="linha-inteira text-lg font-semibold tracking-tight group-hover:underline group-hover:underline-offset-4" />
                  <p className="text-sm">{partido(p.partido)}</p>
                </div>
              </li>
            ))}
          </ul>
        )}
        <p className="mt-4"><VerMais para={url.brasil()}>{t('Ver ministros, senadores, deputados e STF', 'See ministers, senators, deputies and the Supreme Court')}</VerMais></p>
      </section>
      <section aria-labelledby="ultimas" className="mt-11">
        <h2 id="ultimas" className={h2}>{t('Últimas votações', 'Latest votes')}</h2>
        <Recentes n={4} />
        <p className="mt-3"><VerMais para={url.brasil('votacoes')}>{t('Ver mais votações', 'See more votes')}</VerMais></p>
      </section>
    </div>
  )
}

/** Layout 2: o país, o estado e a cidade empilhados; cada andar é um caminho. */
const CORES = ['#1f3a5f', '#8a5200', '#0f766e']
function Inicio2() {
  const { governo, senado } = useBrasil('', { senado: true, camara: false })
  const [entenda, ...andares] = destinos()
  const txt = paraQue()
  const h2 = 'text-2xl font-extrabold md:text-3xl'
  return (
    <>
      <Palco className="pt-1 md:pt-3">
        <h1 className="max-w-3xl text-4xl leading-[1.05] font-extrabold md:text-6xl">{titulo()}</h1>
        <div className="mt-5 grid items-center gap-x-8 gap-y-2 md:grid-cols-[1fr_1.1fr]">
          <Cena3d nome="niveis" opcoes={{ entra: true }} escala={1.12} className="h-72 md:h-[22rem]" />
          <div>
            <Vai d={entenda} className="group flex items-center gap-4 rounded-3xl bg-destaque px-5 py-4 text-destaque-texto outline-none focus-visible:ring-3 focus-visible:ring-white">
              <entenda.Icone aria-hidden="true" className="size-9 shrink-0" />
              <span className="min-w-0 flex-1">
                <span className="flex flex-wrap items-baseline gap-x-2 text-xl font-extrabold">{t('Comece por aqui: entenda', 'Start here: learn')} <SeloSiteAtual /></span>
                <span className="block leading-snug">{txt[0]}</span>
              </span>
            </Vai>
            <ul className="mt-3 grid gap-2">
              {andares.map((d, i) => (
                <li key={d.para}>
                  <Vai d={d} className="group flex items-center gap-4 rounded-3xl px-3 py-2.5 outline-none hover:bg-palco-2 focus-visible:ring-3 focus-visible:ring-destaque">
                    <span aria-hidden="true" className="grid size-12 shrink-0 place-items-center rounded-2xl text-white ring-1 ring-white/25" style={{ background: CORES[i] }}><d.Icone className="size-6" /></span>
                    <span className="min-w-0 flex-1">
                      <span className="flex flex-wrap items-baseline gap-x-2 text-xl font-extrabold">{d.nome} {!d.pronto && <SeloSiteAtual />}</span>
                      <span className="block leading-snug text-palco-suave">{txt[i + 1]}</span>
                    </span>
                    <ArrowRight aria-hidden="true" className="size-5 shrink-0 text-palco-suave transition-transform group-hover:translate-x-1" />
                  </Vai>
                </li>
              ))}
            </ul>
          </div>
        </div>
        <CampoBusca grande className="mt-6 w-full rounded-full border-white/30 bg-palco-2 text-palco-texto hover:bg-assento-2/60 md:hidden" />
        <p className="mt-6 text-palco-suave md:text-center">{promessa()}</p>
      </Palco>
      <div className="mx-auto max-w-6xl space-y-14 px-4 pt-10 md:px-6">
        <section aria-labelledby="governa">
          <h2 id="governa" className={h2}>{t('Quem governa o Brasil hoje', 'Who governs Brazil today')}</h2>
          {governo.erro ? <Falhou erro={governo.erro} /> : (
            <ul className="mt-5 grid min-h-56 grid-cols-2 gap-4 md:gap-6">
              {(governo.lista ?? []).map((p) => (
                <li key={p.nome} className="group relative flex flex-col gap-x-6 gap-y-3 md:flex-row md:items-center">
                  <Foto p={p} className="aspect-[4/5] w-full rounded-[2rem] transition-[scale] duration-200 group-hover:scale-[1.02] md:w-52" />
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-muted-foreground">{p.cargo}</p>
                    <LinkPessoa p={p} className="linha-inteira text-xl leading-tight font-extrabold md:text-3xl" />
                    <p className="text-muted-foreground">{partido(p.partido)}</p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
        <section aria-labelledby="senado">
          <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
            <h2 id="senado" className={h2}>{senado.lista ? t(`${num(senado.lista.length)} rostos do Senado`, `${num(senado.lista.length)} faces of the Senate`) : t('Rostos do Senado', 'Faces of the Senate')}</h2>
            <VerMais para={url.brasil('senado')}>{t('Ver no plenário', 'See them in the chamber')}</VerMais>
          </div>
          <p className="text-muted-foreground">{t('Toque em um rosto para conhecer a pessoa.', 'Tap a face to get to know the person.')}</p>
          {senado.erro ? <Falhou erro={senado.erro} /> : (
            <ul className="mt-4 grid min-h-60 grid-cols-9 gap-1 md:grid-cols-[repeat(18,minmax(0,1fr))] md:gap-1.5">
              {(senado.lista ?? []).map((p) => (
                <li key={p.id ?? p.nome} className="relative">
                  <LinkPessoa p={p} title={p.nome} className={cn('block rounded-xl transition-[scale] duration-150 hover:z-10 hover:scale-125')}>
                    <Foto p={p} className="aspect-square w-full rounded-xl" />
                    <span className="sr-only">{p.nome}</span>
                  </LinkPessoa>
                </li>
              ))}
            </ul>
          )}
          <Fonte de={senado.fontes} atualizado={senado.atualizado} className="mt-3 block" />
        </section>
        <section aria-labelledby="ultimas">
          <div className="flex flex-wrap items-baseline justify-between gap-x-6">
            <h2 id="ultimas" className={h2}>{t('O que o Congresso acabou de votar', 'What Congress has just voted on')}</h2>
            <VerMais para={url.brasil('votacoes')}>{t('Ver mais votações', 'See more votes')}</VerMais>
          </div>
          <Recentes n={3} cartao />
        </section>
      </div>
    </>
  )
}

/** Layout 3: o desenho e os quatro caminhos do 2, com a busca grande e os números do 1. Embaixo, tudo em linhas. */
function Inicio3() {
  const { governo, senado } = useBrasil('', { senado: true, camara: false })
  const txt = paraQue()
  return (
    <>
      <Palco className="pt-1 pb-5 md:pb-7">
        <div className="grid items-center gap-x-10 md:grid-cols-[1.15fr_1fr]">
          <div>
            <h1 className="text-[2rem] leading-[1.08] font-extrabold md:text-5xl">{titulo()}</h1>
            <p className="mt-3 max-w-md text-lg leading-snug text-pretty text-palco-suave max-md:hidden">{promessa()}</p>
            <CampoBusca grande className="mt-4 w-full max-w-lg border-white/30 bg-palco-2 text-palco-texto hover:bg-assento-2/60 focus-visible:ring-destaque max-md:h-12 md:mt-6 [&_kbd]:border-white/25 [&_kbd]:bg-transparent" />
          </div>
          <Cena3d nome="niveis" opcoes={{ entra: true }} escala={0.95} className="h-52 max-md:mt-1 max-md:scale-90 md:h-72" />
        </div>
        <ol className="grid gap-1 md:mt-4 md:grid-cols-4 md:gap-3">
          {destinos().map((d, i) => (
            <li key={d.para}>
              <Vai
                d={d}
                className={cn(
                  'group flex h-full items-center gap-3 rounded-xl px-3 py-2 outline-none transition-colors focus-visible:ring-3 md:items-start md:px-4 md:py-3.5',
                  i === 0 ? 'bg-destaque text-destaque-texto hover:bg-destaque/90 focus-visible:ring-white' : 'hover:bg-palco-2 focus-visible:ring-destaque md:bg-palco-2/60',
                )}
              >
                <span aria-hidden="true" className={cn('w-6 shrink-0 text-3xl leading-none font-extrabold tabular-nums md:w-7 md:text-4xl', i > 0 && 'text-palco-suave')}>{i + 1}</span>
                <span className="min-w-0 flex-1">
                  <span className="flex flex-wrap items-baseline gap-x-2 text-lg leading-tight font-extrabold">{i ? d.nome : t('Comece por aqui: entenda', 'Start here: learn')} {!d.pronto && <SeloSiteAtual />}</span>
                  <span className={cn('block text-[0.9375rem] leading-snug text-pretty md:mt-1', i > 0 && 'text-palco-suave')}>{txt[i]}</span>
                </span>
              </Vai>
            </li>
          ))}
        </ol>
      </Palco>
      <Folha className="space-y-11">
        <p className="mb-6 text-muted-foreground md:hidden">{promessa()}</p>
        <section aria-labelledby="governa">
          <h2 id="governa" className={h2de3}>{t('Quem governa o Brasil hoje', 'Who governs Brazil today')}</h2>
          {governo.erro ? <Falhou erro={governo.erro} /> : (
            <ul className="mt-3 grid min-h-28 grid-cols-2 gap-x-4 gap-y-5 md:gap-x-12">
              {(governo.lista ?? []).map((p) => (
                <li key={p.nome} className="group relative flex gap-x-5 gap-y-2 max-sm:flex-col sm:items-center">
                  <Foto p={p} className="aspect-square w-full rounded-xl sm:size-28" />
                  <div className="min-w-0">
                    <p className="text-sm text-muted-foreground">{p.cargo}</p>
                    <LinkPessoa p={p} className="linha-inteira text-xl leading-tight font-extrabold group-hover:underline group-hover:underline-offset-4" />
                    <p>{partido(p.partido)}</p>
                  </div>
                </li>
              ))}
            </ul>
          )}
          <p className="mt-4"><VerMais para={url.brasil()}>{t('Ver os ministros', 'See the ministers')}</VerMais></p>
        </section>
        <UltimasVotacoes n={4} />
        <section aria-labelledby="senado">
          <h2 id="senado" className={h2de3}>{senado.lista ? t(`${num(senado.lista.length)} rostos do Senado`, `${num(senado.lista.length)} faces of the Senate`) : t('Rostos do Senado', 'Faces of the Senate')}</h2>
          <p className="text-muted-foreground">{t('Toque em um rosto para conhecer a pessoa.', 'Tap a face to get to know the person.')}</p>
          {senado.erro ? <Falhou erro={senado.erro} /> : (
            <ul className="mt-3 grid min-h-32 grid-cols-9 gap-1 md:grid-cols-[repeat(27,minmax(0,1fr))]">
              {(senado.lista ?? []).map((p) => (
                <li key={p.id ?? p.nome} className="relative">
                  <LinkPessoa p={p} title={p.nome} className="block rounded-md transition-[scale] duration-150 hover:z-10 hover:scale-150">
                    <Foto p={p} className="aspect-square w-full rounded-md" />
                    <span className="sr-only">{p.nome}</span>
                  </LinkPessoa>
                </li>
              ))}
            </ul>
          )}
          <div className="mt-3 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1"><VerMais para={url.brasil('senado')}>{t('Ver no plenário', 'See them in the chamber')}</VerMais><Fonte de={senado.fontes} atualizado={senado.atualizado} /></div>
        </section>
      </Folha>
    </>
  )
}
