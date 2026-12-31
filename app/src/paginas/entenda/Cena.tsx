import { useEffect, useMemo, useRef, useState, useSyncExternalStore, type RefObject } from 'react'
import type { Montador, Palco3d } from '@/cena3d/palco3d'
import { CENAS_PARADAS } from '@/diagramas/entenda/historias'
import { laje } from '@/diagramas/iso'
import { Switch } from '@/components/ui/switch'
import { Iso } from '@/diagramas/pecas'
import { guarda, lembra } from '@/lib/contexto'
import { t } from '@/lib/idioma'
import { semMovimento, useLeitura } from '@/lib/leitura'

const CENAS: Record<string, () => Promise<{ monta: Montador }>> = { 1: () => import('@/cena3d/cenas/parte1'), 2: () => import('@/cena3d/cenas/parte2'), 3: () => import('@/cena3d/cenas/parte3'), 4: () => import('@/cena3d/cenas/parte4'), 5: () => import('@/cena3d/cenas/parte5'), 6: () => import('@/cena3d/cenas/parte6'), 7: () => import('@/cena3d/cenas/parte7'), 8: () => import('@/cena3d/cenas/parte8'), 9: () => import('@/cena3d/cenas/parte9'), 10: () => import('@/cena3d/cenas/parte10'), '10a': () => import('@/cena3d/cenas/parte10a') }

// A escolha da pessoa vale mais que o padrão; sem escolha, respeita "menos movimento" e "economia de dados".
const CHAVE = 'ep-animacao-3d'
const avisa = new Set<() => void>()
const calmo = () => semMovimento() || !!(navigator as { connection?: { saveData?: boolean } }).connection?.saveData
const ligada = () => { const v = lembra(CHAVE); return v ? v === 'sim' : !calmo() }
export function useAnimacao(): [boolean, (v: boolean) => void] {
  useLeitura()
  const v = useSyncExternalStore((f) => {
    const m = matchMedia('(prefers-reduced-motion: reduce)')
    avisa.add(f)
    m.addEventListener('change', f)
    return () => { avisa.delete(f); m.removeEventListener('change', f) }
  }, ligada)
  return [v, (n) => { guarda(CHAVE, n ? 'sim' : 'nao'); avisa.forEach((f) => f()) }]
}
// placa de vídeo de verdade: sem ela, os desenhos parados ficam melhores e mais leves
const forca = () => /^(forca|lento)$/.test(lembra('ep-3d-teste') ?? '')
function temPlaca() {
  try {
    const gl = document.createElement('canvas').getContext('webgl2', { failIfMajorPerformanceCaveat: !forca() })
    gl?.getExtension('WEBGL_lose_context')?.loseContext()
    return !!gl
  } catch {
    return false
  }
}

export function Cena({ parte, T, ouvintes, sinais, en, coberto }: { coberto: boolean; parte: string; T: RefObject<number>; ouvintes: RefObject<Set<(T: number) => void>>; sinais: Record<string, number>; en: boolean }) {
  const [quer, setQuer] = useAnimacao()
  const chao = useRef<HTMLDivElement>(null)
  const palco = useRef<Palco3d>(null)
  const [vivo, setVivo] = useState(false)
  const [caiu, setCaiu] = useState(false)
  const [pode, setPode] = useState(false)
  const [momento, setMomento] = useState(() => Math.round(T.current))
  const agora = useRef(sinais)
  useEffect(() => {
    agora.current = sinais
    palco.current?.vai(T.current, sinais)
  }, [sinais, T])
  useEffect(() => {
    const conjunto = ouvintes.current
    const f = (v: number) => { setMomento(Math.round(v)); palco.current?.vai(v) }
    conjunto.add(f)
    f(T.current)
    return () => void conjunto.delete(f)
  }, [ouvintes, T])

  useEffect(() => palco.current?.cobre(coberto), [coberto, vivo])
  useEffect(() => {
    if (quer || !CENAS[parte]) return
    const id = setTimeout(() => setPode(temPlaca()), 300)
    return () => clearTimeout(id)
  }, [quer, parte])

  useEffect(() => {
    const el = chao.current
    if (!quer || caiu || !el || !CENAS[parte]) return
    let vale = true
    let p: Palco3d | undefined
    const limpa: (() => void)[] = []
    const comeca = async () => {
      if (!vale || !temPlaca()) return
      setPode(true)
      try {
        const [{ criaPalco }, { monta }] = await Promise.all([import('@/cena3d/palco3d'), CENAS[parte]()])
        if (!vale) return
        const escuro = () => document.documentElement.classList.contains('dark')
        p = criaPalco(el, monta, { en, escuro: escuro(), forca: forca(), insiste: lembra('ep-3d-teste') === 'forca', T: T.current, sinais: agora.current, aoCair: () => { palco.current = null; setVivo(false); setCaiu(true) } })
        palco.current = p
        const cor = new MutationObserver(() => p?.tema(escuro()))
        cor.observe(document.documentElement, { attributeFilter: ['class'] })
        const visto = new IntersectionObserver(([x]) => p?.mostra(x.isIntersecting))
        visto.observe(el)
        limpa.push(() => cor.disconnect(), () => visto.disconnect())
        if (forca()) (window as { __cena?: Palco3d }).__cena = p
        setVivo(true)
      } catch {
        // a cena não veio (rede, placa): os desenhos parados continuam no lugar
        if (vale) setCaiu(true)
      }
    }
    // o texto aparece primeiro; o 3D chega quando a página sossega
    const espera = () => { const id = 'requestIdleCallback' in window ? requestIdleCallback(() => void comeca(), { timeout: 2500 }) : setTimeout(() => void comeca(), 400); limpa.push(() => ('cancelIdleCallback' in window ? cancelIdleCallback(id as number) : clearTimeout(id))) }
    if (document.readyState === 'complete') espera()
    else {
      addEventListener('load', espera, { once: true })
      limpa.push(() => removeEventListener('load', espera))
    }
    return () => {
      vale = false
      limpa.forEach((f) => f())
      p?.fim()
      palco.current = null
      setVivo(false)
    }
  }, [quer, caiu, parte, en, T])

  return (
    <div className="cena" data-3d={vivo ? 'sim' : 'nao'}>
      <div role="img" aria-label={t('Desenho que acompanha a história.', 'Drawing that follows the story.')} className="contents">
        <div ref={chao} className="tela" />
        {!vivo && <Parado parte={parte} i={momento} sinais={sinais} />}
      </div>
      {pode && !caiu && <label className="liga-animacao">{t('Animação', 'Animation')}<Switch checked={quer} onCheckedChange={setQuer} /></label>}
    </div>
  )
}

/** Os desenhos parados de cada momento: valem quando não há 3D e enquanto ele chega. */
function Parado({ parte, i, sinais }: { parte: string; i: number; sinais: Record<string, number> }) {
  const cenas = CENAS_PARADAS[parte]
  const c = cenas?.[Math.min(i, cenas.length - 1)]
  const svg = useMemo(() => c && laje() + c.svg(sinais), [c, sinais])
  return svg ? <Iso svg={svg} caixa={c.caixa} className="parado" /> : null
}
