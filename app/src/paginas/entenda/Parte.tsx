import { Component, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { useLocation, useNavigate, useNavigationType } from 'react-router'
import { ArrowDown, ArrowLeft, ArrowRight, List, Map as MapaIcone, X } from 'lucide-react'
import { cn } from 'cn'
import { Aviso, Carregando, Falhou, Ir } from '@/componentes/basico'
import { Palco } from '@/componentes/Palco'
import { Button } from '@/components/ui/button'
import { Switch } from '@/components/ui/switch'
import { Sheet, SheetClose, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet'
import { cenaDoPasso } from '@/diagramas/entenda/desenhos'
import { Iso } from '@/diagramas/pecas'
import { laje } from '@/diagramas/iso'
import { useSite } from '@/lib/contexto'
import { useCabeca } from '@/lib/cabeca'
import { idioma, t } from '@/lib/idioma'
import { semMovimento as semAnimar } from '@/lib/leitura'
import { conta } from '@/lib/conta'
import { url, useMonta } from '@/lib/urls'
import { cabeca } from './cabeca'
import { useAnimacao } from './Cena'
import { acertaEndereco, carregaHistoria, carregaParte, comCurtas, endereco, glossarioDe, leEndereco, temAvancado, tituloDoPasso, trilhaDe, type Endereco, type Historia, type Parte as TipoParte, type Slide } from './conteudo'
import { Fim } from './Fim'
import { momentoAtual, momentos, ondeFica, useAndar } from './andar'
import { useGestos } from './gestos'
import { falasDe, Historinha, passosDosMomentos } from './Historinha'
import { BotaoVoz, Ouvir } from './Ouvir'
import { Passo } from './Passos'
import { marcaFeita, useFeitos } from './progresso'
import { Rodape } from './Rodape'
import { SIMULADORES, type Simuladores } from './simuladores'
import { Texto } from './Texto'
import '@/diagramas/entenda/entenda.css'

type Carga = { parte: TipoParte; traduzida: boolean; sims: Simuladores; historia?: Historia }
export default function Parte({ lugar, teste }: { lugar: Endereco; teste: boolean }) {
  const { en } = useSite()
  const [carga, setCarga] = useState<Carga>()
  const [erro, setErro] = useState<Error>()
  useEffect(() => {
    let vale = true
    void (async () => {
      try {
        const c = await carregaParte(lugar.n, en, teste)
        const nomes = new Set(trilhaDe(c.parte, lugar.avancado).passos.flatMap((s) => (s.tipo === 'simulador' ? s.id : [])))
        const sims: Simuladores = {}
        // um joguinho que não carrega vira um aviso no lugar dele; o resto da parada aparece
        await Promise.all([...nomes].map(async (n) => { sims[n] = await SIMULADORES[n]?.().then((m) => m.default as never, () => undefined) }))
        const historia = teste ? undefined : await carregaHistoria(c.parte, lugar.avancado)
        if (vale) setCarga({ ...c, sims, historia })
      } catch (e) {
        if (vale) setErro(e as Error)
      }
    })()
    return () => { vale = false }
  }, [lugar.n, lugar.avancado, en, teste])
  if (erro) return <div className="mx-auto max-w-6xl space-y-4 px-4 py-10"><Falhou erro={erro} /><Button asChild variant="outline"><Ir para="entenda.html"><MapaIcone aria-hidden="true" />{t('Voltar ao mapa', 'Back to the map')}</Ir></Button></div>
  if (!carga) return <div className="mx-auto min-h-screen max-w-6xl px-4 py-10"><Carregando /></div>
  const certo = acertaEndereco(carga.parte, lugar)
  if (certo.avancado !== lugar.avancado) return <Desvio para={endereco(certo)} />
  return <Trilha carga={carga} lugar={lugar} />
}

/** Endereço antigo que hoje mora na outra trilha: troca o endereço, e a trilha certa carrega do zero. */
function Desvio({ para }: { para: string }) {
  const navega = useNavigate()
  const { state } = useLocation()
  useEffect(() => void navega({ pathname: location.pathname, search: location.search, hash: para }, { replace: true, preventScrollReset: true, state }), [navega, para, state])
  return <div className="mx-auto min-h-screen max-w-6xl px-4 py-10"><Carregando /></div>
}

const secao = (k: number) => document.getElementById(`passo-${k}`)

function Trilha({ carga, lugar }: { carga: Carga; lugar: Endereco }) {
  const { parte, traduzida, sims, historia } = carga
  const { en } = useSite()
  const loc = useLocation()
  const tipo = useNavigationType()
  const navega = useNavigate()
  const monta = useMonta()
  const feitos = useFeitos()
  const certo = acertaEndereco(parte, lugar)
  if (!historia) certo.mais = false
  const { passos, avancado } = useMemo(() => {
    const x = trilhaDe(parte, certo.avancado)
    return { ...x, passos: comCurtas(historia, x.passos, en) }
  }, [parte, certo.avancado, historia, en])
  const total = passos.length + 1
  const barra = useRef<HTMLElement>(null)
  const [visto, setVisto] = useState(certo.passo)
  const [menu, setMenu] = useState(false)
  const [placar, setPlacar] = useState<Record<number, boolean>>({})
  const indo = useRef(0)
  const [abertos, setAbertos] = useState<ReadonlySet<number>>(() => new Set(certo.mais ? [certo.passo] : []))
  const pedeMais = certo.mais ? certo.passo : 0
  const [pedido, setPedido] = useState(pedeMais)
  if (pedido !== pedeMais) {
    setPedido(pedeMais)
    if (pedeMais && !abertos.has(pedeMais)) setAbertos(new Set(abertos).add(pedeMais))
  }
  // na história, a página anda de momento em momento: cada frase é um
  const moradas = useMemo(() => historia && passosDosMomentos(historia, passos), [historia, passos])
  const [m, setM] = useState(() => (moradas ? moradas.indexOf(certo.passo) : 0))
  const abertoDe = useRef<number>(undefined)
  const [apertado, setApertado] = useState<'apertado' | 'baixinho' | ''>('')
  const aoSair = useRef<(d: 1 | -1, i: number) => void>(() => {})
  const andar = useAndar(aoSair)
  const paraAndar = andar.para
  useGestos(!!historia, andar)
  const nomes = useMemo(() => passos.map((s) => tituloDoPasso(s, parte)), [passos, parte])

  useCabeca(visto === 1 ? parte.nome : `${visto === total ? t('Fim', 'End') : nomes[visto - 1]} · ${parte.nome}`, cabeca.descricao[+idioma.en], url.entenda)

  const hashDe = useCallback((passo: number, av = avancado) => endereco({ n: parte.parte, avancado: av, passo }), [avancado, parte.parte])
  const hashVisto = useCallback((passo: number) => endereco({ n: parte.parte, avancado, passo, mais: abertos.has(passo) }), [avancado, parte.parte, abertos])
  const troca = useCallback((hash: string, o: { replace?: boolean; state?: unknown }) => navega({ pathname: location.pathname, search: location.search, hash }, { preventScrollReset: true, ...o }), [navega])

  // endereço antigo ou que passa do fim: conserta sem criar uma volta a mais no histórico
  const oficial = endereco(certo)
  useEffect(() => {
    if (loc.hash !== oficial && loc.hash !== oficial + '-1') troca(oficial, { replace: true, state: loc.state })
  }, [loc.hash, loc.state, oficial, troca])

  const qualVejo = useCallback(() => {
    const linha = innerHeight * 0.38
    if (innerHeight + scrollY >= document.documentElement.scrollHeight - 4) return total
    let k = 1
    for (let i = 2; i <= total; i++) {
      const s = secao(i)
      if (s && s.getBoundingClientRect().top <= linha) k = i
    }
    return k
  }, [total])

  /** Leva até o passo e segura a posição enquanto os desenhos e as letras terminam de chegar. */
  const leva = useCallback((k: number, suave: boolean, mais = false) => {
    const alvo = mais ? document.getElementById(`mais-${k}`) : secao(k)
    if (!alvo) return () => {}
    paraAndar()
    indo.current = k
    setVisto(k)
    if (moradas) setM(mais ? moradas.lastIndexOf(k) : moradas.indexOf(k))
    let id = 0
    let vivo = true
    const momento = moradas && !mais ? momentos()[moradas.indexOf(k)] : undefined
    const poe = (behavior: ScrollBehavior) => (momento || (k === 1 && !mais) ? scrollTo({ top: momento ? ondeFica(momento) : 0, behavior }) : alvo.scrollIntoView({ behavior, block: 'start' }))
    const larga = () => {
      vivo = false
      cancelAnimationFrame(id)
      indo.current = 0
      eventos.forEach((n) => removeEventListener(n, larga))
      removeEventListener('scrollend', larga)
    }
    const eventos = ['wheel', 'touchstart', 'keydown', 'pointerdown'] as const
    eventos.forEach((n) => addEventListener(n, larga, { once: true, passive: true }))
    if (suave && !semAnimar()) {
      poe('smooth')
      addEventListener('scrollend', larga, { once: true })
      setTimeout(() => vivo && larga(), 1500)
    } else {
      const fim = performance.now() + 700
      const passo = () => {
        if (!vivo) return
        poe('instant')
        if (performance.now() < fim) id = requestAnimationFrame(passo)
        else larga()
      }
      passo()
    }
    return larga
  }, [moradas, paraAndar])

  // chegou por link, menu ou botão: vai até o passo. Rolou a página: o endereço acompanha, sem mexer na rolagem.
  const antes = useRef<string>(null)
  const atendido = useRef(loc.hash)
  const passoPedido = certo.passo
  useLayoutEffect(() => {
    // endereço digitado ou trocado por fora chega sempre com a mesma chave: o que muda é o #
    atendido.current = loc.hash
    const este = loc.key + loc.hash
    if (antes.current === este) return
    const primeira = antes.current === null
    antes.current = este
    const st = loc.state as { espiou?: boolean; suave?: boolean } | null
    if (!primeira && tipo === 'REPLACE' && st?.espiou) return
    if (primeira && passoPedido === 1 && !pedeMais && tipo !== 'POP') return
    if (tipo === 'POP') {
      // voltar e recarregar: a página devolve o lugar exato; aqui só se ela não souber
      const longe = () => {
        if (!primeira || !pedeMais || (performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined)?.type === 'reload') return false
        const r = document.getElementById(`mais-${pedeMais}`)?.getBoundingClientRect()
        return !!r && (r.top > innerHeight * 0.7 || r.bottom < 100)
      }
      let id = requestAnimationFrame(() => { id = requestAnimationFrame(() => { if ((moradas ? moradas[momentoAtual()] : qualVejo()) !== passoPedido || longe()) leva(passoPedido, false, !!pedeMais) }) })
      return () => cancelAnimationFrame(id)
    }
    leva(passoPedido, !!st?.suave, !!pedeMais)
  }, [loc.key, loc.hash, loc.state, tipo, passoPedido, pedeMais, leva, qualVejo, moradas])

  useEffect(() => {
    let id = 0
    let espera = 0
    const olha = () => {
      id = 0
      if (indo.current) return
      const i = moradas ? momentoAtual() : 0
      const k = moradas ? moradas[i] : qualVejo()
      setM(i)
      setVisto(k)
      clearTimeout(espera)
      const deAntes = location.hash
      espera = window.setTimeout(() => {
        // o endereço mudou agora mesmo, ou a página ainda não o atendeu: quem manda é ele
        if (location.hash !== deAntes || location.hash !== atendido.current) return
        const h = hashVisto(k)
        // só mexe no endereço se ainda estamos nesta parada
        const la = leEndereco(location.hash)
        if (location.hash !== h && la?.n === parte.parte && la.avancado === avancado && !indo.current) troca(h, { replace: true, state: { espiou: true } })
      }, 250)
    }
    const rola = () => { id ||= requestAnimationFrame(olha) }
    // um link acabou de mudar o endereço: o que a rolagem ia escrever já não vale
    const desiste = () => clearTimeout(espera)
    addEventListener('scroll', rola, { passive: true })
    addEventListener('popstate', desiste)
    return () => {
      removeEventListener('scroll', rola)
      removeEventListener('popstate', desiste)
      cancelAnimationFrame(id)
      clearTimeout(espera)
    }
  }, [qualVejo, moradas, hashVisto, troca, parte.parte, avancado])

  useEffect(() => {
    if (visto === total) marcaFeita(parte.parte)
  }, [visto, total, parte.parte])
  const evento = `entenda_parada_${parte.parte}${avancado ? '_avancado' : ''}`
  useEffect(() => conta(evento), [evento])
  const acabou = visto === total
  useEffect(() => { if (acabou) conta(evento + '_fim') }, [acabou, evento])

  const vai = useCallback((k: number) => {
    const alvo = Math.max(1, Math.min(total, k))
    const perto = Math.abs(alvo - visto) <= 1
    setMenu(false)
    if (location.hash === hashDe(alvo)) leva(alvo, perto)
    else troca(hashDe(alvo), { state: { suave: perto } })
    // o foco vai junto, para quem usa teclado ou leitor de tela continuar dali
    setTimeout(() => secao(alvo)?.focus({ preventScroll: true }), 60)
  }, [total, visto, hashDe, leva, troca])
  const abre = useCallback((k: number, rola?: boolean) => {
    setAbertos((a) => (a.has(k) ? a : new Set(a).add(k)))
    troca(endereco({ n: parte.parte, avancado, passo: k, mais: true }), { replace: true, state: { espiou: true } })
    // o papel sobe até ficar fácil de ler; quem abriu pela busca do navegador já está no lugar
    if (!rola) return
    abertoDe.current = momentoAtual()
    paraAndar()
    requestAnimationFrame(() => {
      const el = document.getElementById(`mais-${k}`)
      // de uma frase do meio, vai direto: as outras não passam correndo
      const longe = moradas && abertoDe.current !== moradas.lastIndexOf(k)
      el?.scrollIntoView({ behavior: longe || semAnimar() ? 'instant' : 'smooth', block: 'start' })
      el?.focus({ preventScroll: true })
    })
  }, [troca, parte.parte, avancado, moradas, paraAndar])
  const fecha = useCallback((k: number) => {
    setAbertos((a) => { const n = new Set(a); n.delete(k); return n })
    troca(hashDe(k), { replace: true, state: { espiou: true } })
    requestAnimationFrame(() => {
      const i = abertoDe.current
      const alvo = momentos()[moradas && i !== undefined && moradas[i] === k ? i : (moradas?.lastIndexOf(k) ?? 0)]
      if (alvo) scrollTo({ top: ondeFica(alvo), behavior: 'instant' })
      // os botões voltam a valer uns quadros depois, quando o papel sai de cima deles
      let falta = 40
      const foca = () => {
        const botao = document.getElementById(`abre-${k}`)
        botao?.focus({ preventScroll: true })
        if (botao && document.activeElement !== botao && falta--) requestAnimationFrame(foca)
      }
      requestAnimationFrame(foca)
    })
  }, [troca, hashDe, moradas])
  const aoMapa = useCallback(() => navega(monta('entenda.html'), { state: { topo: true } }), [navega, monta])

  useEffect(() => {
    const tecla = (e: KeyboardEvent) => {
      if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return
      const a = e.target as HTMLElement
      if (a.closest?.('input, textarea, select, [role=dialog], [role=radio], [contenteditable]') || document.querySelector('[role=dialog][data-state=open]')) return
      const lado = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0
      if (lado && moradas) {
        if (a.closest?.('a, button, summary, [role=button]') && !a.closest('.doca')) return
        andar.anda(lado)
      } else if (lado) vai(visto + lado)
      else if (e.key === 'Escape') aoMapa()
      else return
      e.preventDefault()
    }
    addEventListener('keydown', tecla)
    return () => removeEventListener('keydown', tecla)
  }, [vai, visto, aoMapa, moradas, andar.anda])

  // seguir em frente fecha o papel que estava aberto no caminho
  useEffect(() => {
    aoSair.current = (d, i) => {
      const k = moradas?.[i]
      if (d > 0 && k && abertos.has(k)) setAbertos((a) => { const n = new Set(a); n.delete(k); return n })
    }
  }, [moradas, abertos])
  useEffect(() => {
    if (!historia) return
    const mede = () => {
      const linhas = innerHeight / parseFloat(getComputedStyle(document.documentElement).fontSize)
      setApertado(linhas < 21 ? 'baixinho' : linhas < 29 && !matchMedia('(min-width: 560px) and (max-height: 480px)').matches ? 'apertado' : '')
    }
    mede()
    const o = new ResizeObserver(mede)
    if (barra.current) o.observe(barra.current)
    addEventListener('resize', mede)
    return () => { o.disconnect(); removeEventListener('resize', mede) }
  }, [historia])

  const quizzes = passos.flatMap((s, i) => (s.tipo === 'quiz' ? i + 1 : []))
  const estado: Estado = { parte, passos, avancado, total, visto, vai, hashDe, sims, acertos: quizzes.filter((k) => placar[k]).length, perguntas: quizzes.length, respondeu: (k, ok) => setPlacar((p) => (k in p ? p : { ...p, [k]: ok })) }
  const falas = historia && falasDe(historia, { parte, total, avancado }, passos, en)[visto - 1]
  const segue = useRef(true)
  useEffect(() => {
    const solta = () => { segue.current = false }
    addEventListener('wheel', solta, { passive: true })
    addEventListener('touchmove', solta, { passive: true })
    return () => { removeEventListener('wheel', solta); removeEventListener('touchmove', solta) }
  }, [])
  /** Quem ouve vê a frase que está sendo lida, a não ser que tenha rolado a página por conta própria. */
  const aoFalar = (i: number, inicio: boolean) => {
    if (inicio) segue.current = true
    if (!moradas || !segue.current ) return
    const alvo = Math.min(moradas.lastIndexOf(visto), moradas.indexOf(visto) + Math.max(0, i - 1))
    if (alvo !== momentoAtual()) andar.leva(alvo)
  }
  const falaDaqui = moradas && m > moradas.indexOf(visto) ? m - moradas.indexOf(visto) + 1 : 0
  return (
    <div lang={traduzida ? undefined : 'pt-BR'} className={historia && 'trilha-historia'}>
      <nav ref={barra} aria-label={t('Passos desta parada', 'Steps in this stop')} className={cn('barra-historia palco sticky top-0 z-30 border-b border-white/15 bg-palco text-palco-texto', apertado)}>
        <div className="mx-auto flex h-14 max-w-6xl items-center gap-1.5 px-2 md:px-6">
          <Button asChild variant="ghost" className={cn(botaoPalco, 'max-sm:w-11 max-sm:px-0')}><Ir para="entenda.html"><MapaIcone aria-hidden="true" /><span className="max-sm:sr-only">{t('Mapa', 'Map')}</span></Ir></Button>
          <ol className={cn('mx-auto hidden items-center', !historia && 'lg:flex')}>
            {Array.from({ length: total }, (_, i) => i + 1).map((k) => (
              <li key={k} className="flex items-center">
                {k > 1 && <span aria-hidden="true" className={cn('estrada-deitada h-1', total > 14 ? 'w-1.5' : 'w-4', k > visto && 'opacity-40')} />}
                <a
                  href={hashDe(k)} onClick={(e) => { e.preventDefault(); vai(k) }} aria-current={k === visto ? 'step' : undefined}
                  aria-label={`${k}. ${k === total ? t('Fim', 'End') : nomes[k - 1]}`}
                  className={cn('grid size-7 place-items-center rounded-full text-xs font-extrabold tabular-nums outline-none focus-visible:ring-3 focus-visible:ring-destaque', k === visto ? 'bg-destaque text-destaque-texto' : k < visto ? 'bg-white/25' : 'bg-palco-2 hover:bg-white/25')}
                >
                  {k === total ? <MapaIcone aria-hidden="true" className="size-3.5" /> : k}
                </a>
              </li>
            ))}
          </ol>
          <div className={cn('mx-auto min-w-0 flex-1 px-1', !historia && 'lg:hidden')}>
            <p className="truncate text-center text-sm font-bold">{visto === total ? t('Fim da parada', 'End of the stop') : <><span className="max-[359px]:sr-only">{t('Passo', 'Step')} </span>{visto} {t('de', 'of')} {total - 1}</>}</p>
            <div aria-hidden="true" className="mx-auto mt-1 h-1.5 max-w-60 overflow-hidden rounded-full bg-white/20"><div className="h-full rounded-full bg-destaque transition-[width] duration-500" style={{ width: `${(moradas ? (m + 1) / moradas.length : Math.min(visto, total - 1) / (total - 1)) * 100}%` }} /></div>
          </div>
          {falas && <><Ouvir key={`${visto}-${andar.vezes}`} parte={`${parte.parte}${avancado ? 'a' : ''}`} falas={falas} doJogo={() => [...(secao(visto)?.querySelectorAll<HTMLElement>('[data-ouve]') ?? [])].map((x) => x.innerText)} enxuto={!!apertado} de={falaDaqui} en={en} aoFalar={aoFalar} className={botaoPalco} /><BotaoVoz en={en} className={botaoPalco} /></>}
          {!historia && <>
          <Button variant="ghost" size="icon" className={botaoPalco} disabled={visto === 1} onClick={() => vai(visto - 1)} aria-label={t('Passo anterior', 'Previous step')}><ArrowLeft aria-hidden="true" /></Button>
          <Button variant="ghost" size="icon" className={cn(botaoPalco, 'bg-destaque text-destaque-texto hover:bg-destaque/85 hover:text-destaque-texto')} disabled={visto === total} onClick={() => vai(visto + 1)} aria-label={t('Próximo passo', 'Next step')}><ArrowRight aria-hidden="true" /></Button>
          </>}
          <Sheet open={menu} onOpenChange={setMenu}>
            <SheetTrigger asChild><Button variant="ghost" size="icon" className={botaoPalco} aria-label={t('Todas as páginas desta parada', 'All the pages in this stop')}><List aria-hidden="true" /></Button></SheetTrigger>
            <Menu e={estado} nomes={nomes} animado={!!historia} />
          </Sheet>
        </div>
      </nav>
      {!traduzida && <div className="mx-auto max-w-6xl px-4 pt-4 md:px-6"><Aviso><p lang="en">Not translated yet: showing the Portuguese original.</p></Aviso></div>}
      {historia ? <Historinha h={historia} e={estado} andar={andar} m={m} apertado={apertado} feitos={{ ...feitos, [parte.parte]: true }} abertos={abertos} abre={abre} fecha={fecha} simples={hashDe(1, false)} aoSimples={() => troca(hashDe(voltaSimples(parte.parte), false), { state: { topo: true } })} aoAvancado={() => { guardaSimples(parte.parte, visto); troca(hashDe(1, true), { state: { topo: true } }) }} /> : <>
      <Cuidado titulo={nomes[0]} k={1}><Abertura e={estado} s={passos[0]} /></Cuidado>
      <div className="mx-auto max-w-6xl px-4 pt-6 md:px-6 md:pt-10">
        {avancado && (
          <div className="mb-6 flex flex-wrap items-center gap-3 rounded-xl bg-muted px-4 py-3">
            <p className="font-extrabold">{t('Parte avançada', 'Advanced part')}</p>
            <Button asChild variant="outline" className="ml-auto min-h-11"><a href={hashDe(1, false)} onClick={(ev) => { ev.preventDefault(); troca(hashDe(voltaSimples(parte.parte), false), { state: { topo: true } }) }}>{t('Voltar ao caminho simples', 'Back to the simple path')}</a></Button>
          </div>
        )}
        <ol className="list-none">
          {passos.slice(1).map((s, i) => {
            const k = i + 2
            return (
              <li key={k} className="relative md:grid md:grid-cols-[4rem_minmax(0,1fr)] md:gap-x-6">
                <div aria-hidden="true" className="relative hidden md:block">
                  <span className="estrada absolute inset-y-0 left-1/2 w-3 -translate-x-1/2" />
                  <span className={cn('pedra sticky top-24 mx-auto mt-1 grid size-12 place-items-center text-xl font-extrabold tabular-nums transition-colors', k === visto && 'pedra-aqui')}>{k}</span>
                </div>
                <section id={`passo-${k}`} tabIndex={-1} aria-labelledby={`titulo-${k}`} className="scroll-mt-20 pb-14 outline-none md:pb-24">
                  <Cuidado titulo={nomes[k - 1]} k={k}>
                    <Passo s={s} k={k} e={estado} />
                    <Rodape s={s} p={parte} aoFim={() => vai(total)} />
                  </Cuidado>
                </section>
              </li>
            )
          })}
        </ol>
      </div>
      <section id={`passo-${total}`} tabIndex={-1} className="scroll-mt-14 outline-none">
        <Cuidado titulo={t('Fim', 'End')} k={total}><Fim e={estado} feitos={{ ...feitos, [parte.parte]: true }} aoSimples={() => troca(hashDe(1, false), { state: { topo: true } })} aoAvancado={() => { guardaSimples(parte.parte, visto); troca(hashDe(1, true), { state: { topo: true } }) }} /></Cuidado>
      </section>
      </>}
    </div>
  )
}
export type Estado = {
  parte: TipoParte; avancado: boolean; total: number; visto: number; vai(k: number): void; hashDe(k: number, av?: boolean): string; sims: Simuladores
  passos: Slide[]; acertos: number; perguntas: number; respondeu(k: number, ok: boolean): void
}
/** dentro: o passo está dobrado em "Saber mais". enxuto: a pergunta fica no meio da história. */
export type PropsPasso = { s: Slide; k: number; e: Estado; dentro?: boolean; enxuto?: boolean; ativo?: boolean; aoResponder?(v?: number): void }
const botaoPalco = 'h-11 min-w-11 font-bold text-palco-texto hover:bg-palco-2 hover:text-palco-texto focus-visible:ring-destaque'

// quem entra na parte avançada volta para o passo simples onde estava
const deixou = new Map<number, number>()
export const guardaSimples = (n: number, passo: number) => void deixou.set(n, passo)
const voltaSimples = (n: number) => deixou.get(n) ?? 1

/** Um passo com defeito mostra um aviso no lugar dele; os outros continuam funcionando. */
export class Cuidado extends Component<{ titulo: string; k: number; children: ReactNode }, { erro?: Error }> {
  state: { erro?: Error } = {}
  static getDerivedStateFromError = (erro: Error) => ({ erro })
  render() {
    if (!this.state.erro) return this.props.children
    return <div className="space-y-3 py-4"><h2 id={`titulo-${this.props.k}`} className="text-2xl font-extrabold">{this.props.titulo}</h2><Falhou /></div>
  }
}

function Abertura({ e, s }: { e: Estado; s: Slide }) {
  const { parte: p, avancado, total } = e
  const cena = cenaDoPasso(`${p.parte}${avancado ? 'a' : ''}-1`, s.ilustracao ?? 'urna-boletim')
  const svg = useMemo(() => cena && laje() + cena.svg(), [cena])
  const resumo = avancado ? p.avancado?.resumo : p.resumo
  return (
    <section id="passo-1" tabIndex={-1} aria-labelledby="titulo-1" className="outline-none">
      <Palco className="grid items-center gap-x-10 gap-y-2 pt-6 md:grid-cols-[1.1fr_1fr] md:pt-8 md:pb-14">
        {svg && <Iso svg={svg} caixa={cena!.caixa} className="sobe mx-auto max-h-[34dvh] w-auto max-w-[80%] md:order-2 md:max-h-[58dvh] md:max-w-full" />}
        <div>
          <p className="font-bold text-destaque">{t(`Parada ${p.parte} de 10`, `Stop ${p.parte} of 10`)} · {avancado ? t('Parte avançada', 'Advanced part') : p.nome}</p>
          <h1 id="titulo-1" className="mt-2 text-3xl leading-tight font-extrabold tracking-tight text-balance md:text-5xl"><Texto de={s.titulo} /></h1>
          {s.texto && <p className="mt-3 text-lg leading-relaxed md:text-xl"><Texto de={s.texto} /></p>}
          {resumo && resumo !== s.texto && <p className="mt-3 leading-relaxed text-palco-suave"><Texto de={resumo} /></p>}
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <Button className="h-12 bg-destaque px-6 text-base font-extrabold text-destaque-texto hover:bg-destaque/90" onClick={() => e.vai(2)}>{t('Vamos lá', 'Let’s go')}<ArrowDown aria-hidden="true" /></Button>
            <span className="text-palco-suave">{t(`${total - 1} passos`, `${total - 1} steps`)}</span>
          </div>
          <Rodape s={s} p={p} escuro />
        </div>
      </Palco>
    </section>
  )
}

function Menu({ e, nomes, animado }: { e: Estado; nomes: string[]; animado: boolean }) {
  const [anima, setAnima] = useAnimacao()
  const { parte: p, avancado, total, visto } = e
  const palavras = glossarioDe(p)
  const loc = useLocation()
  const outra = temAvancado(p) && endereco({ n: p.parte, avancado: !avancado, passo: 1 })
  return (
    <SheetContent showCloseButton={false} className="w-full overflow-y-auto overscroll-contain data-[side=right]:w-full sm:max-w-md!">
      <SheetHeader className="flex-row items-start gap-3 pb-0">
        <div className="min-w-0 flex-1">
          <SheetTitle className="text-xl font-extrabold">{avancado ? t('Páginas da parte avançada', 'Pages in the advanced part') : t('Páginas desta parada', 'Pages in this stop')}</SheetTitle>
          <SheetDescription className="text-base">{p.nome}</SheetDescription>
        </div>
        <SheetClose asChild><Button variant="ghost" size="icon" aria-label={t('Fechar', 'Close')}><X aria-hidden="true" /></Button></SheetClose>
      </SheetHeader>
      {animado && (
        <label className="mx-4 flex min-h-12 cursor-pointer items-center justify-between gap-4 rounded-xl bg-muted px-4 py-2 text-base font-bold">
          {t('Desenho animado em 3D', '3D animated drawing')}
          <Switch checked={anima} onCheckedChange={setAnima} />
        </label>
      )}
      <ol className="px-2 text-base">
        {[...nomes, avancado ? t('Fim da parte avançada', 'End of the advanced part') : t('Fim da parada', 'End of the stop')].map((nome, i) => (
          <li key={i}>
            <button type="button" onClick={() => e.vai(i + 1)} aria-current={visto === i + 1 ? 'step' : undefined} className="flex min-h-11 w-full items-center gap-3 rounded-lg px-2 py-1.5 text-left outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/60 aria-[current]:bg-[#f6c026] aria-[current]:font-bold aria-[current]:text-[#1b2b47]">
              <span aria-hidden="true" className="w-7 shrink-0 text-right font-extrabold tabular-nums">{i + 1 === total ? <MapaIcone className="ml-auto size-5" /> : i + 1}</span>
              <span className="min-w-0">{i === 0 && t('Abertura: ', 'Opening: ')}{nome}</span>
            </button>
          </li>
        ))}
      </ol>
      <div className="flex flex-wrap gap-2 px-4">
        {outra && (
          <Button asChild variant="outline" className="h-auto max-w-full shrink pointer-coarse:h-auto min-h-11 whitespace-normal">
            <Ir para={`${loc.pathname}${loc.search}${outra}`} onClick={() => !avancado && guardaSimples(p.parte, visto)}>
              {avancado ? t('Voltar ao caminho simples', 'Back to the simple path') : t(`Ver a parte avançada (${trilhaDe(p, true).passos.length} páginas)`, `See the advanced part (${trilhaDe(p, true).passos.length} pages)`)}
            </Ir>
          </Button>
        )}
        <Button asChild variant="outline" className="min-h-11"><Ir para="entenda.html"><MapaIcone aria-hidden="true" />{t('Voltar ao mapa', 'Back to the map')}</Ir></Button>
      </div>
      {palavras.length > 0 && (
        <div className="px-4 pb-8">
          <h3 className="mt-2 text-lg font-extrabold">{t('Palavras difíceis', 'Hard words')}</h3>
          <dl className="mt-2 divide-y text-base">
            {palavras.map((g) => <div key={g.termo} className="py-2"><dt className="font-bold"><Texto de={g.termo} /></dt><dd className="leading-snug"><Texto de={g.simples} /></dd></div>)}
          </dl>
        </div>
      )}
    </SheetContent>
  )
}