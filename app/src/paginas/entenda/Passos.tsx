import { useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { ArrowDown, ArrowLeftRight, ArrowRight, Lightbulb, RotateCcw } from 'lucide-react'
import { cn } from 'cn'
import { Falhou } from '@/componentes/basico'
import { Button } from '@/components/ui/button'
import { Bloquinho, Peca } from '@/diagramas/entenda/Bloquinho'
import { cenaDaLista, cenaDoPasso, desenhoDoCartao, MINISTERIOS_DO_PASSO, type Cena } from '@/diagramas/entenda/desenhos'
import { laje } from '@/diagramas/iso'
import { Iso } from '@/diagramas/pecas'
import { t } from '@/lib/idioma'
import type { TipoDe } from './conteudo'
import { Contrapesos, Praca, Turma } from './Especiais'
import type { PropsPasso } from './Parte'
import { Quiz } from './Quiz'
import { Texto } from './Texto'

const FIO = 'text-[#a87600] dark:text-[#ffd84d]'

/** Só monta o desenho quando ele está chegando na tela; o lugar dele já fica guardado. */
export function Desenho({ cena, className }: { cena: Cena; className?: string }) {
  const caixa = useRef<HTMLDivElement>(null)
  const [perto, setPerto] = useState(false)
  useEffect(() => {
    const o = new IntersectionObserver(([x]) => {
      if (!x.isIntersecting) return
      setPerto(true)
      o.disconnect()
    }, { rootMargin: '700px 0px' })
    if (caixa.current) o.observe(caixa.current)
    return () => o.disconnect()
  }, [])
  const [, , w, h] = cena.caixa.split(' ')
  const svg = useMemo(() => (perto ? laje() + cena.svg() : ''), [perto, cena])
  return <div ref={caixa} className={className} style={{ aspectRatio: `${w} / ${h}` }}>{svg && <Iso svg={svg} caixa={cena.caixa} />}</div>
}

const RENDER: Partial<Record<string, (x: PropsPasso) => ReactNode>> = { explica: Explicacao, historia: Historia, cards: Cartoes, comparar: Comparar, numeros: Numeros, passos: Escada, quiz: Quiz }
export function Passo(p: PropsPasso) {
  const { s, e } = p
  if (s.tipo === 'simulador') {
    const Sim = e.sims[s.id]
    return (
      <>
        <Cabecalho {...p} />
        {Sim ? <div className="palco mt-6 rounded-3xl bg-palco p-4 text-palco-texto sm:p-6 md:p-8"><Sim s={s as never} /></div> : <div className="mt-4"><Falhou /></div>}
      </>
    )
  }
  const R = RENDER[s.tipo] ?? Cabecalho
  return <R {...p} />
}

const chaveDe = ({ e, k }: PropsPasso) => `${e.parte.parte}${e.avancado ? 'a' : ''}-${k}`
function Cabecalho({ s, k, dentro, className }: PropsPasso & { className?: string }) {
  const T = dentro && k > 1 ? 'h3' : 'h2'
  return (
    <div className={className}>
      {s.etiqueta && <p className="mb-1 text-sm font-bold text-muted-foreground"><Texto de={s.etiqueta} /></p>}
      <div className="flex items-start gap-3">
        {!dentro && <span aria-hidden="true" className="pedra mt-0.5 grid size-8 shrink-0 place-items-center text-base font-extrabold tabular-nums md:hidden">{k}</span>}
        <T id={`${dentro ? 'mais-' : ''}titulo-${k}`} className={cn('min-w-0 text-2xl leading-tight font-extrabold tracking-tight text-balance', dentro ? 'md:text-3xl' : 'md:text-4xl')}><Texto de={s.titulo} /></T>
      </div>
      {s.texto && <p className="mt-3 max-w-prose text-lg leading-relaxed"><Texto de={s.texto} /></p>}
    </div>
  )
}
function Dica({ children }: { children: ReactNode }) {
  return <div className="mt-6 flex max-w-3xl items-start gap-3 rounded-2xl bg-muted px-4 py-3.5 text-lg leading-snug"><Lightbulb aria-hidden="true" className={cn('mt-0.5 size-6 shrink-0', FIO)} /><p>{children}</p></div>
}

function Explicacao(p: PropsPasso) {
  const s = p.s as TipoDe<'explica'>
  const chave = chaveDe(p)
  const cena = cenaDoPasso(chave, s.ilustracao)
  const itens = s.itens ?? []
  const camadas = chave === '10-4'
  const especial = chave === '2-5' ? <Contrapesos itens={itens} /> : chave === '2-6' ? <Praca /> : null
  const solto = !!especial || !cena
  const lista = (
    <ul className={cn('space-y-1', solto && 'mt-6 grid gap-x-10 lg:grid-cols-2')}>
      {itens.map((i, n) => (
        <li key={n} className="flex items-center gap-3 py-1.5 md:gap-4">
          {camadas ? <span aria-hidden="true" className="grid size-9 shrink-0 place-items-center rounded-md bg-primary text-lg font-extrabold text-primary-foreground tabular-nums">{n + 1}</span> : <Bloquinho ic={i.ic ?? s.emoji} i={n} className="w-14 md:w-[4.25rem]" />}
          <p className="min-w-0 text-lg leading-snug"><Texto de={i.txt} /></p>
        </li>
      ))}
    </ul>
  )
  const dica = s.coruja && <Dica><Texto de={s.coruja} /></Dica>
  if (solto) return <><Cabecalho {...p} />{especial}{lista}{dica}</>
  return (
    <>
      <Cabecalho {...p} />
      <div className="mt-6 grid gap-x-10 gap-y-4 lg:grid-cols-[minmax(0,21rem)_minmax(0,1fr)] lg:items-center">
        <Desenho cena={cena} className={cn('mx-auto w-full', camadas ? 'max-w-[17rem] lg:max-w-none' : 'max-w-[15rem] sm:max-w-xs lg:max-w-none')} />
        <div>{lista}{dica}</div>
      </div>
    </>
  )
}

/** A história é uma corrente de cenas: uma leva à outra. */
function Historia(p: PropsPasso) {
  const s = p.s as TipoDe<'historia'>
  const longa = s.quadros.length > 5 || s.quadros.some((q) => q.txt.length > 180)
  const quatro = s.quadros.length <= 4
  return (
    <>
      <Cabecalho {...p} />
      <ol className={cn('mt-7 grid', longa ? 'max-w-3xl' : quatro ? 'md:grid-cols-4 md:gap-x-10' : 'md:grid-cols-5 md:gap-x-7')}>
        {s.quadros.map((q, i) => {
          const fim = i === s.quadros.length - 1
          return (
            <li key={i} className={cn('relative grid grid-cols-[5.5rem_minmax(0,1fr)] items-center gap-x-4', !fim && 'pb-8', !longa && 'md:block md:pb-0')}>
              <Peca ic={q.ic} i={i} className={cn('w-full', !longa && 'md:mx-auto md:max-w-36')} />
              {!fim && <ArrowDown aria-hidden="true" strokeWidth={3} className={cn('absolute bottom-1 left-8 size-6', FIO, !longa && 'md:hidden')} />}
              {!fim && !longa && <ArrowRight aria-hidden="true" strokeWidth={3} className={cn('absolute top-16 hidden size-7 md:block', FIO, quatro ? '-right-8' : '-right-7')} />}
              <p className={cn('text-lg leading-snug', !longa && 'md:mt-3 md:text-center md:text-pretty', !longa && !quatro && 'md:text-base')}><Texto de={q.txt} /></p>
            </li>
          )
        })}
      </ol>
      {s.moral && <Dica><Texto de={s.moral} /></Dica>}
    </>
  )
}

/** Os ministérios têm desenho próprio, num arquivo pesado: só chega neste passo. */
function useMinisterios(quer: boolean) {
  const [m, setM] = useState<Record<string, { desenho?: () => string }>>()
  useEffect(() => {
    if (quer) void import('@/diagramas/modelos').then((x) => setM(x.MINISTERIOS), () => {})
  }, [quer])
  return m
}
function Cartoes(p: PropsPasso) {
  const s = p.s as TipoDe<'cards'>
  const chave = chaveDe(p)
  const ministerios = useMinisterios(chave === '4-6')
  const n = s.cards.length
  return (
    <>
      <Cabecalho {...p} />
      <ul className={cn('mt-6 grid gap-4 sm:grid-cols-2', n % 3 === 0 ? 'lg:grid-cols-3' : n === 5 && 'lg:grid-cols-6 lg:[&>li]:col-span-2 lg:[&>li:nth-child(n+4)]:col-span-3')}>
        {s.cards.map((c, i) => <CartaoVira key={i} c={c} i={i} desenho={desenhoDoCartao(chave, i) ?? ministerios?.[MINISTERIOS_DO_PASSO[i]]?.desenho} />)}
      </ul>
    </>
  )
}
function CartaoVira({ c, i, desenho }: { c: TipoDe<'cards'>['cards'][number]; i: number; desenho?: () => string }) {
  const [verso, setVerso] = useState(false)
  return (
    <li className={cn('flex min-h-44 gap-3 rounded-2xl border p-4 transition-colors', verso ? 'border-[#e0a800] bg-[#fff6d6] dark:bg-[#3a3216]' : 'bg-card')}>
      <Peca ic={c.ic} i={i} desenho={desenho} className="w-20 self-start sm:w-24" />
      <div className="flex min-w-0 flex-1 flex-col">
        <h3 className="text-lg leading-tight font-extrabold text-balance"><Texto de={c.titulo} /></h3>
        <div hidden={verso}>
          {c.txt && <p className="mt-1.5 leading-snug"><Texto de={c.txt} /></p>}
          {!!c.dados?.length && (
            <dl className="mt-2.5 divide-y text-[0.9375rem]">
              {c.dados.map((d, k) => <div key={k} className="flex flex-wrap justify-between gap-x-3 py-1"><dt className={verso ? '' : 'text-muted-foreground'}><Texto de={d.rot} /></dt><dd className="font-bold"><Texto de={d.val} /></dd></div>)}
            </dl>
          )}
        </div>
        {c.mais && <p hidden={!verso} className="mt-1.5 leading-snug"><Texto de={c.mais} /></p>}
        {c.mais && (
          <button type="button" aria-expanded={verso} onClick={() => setVerso(!verso)} className="mt-auto flex min-h-11 items-center gap-1.5 self-start rounded-md pt-1 text-left font-bold underline decoration-2 underline-offset-4 outline-none hover:decoration-4 focus-visible:ring-3 focus-visible:ring-ring/60">
            <RotateCcw aria-hidden="true" className="size-4 shrink-0" />{verso ? t('Voltar', 'Go back') : t('Virar e saber mais', 'Flip and learn more')}<span className="sr-only">: {c.titulo.replace(/[*{}]/g, '')}</span>
          </button>
        )}
      </div>
    </li>
  )
}

function Comparar(p: PropsPasso) {
  const s = p.s as TipoDe<'comparar'>
  const chave = chaveDe(p)
  const dois = s.colunas.length === 2
  return (
    <>
      <Cabecalho {...p} />
      <div className={cn('mt-6 grid gap-y-8', dois ? 'md:grid-cols-[1fr_auto_1fr]' : 'gap-x-8 md:grid-cols-3')}>
        {s.colunas.map((c, i) => (
          <div key={i} className="contents">
            {dois && i === 1 && <span aria-hidden="true" className="mx-auto grid size-11 rotate-90 place-items-center self-center rounded-full bg-primary text-primary-foreground md:mx-6 md:mt-16 md:rotate-0 md:self-start"><ArrowLeftRight /></span>}
            <div>
              {chave === '6-4' ? <Turma i={i} /> : <Peca ic={c.ic} i={i * 3} desenho={desenhoDoCartao(chave, i)} className="mx-auto w-36 md:w-44" />}
              <h3 className="mt-2 text-center text-xl leading-tight font-extrabold text-balance"><Texto de={c.titulo} /></h3>
              <ul className="mt-3 divide-y border-y text-lg leading-snug">{c.itens?.map((x, k) => <li key={k} className="py-2.5"><Texto de={x} /></li>)}</ul>
              {c.exemplo && <p className="mt-3 rounded-xl bg-muted px-3.5 py-2.5 leading-snug"><Texto de={c.exemplo} /></p>}
            </div>
          </div>
        ))}
      </div>
    </>
  )
}

/** Um quadradinho para cada pessoa (ou lugar): o tamanho do desenho é o tamanho do número. */
function Pontinhos({ n, i }: { n: number; i: number }) {
  const grande = n >= 100
  const col = grande ? 40 : 20
  const lado = grande ? 6.5 : 13
  const cheias = Math.floor(n / col)
  const resto = n % col
  const id = `ponto-${n}-${i}`
  return (
    <svg aria-hidden="true" viewBox={`0 0 ${col * lado} ${Math.ceil(n / col) * lado}`} className="mt-2.5 h-auto max-w-full text-primary" style={{ width: col * lado }}>
      <pattern id={id} width={lado} height={lado} patternUnits="userSpaceOnUse"><rect width={lado * 0.78} height={lado * 0.78} rx={lado * 0.15} fill="currentColor" /></pattern>
      {cheias > 0 && <rect width={col * lado} height={cheias * lado} fill={`url(#${id})`} />}
      {resto > 0 && <rect y={cheias * lado} width={resto * lado} height={lado} fill={`url(#${id})`} />}
    </svg>
  )
}
function Numeros(p: PropsPasso) {
  const s = p.s as TipoDe<'numeros'>
  const inteiros = s.numeros.map((x) => (/^\d{1,3}([.,]\d{3})*$/.test(x.val) ? +x.val.replace(/\D/g, '') : Infinity))
  const legenda = inteiros.findIndex((n) => n > 1 && n <= 1100)
  return (
    <>
      <Cabecalho {...p} />
      <ul className="mt-7 grid gap-x-10 gap-y-9 sm:grid-cols-2">
        {s.numeros.map((x, i) => (
          <li key={i} className="flex items-start gap-4">
            <Bloquinho ic={x.ic} i={i} className="mt-1 w-16" />
            <div className="min-w-0 flex-1">
              <p className="flex flex-col"><b className="text-3xl leading-none font-extrabold tracking-tight tabular-nums sm:text-4xl md:text-5xl">{x.val}</b> <span className="mt-1.5 text-lg leading-snug"><Texto de={x.rot} /></span></p>
              {inteiros[i] <= 1100 && <Pontinhos n={inteiros[i]} i={i} />}
              {i === legenda && <p className="mt-1.5 text-sm text-muted-foreground">{t('Cada quadradinho vale 1.', 'Each little square is 1.')}</p>}
            </div>
          </li>
        ))}
      </ul>
      {s.nota && <Dica><Texto de={s.nota} /></Dica>}
    </>
  )
}

function Escada(p: PropsPasso) {
  const s = p.s as TipoDe<'passos'>
  const [vez, setVez] = useState(0)
  const cena = cenaDaLista[chaveDe(p)]
  return (
    <>
      <div className="flex items-start gap-6">
        <Cabecalho {...p} className="min-w-0 flex-1" />
        {cena && <Desenho cena={cena} className="w-44 shrink-0 max-md:hidden" />}
      </div>
      <ol key={vez} className="mt-6 space-y-3 md:space-y-2">
        {s.passos.map((x, i) => (
          <li key={i} className={cn('flex items-start gap-3 md:ml-[calc(var(--i)*2.4rem)] md:gap-4', vez > 0 && 'sobe')} style={{ '--i': i, animationDelay: `${i * 260}ms` } as CSSProperties}>
            <Bloquinho ic={x.ic} i={i} className="w-14 md:w-[4.25rem]" />
            <div className="max-w-2xl min-w-0 pt-1.5">
              <h3 className="text-lg leading-tight font-extrabold"><span className="tabular-nums">{i + 1}. </span><Texto de={x.titulo} /></h3>
              {x.txt && <p className="mt-0.5 text-lg leading-snug"><Texto de={x.txt} /></p>}
            </div>
          </li>
        ))}
      </ol>
      <Button variant="outline" className="mt-4 min-h-11 motion-reduce:hidden" onClick={() => setVez(vez + 1)}><RotateCcw aria-hidden="true" />{t('Ver de novo', 'Watch again')}</Button>
    </>
  )
}
