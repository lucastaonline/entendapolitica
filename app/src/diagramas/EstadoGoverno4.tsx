import { Link } from 'react-router'
import { cn } from 'cn'
import { Aviso, Fonte, Foto, LinkPessoa, Selo2026 } from '@/componentes/basico'
import { Dobra, fraseTela, SaberMais, Toque } from '@/componentes/Dobra'
import { Folha, Palco } from '@/componentes/Palco'
import { eDF, estadualUm, estaduais, lugarTxt, type Chefe, type LugarEstado } from '@/lib/estado'
import { num, partido } from '@/lib/formato'
import { campo, t } from '@/lib/idioma'
import type { Perfil } from '@/lib/tipos'
import { useDados } from '@/lib/dados'
import { JaTomaram, OndeVerEstado } from '@/paginas/estado/partes'
import { LeisAssinadas } from '@/paginas/pessoa/Propostas'
import { CenaEstado } from './CenaEstado'
import { laje } from './iso'
import { camara } from './modelosCidade'
import { votantes } from './modelosPoderes'
import { constituicao, Iso } from './pecas'
import { LegendaChao } from './Quarteirao'
import { Relacao } from './Relacao'

const salao = () => laje(40, 40, 4) + camara()
const nome = (x: Chefe) => x.p?.nome ?? (x.vago ? t('Cargo vago', 'Vacant office') : t('Sem dado', 'No data'))

/** "Quem cuida de quê no estado?": os blocos de um lado; do outro, quem governa e a Casa que faz as leis, e o que cada um faz, em frases inteiras. */
export default function EstadoGoverno4({ d, para }: { d: LugarEstado; para(s: string, hoje?: boolean): string }) {
  const df = eDF(d.uf)
  const x2 = d.chefes
  const gov = d.hoje?.governador
  const { dado: extras } = useDados<Perfil>(d.quando === 'agora' && gov?.id && gov.extras ? `pessoas/${gov.id}.json` : null)
  const n = d.estadual.total ?? d.estadual.lista?.length
  // "Eleito em 2022", sozinho, cabe embaixo do nome
  const curta = (x: Chefe) => x.notas.length === 1 && x.notas[0].length < 24
  const contam = x2.filter((x) => x.notas.length && !(x.p && curta(x)))
  const quemE = (x: Chefe) => x.p && <div key={String(x.vice)} className="flex items-center gap-2.5"><Foto p={x.p} className="size-11 rounded-md" /><p className="min-w-0 leading-tight"><span className="block text-sm text-muted-foreground">{x.cargo}</span><LinkPessoa p={x.p} className="font-extrabold underline decoration-current/30 underline-offset-3 hover:decoration-current" /></p></div>
  const lei = df ? constituicao('art. 32', 'o Distrito Federal, o governador e os deputados distritais', 'the Federal District, the governor and the district deputies') : constituicao('arts. 25 e 27', 'a Constituição de cada estado e os deputados estaduais', 'each state’s constitution and the state deputies')
  const fontes = x2.flatMap((x) => x.fontes)
  const ela = x2[0]?.p?.genero === 'F'
  const eleicao = [df ? constituicao('arts. 28 e 32', 'o governador e o vice do Distrito Federal', 'the governor and vice governor of the Federal District') : constituicao('art. 28', 'o governador e o vice, por 4 anos', 'the governor and the vice governor, for 4 years'), constituicao('art. 77', 'o voto num candidato vale também para o vice', 'a vote for a candidate also counts for the vice')]
  return (
    <>
      <Palco className="pt-3 pb-4 md:pt-4">
        <h2 className={cn(fraseTela, 'max-w-3xl')}>{df ? t('O governador cuida do Distrito Federal. A Câmara Legislativa faz as leis.', 'The governor runs the Federal District. The Legislative Chamber makes the laws.') : t('O governador cuida do estado. A Assembleia faz as leis.', 'The governor runs the state. The State Assembly makes the laws.')}</h2>
        <div className="mt-3 grid gap-x-8 gap-y-4 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
          <section aria-labelledby="cuida" className="max-lg:order-2">
            <h3 id="cuida" className="sr-only">{df ? t('Quem cuida de quê no Distrito Federal?', 'Who takes care of what in the Federal District?') : t('Quem cuida de quê no estado?', 'Who takes care of what in the state?')}</h3>
            <Toque>{t('Toque num bloco para ver quem cuida dele.', 'Tap a block to see who takes care of it.')}</Toque>
            <CenaEstado
              uf={d.uf} className="mt-1"
              mais={{
                palacio: x2.some((x) => x.p) && <div className="space-y-2">{x2.map(quemE)}</div>,
                assembleia: <p>{n ? <><b>{num(n)} {estaduais(d.uf)}</b>. </> : null}<Link to={para('estaduais')} className="font-bold underline underline-offset-3">{t('Ver quem são', 'See who they are')}</Link></p>,
                cidades: !df && <Link to={para('cidade')} className="font-bold underline underline-offset-3">{t('Escolher a cidade', 'Choose a city')}</Link>,
              }}
            />
            {df
              ? <LegendaChao azul={t('Chão azul: o Distrito Federal cuida.', 'Blue ground: the Federal District takes care of it.')} cinza={t('Chão cinza: o país cuida.', 'Gray ground: the country takes care of it.')} />
              : <LegendaChao azul={t('Chão azul: o estado cuida.', 'Blue ground: the state takes care of it.')} cinza={t('Chão cinza: as cidades cuidam.', 'Gray ground: the cities take care of it.')} />}
            {!df && <p className="mt-1 text-sm text-palco-suave">{t('O desenho é igual para todos os estados.', 'The drawing is the same for every state.')}</p>}
          </section>
          <div className="min-w-0">
            <Relacao
              className="mb-4"
              desenho={<Iso svg={() => laje(40, 40, 4) + votantes()} caixa="-37 -30 74 80" className="sobe w-24!" />}
              frases={[d.quando === 'agora' || !d.termo?.eleicao
                ? t('Quem vota escolhe governador e vice.', 'Voters choose the governor and the vice governor.')
                : t(`Em ${d.termo.eleicao}, quem votou escolheu governador e vice.`, `In ${d.termo.eleicao}, voters chose the governor and the vice governor.`)]}
              saiba={{ titulo: t('Governador e vice são eleitos juntos', 'Governor and vice are elected together'), txt: t('Um voto só vale para os dois. A escolha é feita de 4 em 4 anos.', 'One vote counts for both. The choice is made every 4 years.'), fontes: eleicao }}
            />
            {x2.length === 0 ? <div className="text-foreground"><JaTomaram hoje={para('governo', true)} /></div> : (
              <section aria-label={df ? t('Quem governa o Distrito Federal', 'Who governs the Federal District') : t('Quem governa o estado', 'Who governs the state')} className="grid grid-cols-2 gap-x-4">
                {x2.map((x) => (
                  <div key={String(x.vice)} className="group relative flex min-w-0 flex-col gap-2">
                    <Foto p={x.p ?? { nome: x.vago ? '' : '?' }} vago={x.vago} className={cn('aspect-[6/5] w-full rounded-xl bg-palco-2 text-palco-texto', x.p?.id && 'transition-[scale] duration-200 group-hover:scale-[1.03]')} />
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-palco-suave">{x.cargo}</p>
                      {x.p ? <LinkPessoa p={x.p} className={cn('text-lg leading-tight font-extrabold focus-visible:ring-destaque', x.p.id && 'linha-inteira')} /> : <p className="leading-tight font-extrabold">{nome(x)}</p>}
                      {x.p && <p className="text-[0.9375rem] leading-snug">{partido(x.p.partido)}</p>}
                      {x.p && <p className="text-sm leading-snug text-palco-suave">{x.detalhe}{curta(x) && <span className="block">{x.notas[0]}</span>}</p>}
                      {x.p && <Selo2026 p={x.p} className="mt-1" />}
                    </div>
                  </div>
                ))}
              </section>
            )}
            <div className="mt-4 flex items-center gap-x-4 gap-y-3 border-t border-white/15 pt-3 letrona:max-[359px]:flex-col letrona:max-[359px]:items-start">
              <Link to={para('estaduais')} className="group w-28 shrink-0 rounded-xl pb-1.5 text-center leading-tight outline-none hover:bg-palco-2 focus-visible:ring-3 focus-visible:ring-destaque sm:w-36">
                <span className="mx-auto block w-28 transition-transform duration-200 group-hover:-translate-y-1 motion-reduce:transition-none"><Iso svg={salao} caixa="-37 -30 74 80" /></span>
                <span className="block font-extrabold underline decoration-current/30 underline-offset-3 group-hover:decoration-current">{df ? t('Câmara Legislativa', 'Legislative Chamber') : t('Assembleia', 'State Assembly')}</span>{n ? <span className="block text-sm text-palco-suave">{num(n)} {estaduais(d.uf)}</span> : null}
              </Link>
              <Relacao
                frases={[
                  ela ? t('A governadora propõe leis.', 'The governor proposes laws.') : t('O governador propõe leis.', 'The governor proposes laws.'),
                  t(`Os ${estaduais(d.uf)} votam as leis e fiscalizam ${ela ? 'a governadora' : 'o governador'}.`, `The ${estaduais(d.uf)} vote on the laws and oversee the governor.`),
                ]}
                saiba={{
                  titulo: t('Quem propõe, quem vota e quem fiscaliza', 'Who proposes, who votes and who oversees'), fontes: [lei],
                  txt: <>
                    <p>{df
                      ? t('O governador manda projetos de lei para a Câmara Legislativa. Se ela aprovar, ele assina a lei ou diz não a ela (veta).', 'The governor sends bills to the Legislative Chamber. If it approves them, the governor signs the law or says no to it (a veto).')
                      : t('O governador manda projetos de lei para a Assembleia. Se ela aprovar, ele assina a lei ou diz não a ela (veta). Os passos estão na Constituição de cada estado.', 'The governor sends bills to the assembly. If it approves them, the governor signs the law or says no to it (a veto). The steps are in each state’s constitution.')}</p>
                    <p>{t(`Cada ${estadualUm(d.uf)} também pode propor leis. Juntos, eles votam o orçamento e conferem o que o governador faz.`, `Each ${estadualUm(d.uf)} may propose laws too. Together they vote on the budget and check what the governor does.`)}</p>
                  </>,
                }}
              />
            </div>
          </div>
        </div>
      </Palco>
      <Folha className="space-y-10">
        <section>
          {(contam.length > 0 || gov?.aConfirmar) && (
            <div className="mb-3 grid gap-x-12 gap-y-4 text-[0.9375rem] md:grid-cols-2">
              {contam.map((x) => (
                <div key={String(x.vice)}>
                  <h2 className="font-bold">{x.cargo}</h2>
                  <div className="space-y-1 text-pretty">{x.notas.map((y) => <p key={y}>{y}</p>)}</div>
                </div>
              ))}
              {d.quando === 'agora' && gov?.aConfirmar && <Aviso><p>{t(`Aqui aparece quem ganhou a eleição de ${d.hoje?.eleicaoGoverno}, segundo o TSE. Se alguém deixou o cargo depois (por renúncia, cassação ou morte), isso pode não aparecer aqui.`, `This shows who won the ${d.hoje?.eleicaoGoverno} election, according to the TSE. If someone left office afterwards (by resignation, removal or death), it may not appear here.`)}</p></Aviso>}
            </div>
          )}
          {x2[0] && !x2[0].p && <Aviso className="mb-3"><p>{d.quando === 'passado' ? t('O TSE não mostra quem foi eleito governador nesta eleição.', 'The TSE does not show who was elected governor in this election.') : t('O TSE não mostra quem ganhou a última eleição para governador deste estado.', 'The TSE does not show who won this state’s last election for governor.')}</p></Aviso>}
          <p className="max-w-3xl text-sm text-muted-foreground">
            {t(`O governador e o vice comandam o Poder Executivo ${lugarTxt(d.uf).do} por 4 anos.`, `The governor and the vice governor lead the executive branch ${lugarTxt(d.uf).do} for 4 years.`)}
            {d.quando !== 'agora' && d.termo && ' ' + t(`O partido é o da eleição de ${d.termo.eleicao}.`, `The party is the one from the ${d.termo.eleicao} election.`)}
          </p>
          <Fonte de={[...fontes, df ? constituicao('arts. 28 e 32', 'o governador e o vice do Distrito Federal', 'the governor and vice governor of the Federal District') : constituicao('art. 28', 'o governador e o vice, por 4 anos', 'the governor and the vice governor, for 4 years')]} atualizado={d.quando === 'agora' ? d.hoje?.atualizado : d.quando === 'futuro' ? d.eleitos?.atualizado : undefined} className="mt-1 block text-sm" />
        </section>
        {d.quando === 'agora' && d.hoje?.aviso && <Aviso><p>{campo(d.hoje.aviso, d.hoje.aviso_en)}</p></Aviso>}
        <SaberMais>
          {extras?.executivo && (
            <Dobra titulo={t('Leis e vetos do governador', 'The governor’s laws and vetoes')} dica={t('Vetar é dizer “não” a uma lei, inteira ou em parte.', 'To veto is to say “no” to a law, in whole or in part.')}>
              <LeisAssinadas p={{ ...gov, ...extras, tipo: 'gov', uf: d.uf } as Perfil} />
            </Dobra>
          )}
          <OndeVerEstado d={d} />
        </SaberMais>
      </Folha>
    </>
  )
}
