import { useEffect, useRef, useState } from 'react'
import { ArrowDown, Check, RotateCcw, X } from 'lucide-react'
import { cn } from 'cn'
import { Button } from '@/components/ui/button'
import { C, gente, PELE } from '@/diagramas/iso'
import { Iso } from '@/diagramas/pecas'
import { t } from '@/lib/idioma'
import { janela } from './andar'
import type { SlideQuiz } from './conteudo'
import type { PropsPasso } from './Parte'
import { Texto } from './Texto'
import { semMovimento } from '@/lib/leitura'

const BONECOS = [C.azul, C.madeira, C.lilas, C.agua].map((c, i) => gente(0, 0, 0, c, PELE[i], 2.2))
const LETRA = 'ABCDEF'
export function Quiz({ s: slide, k, e, enxuto, ativo = true, aoResponder }: PropsPasso) {
  const s = slide as SlideQuiz
  const [deu, setDeu] = useState<number>()
  const certa = Number(s.certa)
  const respostas = useRef<HTMLDivElement>(null)
  const aviso = useRef<HTMLDivElement>(null)
  const foca = useRef(false)
  useEffect(() => {
    if (!foca.current) return
    foca.current = false
    if (deu !== undefined) {
      aviso.current?.focus({ preventScroll: true })
      // na história, a resposta pode ficar abaixo da tela do celular: sobe só o que falta
      const falta = (aviso.current?.nextElementSibling?.getBoundingClientRect().bottom ?? 0) - janela().ate + 8
      if (enxuto && falta > 0) scrollBy({ top: falta, behavior: semMovimento() ? 'instant' : 'smooth' })
    } else respostas.current?.querySelector('button')?.focus({ preventScroll: true })
  }, [deu, enxuto])
  const muda = (v?: number) => {
    foca.current = true
    setDeu(v)
    aoResponder?.(v)
    if (v !== undefined) e.respondeu(k, v === certa)
  }
  return (
    <div className={enxuto ? undefined : 'rounded-3xl bg-muted p-4 sm:p-6 md:p-8'}>
      {!enxuto && <p className="flex items-center gap-3 font-bold"><span aria-hidden="true" className="pedra grid size-8 place-items-center text-base font-extrabold tabular-nums md:hidden">{k}</span>{t('Pergunta rápida', 'Quick question')}</p>}
      <h2 id={`titulo-${k}`} className={cn('max-w-3xl leading-tight font-extrabold tracking-tight text-balance', enxuto ? 'text-[1.375rem] max-[359px]:text-lg sm:text-2xl xl:text-3xl' : 'mt-2 text-2xl md:text-3xl')}><Texto de={s.pergunta} /></h2>
      <div ref={respostas} role="group" aria-label={t('Respostas', 'Answers')} className={cn('grid', enxuto ? 'mt-3 gap-2 max-[359px]:mt-2 max-[359px]:gap-1.5 lg:mt-4 lg:gap-2.5' : 'mt-5 gap-3 md:grid-cols-3')}>
        {s.opcoes.map((o, i) => {
          const sim = deu !== undefined && i === certa
          const nao = deu === i && !sim
          return (
            <button
              key={i} type="button" tabIndex={ativo ? undefined : -1} disabled={deu !== undefined} onClick={() => muda(i)}
              className={cn('flex items-center gap-3 rounded-2xl border-2 bg-card text-left leading-snug outline-none focus-visible:ring-3 focus-visible:ring-ring/60', enxuto ? 'px-3 py-1.5 text-[1.0625rem] max-[359px]:py-0.5 max-[359px]:text-[0.9375rem] lg:p-3 lg:text-lg' : 'p-3 text-lg md:flex-col md:px-4 md:text-center',
                deu === undefined ? 'hover:border-[#e0a800] hover:bg-[#fff6d6] dark:hover:bg-[#3a3216]' : sim ? 'border-[#2f7d46] bg-[#e5f4e6] dark:border-[#8cc98a] dark:bg-[#16351f]' : nao && 'border-[#b4532a] bg-[#fbe9e0] dark:border-[#f0a35e] dark:bg-[#40230f]')}
            >
              <span aria-hidden="true" className="relative shrink-0">
                <Iso svg={BONECOS[i % 4]} caixa="-15 -45 30 53" className={cn('w-9', enxuto ? 'max-[359px]:w-6' : 'md:w-12')} />
                <span className="absolute -right-3 -bottom-1 grid size-7 place-items-center rounded-full bg-primary text-sm font-extrabold text-primary-foreground">{sim ? <Check className="size-4.5" strokeWidth={3} /> : nao ? <X className="size-4.5" strokeWidth={3} /> : LETRA[i]}</span>
              </span>
              <span className={cn('min-w-0 pl-1.5', !enxuto && 'md:pl-0')}><span className="sr-only">{LETRA[i]}: </span><Texto de={o} />{(sim || nao) && <span className="sr-only">. {sim ? t('Resposta certa', 'Right answer') : t('Sua resposta', 'Your answer')}</span>}</span>
            </button>
          )
        })}
      </div>
      <div ref={aviso} tabIndex={-1} role="status" className="outline-none">
        {deu !== undefined && (
          <div className="sobe mt-5 max-w-3xl">
            <p className="text-xl font-extrabold">{deu === certa ? t('Isso mesmo!', 'That’s right!') : t(`Quase! A resposta certa é a ${LETRA[certa]}.`, `Almost! The right answer is ${LETRA[certa]}.`)}</p>
            {s.explica && <p className="mt-1 text-lg leading-snug"><Texto de={s.explica} /></p>}
          </div>
        )}
      </div>
      {deu !== undefined && (
        <div className="mt-4 flex flex-wrap gap-2">
          {!enxuto && <Button className="h-11 px-5 text-base font-bold" onClick={() => e.vai(k + 1)}>{t('Continuar', 'Continue')}<ArrowDown aria-hidden="true" /></Button>}
          <Button variant="outline" className="h-11 px-4 text-base" tabIndex={ativo ? undefined : -1} onClick={() => muda()}><RotateCcw aria-hidden="true" />{t('Tentar de novo', 'Try again')}</Button>
        </div>
      )}
    </div>
  )
}
