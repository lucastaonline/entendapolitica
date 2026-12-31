import { Fragment, type ReactNode } from 'react'
import { useLocation } from 'react-router'
import { cn } from 'cn'
import { Externo, Fonte, Ir } from '@/componentes/basico'
import { Dobra, fraseGrande, SaberMais } from '@/componentes/Dobra'
import { Fatos } from '@/componentes/Gaveta'
import { Folha } from '@/componentes/Palco'
import { Pilhas } from '@/diagramas/Pilhas'
import { fatosStf } from '@/lib/fatos'
import { data, dataLonga, num } from '@/lib/formato'
import { listaFontes } from '@/lib/gente'
import { t } from '@/lib/idioma'
import { todasAsFontes } from '@/lib/pessoa'
import { useHistoria } from '@/lib/trajetoria'
import { url, useMonta, useRolaAte } from '@/lib/urls'
import type { Fontes, MinistroStf, Perfil, Stf as TStf } from '@/lib/tipos'
import { Mandatos } from './Pessoa'
import { ListaFontes, Topo } from './Topo'
import { Trajetoria } from './Trajetoria'

type Votos = { sim?: number; nao?: number; abstencao?: number | null; unanimidade?: boolean }
const n = (k: number, um: string, varios: string) => `${num(k)} ${k === 1 ? um : varios}`
function placar(p: Votos, ccj?: boolean) {
  const l = [n(p.sim ?? 0, t('voto sim', 'vote in favor'), t('votos sim', 'votes in favor'))]
  if (p.nao != null && !(ccj && p.unanimidade && !p.nao)) l.push(n(p.nao, t('não', 'against'), t('não', 'against')))
  if (p.abstencao) l.push(n(p.abstencao, t('abstenção', 'abstention'), t('abstenções', 'abstentions')))
  return l.length > 1 ? l.slice(0, -1).join(', ') + t(' e ', ' and ') + l.at(-1) : l[0]
}

/** Indicação, sabatina, votação, nomeação e posse: cada passo com a data, o documento e a fonte. */
function Caminho({ m, d }: { m: MinistroStf; d: TStf }) {
  const f = m.genero === 'F'
  const i = m.indicacao
  const s = m.senado
  const pl = s?.plenario
  const c = s?.ccj
  const no = m.nomeacao
  const po = typeof m.posse === 'string' ? { data: m.posse, fontes: undefined } : m.posse
  const min = s?.minimoSim ?? d.maioriaSenado ?? 41
  const nao = pl?.resultado === 'rejeitada'
  const vaga = i?.vaga?.nome && t(`a vaga de ${i.vaga.nome}, que ${i.vaga.motivo === 'falecimento' ? 'morreu' : 'se aposentou'}`, `the seat of ${i.vaga.nome}, who ${i.vaga.motivo === 'falecimento' ? 'died' : 'retired'}`)
  const Doc = ({ a, b }: { a?: string; b?: string }) => (a ? <p className="text-sm text-muted-foreground">{t('Documento:', 'Document:')} <span lang="pt-BR">{a}{b && ` (${b})`}</span></p> : null)
  const passos: { nome: string; dia?: string; fontes?: Fontes; txt: ReactNode }[] = []
  if (i) passos.push({
    nome: t('Indicação', 'Nomination'), dia: i.data, fontes: i.fontes,
    txt: <><p>{t(`${i.presidenteGenero === 'F' ? 'A' : 'O'} presidente da República ${i.presidente} mandou ao Senado o nome de ${m.nome}${vaga ? `, para ${vaga}` : ''}.`, `President ${i.presidente} sent the name of ${m.nome} to the Senate${vaga ? `, for ${vaga}` : ''}.`)}</p><Doc a={i.mensagem} b={i.dou} /></>,
  })
  if (c?.sim != null) passos.push({
    nome: t('Sabatina na CCJ do Senado', 'Senate committee hearing (CCJ)'), dia: c.data, fontes: s!.fontes,
    txt: <p>{t(`A Comissão de Constituição, Justiça e Cidadania (CCJ) ouviu ${f ? 'a indicada' : 'o indicado'} em público e aprovou o nome em votação secreta${c.unanimidade ? ', sem nenhum voto contra' : ''}: ${placar(c, true)}.`, `The Constitution, Justice and Citizenship Committee (CCJ) questioned the nominee in public and approved the name by secret ballot${c.unanimidade ? ', with no votes against' : ''}: ${placar(c, true)}.`)}</p>,
  })
  if (pl?.sim != null) passos.push({
    nome: t('Votação no Plenário do Senado', 'Vote in the full Senate'), dia: pl.data, fontes: s!.fontes,
    txt: (
      <>
        <div className="my-3 max-w-sm"><Pilhas partes={([['Sim', pl.sim], ['Não', pl.nao], ['Abstenção', pl.abstencao ?? 0]] as const).filter((x) => x[1]).map(([cat, n]) => ({ cat, n }))} total={81} minimo={min} largura="w-[4.6rem]" className="gap-x-3" /></div>
        <p>{nao ? t('Rejeitada', 'Rejected') : t('Aprovada', 'Approved')}{t(' em votação secreta: ', ' by secret ballot: ')}{placar(pl)}{pl.total ? t(` (${num(pl.total)} votos ao todo)`, ` (${num(pl.total)} votes in all)`) : ''}.</p>
        <p className="text-muted-foreground">{t(`Eram precisos pelo menos ${min} votos sim (mais da metade dos 81 senadores). Como o voto é secreto, não se sabe como cada senador votou.`, `At least ${min} votes in favor were needed (more than half of the 81 senators). Since the ballot is secret, how each senator voted is not known.`)}</p>
        {s!.materia && <p className="text-sm text-muted-foreground">{t('No Senado:', 'In the Senate:')} <span lang="pt-BR">{s!.materia}</span>{s!.url && <> · <Externo href={s!.url}>{t('ver a tramitação', 'see the official record')}</Externo></>}</p>}
      </>
    ),
  })
  if (no?.data) passos.push({
    nome: t('Nomeação', 'Appointment'), dia: no.data, fontes: no.fontes,
    txt: <><p>{t(`Saiu o decreto de nomeação${no.douData ? `, publicado no Diário Oficial da União em ${data(no.douData)}` : ''}${no.aPartirDe ? `, valendo a partir de ${data(no.aPartirDe)}` : ''}.`, `The appointment decree was issued${no.douData ? ` and published in the Official Gazette on ${data(no.douData)}` : ''}${no.aPartirDe ? `, effective ${data(no.aPartirDe)}` : ''}.`)}</p><Doc a={no.decreto} b={no.dou} /></>,
  })
  if (po?.data) passos.push({ nome: t('Posse no STF', 'Swearing-in at the STF'), dia: po.data, fontes: po.fontes, txt: <p>{t(`Tomou posse como ${f ? 'ministra' : 'ministro'} do STF.`, 'Took office as a justice of the STF.')}</p> })
  return (
      <ol>
        {passos.map((x, k) => (
          <li key={x.nome} className="relative grid grid-cols-[2.25rem_minmax(0,1fr)] gap-x-4 pb-7 last:pb-0">
            {k < passos.length - 1 && <span aria-hidden="true" className="absolute top-9 bottom-0 left-[1.0625rem] w-0.5 bg-border" />}
            <span aria-hidden="true" className="flex size-9 items-center justify-center rounded-full bg-destaque font-extrabold text-destaque-texto">{k + 1}</span>
            <div className="max-w-prose space-y-1">
              <h3 className="pt-1 text-base leading-snug font-bold">{x.nome} <span className="block text-sm font-normal text-muted-foreground">{dataLonga(x.dia)}</span></h3>
              {x.txt}
              <Fonte de={x.fontes} />
            </div>
          </li>
        ))}
      </ol>
  )
}

/** O caminho em uma linha: quem escolheu, quem aprovou, quando entrou. O resto está na dobra. */
function Curto({ m }: { m: MinistroStf }) {
  const pl = m.senado?.plenario
  const posse = typeof m.posse === 'string' ? m.posse : m.posse?.data
  const passos = [
    m.indicacao?.presidente && { nome: t(`${m.indicacao.presidente} indicou`, `${m.indicacao.presidente} nominated`), dia: m.indicacao.data },
    pl?.sim != null && { nome: pl.resultado === 'rejeitada' ? t(`O Senado rejeitou: ${num(pl.sim)} a ${num(pl.nao ?? 0)}`, `The Senate rejected: ${num(pl.sim)} to ${num(pl.nao ?? 0)}`) : t(`O Senado aprovou: ${num(pl.sim)} a ${num(pl.nao ?? 0)}`, `The Senate approved: ${num(pl.sim)} to ${num(pl.nao ?? 0)}`), dia: pl.data },
    posse && { nome: t('Entrou no STF', 'Joined the STF'), dia: posse },
  ].filter((x) => !!x)
  return (
    <ol className="mt-6 grid gap-3 md:grid-cols-3 md:gap-5">
      {passos.map((x, i) => (
        <li key={x.nome} className="relative flex items-center gap-3">
          <span aria-hidden="true" className="grid size-11 shrink-0 place-items-center rounded-full bg-destaque text-xl font-extrabold text-destaque-texto">{i + 1}</span>
          <span className="min-w-0"><span className="block text-lg leading-tight font-extrabold text-balance">{x.nome}</span>{x.dia && <span className="block text-muted-foreground">{dataLonga(x.dia)}</span>}</span>
        </li>
      ))}
    </ol>
  )
}

export default function Stf({ p, d }: { p: Perfil; d: TStf }) {
  const m = p as unknown as MinistroStf
  const f = m.genero === 'F'
  const alvo = useLocation().hash.slice(1)
  useRolaAte(/^(como-chegou|fontes|onde-ver|trajetoria|historico)$/.test(alvo) ? alvo.replace('historico', 'trajetoria') : undefined)
  const { h, erro } = useHistoria(p)
  const monta = useMonta()
  const papel = m.papel === 'presidente' ? t('Preside o STF', 'President of the STF') : m.papel === 'vice' ? t('Vice-presidente do STF', 'Vice President of the STF') : ''
  const l = m.links ?? {}
  const onde = [
    [l.gabinete, t('Página do gabinete no STF', 'The justice’s office page at the STF'), t('Quem trabalha no gabinete e como pedir uma audiência.', 'Who works in the office and how to request a meeting.')],
    [l.pasta, t(`Pasta ${f ? 'da ministra' : 'do ministro'} na Biblioteca do STF`, 'The justice’s file at the STF Library'), t('Datas, documentos, discursos, livros e artigos.', 'Dates, documents, speeches, books and articles.')],
    [l.curriculo, t('Currículo e biografia (Biblioteca do STF)', 'Résumé and biography (STF Library)'), t('Os currículos oficiais, inclusive o que foi mandado ao Senado.', 'The official résumés, including the one sent to the Senate.')],
    [d.links?.corteAberta, t('Painéis estatísticos do STF (Corte Aberta)', 'STF statistics dashboards (Corte Aberta)'), t('Decisões e processos de cada gabinete, com filtros. Funciona aberto no navegador.', 'Decisions and cases of each justice’s office, with filters. Works in the browser.')],
  ].filter((x) => x[0]) as [string, string, string][]
  return (
    <>
      <Topo p={p} tempo={false} sub={[f ? t('Ministra do STF', 'STF justice') : t('Ministro do STF', 'STF justice'), m.turma && t(`${m.turma}ª Turma`, `Panel ${m.turma}`)].filter(Boolean).join(' · ')} chips={[papel, m.decano && t(f ? 'Decana: há mais tempo no STF' : 'Decano: há mais tempo no STF', 'Dean: longest-serving justice')]}>{h && <Mandatos h={h} p={p} />}</Topo>
      <Folha className="text-[0.9375rem]">
        <p className={cn(fraseGrande, 'max-w-4xl')}>{t(`O trabalho ${f ? 'de uma ministra' : 'de um ministro'} do STF é julgar se as leis e os atos do governo respeitam a Constituição.`, 'An STF justice’s job is to decide whether laws and government acts follow the Constitution.')}</p>
        <p className="mt-2 max-w-prose text-lg leading-snug">{t('A Constituição é a lei maior do país. Os ministros do STF não são eleitos.', 'The Constitution is the country’s highest law. STF justices are not elected.')}</p>
        <Curto m={m} />
        <p className="mt-2"><Fonte de={[...listaFontes(m.indicacao?.fontes), ...listaFontes(m.senado?.fontes), ...(typeof m.posse === 'string' ? [] : listaFontes(m.posse?.fontes))]} /></p>
        <SaberMais>
          <Dobra id="como-chegou" titulo={t(`Como ${f ? 'ela' : 'ele'} chegou ao STF`, `How ${f ? 'she' : 'he'} got to the STF`)} dica={t('O passo a passo, com cada documento.', 'Step by step, with each document.')}><Caminho m={m} d={d} /></Dobra>
          <Dobra titulo={t('Quem é', 'Who they are')} dica={t('Idade, tempo no STF e quando pode ficar até.', 'Age, time at the STF and when they must leave.')}><Fatos lista={fatosStf(m, d)} className="max-w-3xl" /></Dobra>
          <Dobra titulo={t(`O que faz ${f ? 'uma ministra' : 'um ministro'} do STF?`, 'What does a justice of the STF do?')}>
            <p className="max-w-prose text-base">{t('Os ministros do STF julgam se as leis e os atos do governo respeitam a Constituição, a lei maior do país. Também julgam alguns casos que a Constituição manda direto para o STF. Eles não são eleitos.', 'STF justices decide whether laws and government acts follow the Constitution, the country’s highest law. They also decide some cases that the Constitution sends straight to the STF. They are not elected.')}</p>
            <p className="mt-2 flex flex-wrap items-center gap-x-5 text-sm">
              <Ir para={url.entenda + '#parte-8'} className="min-h-11 content-center font-semibold underline underline-offset-3 md:min-h-8">{t('Entenda quem julga e quem fiscaliza', 'Learn who judges and who oversees')}</Ir>
              <Fonte de={d.regras?.fontes} />
            </p>
          </Dobra>
          <Dobra id="trajetoria" aberta={alvo === 'historico'} titulo={t('A história na política', 'Political history')} dica={t('Os cargos e as eleições, com a fonte.', 'Offices and elections, with the source.')}>
            <Trajetoria p={p} h={h} erro={erro} sel={h?.atual} para={(x) => monta(url.pessoa(p.id) + (x.hoje || x.futuro ? '' : '&mandato=' + encodeURIComponent(x.id)))} />
          </Dobra>
          <Dobra id="onde-ver" titulo={t('Onde ver mais', 'Where to find more')} dica={t('Os links oficiais e o que este site não tem.', 'The official links and what this site does not have.')}>
          <dl className="max-w-3xl divide-y">
            {onde.map(([u, nome, txt]) => <Fragment key={u}><div className="py-2.5"><dt><Externo href={u} className="font-semibold">{nome}</Externo></dt><dd className="text-sm text-muted-foreground">{txt}</dd></div></Fragment>)}
          </dl>
          <div className="mt-4 max-w-prose space-y-3">
            <p>{t('Duas coisas não estão neste site, do mesmo jeito para todos os ministros:', 'Two things are not on this site, in the same way for every justice:')}</p>
            <ul className="list-disc space-y-2 pl-5">
              <li>{t('Os números do gabinete (decisões e processos): o STF publica esses números nos painéis do Corte Aberta, que só funcionam abertos no navegador, sem um arquivo de dados com endereço fixo que este site consiga ler e conferir.', 'The office’s numbers (decisions and cases): the STF publishes them on its Corte Aberta dashboards, which only work in a browser, with no data file at a fixed address that this site could read and check.')}</li>
              <li>{t('Um resumo da carreira antes do STF: o STF publica a biografia em texto só de alguns ministros, e os currículos de cada um estão em documentos diferentes. Para tratar todos do mesmo jeito, o site não resume a carreira de ninguém e mostra o link dos currículos oficiais.', 'A summary of the career before the STF: the STF publishes a biography in text only for some justices, and each one’s résumés are in different documents. To treat everyone the same way, the site does not summarize anyone’s career and links to the official résumés instead.')}</li>
            </ul>
            <p>{t('Contar decisões não mostra se elas são boas ou ruins: os casos são muito diferentes uns dos outros.', 'Counting decisions does not show whether they are good or bad: cases are very different from one another.')}</p>
          </div>
          </Dobra>
          <Dobra id="fontes" titulo={t('Todas as fontes desta página', 'All the sources on this page')} dica={t('De onde vem cada informação.', 'Where each piece of information comes from.')}>
            <ListaFontes l={todasAsFontes([m, m.papel && d.presidencia.fontes, d.fonteTurmas, d.regras?.fontes])} />
            <p className="mt-3 text-sm text-muted-foreground">{t(`Conferido no site do STF e nos dados abertos do Senado em ${data(d.conferido)}.`, `Checked on the STF website and in the Senate’s open data on ${data(d.conferido)}.`)}</p>
            {p.fotoCredito && <p className="text-sm text-muted-foreground">{t('Foto:', 'Photo:')} <span lang="pt-BR">{p.fotoCredito}</span></p>}
          </Dobra>
        </SaberMais>
      </Folha>
    </>
  )
}
