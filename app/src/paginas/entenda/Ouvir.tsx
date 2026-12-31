import { useCallback, useEffect, useRef, useState } from 'react'
import { Square, Volume2 } from 'lucide-react'
import { cn } from 'cn'
import { Button } from '@/components/ui/button'
import { t } from '@/lib/idioma'

const tem = () => 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window
const voz = (en: boolean) => {
  const l = speechSynthesis.getVoices().filter((v) => v.lang.toLowerCase().replace('_', '-').startsWith(en ? 'en' : 'pt'))
  return l.find((v) => /^(pt-BR|en-US)$/i.test(v.lang.replace('_', '-')) && v.localService) ?? l.find((v) => /^(pt-BR|en-US)$/i.test(v.lang.replace('_', '-'))) ?? l[0]
}

/** Lê em voz alta as frases curtas do passo, a partir da que está na tela, com a voz do próprio aparelho. Nunca começa sozinho. */
export function Ouvir({ falas: frases, doJogo, de = 0, en, aoFalar, enxuto, className }: { enxuto?: boolean; falas: string[]; /** No jogo, o texto muda a cada resposta: vale o que está na tela. */ doJogo?(): string[]; de?: number; en: boolean; aoFalar(i: number, inicio: boolean): void; className?: string }) {
  const [lendo, setLendo] = useState(false)
  const [semVoz, setSemVoz] = useState(false)
  const vez = useRef(0)
  const para = useCallback(() => {
    vez.current++
    speechSynthesis.cancel()
    setLendo(false)
  }, [])
  useEffect(() => {
    if (!tem()) return
    speechSynthesis.getVoices()
    return () => { vez.current++; speechSynthesis.cancel() }
  }, [])
  if (!tem()) return null
  const comeca = () => {
    const minha = ++vez.current
    speechSynthesis.cancel()
    setSemVoz(false)
    setLendo(true)
    const v = voz(en)
    const doMomento = doJogo?.() ?? []
    const falas = doMomento.length ? doMomento : frases
    const diz = (i: number) => {
      if (vez.current !== minha) return
      if (i >= falas.length) return setLendo(false)
      const u = new SpeechSynthesisUtterance(falas[i])
      u.lang = en ? 'en-US' : 'pt-BR'
      if (v) u.voice = v
      u.rate = 0.92
      u.onstart = () => vez.current === minha && aoFalar(i, i === de)
      u.onend = () => diz(i + 1)
      u.onerror = () => { if (vez.current === minha) { setLendo(false); setSemVoz(true) } }
      speechSynthesis.speak(u)
    }
    diz(de)
  }
  const nome = lendo ? t('Parar', 'Stop') : t('Ouvir', 'Listen')
  return (
    <>
      <Button variant="ghost" className={cn('px-2.5', className)} aria-pressed={lendo} aria-label={lendo ? t('Parar de ouvir', 'Stop listening') : t('Ouvir este passo', 'Listen to this step')} onClick={lendo ? para : comeca}>
        {lendo ? <Square aria-hidden="true" fill="currentColor" /> : <Volume2 aria-hidden="true" className="size-5" />}{!enxuto && nome}
      </Button>
      <p role="status" className={semVoz ? 'fixed inset-x-4 top-16 z-40 mx-auto w-fit rounded-lg bg-destaque px-4 py-2.5 font-bold text-destaque-texto' : 'sr-only'}>{semVoz && t('Este aparelho não tem uma voz para ler o texto.', 'This device has no voice to read the text.')}</p>
    </>
  )
}
