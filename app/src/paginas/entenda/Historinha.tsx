import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { ArrowLeft, ArrowRight, ChevronDown, Map as MapaIcone, RotateCcw, X } from 'lucide-react'
import { cn } from 'cn'
import { Ir } from '@/componentes/basico'
import { Button } from '@/components/ui/button'
import { t } from '@/lib/idioma'
import { useSite } from '@/lib/contexto'
import { janela, momentos, semPular, sobeDe, type Andar } from './andar'
import { Cena } from './Cena'
import { comCurtas, fontesDe, paradas, temAvancado, tituloDoPasso, trilhaDe, type De, type Historia, type SlideQuiz } from './conteudo'
import { Controles, Dica, Extras } from './Controles'
import { Portas } from './Fim'
import { Passo } from './Passos'
import { JogoCurto } from './JogoCurto'
import { Cuidado, type Estado } from './Parte'
import { proximaDe } from './progresso'
import { Quiz } from './Quiz'
import { Rodape } from './Rodape'
import { Texto } from './Texto'
import { semMovimento } from '@/lib/leitura'

const lingua = (x: { pt: string; en: string }, en: boolean) => (en ? x.en : x.pt)
/** De que passo é cada momento da história. */
export const passosDosMomentos = (h: Historia, passos: Estado['passos']) => [...passos.flatMap((s, i) => Array<number>(s.tipo === 'quiz' ? 1 : Math.max(1, h.passos[i].linhas.length)).fill(i + 1)), passos.length + 1]

/** O jogo que se joga na própria história, sem abrir "Saber mais". */
const jogoDe = (s: Estado['passos'][number], h: Historia, i: number) => (s.tipo === 'simulador' && s.id === 'quem-cuida' && !h.passos[i].linhas.length ? s as De<'quem-cuida'> : undefined)

const fimDe = ({ parte: p, avancado }: Pick<Estado, 'parte' | 'avancado'>) => avancado
  ? { titulo: t('Parte avançada concluída!', 'Advanced part completed!'), antes: t('Você foi a fundo em: ', 'You dug into: '), nome: p.avancado!.nome }
  : { titulo: t('Parada concluída!', 'Stop completed!'), antes: t('Você aprendeu: ', 'You learned: '), nome: p.nome }

/** Junta, para cada passo, as frases que aparecem uma de cada vez. */
export function falasDe(h: Historia, e: Pick<Estado, 'parte' | 'total' | 'avancado'>, passos: Estado['passos'], en: boolean) {
  const x = comCurtas(h, passos, en).map((s, i) => {
    if (s.tipo === 'quiz') return [s.pergunta, ...s.opcoes.map((o, k) => `${'ABCDEF'[k]}: ${o}`)]
    if (jogoDe(s, h, i)) return [tituloDoPasso(s, e.parte)]
    const p = h.passos[i]
    return [p.titulo ? lingua(p.titulo, en) : tituloDoPasso(s, e.parte), ...p.linhas.map((l) => lingua(l, en))]
  })
  return [...x, ((f) => [f.titulo, f.antes + f.nome])(fimDe(e))].map((l) => l.map((f) => f.replace(/[*{}]/g, '')))
}

export function Historinha({ h, e, feitos, abertos, abre, fecha, aoAvancado, aoSimples, simples, andar, m, apertado }: {
  h: Historia; e: Estado; feitos: Record<string, boolean>; abertos: ReadonlySet<number>; abre(k: number, rola?: boolean): void; fecha(k: number): void; aoAvancado(): void; aoSimples(): void; simples: string
  andar: Andar; m: number; apertado: 'apertado' | 'baixinho' | ''
}) {
  const { en } = useSite()
  const { passos, parte, total, visto, avancado } = e
  const resumo = avancado ? parte.avancado?.resumo : parte.resumo
  const fim = fimDe(e)
  const caixa = useRef<HTMLDivElement>(null)
  const ouvintes = useRef(new Set<(T: number) => void>())
  const T = useRef(0)
  const [sinais, setSinais] = useState<Record<string, number>>({})
  const [coberto, setCoberto] = useState(false)
  const [tapada, setTapada] = useState(false)
  const [andou, setAndou] = useState(m > 0)
  if (m > 0 && !andou) setAndou(true)
  // depois do primeiro passo a dica some, mas guarda o lugar para a página não pular
  const [m0] = useState(m === 0)
  const marca = useCallback((n: string, v: number) => setSinais((s) => ({ ...s, [n]: v })), [])

  // T anda de 1 em 1 a cada frase que chega ao lugar de leitura. Só depende da posição da página: voltar desfaz.
  useEffect(() => {
    const el = caixa.current
    if (!el) return
    let id = 0
    const mede = () => {
      id = 0
      const { de, ate } = janela()
      let soma = 0
      let antes = ate - de
      momentos().forEach((x, i) => {
        const r = Math.min(ate - de, antes)
        antes = x.offsetHeight
        if (i) soma += Math.min(1, Math.max(0, (de + r * 0.94 - x.getBoundingClientRect().top) / (r * 0.66)))
      })
      const b = document.querySelector('.doca .andar')?.getBoundingClientRect()
      setCoberto(!!b && [...el.querySelectorAll('.detalhes:not([hidden])')].some((d) => { const r = d.getBoundingClientRect(); return r.top < b.bottom - 8 && r.bottom > b.top + 8 }))
      const c = el.parentElement?.querySelector('.cena')?.getBoundingClientRect()
      setTapada(!!c && [...el.querySelectorAll('.detalhes:not([hidden])')].some((d) => { const r = d.getBoundingClientRect(); return r.top < c.top + c.height * 0.4 && r.bottom > c.top + c.height * 0.6 }))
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

  // no celular, a frase mais comprida da parada diz de quanto lugar o texto precisa; o resto é do desenho, sempre igual
  useLayoutEffect(() => {
    const ceu = caixa.current?.parentElement
    if (!ceu) return
    let antes = 0
    let vale = true
    const mede = () => {
      if (!vale) return
      const topo = ceu.getBoundingClientRect().top + scrollY - parseFloat(getComputedStyle(ceu.querySelector('.cena')!).top)
      const cabe = Math.ceil(Math.max(...momentos().filter((x) => x.dataset.segura === undefined).map((x, i) => (x.firstElementChild as HTMLElement).offsetHeight + 24 + (i ? 0 : topo))))
      if (cabe === antes) return
      const muda = () => ceu.style.setProperty('--texto', `${cabe}px`)
      if (antes) semPular(muda)
      else muda()
      antes = cabe
    }
    mede()
    void document.fonts.ready.then(mede)
    const o = new ResizeObserver(mede)
    o.observe(document.documentElement)
    return () => { vale = false; o.disconnect() }
  }, [apertado, en])

  // a altura dos botões entra na conta do lugar de leitura; só cresce, para o texto não pular
  useEffect(() => {
    const ceu = caixa.current?.parentElement
    const d = ceu?.querySelector<HTMLElement>('.doca')
    if (!ceu || !d) return
    let maior = 0
    let largura = ''
    const o = new ResizeObserver(() => {
      const l = `${innerWidth} ${innerHeight} ${apertado} ${getComputedStyle(document.documentElement).fontSize}`
      const nova = l === largura ? Math.max(maior, d.offsetHeight) : d.offsetHeight
      largura = l
      if (nova === maior) return
      const muda = () => ceu.style.setProperty('--doca', `${nova}px`)
      if (maior) semPular(muda)
      else muda()
      maior = nova
    })
    o.observe(d)
    o.observe(document.documentElement)
    return () => o.disconnect()
  }, [apertado])

  useEffect(() => {
    const poe = () => caixa.current?.parentElement?.style.setProperty('--sobe', `${sobeDe(momentos()[m])}px`)
    poe()
    // os botões e a barra do site se acertam no mesmo quadro: mede de novo depois deles
    let id = 0
    const mudou = () => { poe(); cancelAnimationFrame(id); id = requestAnimationFrame(poe) }
    const o = new ResizeObserver(mudou)
    for (const el of [momentos()[m]?.firstElementChild, ...document.querySelectorAll('.cena, .doca, .barra-historia')]) if (el) o.observe(el)
    addEventListener('resize', mudou)
    return () => { cancelAnimationFrame(id); o.disconnect(); removeEventListener('resize', mudou) }
  }, [m, sinais, apertado])

  const fontesDoPasso = (k: number) => fontesDe(h.passos[k - 1].fontes ?? passos[k - 1].fontes, parte)
  const prox = proximaDe(parte.parte, feitos)
  const nomeProx = paradas().find((x) => x.n === prox)?.nome
  const noFim = visto === total ? undefined : -1
  const largo = 'h-auto max-w-full shrink pointer-coarse:h-auto min-h-12 px-4 py-2 text-base font-bold whitespace-normal'
  return (
    <>
      <div className={cn('ceu relative', apertado && 'apertado', apertado)}>
        <Cena parte={`${parte.parte}${avancado ? 'a' : ''}`} T={T} ouvintes={ouvintes} sinais={sinais} en={en} coberto={tapada} />
        <div ref={caixa} className="historinha relative">
          {passos.map((s, i) => {
            const k = i + 1
            const p = h.passos[i]
            const quiz = s.tipo === 'quiz'
            const jogo = jogoDe(s, h, i)
            const fontes = fontesDoPasso(k)
            const T1 = k === 1 ? 'h1' : 'h2'
            const extras = apertado ? <Extras k={k} aberto={abertos.has(k)} aoSaberMais={() => (abertos.has(k) ? fecha(k) : abre(k, true))} fontes={fontes} tabIndex={k === visto ? undefined : -1} /> : null
            const linhas = p.linhas.length ? p.linhas : [undefined]
            return (
              <section key={k} id={`passo-${k}`} tabIndex={-1} aria-labelledby={`titulo-${k}`} className="passinho outline-none">
                <Cuidado titulo={tituloDoPasso(s, parte)} k={k}>
                  {quiz ? (
                    <Momento segura><Quiz s={s as SlideQuiz} k={k} e={e} enxuto ativo={k === visto} aoResponder={(v) => marca(`q${k}`, v === undefined ? 0 : v === Number((s as SlideQuiz).certa) ? 1 : -1)} />{extras}</Momento>
                  ) : jogo ? (
                    <Momento segura><JogoCurto s={jogo} k={k} ativo={k === visto} marca={marca} />{extras}</Momento>
                  ) : linhas.map((l, n) => (
                    <Momento key={n}>
                      {n === 0 && <T1 id={`titulo-${k}`} className="frase-titulo">{p.titulo ? lingua(p.titulo, en) : <Texto de={s.titulo} />}</T1>}
                      {l && <p data-fala={n + 1} className={n === 0 ? 'frase' : 'frase-so'}>{lingua(l, en)}</p>}
                      {k === 1 && n === 0 && avancado && <a href={simples} tabIndex={visto === 1 ? undefined : -1} onClick={(x) => { x.preventDefault(); aoSimples() }} className="mt-2 inline-flex min-h-11 items-center gap-1.5 rounded-md text-base font-bold underline underline-offset-4 outline-none focus-visible:ring-3 focus-visible:ring-ring/60"><ArrowLeft aria-hidden="true" className="size-5" />{t('Voltar ao caminho simples', 'Back to the simple path')}</a>}
                      {k === 1 && n === 0 && m0 && <Dica className={cn('no-texto', andou && 'invisible')} />}
                      {n === linhas.length - 1 && extras}
                    </Momento>
                  ))}
                </Cuidado>
                <Detalhes k={k} titulo={tituloDoPasso(s, parte)} aberto={abertos.has(k)} abre={abre} fecha={fecha}>
                  <Cuidado titulo={tituloDoPasso(s, parte)} k={-k}>
                    {quiz ? p.quiz && <PerguntaInteira s={trilhaDe(parte, avancado).passos[i] as SlideQuiz} /> : <Passo s={s} k={k} e={e} dentro />}
                    {k === 1 && resumo && resumo !== s.texto && <p className="mt-3 max-w-prose text-lg leading-relaxed"><Texto de={resumo} /></p>}
                    {k === total - 1 && !avancado && parte.avancado?.convite && <p className="mt-3 max-w-prose text-lg leading-relaxed"><Texto de={parte.avancado.convite} /></p>}
                    <Rodape s={p.fontes ? { ...s, fontes: p.fontes } : s} p={parte} aoFim={() => e.vai(total)} />
                  </Cuidado>
                </Detalhes>
              </section>
            )
          })}
          <section id={`passo-${total}`} tabIndex={-1} aria-labelledby={`titulo-${total}`} className="passinho outline-none">
            <Momento segura>
              <h2 id={`titulo-${total}`} className="frase-titulo">{fim.titulo}</h2>
              <p data-fala={1} className="frase">{fim.antes}<b className="font-extrabold">{fim.nome}</b></p>
              {e.acertos > 0 && <p className="mt-2 text-lg">{e.perguntas === 1 ? t('Você acertou a pergunta de primeira.', 'You got the question right on the first try.') : t(`Você acertou ${e.acertos} de ${e.perguntas} perguntas de primeira.`, `You got ${e.acertos} of ${e.perguntas} questions right on the first try.`)}</p>}
              <div className="mt-4 flex flex-col items-start gap-2.5">
                <div className="flex flex-wrap gap-2">
                  <Button asChild variant="outline" className={largo}><Ir para="entenda.html" tabIndex={noFim}><MapaIcone aria-hidden="true" />{t('Voltar ao mapa', 'Back to the map')}</Ir></Button>
                  <Button variant="outline" className={largo} tabIndex={noFim} onClick={() => e.vai(1)}><RotateCcw aria-hidden="true" />{t('Ver de novo', 'See it again')}</Button>
                </div>
                {avancado && <Button variant="outline" className={largo} tabIndex={noFim} onClick={aoSimples}><ArrowLeft aria-hidden="true" />{t('Voltar ao caminho simples', 'Back to the simple path')}</Button>}
                {!avancado && parte.avancado && temAvancado(parte) && <Button variant="outline" className={largo} tabIndex={noFim} onClick={aoAvancado}><span><Texto de={parte.avancado.botao || parte.avancado.nome} /></span><ArrowRight aria-hidden="true" /></Button>}
              </div>
            </Momento>
          </section>
        </div>
        <Controles
          andar={andar} coberto={coberto} dica={!andou}
          lugar={visto === total ? 'fim' : (passos[visto - 1].tipo === 'quiz' || jogoDe(passos[visto - 1], h, visto - 1)) && !sinais[`q${visto}`] ? 'pergunta' : m === 0 ? 'comeco' : 'meio'}
          prox={prox && nomeProx ? { n: prox, nome: nomeProx } : undefined}
          aoFim={() => document.getElementById('portas')?.scrollIntoView({ behavior: semMovimento() ? 'instant' : 'smooth' })}
          extras={apertado ? undefined : { k: Math.min(visto, total - 1), aberto: abertos.has(visto), aoSaberMais: () => (abertos.has(visto) ? fecha(visto) : abre(visto, true)), fontes: fontesDoPasso(Math.min(visto, total - 1)) }}
        />
      </div>
      {!prox && <div id="portas" className="scroll-mt-14"><Portas /></div>}
    </>
  )
}

function PerguntaInteira({ s }: { s: SlideQuiz }) {
  return (
    <div className="max-w-prose text-lg leading-relaxed">
      <h3 className="text-xl font-extrabold">{t('A pergunta com todos os detalhes', 'The question with all the details')}</h3>
      <p className="mt-2"><Texto de={s.pergunta} /></p>
      <ol className="mt-2 list-[upper-alpha] space-y-1 pl-7">{s.opcoes.map((o) => <li key={o}><Texto de={o} /></li>)}</ol>
    </div>
  )
}

function Momento({ segura, children }: { segura?: boolean; children: ReactNode }) {
  return <div className="momento" data-segura={segura ? '' : undefined}><div data-momento="" className="chega">{children}</div></div>
}

/** Tudo o que o passo tem, dobrado. Fechado, a busca do navegador ainda acha as palavras e abre sozinha. */
function Detalhes({ k, titulo, aberto, abre, fecha, children }: { k: number; titulo: string; aberto: boolean; abre(k: number, rola?: boolean): void; fecha(k: number): void; children: ReactNode }) {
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
    <div ref={caixa} id={`mais-${k}`} hidden={!aberto} role="group" tabIndex={-1} aria-label={`${t('Saber mais', 'Learn more')}: ${titulo.replace(/[*{}]/g, '')}`} className="detalhes relative z-20 scroll-mt-17 outline-none">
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
