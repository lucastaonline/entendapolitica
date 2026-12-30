import { useEffect, useId, useState } from 'react'
import { ArrowDown, Bookmark, PenLine } from 'lucide-react'
import { cn } from 'cn'
import { t } from '@/lib/idioma'
import type { De } from '../conteudo'
import { Texto } from '../Texto'
import { amarelo, claro } from './botoes'

type Tipo = 'SHA-256' | 'SHA-512'
type Lacre = { tipo: Tipo; valor: string }
const calcula = async (tipo: Tipo, texto: string) =>
  Array.from(new Uint8Array(await crypto.subtle.digest(tipo, new TextEncoder().encode(texto))), (b) => b.toString(16).padStart(2, '0')).join('')
/** Troca só a última letra: o vira a; as outras viram o. */
function trocaLetra(s: string) {
  const letras = [...s]
  for (let i = letras.length - 1; i >= 0; i--) {
    const c = letras[i]
    if (!/\p{L}/u.test(c)) continue
    const nova = c.toLowerCase() === 'o' ? 'a' : 'o'
    letras[i] = c === c.toLowerCase() ? nova : nova.toUpperCase()
    return letras.join('')
  }
  return s + 'a'
}

export default function LacreDigital({ s }: { s: De<'lacre-digital'> }) {
  const [texto, setTexto] = useState((s.inicial ?? '').replace(/\{\{|\}\}/g, ''))
  const [tipo, setTipo] = useState<Tipo>('SHA-256')
  const [agora, setAgora] = useState<Lacre>()
  const [antes, setAntes] = useState<Lacre>()
  const [guardado, setGuardado] = useState<Lacre>()
  const [semCripto, setSemCripto] = useState(false)
  const id = useId()
  useEffect(() => {
    let vale = true
    calcula(tipo, texto).then(
      (valor) => {
        if (!vale) return
        setAgora((a) => {
          if (a && a.valor !== valor) setAntes(a)
          return { tipo, valor }
        })
      },
      () => vale && setSemCripto(true),
    )
    return () => { vale = false }
  }, [tipo, texto])
  const compara = antes && antes.tipo === agora?.tipo ? antes : undefined
  const mudou = agora && compara ? [...agora.valor].filter((c, i) => c !== compara.valor[i]).length : 0
  if (semCripto) return <p role="alert" className="text-lg">{t('Este navegador não deixou calcular o lacre aqui: ele precisa de uma conexão segura (https).', 'This browser did not allow the seal to be computed here: it needs a secure connection (https).')}</p>
  return (
    <>
      <div className="mx-auto max-w-3xl">
        <label htmlFor={id} className="text-lg font-extrabold">{t('Escreva qualquer coisa', 'Write anything')}</label>
        <textarea id={id} value={texto} maxLength={300} rows={2} onChange={(e) => setTexto(e.target.value)} className="mt-2 block w-full rounded-t-md rounded-br-3xl rounded-bl-md border-0 bg-[#fdfdfb] p-4 text-xl leading-snug text-[#1b2b47] outline-none focus-visible:ring-4 focus-visible:ring-destaque" />
        <div className="mt-3 flex flex-wrap gap-3">
          <button type="button" className={amarelo} onClick={() => setTexto(trocaLetra(texto))}><PenLine aria-hidden="true" />{t('Trocar uma letra', 'Change one letter')}</button>
          <button type="button" className={claro} disabled={!agora} onClick={() => setGuardado(agora)}><Bookmark aria-hidden="true" />{t('Guardar este lacre', 'Save this seal')}</button>
        </div>
        <ArrowDown aria-hidden="true" strokeWidth={3} className="mx-auto my-3 size-9 text-destaque" />
        <div role="group" aria-label={t('Tipo de lacre (hash)', 'Type of seal (hash)')} className="flex flex-wrap gap-2">
          {(['SHA-256', 'SHA-512'] as const).map((x) => <button key={x} type="button" aria-pressed={x === tipo} onClick={() => setTipo(x)} className={cn('min-h-11 rounded-lg px-3.5 py-1.5 text-left leading-tight font-bold outline-none focus-visible:ring-3 focus-visible:ring-destaque focus-visible:ring-offset-2 focus-visible:ring-offset-palco', x === tipo ? 'bg-white text-[#1b2b47]' : 'bg-palco-2 hover:brightness-125')}>{x}{x === 'SHA-512' && t(' (o das listas do TSE)', ' (used in the TSE lists)')}</button>)}
        </div>
        <p className="mt-4 font-bold">{t('Lacre digital (hash) do texto:', 'Digital seal (hash) of the text:')}</p>
        {agora && <Selo l={agora} antes={compara?.valor} />}
        <p className="mt-2">{agora && (mudou ? t(`Em amarelo: os ${mudou} caracteres (de ${agora.valor.length}) que mudaram em relação ao lacre anterior.`, `In yellow: the ${mudou} characters (out of ${agora.valor.length}) that changed from the previous seal.`) : t(`Este lacre tem ${agora.valor.length} caracteres.`, `This seal has ${agora.valor.length} characters.`))}</p>
        {guardado && agora && (
          <div className="mt-5 border-t border-white/20 pt-4">
            <p className="font-bold">{t('Lacre guardado:', 'Saved seal:')}</p>
            <Selo l={guardado} />
          </div>
        )}
        <p role="status" className="mt-2 text-lg font-bold">
          {guardado && agora && (guardado.tipo !== agora.tipo
            ? t(`O lacre guardado é de outro tipo (${guardado.tipo}). Guarde um novo para comparar.`, `The saved seal is of another type (${guardado.tipo}). Save a new one to compare.`)
            : guardado.valor === agora.valor ? t('Igual ao lacre guardado: o texto é o mesmo.', 'Same as the saved seal: the text is the same.') : t('Diferente do lacre guardado: o texto mudou.', 'Different from the saved seal: the text changed.'))}
          {agora && <span className="sr-only"> {t(`O lacre começa com ${agora.valor.slice(0, 4)} e termina com ${agora.valor.slice(-4)}.`, `The seal starts with ${agora.valor.slice(0, 4)} and ends with ${agora.valor.slice(-4)}.`)}</span>}
        </p>
        {s.explica && <p className="mt-4 text-lg leading-snug"><Texto de={s.explica} /></p>}
      </div>
    </>
  )
}
function Selo({ l, antes }: { l: Lacre; antes?: string }) {
  const grupos = l.valor.match(/.{8}/g) ?? []
  return (
    <p translate="no" className="mt-1.5 flex flex-wrap gap-x-3 gap-y-1 rounded-xl bg-black/30 px-4 py-3 font-mono text-lg leading-snug">
      {grupos.map((g, i) => <span key={i}>{[...g].map((c, k) => (antes && antes[i * 8 + k] !== c ? <mark key={k} className="bg-destaque text-destaque-texto">{c}</mark> : c))}</span>)}
    </p>
  )
}