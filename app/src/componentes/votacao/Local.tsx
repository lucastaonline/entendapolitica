import { useEffect, useMemo, useRef } from 'react'
import { useLocation, useSearchParams } from 'react-router'
import { DialogTitle } from '@/components/ui/dialog'
import { Abas } from '@/componentes/Abas'
import { Carregando, Externo, Falhou, Fonte } from '@/componentes/basico'
import { Colunas, Contagem } from '@/diagramas/Votacao4'
import { useDados } from '@/lib/dados'
import { dataLonga, num } from '@/lib/formato'
import { campo, oficial, t } from '@/lib/idioma'
import { motivo } from '@/lib/motivos'
import type { VotacoesCidade } from '@/lib/tipos'
import { tipoLocal } from '@/lib/tipoProposta'
import { catVoto, fontesNominal, type Cat } from '@/lib/votos'
import { itensAbas, Longo, NotaVoto, porNome, porPartido, porVoto, SemVotacao, useAbas } from './Ficha'
import { placarLocal } from './ListaLocal'
import { corDe, Quem, useQuem, type Eleitor } from './Quem'

/** Uma votação da Assembleia (estado.html?uf=) ou da Câmara Municipal (cidade.html?ibge=), na mesma janela das do Congresso. */
export default function Local({ id }: { id: string }) {
  const { pathname } = useLocation()
  const [q] = useSearchParams()
  const cidade = pathname === '/cidade.html'
  const lugar = q.get(cidade ? 'ibge' : 'uf')
  const { dado: d, erro } = useDados<VotacoesCidade>(lugar && `votacoes/${cidade ? 'camaras' : 'assembleias'}/${cidade ? lugar : lugar.toUpperCase()}.json`)
  const v = d?.votacoes.find((x) => x.id === id)
  const f = useQuem()
  const { aba, mostra, alvo } = useAbas()
  const raiz = useRef<HTMLDivElement>(null)
  useEffect(() => { raiz.current?.closest('[role=dialog]')?.scrollTo(0, 0) }, [])

  const gente = useMemo<Eleitor[]>(() => {
    if (!d || !v) return []
    return porNome(
      Object.entries(v.votos).flatMap(([bruto, quem]) => {
        const voto = catVoto(bruto)
        const m = voto === 'Outro' ? motivo(bruto) : undefined
        return (quem ?? []).filter((i) => d.pessoas[i]).map((i): Eleitor => {
          const [pid, nome, partido, foto] = d.pessoas[i]
          return { id: pid, nome, partido: partido ?? undefined, foto: foto ?? undefined, voto, curto: m?.curto, longo: m?.longo }
        })
      }),
    )
  }, [d, v])
  const noPlenario = useMemo(() => porVoto(gente), [gente])
  const partidos = useMemo(() => porPartido(gente), [gente])

  const naoAchou = !lugar || (d && !v) || erro?.message === '404'
  if (!d || !v)
    return (
      <div ref={raiz} className="p-4 pt-6 sm:p-8">
        <DialogTitle className="mb-4 pr-12 text-2xl font-extrabold">{naoAchou || erro ? t('Não encontramos essa votação', 'We did not find this vote') : t('Carregando a votação', 'Loading the vote')}</DialogTitle>
        {naoAchou ? <SemVotacao /> : erro ? <Falhou erro={erro} /> : <Carregando />}
      </div>
    )

  const placar = placarLocal(v)
  const tipo = tipoLocal(v.proposta ?? undefined, v.ementa || v.descricao || undefined, cidade ? 'municipal' : 'estadual')
  const motivos = new Map<string, number>()
  for (const p of gente) if (p.longo) motivos.set(p.longo, (motivos.get(p.longo) ?? 0) + 1)
  const listados = gente.filter((p) => p.voto !== 'Outro').length
  const cargo = cidade ? t('vereador', 'city councilor') : d.uf === 'DF' ? t('deputado distrital', 'district deputy') : t('deputado estadual', 'state deputy')
  const casa = campo(d.nome, d.nome_en) || d.casa
  const escolhe = (x: Cat) => {
    const nova = f.voto === x ? '' : x
    f.escolhe({ voto: nova, partido: '' })
    mostra('pessoas', !!nova)
  }
  return (
    <div ref={raiz} className="px-4 pb-10 sm:px-8">
      <header className="min-h-26 pt-6 pr-11 sm:min-h-0 sm:pt-8 sm:pr-22">
        <p className="text-sm text-muted-foreground">{casa}. {t(`Votação no Plenário em ${dataLonga(v.data)}.`, `Vote in the full house on ${dataLonga(v.data)}.`)}</p>
        <DialogTitle className="mt-1 text-2xl leading-tight font-extrabold">
          {v.proposta ? <span lang="pt-BR">{v.proposta}</span> : t('Votação no Plenário', 'Vote in the full house')}: <span className="font-extrabold">{v.resultado ? oficial('resultado', v.resultado).toLowerCase() : t('resultado não informado', 'result not reported')}</span>
        </DialogTitle>
      </header>
      {[[v.ementa, t('Texto oficial (ementa)', 'Official summary (ementa, in Portuguese)')], [v.descricao, t('Descrição oficial', 'Official description (in Portuguese)')]].map(
        ([x, o]) => x && <p key={o} className="mt-3 max-w-prose leading-relaxed"><Longo txt={x} /><span className="mt-0.5 block text-sm text-muted-foreground">{o}</span></p>,
      )}
      {tipo && <p className="mt-3 max-w-prose leading-relaxed">{v.proposta && <><span lang="pt-BR">{v.proposta}</span> {t('é', 'is')} </>}{v.proposta ? tipo.nome : tipo.nome[0].toUpperCase() + tipo.nome.slice(1)}. {tipo.oque} <Fonte de={tipo.fontes} /></p>}
      <p className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-sm">
        <Externo href={v.url}>{t('Ver esta votação no site oficial', 'See this vote on the official website')}</Externo>
        {v.urlProposta && <Externo href={v.urlProposta}>{t('Ver a proposta', 'See the proposal')}</Externo>}
      </p>

      <Contagem placar={placar} total={Math.max(placar.total, d.pessoas.length)} pessoas={noPlenario} cor={corDe} cat={f.voto} escolhe={escolhe}>
        {!v.placar ? (
          <p>{t(`A ${d.casa} não publica o placar junto com esta votação: os números são a conta dos votos de quem está na Casa hoje.`, `${d.casa} does not publish the count with this vote: the numbers are the tally of the votes of those serving today.`)}</p>
        ) : placar.total > listados ? (
          <p>{t(`O placar oficial tem ${num(placar.total)} votos. Os pontos e a lista mostram ${num(listados)}: os de quem está na Casa hoje (quem já saiu não tem página no site).`, `The official count has ${num(placar.total)} votes. The dots and the list show ${num(listados)}: those of the people serving today (those who have left have no page on this site).`)}</p>
        ) : null}
        {motivos.size > 0 && <p>{t('Em “Outro”: ', 'In “Other”: ')}{[...motivos].map(([x, n]) => `${x[0].toLowerCase() + x.slice(1)} (${num(n)})`).join('; ')}.</p>}
        <p>{t('A Casa não informa, junto com o voto, quantos “Sim” eram precisos.', 'The house does not report, along with the vote, how many “Yes” were needed.')}</p>
        {/veto/i.test((v.proposta ?? '') + ' ' + (v.descricao ?? '')) && <p>{t('Em votações de veto, o que quer dizer o “Sim” muda de Casa para Casa.', 'In votes on vetoes, what “Yes” means changes from house to house.')}</p>}
      </Contagem>

      <div ref={alvo} className="mt-8 scroll-mt-4">
        <h3 className="mb-1 text-lg font-extrabold">{t('Quem votou o quê?', 'Who voted for what?')}</h3>
        <Abas itens={itensAbas()} atual={aba} muda={mostra} rotulo={t('Ver os votos', 'See the votes')} ids={{ pessoas: 'votos-pessoas', partidos: 'votos-partidos' }}>
          {aba === 'pessoas' ? (
            <Quem gente={gente} f={f} intro={t(`Cada ${cargo} que está na Casa hoje, com o voto ou o motivo de não ter votado. Toque numa pessoa para ver quem é.`, `Each ${cargo} serving today, with their vote or the reason they did not vote. Tap a person to see who they are.`)} />
          ) : (
            <Colunas partidos={partidos} a={2} toca={(s) => { f.escolhe({ partido: s, voto: '' }); mostra('pessoas', true) }}>
              <p className="mt-4 max-w-prose text-sm text-muted-foreground">
                {t('O partido é o de hoje. A Casa não publica o que cada partido pediu nestas votações: aqui aparece só como as pessoas de cada um votaram.', 'The party is today’s. The house does not publish what each party asked for in these votes: here you only see how the people in each one voted.')}
              </p>
            </Colunas>
          )}
        </Abas>
      </div>

      <div className="mt-8 max-w-prose space-y-2 border-t pt-4 text-sm text-muted-foreground">
        <NotaVoto obstrucao={!!placar['Obstrução']} />
        <p><b className="font-semibold text-foreground">{t('O que entra', 'What is included')}:</b> {campo(d.escopo, d.escopo_en)}</p>
        <p><Fonte de={[...d.fontes, ...fontesNominal]} atualizado={d.atualizado} /></p>
      </div>
    </div>
  )
}
