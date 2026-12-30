import { useEffect, useMemo, useRef } from 'react'
import { useLocation, useSearchParams } from 'react-router'
import { DialogTitle } from '@/components/ui/dialog'
import { Abas } from '@/componentes/Abas'
import { Carregando, Externo, Falhou, Fonte } from '@/componentes/basico'
import { Dobra, linkPontilhado, SaberMais } from '@/componentes/Dobra'
import { Explica } from '@/diagramas/pecas'
import { Colunas, Plenario, Torres } from '@/diagramas/Votacao4'
import { useDados } from '@/lib/dados'
import { dataLonga, num } from '@/lib/formato'
import { fraseLocal, semObs } from '@/lib/fraseVoto'
import { campo, oficial, t } from '@/lib/idioma'
import { motivo } from '@/lib/motivos'
import type { VotacoesCidade } from '@/lib/tipos'
import { tipoLocal } from '@/lib/tipoProposta'
import { catVoto, fontesNominal, type Cat } from '@/lib/votos'
import { itensAbas, Longo, NotaVoto, porNome, porPartido, porVoto, SemVotacao, useAbas } from './Ficha'
import { placarLocal } from './ListaLocal'
import { Primeira } from './Primeira'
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
  const { aba, mostra } = useAbas()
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
  const { texto, obs } = semObs(v.descricao || '')
  const frase = fraseLocal(v, placar, cidade ? 'municipal' : 'estadual', nomeCurto(d.casa, cidade, d.uf))
  const motivoVeto = /veto/i.test((v.proposta ?? '') + ' ' + (v.descricao ?? ''))
  const nota = obs && <><span lang="pt-BR">“{obs}”</span><span className="mt-0.5 block text-sm text-muted-foreground">{t('Anotação da Casa no registro da votação', 'Note by the house in the record of the vote (in Portuguese)')}</span></>
  return (
    <div ref={raiz} className="px-4 pb-10 sm:px-8">
      <Primeira
        Titulo={DialogTitle} H="h3" sigla={v.proposta} frase={frase} texto={v.ementa || texto || undefined}
        quando={`${casa}, ${dataLonga(v.data)}`}
        registro={nota && <p className="mt-3 max-w-prose leading-snug">{nota}</p>}
        oque={tipo && (
          <Explica titulo={t('O que é isso?', 'What is this?')} fontes={tipo.fontes} gatilho={<button type="button" className={linkPontilhado}>{t('O que é isso?', 'What is this?')}</button>}>
            <p><b>{tipo.nome[0].toUpperCase() + tipo.nome.slice(1)}.</b> {tipo.oque}</p>
          </Explica>
        )}
        torres={<Torres placar={placar} total={Math.max(placar.total, d.pessoas.length)} cat={f.voto} escolhe={escolhe} />}
        fontes={<Fonte de={[...d.fontes, ...fontesNominal]} atualizado={d.atualizado} className="text-base" />}
      />

      <SaberMais>
        <Dobra id="votos" H="h3" aberta={!!(f.voto || f.partido || f.nome)} titulo={t('Quem votou o quê?', 'Who voted for what?')} dica={t('Procure uma pessoa ou veja cada partido.', 'Look for a person or see each party.')}>
          <Plenario pessoas={noPlenario} cor={corDe} />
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
        </Dobra>

        <Dobra id="texto-oficial" H="h3" titulo={t('O que diz o texto oficial?', 'What does the official text say?')} dica={t('As palavras da Casa, inteiras, e os links dela.', 'The house’s own words, in full, and its links.')}>
          <div className="max-w-prose space-y-3 leading-relaxed">
            {[[v.ementa, t('Texto oficial (ementa)', 'Official summary (ementa, in Portuguese)')], [texto, t('Descrição oficial', 'Official description (in Portuguese)')]].map(
              ([x, o]) => x && <p key={o}><Longo txt={x} /><span className="mt-0.5 block text-sm text-muted-foreground">{o}</span></p>,
            )}
            {nota && <p>{nota}</p>}
            <p>{v.resultado ? <>{t('Resultado, com as palavras da Casa: ', 'Result, in the house’s words: ')}<b lang={oficial('resultado', v.resultado) === v.resultado ? 'pt-BR' : undefined}>{oficial('resultado', v.resultado)}</b>.</> : t('A Casa não informa o resultado desta votação.', 'The house does not report the result of this vote.')}</p>
            <p className="flex flex-wrap gap-x-5 *:inline-block *:py-2.5">
              <Externo href={v.url}>{t('Ver esta votação no site oficial', 'See this vote on the official website')}</Externo>
              {v.urlProposta && <Externo href={v.urlProposta}>{t('Ver a proposta', 'See the proposal')}</Externo>}
            </p>
          </div>
        </Dobra>

        <Dobra id="como-funciona" H="h3" titulo={t('Como funciona esta votação?', 'How does this vote work?')} dica={t('O que está sendo votado e como contamos os votos.', 'What is being voted on and how we count the votes.')}>
          <div className="max-w-prose space-y-3 leading-relaxed">
            {tipo && <p>{v.proposta && <><span lang="pt-BR">{v.proposta}</span> {t('é', 'is')} </>}{v.proposta ? tipo.nome : tipo.nome[0].toUpperCase() + tipo.nome.slice(1)}. {tipo.oque} <Fonte de={tipo.fontes} /></p>}
            {!v.placar ? (
              <p>{t(`A ${d.casa} não publica o placar junto com esta votação: os números são a conta dos votos de quem está na Casa hoje.`, `${d.casa} does not publish the count with this vote: the numbers are the tally of the votes of those serving today.`)}</p>
            ) : placar.total > listados ? (
              <p>{t(`O placar oficial tem ${num(placar.total)} votos. Os pontos e a lista mostram ${num(listados)}: os de quem está na Casa hoje (quem já saiu não tem página no site).`, `The official count has ${num(placar.total)} votes. The dots and the list show ${num(listados)}: those of the people serving today (those who have left have no page on this site).`)}</p>
            ) : null}
            {motivos.size > 0 && <p>{t('Em “Outro”: ', 'In “Other”: ')}{[...motivos].map(([x, n]) => `${x[0].toLowerCase() + x.slice(1)} (${num(n)})`).join('; ')}.</p>}
            <p>{t('A Casa não informa, junto com o voto, quantos “Sim” eram precisos.', 'The house does not report, along with the vote, how many “Yes” were needed.')}</p>
            {motivoVeto && <p>{t('Em votações de veto, o que quer dizer o “Sim” muda de Casa para Casa.', 'In votes on vetoes, what “Yes” means changes from house to house.')}</p>}
            <NotaVoto obstrucao={!!placar['Obstrução']} />
            <p><b>{t('O que entra', 'What is included')}:</b> {campo(d.escopo, d.escopo_en)}</p>
          </div>
        </Dobra>
      </SaberMais>
    </div>
  )
}
/** Como a Casa se chama na frase. Algumas Câmaras Municipais se chamam Câmara de Vereadores. */
function nomeCurto(casa: string, cidade: boolean, uf?: string) {
  if (!cidade) return uf === 'DF' ? { nome: 'A Câmara Legislativa', en: 'The Legislative Chamber' } : { nome: 'A Assembleia', en: 'The State Assembly' }
  return { nome: /de vereadores/i.test(casa) ? 'A Câmara de Vereadores' : 'A Câmara Municipal', en: 'The City Council' }
}
