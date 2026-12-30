import { lazy, Suspense, useMemo } from 'react'
import { cn } from 'cn'
import { Aviso, Carregando, Falhou, Fonte, Foto, LinkPessoa, Selo2026 } from '@/componentes/basico'
import { fraseTela, Toque } from '@/componentes/Dobra'
import { CampoTexto } from '@/componentes/Filtro'
import { JaTomaram } from '@/componentes/Termo'
import { Folha, h2de3, Palco } from '@/componentes/Palco'
import { dataLonga, norm, partido, quantos } from '@/lib/formato'
import { rotulo, type Brasil } from '@/lib/gente'
import { campo, t } from '@/lib/idioma'
import { useDesce } from '@/lib/urls'
import type { Ministerio } from '@/lib/tipos'
import { Origem } from '@/paginas/brasil/Brasil'
import { buscaMin, depois, TabelaMinisterios, useMinisterios } from '@/paginas/brasil/Governo'
import { laje } from './iso'
import { eleitores, MINISTERIOS, planalto } from './modelos'
import { constituicao, DesenhoOuLista, Explica, Iso, Seta, useModo } from './pecas'

const MinistrosAntes4 = lazy(() => import('./MinistrosAntes4'))
const Mudancas4 = lazy(() => import('./Mudancas4'))
const Posses4 = lazy(() => import('./Posses4'))

/** "Quem manda no quê?": quem vota escolhe o presidente e o vice; o presidente escolhe quem comanda cada ministério. */
export default function Governo4({ d, hoje }: { d: Brasil; hoje: string }) {
  const { lista, erro } = d.governo
  if (erro) return <Folha><Falhou erro={erro} /></Folha>
  const jaTomaram = d.quando === 'futuro' && d.eleitos && !lista
  return (
    <>
      <Palco className="pt-3 pb-2 md:pt-4">
        <h2 className={cn(fraseTela, 'mb-4 max-w-4xl')}>
          {d.quando === 'passado' && d.termo ? t(`Quem governou o Brasil de ${rotulo(d.termo)}`, `Who governed Brazil in ${rotulo(d.termo)}`)
            : d.quando === 'futuro' ? t(`Quem vai governar o Brasil a partir de ${d.termo?.id}`, `Who will govern Brazil from ${d.termo?.id}`)
              : t('O presidente governa o Brasil. Os ministros ajudam, cada um em um assunto.', 'The president governs Brazil. The ministers help, each with one subject.')}{' '}
          {d.quando === 'agora' && <Fonte de={[constituicao('art. 76', 'o presidente governa, com a ajuda dos ministros', 'the president governs, with the help of the ministers')]} className="text-base font-normal tracking-normal text-palco-suave" />}
        </h2>
        <div className="grid items-center gap-x-3 gap-y-1 lg:grid-cols-[11.5rem_auto_1fr]">
          <div className="grid grid-cols-[120px_1fr] items-center gap-x-4 lg:block lg:text-center">
            <Iso svg={eleitores} caixa="-46 -14 92 73" className="sobe" />
            <div className="max-lg:flex max-lg:flex-wrap max-lg:items-center max-lg:gap-x-3">
              <p className="text-lg leading-tight font-extrabold">{t('Quem vota', 'Voters')}</p>
              <SetaVoto para="baixo" className="-ml-2 lg:hidden" />
            </div>
          </div>
          <SetaVoto className="max-lg:hidden" />
          <div className="grid items-center gap-x-6 lg:grid-cols-[17rem_1fr]">
            <Iso svg={planalto} caixa="-47 -26 128 105" className="sobe max-lg:hidden" style={{ animationDelay: '120ms' }} />
            {jaTomaram ? <div className="text-foreground"><JaTomaram hoje={hoje} /></div> : <ul className="grid min-h-48 grid-cols-2 gap-4">
              {(lista ?? []).map((p, i) => (
                <li key={p.nome} className="sobe group relative flex flex-col gap-x-4 gap-y-2 md:flex-row md:items-center letrona:md:flex-col letrona:md:items-start" style={{ animationDelay: `${200 + i * 80}ms` }}>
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
            </ul>}
        {d.quando !== 'futuro' && (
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
        {!d.passado && <Ministerios desde={d.termo?.inicio} />}
        {d.quando === 'passado' && d.termo && (
          <Suspense fallback={<Carregando />}>
            {!!d.mudancas?.length && <Mudancas4 l={d.mudancas} />}
            <MinistrosAntes4 mandato={d.termo.id} />
          </Suspense>
        )}
        {d.quando === 'futuro' && <Suspense fallback={<Carregando />}><Posses4 d={d} hoje={hoje} /></Suspense>}
        <Origem d={d} de="executivo" className="mt-5" />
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

function Ministerios({ desde }: { desde?: string }) {
  const { l, erro, q, setQ, atualizado, deQuando } = useMinisterios()
  const [modo, muda] = useModo()
  const todos = useMinisteriosAz()
  useDesce(!!todos)
  const achados = useMemo(() => new Set(l?.map((m) => m.id)), [l])
  if (erro) return <Falhou erro={erro} />
  return (
    <section id="os-ministros" aria-labelledby="ministerios">
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3">
        <div>
          <h2 id="ministerios" className={h2de3}>{t('Cada ministro cuida de um assunto', 'Each minister takes care of one subject')}</h2>
          <Toque className="mt-2">{t('Toque num assunto para ver quem comanda.', 'Tap a subject to see who heads it.')}</Toque>
        </div>
        <div className="flex flex-1 items-center gap-2 sm:justify-end">
          <CampoTexto className="min-w-0 sm:max-w-60" valor={q} muda={setQ} rotulo={modo === 'lista' ? buscaMin() : t('Buscar', 'Search')} />
          <DesenhoOuLista modo={modo} muda={muda} className="shrink-0" />
        </div>
      </div>
      {deQuando && desde && desde > deQuando && (
        <Aviso className="mt-3 max-w-3xl">
          <p>{t(`Um novo mandato de presidente começou em ${dataLonga(desde)}. Esta lista de ministros é do mandato anterior e está sendo atualizada: alguns ministros podem ter mudado.`, `A new presidential term began on ${dataLonga(desde)}. This list of ministers is from the previous term and is being updated: some ministers may have changed.`)}</p>
        </Aviso>
      )}
      {modo === 'lista' ? <div className="mt-3"><TabelaMinisterios l={l} q={q} atualizado={atualizado} /></div> : !todos ? <Carregando className="mt-6" /> : (
        <>
          <p role="status" className="sr-only">{q && quantos(achados.size, 'encontrado', 'encontrados', 'found', 'found')}</p>
          {achados.size === 0 && <p className="mt-6 text-muted-foreground">{t('Nada com esse nome.', 'Nothing with that name.')}</p>}
          <ul className="-mt-1 grid grid-cols-3 letrona:max-sm:grid-cols-2 md:mt-3 gap-x-1 gap-y-2 min-[30rem]:grid-cols-4 md:grid-cols-6 lg:grid-cols-8 xl:grid-cols-10">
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
    <Explica titulo={campo(m.ministerio, m.ministerio_en)} className="w-80" gatilho={
      <button type="button" className="bloco grid w-full justify-items-center rounded-lg pb-1 text-center outline-none focus-visible:ring-3 focus-visible:ring-ring">
        <span className="relative block w-full max-w-32">
          <svg aria-hidden="true" viewBox={VISTA} className="absolute inset-0 size-full"><ellipse cx="0" cy="29" rx="33" ry="15" className="bloco-sombra fill-foreground/15" /></svg>
          <span className="bloco-peca block"><Iso svg={svg} caixa={VISTA} /></span>
        </span>
        <span className="-mt-0.5 px-0.5 text-[0.8125rem] leading-tight font-bold text-balance hyphens-auto">{curto(m)}</span>
      </button>
    }>
        <p>{campo(m.oQueFaz, m.oQueFaz_en)}</p>
        <div className="mt-1.5 border-t pt-3">
          <p className="text-sm text-muted-foreground">{m.interino ? t('Quem comanda por enquanto', 'Acting head') : t('Quem comanda', 'Who heads it')}</p>
          <p lang="pt-BR" className="text-lg leading-tight font-extrabold">{m.nome || t('Cargo vago', 'Vacant')}</p>
          <p className="text-sm text-muted-foreground">{[partido(m.partido), m.desde && t(`desde ${dataLonga(m.desde)}`, `since ${dataLonga(m.desde)}`)].filter(Boolean).join(' · ')}</p>
          {m.nota && <Aviso className="mt-2 px-3 py-2"><p>{campo(m.nota, m.nota_en)}</p></Aviso>}
          <Fonte de={m.fonte} className="mt-2 block" />
        </div>
    </Explica>
  )
}
