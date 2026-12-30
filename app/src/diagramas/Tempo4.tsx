import type { ReactNode } from 'react'
import { cn } from 'cn'
import { data } from '@/lib/formato'
import { listaFontes } from '@/lib/gente'
import { cargo, frase, t } from '@/lib/idioma'
import { hoje, maiuscula } from '@/lib/formato'
import type { Perfil } from '@/lib/tipos'
import { C, gente } from './iso'
import { Explica, Iso } from './pecas'

const dia = (s: string) => Date.parse(s.slice(0, 10) + 'T12:00:00Z')

/** O tempo da pessoa nos cargos: cada mandato é um trecho da estrada, e a pessoa está parada no dia de hoje. */
export default function Tempo4({ p }: { p: Perfil }) {
  const m = p.mandato
  if (!m?.inicio) return null
  const agora = dia(hoje())
  const antes = (p.mandatosAnteriores ?? []).filter((x) => x.inicio && x.fim && dia(x.fim) > dia(x.inicio)).map((x) => ({ cargo: x.cargo, inicio: x.inicio!, fim: x.fim!, atual: false }))
  const trechos = [...antes, { cargo: p.cargo ?? '', inicio: m.inicio, fim: m.fim ?? '', atual: true }].sort((a, b) => dia(a.inicio) - dia(b.inicio))
  const comeco = dia(trechos[0].inicio)
  const fim = Math.max(m.fim ? dia(m.fim) : agora, ...antes.map((x) => dia(x.fim)))
  const x = (d: number) => Math.max(0, Math.min(100, (100 * (d - comeco)) / (fim - comeco)))
  const ondeHoje = x(agora)
  const noCargo = agora >= dia(m.inicio) && agora <= fim
  const anos = [...trechos.map((s) => ({ ano: s.inicio.slice(0, 4), em: x(dia(s.inicio)) })), ...(m.fim ? [{ ano: m.fim.slice(0, 4), em: 100 }] : [])]
  let visto = -99
  let vistoLargo = -99
  const marcas = anos.map((a) => {
    const pequeno = a.em - visto >= 11
    const grande = a.em - vistoLargo >= 5
    if (pequeno) visto = a.em
    if (grande) vistoLargo = a.em
    return { ...a, pequeno, grande }
  })
  const lado = (em: number) => ({ left: em + '%', transform: `translateX(${-em}%)` })
  return (
    <section aria-label={t('Tempo no cargo', 'Time in office')} className="relative h-24 w-full">
      {noCargo && (
        <div className="pointer-events-none absolute top-0 flex items-end gap-1 text-sm font-extrabold text-destaque" style={ondeHoje > 50 ? { right: `calc(${100 - ondeHoje}% - 13px)` } : { left: `calc(${ondeHoje}% - 13px)`, flexDirection: 'row-reverse' }}>
          <span className="pb-3">{t('hoje', 'today')}</span>
          <Iso caixa="-5 -16 10 20" svg={() => gente(0, 0, 0, C.ouro, '#fdf0c4')} className="sobe w-[26px]" />
        </div>
      )}
      {trechos.map((s) => {
        const a = x(dia(s.inicio))
        const b = s.fim ? x(dia(s.fim)) : 100
        const nome = maiuscula(cargo(s.cargo))
        const periodo = s.fim ? t(`de ${data(s.inicio)} a ${data(s.fim)}`, `from ${data(s.inicio)} to ${data(s.fim)}`) : t(`desde ${data(s.inicio)}`, `since ${data(s.inicio)}`)
        const nota = s.atual ? [m.como === 'suplente' ? t('Era suplente e assumiu a vaga.', 'Was an alternate and took over the seat.') : '', frase('obs', m.obs, m.obs_en)].filter(Boolean).join(' ') : ''
        const andou = s.atual ? Math.max(0, Math.min(100, (100 * (ondeHoje - a)) / (b - a || 1))) : 0
        return (
          <Explica
            key={s.inicio + s.cargo + s.atual}
            titulo={nome}
            fontes={s.atual || !p.executivo ? listaFontes(m.fonte) : listaFontes(p.fontes).filter((f) => /^Biografia/.test(f.titulo ?? ''))}
            gatilho={
              <button type="button" aria-label={`${nome}, ${periodo}`} className="group absolute top-[1.875rem] h-11 outline-none" style={{ left: a + '%', width: `max(5px, calc(${b - a}% - 3px))` }}>
                <span className={cn('trecho absolute inset-x-0 top-2 block h-4 overflow-hidden group-focus-visible:ring-3 group-focus-visible:ring-palco-texto', !s.atual && 'bg-assento-2 group-hover:bg-assento', s.atual && 'bg-palco-2 inset-ring-2 inset-ring-assento-2 group-hover:bg-assento-2')}>
                  {s.atual && <span className="block h-full bg-destaque" style={{ width: andou + '%' }} />}
                </span>
              </button>
            }
          >
            <p>{maiuscula(periodo)}.</p>
            {nota && <p>{nota}</p>}
          </Explica>
        )
      })}
      {marcas.map((a, i) => a.grande && (
        <Marca key={i} esconde={!a.pequeno} style={lado(a.em)}>{a.ano}</Marca>
      ))}
    </section>
  )
}
function Marca({ children, style, esconde }: { children: ReactNode; style: React.CSSProperties; esconde: boolean }) {
  return <span aria-hidden="true" className={cn('absolute top-[3.75rem] text-sm font-bold text-palco-suave tabular-nums', esconde && 'max-md:hidden')} style={style}>{children}</span>
}
