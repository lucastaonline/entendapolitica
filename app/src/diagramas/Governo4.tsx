import { useMemo } from 'react'
import { cn } from 'cn'
import { Aviso, Carregando, Falhou, Fonte, Foto, LinkPessoa, Selo2026 } from '@/componentes/basico'
import { CampoTexto } from '@/componentes/Filtro'
import { Folha, h2de3, Palco } from '@/componentes/Palco'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { dataLonga, norm, partido } from '@/lib/formato'
import type { Brasil } from '@/lib/gente'
import { campo, t } from '@/lib/idioma'
import type { Ministerio } from '@/lib/tipos'
import { Origem } from '@/paginas/brasil/Brasil'
import { buscaMin, depois, TabelaMinisterios, useMinisterios } from '@/paginas/brasil/Governo'
import { laje } from './iso'
import { eleitores, MINISTERIOS, planalto } from './modelos'
import { constituicao, DesenhoOuLista, Iso, Seta, useModo } from './pecas'

/** "Quem manda no quê?": quem vota escolhe o presidente e o vice; o presidente escolhe quem comanda cada ministério. */
export default function Governo4({ d }: { d: Brasil }) {
  const { lista, erro } = d.governo
  if (erro) return <Folha><Falhou erro={erro} /></Folha>
  return (
    <>
      <Palco className="pt-3 pb-2 md:pt-4">
        <h2 className="sr-only">{t('Quem escolhe quem', 'Who chooses whom')}</h2>
        <div className="grid items-center gap-x-3 gap-y-1 lg:grid-cols-[11.5rem_auto_1fr]">
          <div className="grid grid-cols-[7.5rem_1fr] items-center gap-x-4 lg:block lg:text-center">
            <Iso svg={eleitores} caixa="-46 -14 92 73" className="sobe" />
            <div className="max-lg:flex max-lg:flex-wrap max-lg:items-center max-lg:gap-x-3">
              <p className="text-lg leading-tight font-extrabold">{t('Quem vota', 'Voters')}</p>
              <SetaVoto para="baixo" className="-ml-2 lg:hidden" />
            </div>
          </div>
          <SetaVoto className="max-lg:hidden" />
          <div className="grid items-center gap-x-6 lg:grid-cols-[17rem_1fr]">
            <Iso svg={planalto} caixa="-47 -26 128 105" className="sobe max-lg:hidden" style={{ animationDelay: '120ms' }} />
            <ul className="grid min-h-48 grid-cols-2 gap-4">
              {(lista ?? []).map((p, i) => (
                <li key={p.nome} className="sobe group relative flex flex-col gap-x-4 gap-y-2 md:flex-row md:items-center" style={{ animationDelay: `${200 + i * 80}ms` }}>
                  <Foto p={p} className="aspect-[4/3] w-full max-w-44 rounded-xl bg-palco-2 text-palco-texto transition-[scale] duration-200 group-hover:scale-[1.03] md:aspect-square md:w-28" />
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-palco-suave">{p.cargo}</p>
                    <LinkPessoa p={p} className={cn('text-xl leading-tight font-extrabold focus-visible:ring-destaque', p.id && 'linha-inteira')} />
                    <p>{partido(p.partido)}</p>
                    <p className="text-sm text-palco-suave">{depois(p, d)}</p>
                    <Selo2026 p={p} className="mt-1 max-lg:hidden" />
                  </div>
                </li>
              ))}
            </ul>
        {!d.passado && (
          <div className="mt-1 max-sm:-ml-2 lg:col-start-2 lg:pl-5">
            <Seta
              para="baixo"
              verbo={t('O presidente escolhe quem comanda cada assunto', 'The president chooses who heads each subject')}
              titulo={t('Ministro não é eleito', 'Ministers are not elected')}
              fontes={[constituicao('art. 84, I', 'o presidente nomeia e exonera os ministros de Estado', 'the president appoints and dismisses the ministers')]}
            >
              <p>{t('O presidente escolhe os ministros e pode trocar quando quiser.', 'The president picks the ministers and may replace them at any time.')}</p>
            </Seta>
          </div>
        )}
          </div>
        </div>
      </Palco>
      <Folha className="pt-4 md:pt-5">
        {!d.passado && <Ministerios />}
        <Origem l={d.governo} className="mt-5" />
      </Folha>
    </>
  )
}

const SetaVoto = (p: { para?: 'baixo'; className?: string }) => (
  <Seta
    {...p}
    verbo={t('escolhe', 'choose')}
    titulo={t('Presidente e vice são eleitos juntos', 'President and vice are elected together')}
    fontes={[constituicao('art. 77', 'a eleição do presidente e do vice é simultânea', 'the president and vice are elected at the same time'), constituicao('art. 82', 'o mandato do presidente é de 4 anos', 'the president’s term is 4 years')]}
  >
    <p>{t('Um voto só vale para os dois. A escolha é feita de 4 em 4 anos.', 'One vote counts for both. The choice is made every 4 years.')}</p>
  </Seta>
)

const chave = (m: Ministerio) => m.id.replace(/^min-/, '')
const curto = (m: Ministerio) => {
  const n = MINISTERIOS[chave(m)]?.nome
  return n ? t(...n) : campo(m.ministerio, m.ministerio_en)
}

function Ministerios() {
  const { l, erro, q, setQ, total, atualizado } = useMinisterios()
  const [modo, muda] = useModo()
  const todos = useMinisteriosAz()
  const achados = useMemo(() => new Set(l?.map((m) => m.id)), [l])
  if (erro) return <Falhou erro={erro} />
  return (
    <section aria-labelledby="ministerios">
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3">
        <div>
          <h2 id="ministerios" className={h2de3}>{t('Cada ministro cuida de um assunto', 'Each minister takes care of one subject')}</h2>
          <p className="text-sm text-muted-foreground">{t(`${total ?? ''} blocos, de A a Z. Toque num para ver quem comanda.`, `${total ?? ''} blocks, A to Z. Tap one to see who heads it.`)}</p>
        </div>
        <div className="flex flex-1 items-center gap-2 sm:justify-end">
          <CampoTexto className="min-w-0 sm:max-w-60" valor={q} muda={setQ} rotulo={modo === 'lista' ? buscaMin() : t('Buscar', 'Search')} />
          <DesenhoOuLista modo={modo} muda={muda} className="shrink-0" />
        </div>
      </div>
      {modo === 'lista' ? <div className="mt-3"><TabelaMinisterios l={l} q={q} atualizado={atualizado} /></div> : !todos ? <Carregando className="mt-6" /> : (
        <>
          <p role="status" className="sr-only">{q && t(`${achados.size} encontrados`, `${achados.size} found`)}</p>
          {achados.size === 0 && <p className="mt-6 text-muted-foreground">{t('Nada com esse nome.', 'Nothing with that name.')}</p>}
          <ul className="-mt-1 grid grid-cols-3 md:mt-3 gap-x-1 gap-y-2 min-[30rem]:grid-cols-4 md:grid-cols-6 lg:grid-cols-8 xl:grid-cols-10">
            {todos.map((m, i) => (
              <li key={m.id} className={cn('sobe transition-opacity', !achados.has(m.id) && 'opacity-20 max-md:hidden')} style={{ animationDelay: `${Math.min(i, 30) * 14}ms` }}>
                <Bloco m={m} />
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  )
}
function useMinisteriosAz() {
  const { l } = useMinisterios()
  return useMemo(() => l?.slice().sort((a, b) => norm(curto(a)).localeCompare(norm(curto(b)))), [l])
}

const VISTA = '-37 -34 74 82'
function Bloco({ m }: { m: Ministerio }) {
  const desenho = MINISTERIOS[chave(m)]?.desenho
  const svg = useMemo(() => laje() + (desenho?.() ?? ''), [desenho])
  return (
    <Popover>
      <PopoverTrigger className="bloco grid w-full justify-items-center rounded-lg pb-1 text-center outline-none focus-visible:ring-3 focus-visible:ring-ring">
        <span className="relative block w-full max-w-32">
          <svg aria-hidden="true" viewBox={VISTA} className="absolute inset-0 size-full"><ellipse cx="0" cy="29" rx="33" ry="15" className="bloco-sombra fill-foreground/15" /></svg>
          <span className="bloco-peca block"><Iso svg={svg} caixa={VISTA} /></span>
        </span>
        <span className="-mt-0.5 px-0.5 text-[0.8125rem] leading-tight font-bold text-balance">{curto(m)}</span>
      </PopoverTrigger>
      <PopoverContent collisionPadding={12} sideOffset={6} aria-labelledby={'t-' + m.id} className="block w-80 max-w-[calc(100vw-1.5rem)] p-4 text-[0.9375rem] leading-snug">
        <p id={'t-' + m.id} className="text-base leading-tight font-extrabold">{campo(m.ministerio, m.ministerio_en)}</p>
        <p className="mt-1.5">{campo(m.oQueFaz, m.oQueFaz_en)}</p>
        <div className="mt-3 border-t pt-3">
          <p className="text-sm text-muted-foreground">{m.interino ? t('Quem comanda por enquanto', 'Acting head') : t('Quem comanda', 'Who heads it')}</p>
          <p lang="pt-BR" className="text-lg leading-tight font-extrabold">{m.nome || t('Cargo vago', 'Vacant')}</p>
          <p className="text-sm text-muted-foreground">{[partido(m.partido), m.desde && t(`desde ${dataLonga(m.desde)}`, `since ${dataLonga(m.desde)}`)].filter(Boolean).join(' · ')}</p>
          {m.nota && <Aviso className="mt-2 px-3 py-2"><p>{campo(m.nota, m.nota_en)}</p></Aviso>}
          <Fonte de={m.fonte} className="mt-2 block" />
        </div>
      </PopoverContent>
    </Popover>
  )
}
