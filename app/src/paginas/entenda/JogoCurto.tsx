import { semMovimento } from '@/lib/leitura'
import { useEffect, useRef, useState } from 'react'
import { ArrowRight, Check, RotateCcw, X } from 'lucide-react'
import { cn } from 'cn'
import { Button } from '@/components/ui/button'
import { t } from '@/lib/idioma'
import { janela } from './andar'
import type { De } from './conteudo'
import { Texto } from './Texto'

type Jogo = De<'quem-cuida'>
type Quem = Jogo['itens'][number]['quem']
const COR: Record<Quem, string> = { pais: 'bg-[#6f9ad8]', estado: 'bg-[#ae98de]', cidade: 'bg-[#74b873]', todos: 'bg-[linear-gradient(#6f9ad8_33%,#ae98de_33%_66%,#74b873_66%)]' }

/** O jogo "quem cuida disso?" dentro da história: uma coisa de cada vez, e a cena leva a coisa ao andar certo. */
export function JogoCurto({ s, k, ativo, marca }: { s: Jogo; k: number; ativo: boolean; marca(n: string, v: number): void }) {
  const nomes: Record<Quem, string> = { pais: t('País', 'Country'), estado: t('Estado', 'State'), cidade: t('Cidade', 'City'), todos: t('Todos juntos', 'All together') }
  const [aqui, setAqui] = useState(0)
  const [dadas, setDadas] = useState<Partial<Record<number, Quem>>>({})
  const pergunta = useRef<HTMLHeadingElement>(null)
  const aviso = useRef<HTMLDivElement>(null)
  const foca = useRef<'aviso' | 'pergunta'>(null)
  const n = s.itens.length
  const item = s.itens[aqui]
  const deu = dadas[aqui]
  const feitas = Object.keys(dadas).length
  const certas = s.itens.filter((i, j) => dadas[j] === i.quem).length
  const falta = [...s.itens.keys()].find((j) => !(j in dadas))

  useEffect(() => { s.itens.forEach((_, j) => marca(`j${k}_${j}`, j === aqui ? 1 : 0)) }, [aqui, k, marca, s])
  useEffect(() => {
    const alvo = foca.current
    foca.current = null
    if (alvo === 'pergunta') pergunta.current?.focus({ preventScroll: true })
    if (alvo !== 'aviso') return
    aviso.current?.focus({ preventScroll: true })
    const passa = (aviso.current?.parentElement?.getBoundingClientRect().bottom ?? 0) - janela().ate + 8
    if (passa > 0) scrollBy({ top: passa, behavior: semMovimento() ? 'instant' : 'smooth' })
  }, [aqui, dadas])

  const responde = (q: Quem) => {
    foca.current = 'aviso'
    setDadas({ ...dadas, [aqui]: q })
    marca(`a${k}_${aqui}`, 1)
    marca(`q${k}`, 1)
  }
  const segue = () => {
    foca.current = 'pergunta'
    if (falta !== undefined) { setAqui(falta); return }
    setDadas({})
    setAqui(0)
    s.itens.forEach((_, j) => marca(`a${k}_${j}`, 0))
  }
  return (
    <div>
      <p data-ouve="" className="text-base text-muted-foreground"><Texto de={s.titulo} /> <span className="whitespace-nowrap">{t(`${aqui + 1} de ${n}`, `${aqui + 1} of ${n}`)}</span></p>
      <h2 ref={pergunta} data-ouve="" id={`titulo-${k}`} tabIndex={-1} className="mt-0.5 text-[1.375rem] leading-tight font-extrabold tracking-tight text-balance outline-none max-[359px]:text-lg sm:text-2xl xl:text-3xl"><Texto de={item.txt} /></h2>
      <div role="group" aria-label={t('Quem cuida disso?', 'Who takes care of this?')} className="mt-3 grid grid-cols-2 gap-2 max-[359px]:mt-2 lg:mt-4 lg:gap-2.5">
        {(['pais', 'estado', 'cidade', 'todos'] as const).map((q) => {
          const sim = !!deu && q === item.quem
          const nao = deu === q && !sim
          return (
            <button
              key={q} type="button" tabIndex={ativo ? undefined : -1} disabled={!!deu} onClick={() => responde(q)}
              className={cn('flex min-h-12 items-center gap-2.5 rounded-2xl border-2 bg-card px-3 py-1.5 text-left text-[1.0625rem] leading-tight font-bold outline-none focus-visible:ring-3 focus-visible:ring-ring/60 lg:min-h-14 lg:text-lg',
                !deu ? 'hover:border-[#e0a800] hover:bg-[#fff6d6] dark:hover:bg-[#3a3216]' : sim ? 'border-[#2f7d46] bg-[#e5f4e6] dark:border-[#8cc98a] dark:bg-[#16351f]' : nao && 'border-[#b4532a] bg-[#fbe9e0] dark:border-[#f0a35e] dark:bg-[#40230f]')}
            >
              <span aria-hidden="true" className={cn('grid size-6 shrink-0 place-items-center rounded-md text-[#16233b]', COR[q])}>{sim ? <Check className="size-4.5" strokeWidth={3.5} /> : nao && <X className="size-4.5" strokeWidth={3.5} />}</span>
              <span data-ouve={deu ? undefined : ''} className="min-w-0">{nomes[q]}{(sim || nao) && <span className="sr-only">. {sim ? t('Resposta certa', 'Right answer') : t('Sua resposta', 'Your answer')}</span>}</span>
            </button>
          )
        })}
      </div>
      <div ref={aviso} tabIndex={-1} role="status" className="outline-none">
        {deu && (
          <p data-ouve="" className="sobe mt-3 max-w-3xl text-lg leading-snug">
            <b className="font-extrabold">{deu === item.quem ? t('Isso!', 'Yes!') : t('Quase!', 'Almost!')}</b> <Texto de={item.explica} />
            {feitas === n && <b className="font-extrabold"> {t(`Você acertou ${certas} de ${n}.`, `You got ${certas} of ${n} right.`)}</b>}
          </p>
        )}
      </div>
      {deu && <Button variant="outline" className="mt-3 h-11 px-4 text-base font-bold" tabIndex={ativo ? undefined : -1} onClick={segue}>{falta !== undefined ? <>{t('Jogar outra', 'Play another')}<ArrowRight aria-hidden="true" /></> : <><RotateCcw aria-hidden="true" />{t('Jogar de novo', 'Play again')}</>}</Button>}
    </div>
  )
}
