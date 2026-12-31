import { useMemo, useState } from 'react'
import { cn } from 'cn'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Aviso, Carregando, Falhou } from '@/componentes/basico'
import { fraseTela, Toque } from '@/componentes/Dobra'
import { CampoTexto } from '@/componentes/Filtro'
import { dataLonga, norm, quantos } from '@/lib/formato'
import { campo, t } from '@/lib/idioma'
import { assunto, curtoPasta, deAte, nomePasta, quemChefiou, useMinistrosAntes, type PastaAntes } from '@/lib/ministrosAntes'
import { useDesce, useVer } from '@/lib/urls'
import { C, laje, predio, telhado } from './iso'
import { MINISTERIOS } from './modelos'
import { DesenhoOuLista, Iso, useModo } from './pecas'
import { BotaoSaiba, ministroNaoEEleito } from './Relacao'

export const VISTA = '-37 -34 74 82'
const predioNeutro = () => predio(9, 9, 22, 22, 20, C.branco) + telhado(9, 9, 20, 22, 22, 8, C.azul)
export const desenhoPasta = (p: PastaAntes) => (MINISTERIOS[assunto(p)]?.desenho ?? predioNeutro)()

/** Os ministérios de um mandato que já acabou: os mesmos blocos de hoje, um governo de cada vez. */
export default function MinistrosAntes4({ mandato }: { mandato: string }) {
  const { governos, fim, erro } = useMinistrosAntes(mandato)
  const [modo, muda] = useModo()
  const [q, setQ] = useState('')
  useDesce(!!governos)
  const acha = (p: PastaAntes) => norm([p.nome, p.nome_en, ...p.pessoas.flatMap((x) => [x.nome, x.conhecido])].join(' ')).includes(norm(q.trim()))
  if (erro?.message === '404') return <Aviso><p>{t('Este site ainda não tem a lista de ministros deste mandato.', 'This site does not have the list of ministers for this term yet.')}</p></Aviso>
  if (erro) return <Falhou erro={erro} />
  const n = governos?.reduce((s, g) => s + g.pastas.filter(acha).length, 0) ?? 0
  return (
    <section id="os-ministros" aria-labelledby="ministerios">
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3">
        <div>
          <h2 id="ministerios" className={fraseTela}>{t('O presidente escolheu os ministros. Cada um cuidava de um assunto.', 'The president chose the ministers. Each one took care of one subject.')}</h2>
          <BotaoSaiba s={ministroNaoEEleito()} className="mt-2" />
          <Toque className="mt-3">{t('Toque num assunto para ver quem chefiou e quando.', 'Tap a subject to see who headed it and when.')}</Toque>
        </div>
        <div className="flex flex-1 items-center gap-2 sm:basis-96 sm:justify-end">
          <CampoTexto className="min-w-0 sm:max-w-60" valor={q} muda={setQ} rotulo={modo === 'lista' ? t('Ministério ou nome', 'Ministry or name') : t('Buscar', 'Search')} />
          <DesenhoOuLista modo={modo} muda={muda} className="shrink-0" />
        </div>
      </div>
      <p role="status" className="sr-only">{q && quantos(n, 'encontrado', 'encontrados', 'found', 'found')}</p>
      {!governos ? <Carregando className="mt-6" /> : governos.length > 1 && (
        <Aviso className="mt-3 max-w-3xl"><p>
          {t(`O governo mudou em ${dataLonga(governos[1].inicio)}, quando ${governos[1].presidente} passou a exercer a Presidência. Por isso a lista tem duas partes.`, `The government changed on ${dataLonga(governos[1].inicio)}, when ${governos[1].presidente} became acting President. That is why the list has two parts.`)}
        </p></Aviso>
      )}
      {governos && n === 0 && <p className="mt-6 text-muted-foreground">{t('Nada com esse nome.', 'Nothing with that name.')}</p>}
      {governos?.map((g, i) => (
        <section key={g.inicio} aria-labelledby={`governo-${i}`} className="mt-6">
          <h3 id={`governo-${i}`} className="text-lg leading-tight font-extrabold">{t('Ministros de', 'Ministers of')} <span lang="pt-BR">{g.presidente}</span></h3>
          <p className="text-sm text-muted-foreground">{deAte(g, fim)} · {quantos(g.pastas.length, 'pasta', 'pastas', 'office', 'offices')}</p>
          {modo === 'lista' ? <Tabela g={i} pastas={g.pastas} acha={acha} /> : (
            <ul className="mt-2 grid grid-cols-3 gap-x-1 gap-y-2 min-[30rem]:grid-cols-4 md:grid-cols-6 lg:grid-cols-8 xl:grid-cols-10">
              {g.pastas.map((p, k) => (
                <li key={p.nome} className={cn('sobe transition-opacity', !acha(p) && 'opacity-20 max-md:hidden')} style={{ animationDelay: `${Math.min(k, 30) * 14}ms` }}><Bloco p={p} ver={`minh:${i}.${k}`} /></li>
              ))}
            </ul>
          )}
          {g.nota && <p className="mt-4 max-w-3xl text-sm text-muted-foreground">{campo(g.nota, g.nota_en)}</p>}
        </section>
      ))}
      <p className="mt-4 max-w-3xl text-sm text-muted-foreground">
        {t('Cada ministério tem as suas fontes (toque nele). Quando a fonte não traz ninguém à frente de uma pasta por mais de 15 dias, a janela que abre avisa.', 'Each ministry has its own sources (tap it). When the source shows no one heading an office for more than 15 days, the panel that opens says so.')}
      </p>
    </section>
  )
}

function Bloco({ p, ver }: { p: PastaAntes; ver: string }) {
  const { abre } = useVer()
  const svg = useMemo(() => laje() + desenhoPasta(p), [p])
  return (
    <button type="button" aria-haspopup="dialog" onClick={() => abre(ver)} aria-label={`${nomePasta(p)}: ${quemChefiou(p)}`} className="bloco grid w-full justify-items-center rounded-lg pb-1 text-center outline-none focus-visible:ring-3 focus-visible:ring-ring">
      <span className="relative block w-full max-w-32">
        <svg aria-hidden="true" viewBox={VISTA} className="absolute inset-0 size-full"><ellipse cx="0" cy="29" rx="33" ry="15" className="bloco-sombra fill-foreground/15" /></svg>
        <span className="bloco-peca block"><Iso svg={svg} caixa={VISTA} /></span>
      </span>
      <span className="-mt-0.5 line-clamp-3 px-0.5 text-[0.8125rem] leading-tight font-bold text-balance hyphens-auto">{curtoPasta(p)}</span>
    </button>
  )
}

function Tabela({ g, pastas, acha }: { g: number; pastas: PastaAntes[]; acha(p: PastaAntes): boolean }) {
  const { abre } = useVer()
  return (
    <Table aria-label={t('Ministros', 'Ministers')} className="mt-2">
      <TableHeader className="max-sm:sr-only"><TableRow><TableHead>{t('Ministério', 'Ministry')}</TableHead><TableHead>{t('Quem chefiou', 'Who headed it')}</TableHead></TableRow></TableHeader>
      <TableBody>
        {pastas.map((p, k) => acha(p) && (
          <TableRow key={p.nome} className="relative max-sm:grid max-sm:py-2">
            <TableCell className="text-[0.9375rem] whitespace-normal max-sm:py-0 sm:w-1/2">
              <button type="button" aria-haspopup="dialog" onClick={() => abre(`minh:${g}.${k}`)} className="linha-inteira text-left font-medium outline-none focus-visible:ring-3 focus-visible:ring-ring/60">{nomePasta(p)}</button>
            </TableCell>
            <TableCell className="py-3 whitespace-normal text-muted-foreground max-sm:py-0 max-sm:text-sm">{quemChefiou(p)}</TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  )
}
