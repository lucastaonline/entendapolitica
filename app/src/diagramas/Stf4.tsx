import { useState } from 'react'
import { ComoStf, TrabalhoStf, Turmas } from '@/paginas/brasil/StfPartes'
import { useDesce } from '@/lib/urls'
import { cn } from 'cn'
import { Aviso, Carregando, Externo, Falhou, Fonte, Foto, Elo, LinkPessoa } from '@/componentes/basico'
import { Folha, h2de3, Palco } from '@/componentes/Palco'
import { useDados } from '@/lib/dados'
import { dataLonga, hoje, num } from '@/lib/formato'
import { listaFontes } from '@/lib/gente'
import { t } from '@/lib/idioma'
import type { MinistroStf, Stf, Vaga } from '@/lib/tipos'
import { CadeiraVazia, papel, placar, posse, TabelaStf } from '@/paginas/brasil/Stf'
import { Parada, Setas } from './Caminho'
import { cadeira, casaSenado, palacioPlanalto, stf } from './modelosPoderes'
import { constituicao, DesenhoOuLista, Iso, useModo } from './pecas'
import { Pilhas } from './Pilhas'

type Escolha = { m?: MinistroStf; v?: Vaga }
const chave = (e: Escolha) => e.m?.id ?? 'vaga-' + e.v!.de

/** "Como alguém chega ao STF?": o presidente indica, o Senado vota, a pessoa toma posse. Tocar num rosto mostra o caminho dela. */
export default function Stf4() {
  const { dado: d, erro } = useDados<Stf>('stf.json')
  const [qual, setQual] = useState('')
  const [modo, muda] = useModo()
  useDesce(!!d)
  if (erro) return <Folha><Falhou erro={erro} /></Folha>
  if (!d) return <><Palco className="h-[34rem]"><span /></Palco><Folha><Carregando linhas={8} /></Folha></>
  const todos: Escolha[] = [...d.ministros.map((m) => ({ m })), ...d.vagas.map((v) => ({ v }))]
  const e = todos.find((x) => chave(x) === qual) ?? todos[0]
  return (
    <>
      <Palco className="pt-3 pb-5 md:pt-4">
        <h2 className="text-lg font-extrabold md:text-xl">{t('Como alguém chega ao STF?', 'How does someone get to the Supreme Court?')}</h2>
        <p className="max-w-prose text-pretty">{t('O STF é o tribunal mais alto do Brasil. A principal tarefa dele é proteger a Constituição, a lei maior do país. Os ministros do STF não são eleitos.', 'The STF is Brazil’s highest court. Its main job is to protect the Constitution, the country’s highest law. Its justices are not elected.')} <Fonte de={[constituicao('art. 102', 'o que o STF faz: guardar a Constituição', 'what the STF does: guard the Constitution'), constituicao('art. 101', 'quem escolhe os ministros do STF', 'who chooses the justices')]} className="text-palco-suave" /></p>
        <p className="mt-1.5 text-sm text-palco-suave">{t(`São ${d.cadeiras ?? todos.length} cadeiras. Toque numa para ver o caminho da pessoa.`, `There are ${d.cadeiras ?? todos.length} seats. Tap one to see that person’s path.`)}</p>
        <ul id="stf-ministros" className="mt-2 grid scroll-mt-24 grid-cols-6 gap-1.5 md:grid-cols-11 md:gap-2">
          {todos.map((x) => (
            <li key={chave(x)}>
              <button type="button" aria-pressed={x === e} aria-label={x.m ? x.m.nome : t(`Cadeira vazia, era de ${x.v!.de}`, `Vacant seat, it was ${x.v!.de}’s`)} onClick={() => setQual(chave(x))} className="group w-full rounded-xl text-center outline-none">
                <span className={cn('block rounded-xl p-0.5 ring-2 ring-transparent transition-[box-shadow,translate] group-hover:-translate-y-0.5 group-focus-visible:ring-palco-texto group-aria-pressed:bg-destaque group-aria-pressed:ring-destaque')}>
                  {x.m ? <Foto p={x.m} className="aspect-square w-full rounded-[0.6rem] bg-palco-2 text-palco-texto" /> : <span className="grid aspect-square w-full place-items-center rounded-[0.6rem] border-2 border-dashed border-palco-suave bg-palco"><Iso svg={() => cadeira()} caixa="-20 -14 40 46" className="w-3/5" /></span>}
                </span>
                <span aria-hidden="true" className="mt-1 block text-[0.8125rem] leading-tight font-bold max-md:hidden">{x.m?.nome ?? t('Cadeira vazia', 'Vacant seat')}</span>
              </button>
            </li>
          ))}
        </ul>
        <div role="status" className="sr-only">{e.m ? t(`Caminho de ${e.m.nome}`, `${e.m.nome}’s path`) : t('Caminho da cadeira vazia', 'Path of the vacant seat')}</div>
        <Caminho key={chave(e)} e={e} d={d} />
      </Palco>
      <Folha>
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
          <div>
            <h2 className={h2de3}>{t('Até quando cada um pode ficar?', 'How long may each one stay?')}</h2>
            <p className="text-sm text-muted-foreground">{t('Até o dia em que faz 75 anos. Quem chega lá primeiro aparece antes.', 'Until the day they turn 75. Whoever gets there first comes first.')} <Fonte de={listaFontes(d.ministros[0]?.aposentadoria?.fontes).slice(0, 1)} /></p>
          </div>
          <DesenhoOuLista modo={modo} muda={muda} />
        </div>
        {modo === 'lista' ? <div className="mt-3"><TabelaStf d={d} /></div> : <Tempo d={d} />}
        {d.vagas.length > 0 && modo !== 'lista' && d.vagas.map((v) => <Aviso key={v.de} className="mt-5 max-w-3xl"><CadeiraVazia v={v} d={d} /></Aviso>)}
        <div className="mt-10 space-y-10">
          <ComoStf d={d} />
          <Turmas d={d} />
          <TrabalhoStf d={d} />
          <div className="max-w-3xl space-y-1 text-sm text-muted-foreground">
            <p>{t('As cadeiras estão na ordem oficial do STF. Quem indicou cada um é só um dado: o site não agrupa ninguém por isso.', 'The seats are in the STF’s official order. Who nominated each one is just a fact: the site does not group anyone by it.')} <Elo para="/entenda.html#parte-8">{t('Quem julga e quem fiscaliza', 'Who judges and who oversees')}</Elo></p>
            <Fonte de={d.fontes} atualizado={d.conferido} />
          </div>
        </div>
      </Folha>
    </>
  )
}

function Caminho({ e, d }: { e: Escolha; d: Stf }) {
  const i = e.v?.indicacoes[0]
  const s = e.m?.senado ?? i
  const pl = s?.plenario
  const min = s?.minimoSim ?? d.maioriaSenado ?? 41
  const nao = pl?.resultado === 'rejeitada'
  const partes = pl ? ([['Sim', pl.sim], ['Não', pl.nao], ['Abstenção', pl.abstencao ?? 0]] as const).filter((x) => x[1]).map(([cat, n]) => ({ cat, n })) : []
  const indicacao = {
    titulo: t('O presidente indica', 'The president nominates'), verbo: t('indica', 'nominates'),
    fontes: [constituicao('art. 101', 'quem pode ser ministro do STF e quem escolhe', 'who can be a justice and who chooses')],
    txt: t('Escolhe uma pessoa brasileira de nascimento, com mais de 35 e menos de 70 anos, que saiba muito de Direito e tenha boa reputação.', 'Chooses a person who is Brazilian by birth, older than 35 and younger than 70, with deep legal knowledge and a good reputation.'),
  }
  const aprovacao = {
    titulo: t('O Senado precisa aprovar', 'The Senate must approve'), verbo: nao ? t('não aprovou', 'did not approve') : pl ? t('aprovou', 'approved') : t('vota', 'votes'),
    fontes: [constituicao('art. 52, III', 'o Senado aprova, por voto secreto, os ministros do STF', 'the Senate approves justices by secret ballot'), ...listaFontes(s?.fontes)],
    txt: t(`São precisos pelo menos ${num(min)} votos “Sim”: mais da metade dos 81 senadores.`, `At least ${num(min)} “Yes” votes are needed: more than half of the 81 senators.`),
  }
  return (
    <div className="mt-3 grid items-end gap-x-2 [--suave-aqui:var(--palco-suave)] gap-y-1 border-t border-white/15 pt-3 md:mt-4 md:grid-cols-[minmax(0,1fr)_auto_minmax(0,1.6fr)_auto_minmax(0,1fr)]">
      <Parada desenho={palacioPlanalto} titulo={t('Quem indicou', 'Who nominated')}>
        <p lang="pt-BR" className="text-lg leading-tight font-extrabold">{e.m?.indicacao?.presidente ?? t('Presidência da República', 'The Presidency')}</p>
        <p className="text-sm text-palco-suave">{e.m?.indicacao ? <>{dataLonga(e.m.indicacao.data)}{e.m.indicacao.vaga?.nome && <span className="block">{t(`para a cadeira que era de ${e.m.indicacao.vaga.nome}`, `for the seat that was ${e.m.indicacao.vaga.nome}’s`)}</span>}</> : i ? t(`indicou ${i.nome}`, `nominated ${i.nome}`) : t('ainda não indicou ninguém', 'has not nominated anyone yet')}</p>
      </Parada>
      <Setas {...indicacao} className="mb-20" />
      <Parada
        desenho={casaSenado} titulo={t('Senado', 'Senate')}
        torres={partes.length > 0 && <Pilhas partes={partes} total={81} minimo={min} largura="w-[3.9rem] md:w-[4.6rem]" className="flex-nowrap gap-x-1.5 letrona:max-sm:flex-wrap" />}
      >
        {s?.ccj?.sim != null && (
          <p className="mb-1.5 text-sm text-palco-suave">{t(`Antes, em ${dataLonga(s.ccj.data)}, uma comissão (a CCJ) ouviu a pessoa em público e votou em segredo: `, `Before that, on ${dataLonga(s.ccj.data)}, a committee (the CCJ) heard the nominee in public and voted by secret ballot: `)}<b className="text-palco-texto">{placar({ ...s.ccj, nao: s.ccj.unanimidade && !s.ccj.nao ? undefined : s.ccj.nao })}</b>{s.ccj.unanimidade && t(', sem nenhum voto contra', ', with no votes against')}.</p>
        )}
        {pl ? (
          <>
            <p className="text-lg leading-tight font-extrabold">{nao ? t('Não aprovou', 'Did not approve') : t('Aprovou', 'Approved')} <span className="text-sm font-normal text-palco-suave">{t('em', 'on')} {dataLonga(pl.data)}</span></p>
            <p className="text-sm text-palco-suave">{t(`Cada cubo é um voto. A placa amarela marca os ${num(min)} “Sim” precisos. O voto é secreto: não se sabe como cada senador votou.`, `Each cube is one vote. The yellow plate marks the ${num(min)} “Yes” needed. The ballot is secret: nobody knows how each senator voted.`)} {s?.url && <Externo href={s.url}>{t('Ver no Senado', 'See at the Senate')}</Externo>}</p>
          </>
        ) : <p className="text-sm text-palco-suave">{t('Ainda não votou.', 'Has not voted yet.')}</p>}
      </Parada>
      <Setas {...aprovacao} className="mb-20" />
      {e.m ? (
        <Parada desenho={stf} titulo={t('Tomou posse no STF', 'Took office')}>
          <div className="group relative flex items-center gap-2.5 md:justify-center">
            <Foto p={e.m} className="size-12 rounded-lg bg-palco-2 text-palco-texto max-md:hidden" />
            <div className="text-left">
              <LinkPessoa p={e.m} className="linha-inteira text-lg leading-tight font-extrabold underline decoration-current/40 underline-offset-3 focus-visible:ring-destaque" />
              <p className="text-sm text-palco-suave">{dataLonga(posse(e.m))}{papel(e.m, d) && <span className="block">{papel(e.m, d)}</span>}</p>
            </div>
          </div>
        </Parada>
      ) : (
        <Parada desenho={cadeira} vazio titulo="STF">
          <p className="text-lg leading-tight font-extrabold">{t('Cadeira vazia', 'Vacant seat')}</p>
          <p className="text-sm text-palco-suave">{t(`era de ${e.v!.de}`, `it was ${e.v!.de}’s`)}</p>
        </Parada>
      )}
    </div>
  )
}
const ano = (s: string) => Number(s.slice(0, 4)) + (Number(s.slice(5, 7)) - 1) / 12 + Number(s.slice(8, 10)) / 366
/** Uma estrada por pessoa: a parte cheia já passou, a clara ainda falta, e a linha "hoje" corta todas. */
function Tempo({ d }: { d: Stf }) {
  const l = d.ministros.filter((m) => m.aposentadoria && posse(m)).sort((a, b) => a.aposentadoria!.data.localeCompare(b.aposentadoria!.data))
  const de = Math.floor(Math.min(...l.map((m) => ano(posse(m)))) / 5) * 5
  const ate = Math.ceil(Math.max(...l.map((m) => ano(m.aposentadoria!.data))) / 5) * 5
  const x = (a: number) => (100 * (a - de)) / (ate - de)
  const h = x(ano(hoje()))
  const marcos = Array.from({ length: (ate - de) / 5 + 1 }, (_, i) => de + i * 5)
  const trilho = 'md:ml-[13.5rem]'
  return (
    <div className="relative mt-5 pt-7">
      <div aria-hidden="true" className={cn('pointer-events-none absolute inset-y-0 right-0 left-0', trilho)}>
        {marcos.map((a) => <span key={a} className="absolute top-7 bottom-6 w-px bg-border" style={{ left: x(a) + '%' }} />)}
        {marcos.filter((_, i) => i % 2 === 0).map((a) => <span key={'a' + a} className="absolute bottom-0 -translate-x-1/2 text-sm text-muted-foreground tabular-nums first-of-type:translate-x-0" style={{ left: `clamp(1rem, ${x(a)}%, calc(100% - 1rem))` }}>{a}</span>)}
        <span className="absolute top-6 bottom-6 z-10 w-0.5 -translate-x-1/2 bg-foreground" style={{ left: h + '%' }} />
        <span className="absolute top-0 z-10 -translate-x-1/2 rounded-md bg-foreground px-1.5 text-sm font-bold text-background" style={{ left: h + '%' }}>{t('hoje', 'today')}</span>
      </div>
      <ul className="pb-7">
        {l.map((m, i) => {
          const [a, b] = [x(ano(posse(m))), x(ano(m.aposentadoria!.data))]
          return (
            <li key={m.id} className="group relative py-1.5 md:grid md:h-12 md:grid-cols-[12.5rem_1fr] md:items-center md:gap-4 md:py-0">
              <div className="flex items-center gap-2.5">
                <Foto p={m} className="size-9 shrink-0 rounded-lg" />
                <LinkPessoa p={m} className="linha-inteira relative z-20 bg-background leading-tight font-bold after:rounded-lg group-hover:underline" />
                <span className="relative ml-auto rounded bg-background/85 px-1 text-sm text-muted-foreground tabular-nums md:hidden">{t('até', 'until')} {m.aposentadoria!.data.slice(0, 4)}</span>
              </div>
              <div className="relative h-7 max-md:mt-0.5">
                <span aria-hidden="true" className="trecho-claro absolute top-1.5 h-3.5 overflow-hidden" style={{ left: a + '%', width: b - a + '%' }}><span className="cresce block h-full bg-primary" style={{ width: (100 * (h - a)) / (b - a) + '%', animationDelay: i * 40 + 'ms' }} /></span>
                <span aria-hidden="true" className="absolute top-1 bg-background/85 px-1 text-sm leading-5 font-bold tabular-nums max-md:hidden" style={b > 90 ? { right: 100 - b + 0.6 + '%', background: 'none' } : { left: b + 0.4 + '%' }}>{m.aposentadoria!.data.slice(0, 4)}</span>
                <span className="sr-only">{t(`No STF desde ${dataLonga(posse(m))}; pode ficar até ${dataLonga(m.aposentadoria!.data)}.`, `At the Supreme Court since ${dataLonga(posse(m))}; may stay until ${dataLonga(m.aposentadoria!.data)}.`)}</span>
              </div>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
