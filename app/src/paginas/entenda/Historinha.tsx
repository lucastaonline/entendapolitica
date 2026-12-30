import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { ArrowDown, ArrowRight, ArrowUpRight, ChevronDown, Map as MapaIcone, RotateCcw, X } from 'lucide-react'
import { cn } from 'cn'
import { Ir, OutraAba } from '@/componentes/basico'
import { Button } from '@/components/ui/button'
import { Explica } from '@/diagramas/pecas'
import { t } from '@/lib/idioma'
import { useSite } from '@/lib/contexto'
import { Cena } from './Cena'
import { fontesDe, paradas, temAvancado, tituloDoPasso, type Historia, type SlideQuiz } from './conteudo'
import { Portas } from './Fim'
import { Passo } from './Passos'
import { Cuidado, type Estado } from './Parte'
import { proximaDe } from './progresso'
import { Quiz } from './Quiz'
import { Rodape } from './Rodape'
import { Texto } from './Texto'

const lingua = (x: { pt: string; en: string }, en: boolean) => (en ? x.en : x.pt)
/** Onde a cena termina e o texto começa (no celular a cena fica em cima; no computador, ao lado). */
export function janela() {
  const lado = matchMedia('(min-width: 1024px)').matches
  const barra = matchMedia('(min-width: 768px)').matches ? 0 : 64
  const de = lado ? 56 : 56 + (document.querySelector<HTMLElement>('.cena')?.offsetHeight ?? 0)
  return { lado, de, ate: innerHeight - barra }
}
/** A linha dos olhos: o passo que passou dela é o que a pessoa está lendo. */
export const linhaDosOlhos = () => { const { de, ate, lado } = janela(); return de + (ate - de) * (lado ? 0.5 : 0.55) }

/** Junta, para cada passo, as frases que aparecem uma de cada vez. */
export function falasDe(h: Historia, e: Pick<Estado, 'parte' | 'total'>, passos: Estado['passos'], en: boolean) {
  const x = passos.map((s, i) => {
    if (s.tipo === 'quiz') return [s.pergunta, ...s.opcoes.map((o, k) => `${'ABCDEF'[k]}: ${o}`)]
    const p = h.passos[i]
    return [p.titulo ? lingua(p.titulo, en) : tituloDoPasso(s, e.parte), ...p.linhas.map((l) => lingua(l, en))]
  })
  return [...x, [t('Parada concluída!', 'Stop completed!'), t('Você aprendeu: ', 'You learned: ') + e.parte.nome]].map((l) => l.map((f) => f.replace(/[*{}]/g, '')))
}

export function Historinha({ h, e, feitos, abertos, abre, fecha, aoAvancado }: { h: Historia; e: Estado; feitos: Record<string, boolean>; abertos: ReadonlySet<number>; abre(k: number, rola?: boolean): void; fecha(k: number): void; aoAvancado(): void }) {
  const { en } = useSite()
  const { passos, parte, total } = e
  const caixa = useRef<HTMLDivElement>(null)
  const ouvintes = useRef(new Set<(T: number) => void>())
  const T = useRef(0)
  const [sinais, setSinais] = useState<Record<string, number>>({})
  const marca = useCallback((n: string, v: number) => setSinais((s) => ({ ...s, [n]: v })), [])

  // T anda de 1 em 1 a cada frase que chega ao lugar de leitura. Só depende da posição da página: voltar desfaz.
  useEffect(() => {
    const el = caixa.current
    if (!el) return
    let id = 0
    const mede = () => {
      id = 0
      const { de, ate, lado } = janela()
      const a = de + (ate - de) * (lado ? 0.94 : 0.96)
      const b = de + (ate - de) * (lado ? 0.46 : 0.4)
      let soma = 0
      el.querySelectorAll('[data-momento]').forEach((m, i) => { if (i) soma += Math.min(1, Math.max(0, (a - m.getBoundingClientRect().top) / (a - b))) })
      if (innerHeight + scrollY >= document.documentElement.scrollHeight - 2) soma = Math.ceil(soma)
      if (soma === T.current) return
      T.current = soma
      ouvintes.current.forEach((f) => f(soma))
    }
    const pede = () => { id ||= requestAnimationFrame(mede) }
    mede()
    addEventListener('scroll', pede, { passive: true })
    addEventListener('resize', pede)
    const o = new ResizeObserver(pede)
    o.observe(el)
    return () => {
      cancelAnimationFrame(id)
      removeEventListener('scroll', pede)
      removeEventListener('resize', pede)
      o.disconnect()
    }
  }, [])

  const prox = proximaDe(parte.parte, feitos)
  const nomeProx = paradas().find((x) => x.n === prox)?.nome
  const largo = 'h-auto max-w-full shrink pointer-coarse:h-auto min-h-12 px-4 py-2 text-base font-bold whitespace-normal'
  return (
    <>
      <div className="ceu relative">
        <Cena parte={parte.parte} T={T} ouvintes={ouvintes} sinais={sinais} en={en} />
        <div ref={caixa} className="historinha relative">
          {passos.map((s, i) => {
            const k = i + 1
            const p = h.passos[i]
            const quiz = s.tipo === 'quiz'
            const fontes = fontesDe(p.fontes ?? s.fontes, parte)
            const T1 = k === 1 ? 'h1' : 'h2'
            const linhas = p.linhas.length ? p.linhas : [undefined]
            return (
              <section key={k} id={`passo-${k}`} tabIndex={-1} aria-labelledby={`titulo-${k}`} className="passinho outline-none">
                <Cuidado titulo={tituloDoPasso(s, parte)} k={k}>
                  {quiz ? (
                    <Momento><Quiz s={s as SlideQuiz} k={k} e={e} enxuto aoResponder={(v) => marca(`q${k}`, v === undefined ? 0 : v === Number((s as SlideQuiz).certa) ? 1 : -1)} /><Acoes k={k} e={e} aberto={abertos.has(k)} abre={abre} fecha={fecha} fontes={fontes} semSeta={!!sinais[`q${k}`]} /></Momento>
                  ) : linhas.map((l, n) => (
                    <Momento key={n}>
                      {n === 0 && <T1 id={`titulo-${k}`} className="text-[1.75rem] leading-[1.12] font-extrabold tracking-tight text-balance sm:text-4xl lg:text-5xl">{p.titulo ? lingua(p.titulo, en) : <Texto de={s.titulo} />}</T1>}
                      {l && <p data-fala={n + 1} className={cn('font-semibold text-pretty', n === 0 ? 'mt-3 text-[1.4375rem] leading-snug sm:text-2xl lg:mt-5 lg:text-[1.75rem]' : 'text-[1.875rem] leading-tight tracking-tight sm:text-4xl')}>{lingua(l, en)}</p>}
                      {n === linhas.length - 1 && <Acoes k={k} e={e} aberto={abertos.has(k)} abre={abre} fecha={fecha} fontes={fontes} />}
                    </Momento>
                  ))}
                </Cuidado>
                <Detalhes k={k} aberto={abertos.has(k)} abre={abre} fecha={fecha}>
                  <Cuidado titulo={tituloDoPasso(s, parte)} k={-k}>
                    {!quiz && <Passo s={s} k={k} e={e} dentro />}
                    {k === 1 && parte.resumo !== s.texto && <p className="mt-3 max-w-prose text-lg leading-relaxed"><Texto de={parte.resumo} /></p>}
                    <Rodape s={p.fontes ? { ...s, fontes: p.fontes } : s} p={parte} aoFim={() => e.vai(total)} />
                  </Cuidado>
                </Detalhes>
              </section>
            )
          })}
          <section id={`passo-${total}`} tabIndex={-1} aria-labelledby={`titulo-${total}`} className="passinho outline-none">
            <Momento>
              <h2 id={`titulo-${total}`} className="text-[1.75rem] leading-[1.12] font-extrabold tracking-tight text-balance sm:text-4xl lg:text-5xl">{t('Parada concluída!', 'Stop completed!')}</h2>
              <p data-fala={1} className="mt-3 text-[1.375rem] leading-snug font-semibold sm:text-2xl lg:mt-5 lg:text-[1.75rem]">{t('Você aprendeu: ', 'You learned: ')}<b className="font-extrabold">{parte.nome}</b></p>
              {e.acertos > 0 && <p className="mt-2 text-lg">{e.perguntas === 1 ? t('Você acertou a pergunta de primeira.', 'You got the question right on the first try.') : t(`Você acertou ${e.acertos} de ${e.perguntas} perguntas de primeira.`, `You got ${e.acertos} of ${e.perguntas} questions right on the first try.`)}</p>}
              <div className="mt-5 flex flex-col items-start gap-2.5">
                {prox && <Button asChild className={cn(largo, 'bg-destaque px-5 text-lg font-extrabold text-destaque-texto hover:bg-destaque/90')}><Ir para={`entenda.html#parte-${prox}`}>{t('Próxima parada: ', 'Next stop: ')}{nomeProx}<ArrowRight aria-hidden="true" /></Ir></Button>}
                <div className="flex flex-wrap gap-2">
                  <Button asChild variant="outline" className={largo}><Ir para="entenda.html"><MapaIcone aria-hidden="true" />{t('Voltar ao mapa', 'Back to the map')}</Ir></Button>
                  <Button variant="outline" className={largo} onClick={() => e.vai(1)}><RotateCcw aria-hidden="true" />{t('Ver de novo', 'See it again')}</Button>
                </div>
                {parte.avancado && temAvancado(parte) && <Button variant="outline" className={largo} onClick={aoAvancado}><span><Texto de={parte.avancado.botao || parte.avancado.nome} /></span><ArrowRight aria-hidden="true" /></Button>}
              </div>
            </Momento>
          </section>
        </div>
      </div>
      {!prox && <Portas />}
    </>
  )
}

function Momento({ children }: { children: ReactNode }) {
  return <div className="momento"><div data-momento="" className="chega">{children}</div></div>
}

function Acoes({ k, e, aberto, abre, fecha, fontes, semSeta }: { semSeta?: boolean; k: number; e: Estado; aberto: boolean; abre(k: number, rola?: boolean): void; fecha(k: number): void; fontes: ReturnType<typeof fontesDe> }) {
  const titulo = t('De onde vem isso?', 'Where does this come from?')
  return (
    <div className="mt-5 flex flex-wrap items-center gap-x-3 gap-y-1 lg:mt-8">
      <Button id={`abre-${k}`} className="h-12 px-5 text-lg font-extrabold" aria-expanded={aberto} aria-controls={`mais-${k}`} onClick={() => (aberto ? fecha(k) : abre(k, true))}>
        {t('Saber mais', 'Learn more')}<ChevronDown aria-hidden="true" className={cn('size-5', aberto && 'rotate-180')} />
      </Button>
      {!semSeta && <Button size="icon" className="order-3 size-12 rounded-full bg-destaque text-destaque-texto hover:bg-destaque/85" aria-label={t('Próximo passo', 'Next step')} onClick={() => e.vai(k + 1)}><ArrowDown aria-hidden="true" className="size-6" strokeWidth={2.6} /></Button>}
      {fontes.length > 0 && (
        <div className="order-4 basis-full">
          <Explica titulo={titulo} gatilho={<button type="button" className="min-h-11 rounded-md text-[0.9375rem] underline decoration-dotted decoration-2 underline-offset-4 outline-none hover:decoration-solid focus-visible:ring-3 focus-visible:ring-ring/60">{titulo}</button>}>
            <ul className="space-y-1.5">
              {fontes.map((f) => <li key={f.id}><a href={f.url} target="_blank" rel="noopener noreferrer" className="inline-block rounded-sm py-0.5 leading-snug underline underline-offset-4 outline-none hover:decoration-2 focus-visible:ring-3 focus-visible:ring-ring/60"><b><Texto de={f.veiculo} /></b>: <Texto de={f.titulo} /><ArrowUpRight aria-hidden="true" className="ml-0.5 inline size-4" /><OutraAba /></a></li>)}
            </ul>
          </Explica>
        </div>
      )}
    </div>
  )
}

/** Tudo o que o passo tem, dobrado. Fechado, a busca do navegador ainda acha as palavras e abre sozinha. */
function Detalhes({ k, aberto, abre, fecha, children }: { k: number; aberto: boolean; abre(k: number, rola?: boolean): void; fecha(k: number): void; children: ReactNode }) {
  const caixa = useRef<HTMLDivElement>(null)
  const [monta, setMonta] = useState(aberto)
  useEffect(() => {
    const id = setTimeout(() => setMonta(true), 1500 + k * 60)
    return () => clearTimeout(id)
  }, [k])
  useEffect(() => {
    const el = caixa.current
    if (!el) return
    if (aberto) el.removeAttribute('hidden')
    else el.setAttribute('hidden', 'until-found')
    const achou = () => abre(k)
    el.addEventListener('beforematch', achou)
    return () => el.removeEventListener('beforematch', achou)
  }, [aberto, abre, k])
  const miolo = useMemo(() => children, [children])
  return (
    <div ref={caixa} id={`mais-${k}`} hidden={!aberto} role="group" aria-labelledby={`abre-${k} titulo-${k}`} className="relative z-20 scroll-mt-17">
      {(monta || aberto) && (
        <div className="papelao mb-10 rounded-t-3xl bg-background px-4 pt-3 pb-8 md:px-6">
          <div className="mx-auto max-w-6xl">
            <div className="flex justify-end"><Button variant="ghost" className="h-11 px-3 text-base font-bold" onClick={() => fecha(k)}><X aria-hidden="true" />{t('Fechar', 'Close')}</Button></div>
            {miolo}
            <Button variant="outline" className="mt-6 h-12 px-5 text-base font-bold" onClick={() => fecha(k)}><ChevronDown aria-hidden="true" className="rotate-180" />{t('Fechar e voltar à história', 'Close and go back to the story')}</Button>
          </div>
        </div>
      )}
    </div>
  )
}
