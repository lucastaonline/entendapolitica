import { useState, type ReactNode } from 'react'
import { ChevronDown } from 'lucide-react'
import { cn } from 'cn'
import { Button } from '@/components/ui/button'
import { Aviso, Carregando, Falhou, Fonte, Ir } from '@/componentes/basico'
import { Pilula } from '@/componentes/Rotulo'
import { data, num, partido } from '@/lib/formato'
import { campo, idioma, t } from '@/lib/idioma'
import type { Perfil } from '@/lib/tipos'
import { url } from '@/lib/urls'
import {
  cargoLugar, cargoT, explicaResultado, foiEleito, fontesItem, lugarT, nivelDe, periodoT, resultadoT, type Historia, type Item, type MandatoT,
} from '@/lib/trajetoria'

const LONGA = 6
const votos = (n: number) => (n === 1 ? t('1 voto', '1 vote') : t(`${num(n)} votos`, `${num(n)} votes`))
const anoDe = (x: Item) => x.a ?? Number((x.i ?? x.m?.i ?? '').slice(0, 4))

/** O que se sabe do que foi feito em cada mandato antigo, ou por que o site não tem. */
function feito(x: Item, md: MandatoT, conta?: { prop: number; lei: number }): string {
  const m = md.m
  if (m) {
    const z = conta ?? m.fez
    if (!z) return ''
    const casa = m.casa === 'camara' ? t('na Câmara', 'in the Chamber of Deputies') : t('no Senado', 'in the Senate')
    const lei = z.lei ?? 0
    return z.prop
      ? t(`Apresentou ou assinou junto ${num(z.prop)} ${z.prop === 1 ? 'proposta' : 'propostas'} ${casa}; ${num(lei)} ${lei === 1 ? 'virou lei' : 'viraram lei'}.`, `Filed or co-signed ${num(z.prop)} ${z.prop === 1 ? 'bill' : 'bills'} ${casa}; ${num(lei)} became law.`)
      : t(`Não apresentou propostas ${casa} nesse período, segundo os dados abertos.`, `Did not file any bills ${casa} in this period, according to the open data.`)
  }
  if (md.hoje) return ''
  if (x.c === 'dep') return t('Este mandato não aparece na lista de quem exerceu o mandato na Câmara (por exemplo: quem foi eleito e não assumiu). Por isso o site não mostra o que foi proposto.', 'This term does not appear in the Chamber’s list of members (for example, someone who was elected and did not take office). So the site does not show what was proposed.')
  if (x.c === 'sen') return t('Este mandato não aparece nos dados do Senado ligados a esta pessoa. Por isso o site não mostra o que foi proposto.', 'This term does not appear in the Senate data linked to this person. So the site does not show what was proposed.')
  if (x.c === 'dest' || x.c === 'ddist')
    return t(`O site só tem os dados das Assembleias Legislativas do mandato de hoje. O que foi proposto nesse mandato fica no site oficial da ${x.c === 'ddist' ? 'Câmara Legislativa do DF' : 'Assembleia'}.`, 'The site only has state legislature data for the current term. What was proposed in this term is on the legislature’s official website.')
  if (x.c === 'ver') return t('O site só tem os dados das Câmaras Municipais do mandato de hoje. O que foi proposto nesse mandato fica no site oficial da Câmara Municipal.', 'The site only has city council data for the current term. What was proposed in this term is on the city council’s official website.')
  if (/^(pres|gov|pref)$/.test(x.c ?? ''))
    return t(`O site não reúne o que foi feito nos mandatos antigos de ${{ pres: 'presidente', gov: 'governador', pref: 'prefeito' }[x.c!]}. As leis assinadas ficam publicadas no Diário Oficial.`, `The site does not gather what was done in past terms as ${cargoT(x.c).toLowerCase()}. The laws that were signed are published in the Official Gazette.`)
  return ''
}

/** Uma faixa de anos: uma barra por mandato, na linha do nível (país, estado, cidade). Tocar abre aquele mandato. */
function Faixa({ h, g, sel, para }: { h: Historia; g?: string; sel?: MandatoT; para(md: MandatoT): string }) {
  const l = h.mandatos.filter((x) => x.i)
  if (l.length < 2) return null
  const hoje = new Date().getFullYear() + 1
  const ini = Math.min(...l.map((x) => Number(x.i.slice(0, 4))))
  const fimDe = (x: MandatoT) => Math.max(Number(x.i.slice(0, 4)) + 1, Math.min(hoje, x.f && !x.hoje ? Number(x.f.slice(0, 4)) + (x.f.slice(5, 7) > '06' ? 1 : 0) : hoje))
  const x100 = (a: number) => (100 * (a - ini)) / (hoje - ini)
  const niveis = ([['pais', t('País', 'Country')], ['estado', t('Estado', 'State')], ['cidade', t('Cidade', 'City')]] as const).filter(([n]) => l.some((x) => nivelDe(x.it) === n))
  const meio = Math.round((ini + hoje) / 2)
  return (
    <figure className="mt-5" aria-label={t('Os mandatos no tempo', 'The terms over time')}>
      <div className="space-y-1.5">
        {niveis.map(([n, nome]) => (
          <div key={n} className="grid grid-cols-[3.5rem_1fr] items-center gap-2 text-sm">
            <span className="text-muted-foreground">{nome}</span>
            <span className="relative block h-11 rounded-md bg-muted">
              {l.filter((x) => nivelDe(x.it) === n).map((x) => {
                const aqui = sel ? x === sel : x.hoje
                return (
                  <Ir
                    key={x.id} para={para(x)} aria-current={aqui || undefined} title={`${cargoLugar(x, g, h.arq)}, ${periodoT(x)}`}
                    aria-label={`${cargoLugar(x, g, h.arq)}, ${periodoT(x)}`}
                    className={cn(
                      'absolute inset-y-0.5 grid min-w-3 place-items-center overflow-hidden rounded-[5px] border-r-2 border-background px-1 text-xs font-semibold outline-none focus-visible:z-10 focus-visible:ring-3 focus-visible:ring-ring',
                      aqui ? 'bg-destaque text-destaque-texto' : 'bg-primary text-primary-foreground hover:brightness-125',
                    )}
                    style={{ left: `${x100(Number(x.i.slice(0, 4)))}%`, width: `${x100(fimDe(x)) - x100(Number(x.i.slice(0, 4)))}%` }}
                  >
                    <span aria-hidden="true" className="max-w-full truncate max-sm:hidden">{cargoT(x.c, g)}</span>
                  </Ir>
                )
              })}
            </span>
          </div>
        ))}
        <div aria-hidden="true" className="ml-16 flex justify-between text-xs text-muted-foreground tabular-nums"><span>{ini}</span>{meio > ini + 2 && <span>{meio}</span>}<span>{t('hoje', 'today')}</span></div>
      </div>
    </figure>
  )
}

function resumo(l: Item[], h: Historia, g?: string): string[] {
  const c = l.filter((x) => x.k === 'c')
  const e = c.filter(foiEleito)
  const f = g === 'F'
  const cargos = new Set(e.map((x) => x.c)).size
  const sup = h.mandatos.filter((x) => x.como === 'suplente').length
  const r: string[] = []
  if (c.length) {
    const desde = Math.min(...c.map((x) => x.a ?? 9999))
    const vezes = (n: number) => (n === 1 ? t('1 vez', 'once') : t(`${n} vezes`, `${n} times`))
    r.push(t(
      `Concorreu ${vezes(c.length)} desde ${desde}: ${e.length ? `${f ? 'eleita' : 'eleito'} ${vezes(e.length)}${cargos > 1 ? `, para ${cargos} cargos diferentes` : ''}` : `não foi ${f ? 'eleita' : 'eleito'}`}.`,
      `Ran ${vezes(c.length)} since ${desde}: ${e.length ? `elected ${vezes(e.length)}${cargos > 1 ? `, to ${cargos} different offices` : ''}` : 'was not elected'}.`,
    ))
  } else r.push(t('Não achamos candidaturas desta pessoa nos dados do TSE desde 1994.', 'We found no candidacies of this person in the TSE data since 1994.'))
  if (sup) r.push(t(`Assumiu ${sup === 1 ? '1 vez' : `${sup} vezes`} como suplente.`, `Took office ${sup === 1 ? 'once' : `${sup} times`} as an alternate.`))
  return r
}

const Dobra = ({ titulo, children }: { titulo: string; children: ReactNode }) => (
  <details className="group mt-6 border-y">
    <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-3 py-2 font-medium outline-none focus-visible:ring-3 focus-visible:ring-ring/50 [&::-webkit-details-marker]:hidden">
      {titulo}<ChevronDown aria-hidden="true" className="size-4 shrink-0 transition-transform group-open:rotate-180 motion-reduce:transition-none" />
    </summary>
    <div className="max-w-prose space-y-3 pb-4 text-muted-foreground">{children}</div>
  </details>
)
export { Dobra }

/** Cada eleição desde 1994 e cada mandato, do mais novo para o mais antigo. */
export function Trajetoria({ p, h, erro, sel, para, conta }: {
  p: Perfil; h?: Historia; erro?: Error; sel?: MandatoT; para(md: MandatoT): string; conta?(md: MandatoT): { prop: number; lei: number } | undefined
}) {
  const [f, setF] = useState('')
  const [n, setN] = useState(false)
  if (erro) return <Falhou erro={erro} />
  if (!h) return <Carregando linhas={4} />
  const g = p.genero
  const itens = [...h.itens].sort((a, b) => anoDe(b) - anoDe(a))
  if (!itens.length) return <p className="max-w-prose text-muted-foreground">{t('Não achamos candidaturas desta pessoa nos dados do TSE desde 1994.', 'We found no candidacies of this person in the TSE data since 1994.')}</p>
  const niveis = new Set(itens.map(nivelDe))
  const mandatoDe = (x: Item) => h.mandatos.find((m) => m.it === x)
  const mostra = itens.filter((x) => !f || (f === 'ganhou' ? foiEleito(x) || mandatoDe(x) : nivelDe(x) === f))
  const visiveis = n || mostra.length <= 12 ? mostra : mostra.slice(0, 10)
  const vistos = new Set<string>()
  const filtros: [string, string][] = [['', t('Tudo', 'Everything')]]
  if (niveis.size > 1)
    for (const [k, nome] of [['pais', t('No país', 'Country')], ['estado', t('No estado', 'State')], ['cidade', t('Na cidade', 'City')]] as [string, string][])
      if (niveis.has(k as 'pais')) filtros.push([k, nome])
  filtros.push(['ganhou', t('Só eleições ganhas e mandatos', 'Only elections won and terms')])
  const soCargos = itens.every((x) => x.k !== 'c')
  return (
    <div>
      <p className="max-w-prose text-lg font-semibold text-pretty">{soCargos ? '' : resumo(itens, h, g).join(' ')}</p>
      <p className="mt-1 max-w-prose text-muted-foreground">
        {soCargos
          ? t('Os cargos desta pessoa que o site consegue mostrar com segurança, com a fonte oficial.', 'The offices of this person that the site can show with certainty, with the official source.')
          : t('Todas as eleições desde 1994, segundo o TSE, e os mandatos.', 'Every election since 1994, according to the TSE, and the terms served.')}
        {h.mandatos.length > 1 && ' ' + t('“Ver este mandato” mostra o perfil só daquele período.', '“See this term” shows the profile for that period only.')}
      </p>
      {p.tipo === 'min' && (
        <p className="mt-1 max-w-prose text-muted-foreground">
          {t('A lista oficial dos ministros não traz o nome completo nem a data de nascimento, então o site não liga as eleições do TSE a esta pessoa (para não confundir com alguém de mesmo nome).', 'The official list of ministers does not include the full name or the date of birth, so the site does not link TSE elections to this person (to avoid mixing them up with someone who has the same name).')}
        </p>
      )}
      <Faixa h={h} g={g} sel={sel} para={para} />
      {itens.length > LONGA && (
        <div role="group" aria-label={t('Filtrar a linha do tempo', 'Filter the timeline')} className="mt-5 flex flex-wrap gap-1.5">
          {filtros.map(([k, nome]) => <Pilula key={k} ligada={f === k} clica={() => setF(k)}>{nome}</Pilula>)}
        </div>
      )}
      <ol className="mt-4 divide-y">
        {visiveis.map((x, i) => {
          const md = mandatoDe(x)
          const l = lugarT(x, h.arq)
          const aqui = md && (sel ? sel === md : md.hoje)
          const res = x.k === 'c' ? resultadoT(x, g) : ''
          let explica = x.k === 'c' && !vistos.has(x.r ?? '') ? explicaResultado(x, !!md) : undefined
          if (x.r) vistos.add(x.r)
          const fez = md ? feito(x, md, conta?.(md)) : ''
          const nota = fez && md?.m && !vistos.has('nota') && (vistos.add('nota'), t(' Propor muitas ou poucas propostas não quer dizer trabalhar mais ou menos: é só uma contagem.', ' Filing many or few bills does not mean working more or less: it is just a count.'))
          if (explica && x.m && x.r === 'sup' && x.m.como !== 'suplente') explica = undefined
          const ex = campo(x.ex, x.ex_en)
          const det = [
            x.p && t(`Partido na época: ${partido(x.p)}`, `Party at the time: ${partido(x.p)}`),
            x.v != null && votos(x.v) + (x.t === 2 ? t(' no 2º turno', ' in the runoff') : ''),
            x.v == null && x.ch?.v != null && t(`${votos(x.ch.v)} da chapa`, `${votos(x.ch.v)} for the ticket`),
            x.n && t(`Na urna: ${x.n}`, `On the ballot: ${x.n}`),
          ].filter(Boolean)
          return (
            <li key={i} className={cn('grid grid-cols-[3.25rem_1fr] gap-3 py-4', aqui && 'relative before:absolute before:inset-y-2 before:-left-3 before:w-1 before:rounded-full before:bg-destaque')}>
              <p className="font-semibold tabular-nums">{anoDe(x) || ''}</p>
              <div className="min-w-0">
                <h3 className="font-semibold">
                  {cargoT(x.k === 'stf' || x.k === 'min' ? x.k : x.c, g)}
                  {x.k === 'min' && (x.min || x.min_en) && <span lang={idioma.en && x.min_en ? undefined : 'pt-BR'}> · {campo(x.min, x.min_en)}</span>}
                  {l.txt && <span className="font-normal text-muted-foreground"> · {l.ibge ? <Ir para={url.cidade(l.ibge)} className="underline decoration-current/30 underline-offset-3 hover:decoration-current">{l.txt}</Ir> : l.txt}</span>}
                </h3>
                <p>
                  {[
                    res, x.s && t(`Eleição suplementar${x.dt ? ` em ${data(x.dt)}` : ''}`, `Special election${x.dt ? ` on ${data(x.dt)}` : ''}`),
                    x.k === 'a' && x.i && t(`Assumiu o cargo em ${data(x.i)}`, `Took office on ${data(x.i)}`), x.k === 'm' && t('Exerceu o mandato', 'Served the term'),
                    x.k === 'stf' && x.i && t(`Tomou posse em ${data(x.i)}`, `Took office on ${data(x.i)}`), x.k === 'min' && x.i && t(`No cargo desde ${data(x.i)}`, `In office since ${data(x.i)}`),
                    md?.m?.como === 'suplente' && x.r !== 'sup' && t('Assumiu como suplente', 'Took office as an alternate'),
                    x.po && !/^supl/.test(x.c ?? '') && t(`Toma posse em ${data(x.po)}`, `Takes office on ${data(x.po)}`), md?.hoje && t('no cargo hoje', 'in office today'), ex,
                  ].filter(Boolean).join(' · ')}
                </p>
                {x.k === 'stf' && <p className="text-sm">{t('Ministros do STF não são eleitos: o presidente da República indica e o Senado aprova.', 'Supreme Court justices are not elected: the President nominates and the Senate approves.')}</p>}
                {x.k === 'min' && <p className="text-sm">{t('Ministros não são eleitos: o presidente da República escolhe.', 'Ministers are not elected: the President chooses them.')}</p>}
                {!!det.length && <p className="text-sm text-muted-foreground">{det.join(' · ')}</p>}
                {explica && <p className="text-sm text-muted-foreground">{explica}</p>}
                {campo(x.txt, x.txt_en) && <p className="text-sm">{campo(x.txt, x.txt_en)}</p>}
                {md && !md.aprox && x.m && <p className="text-sm">{t('No mandato: ', 'In office: ')}{data(md.i)} {md.hoje || !md.f ? t('até hoje', 'to today') : `${t('a', 'to')} ${data(md.f)}`}</p>}
                {fez && <p className="mt-1 max-w-prose text-sm">{fez}{nota && <span className="text-muted-foreground">{nota}</span>}</p>}
                <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1">
                  {md && (aqui
                    ? h.mandatos.length > 1 && <span className="text-sm font-medium">{t('É o mandato que você está vendo.', 'This is the term you are viewing.')}</span>
                    : <Button asChild size="sm" variant="outline" className="pointer-coarse:h-11"><Ir para={para(md)}>{t('Ver este mandato', 'See this term')}<span className="sr-only"> ({cargoLugar(md, g, h.arq)}, {periodoT(md)})</span></Ir></Button>)}
                  <Fonte de={fontesItem(x, h.arq)} />
                </div>
              </div>
            </li>
          )
        })}
      </ol>
      {visiveis.length < mostra.length && <Button variant="outline" className="mt-3 pointer-coarse:h-11" onClick={() => setN(true)}>{t(`Mostrar os outros ${mostra.length - visiveis.length}`, `Show the other ${mostra.length - visiveis.length}`)}</Button>}
      {!!h.falta.length && (
        <Aviso className="mt-5">
          {t(
            `Pode faltar uma candidatura de ${h.falta.join(' e ')}: nesses anos, o TSE não guardou o CPF, o título nem a data de nascimento de parte dos candidatos, e há uma candidatura com o mesmo nome no mesmo estado. Não dá para saber se é a mesma pessoa.`,
            `A candidacy from ${h.falta.join(' and ')} may be missing: in those years, the TSE did not keep the CPF, voter ID or date of birth of some candidates, and there is a candidacy with the same name in the same state. There is no way to know if it is the same person.`,
          )}
        </Aviso>
      )}
      {!soCargos && (
        <Dobra titulo={t('Como montamos esta linha do tempo', 'How we built this timeline')}>
          <p>{t('Juntamos as candidaturas de cada eleição desde 1994 nos dados abertos do TSE. Para saber que é a mesma pessoa, usamos o CPF ou o número do título de eleitor e, quando eles não existem (1994 e 1996), o nome completo e a data de nascimento, exatos. Nunca só o nome: se houver dúvida, a candidatura fica de fora.', 'We put together the candidacies of every election since 1994 from the TSE open data. To know it is the same person, we use the CPF (Brazilian taxpayer number) or the voter ID number and, when they do not exist (1994 and 1996), the full name and the date of birth, exactly. Never the name alone: if there is any doubt, the candidacy is left out.')}</p>
          <p>{t('Os mandatos na Câmara e no Senado vêm dos dados abertos de cada Casa, que mostram também quem era suplente e assumiu. O que a pessoa propôs é contado pelos mesmos arquivos, de 1987 em diante na Câmara.', 'Terms in the Chamber of Deputies and the Senate come from each chamber’s open data, which also show alternates who took office. What the person proposed is counted from the same files, from 1987 onwards in the Chamber.')}</p>
          <p>{t('O resultado de cada candidatura é o dos dados abertos do TSE (a situação depois da totalização). Os votos são a soma da votação por município e zona dos mesmos dados abertos; nas eleições mais antigas, essa soma pode ser um pouco diferente do total divulgado na época.', 'The result of each candidacy is the one in the TSE open data (the status after the vote count). The votes are the sum of the votes by municipality and electoral zone in the same open data; in the oldest elections, this sum may differ slightly from the total announced at the time.')}</p>
        </Dobra>
      )}
    </div>
  )
}
