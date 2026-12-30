import { Carregando, Externo, Falhou, Fonte, Foto, Elo, LinkPessoa } from '@/componentes/basico'
import { Folha, h2de3 } from '@/componentes/Palco'
import { cadeira, casaSenado, nomeacao, palacioPlanalto, sabatina } from '@/diagramas/modelosPoderes'
import { Passo, Passos } from '@/diagramas/Passos'
import { useDados } from '@/lib/dados'
import { dataLonga, num } from '@/lib/formato'
import { t } from '@/lib/idioma'
import type { MinistroStf, Stf } from '@/lib/tipos'

/** As regras, passo a passo: da escolha do presidente à aposentadoria. */
export function ComoStf({ d }: { d: Stf }) {
  const min = d.maioriaSenado ?? 41, idade = d.idadeLimite ?? 75
  return (
    <section id="stf-como">
      <h2 className={h2de3}>{t('Passo a passo: da escolha à aposentadoria', 'Step by step: from the choice to retirement')}</h2>
      <p className="max-w-3xl text-[0.9375rem] text-muted-foreground">{t(`Ninguém é eleito para o STF. Os juízes do país, em geral, entram por concurso; os ${d.cadeiras} ministros do STF são escolhidos assim:`, `No one is elected to the STF. Judges in Brazil usually get in through a public exam; the ${d.cadeiras} STF justices are chosen like this:`)}</p>
      <Passos className="md:grid-cols-5">
        <Passo desenho={palacioPlanalto} titulo={t('O presidente escolhe', 'The president chooses')}>{t('Uma pessoa brasileira de nascimento, com mais de 35 e menos de 70 anos, que saiba muito de Direito e tenha boa reputação. É o que a Constituição pede.', 'A person who is Brazilian by birth, older than 35 and younger than 70, with deep legal knowledge and a good reputation. That is what the Constitution requires.')}</Passo>
        <Passo desenho={sabatina} titulo={t('Uma comissão do Senado pergunta', 'A Senate committee asks')}>{t('Na Comissão de Constituição, Justiça e Cidadania (CCJ), a pessoa responde às perguntas dos senadores, em público: é a “sabatina”. Depois, a comissão vota, em segredo.', 'At the Constitution, Justice and Citizenship Committee (CCJ), the nominee answers senators’ questions in public: it is a hearing. Then the committee votes, by secret ballot.')}</Passo>
        <Passo desenho={casaSenado} titulo={t('O Senado inteiro vota', 'The full Senate votes')}>{t(`Também em segredo. Para ser aprovada, a pessoa precisa de pelo menos ${num(min)} votos “Sim”: mais da metade dos 81 senadores.`, `Also by secret ballot. To be approved, the nominee needs at least ${num(min)} “Yes” votes: more than half of the 81 senators.`)}</Passo>
        <Passo desenho={nomeacao} titulo={t('O presidente assina', 'The president signs')}>{t('A nomeação sai no Diário Oficial da União, e a pessoa toma posse no STF.', 'The appointment is published in the Official Gazette, and the person takes office at the STF.')}</Passo>
        <Passo desenho={() => cadeira()} titulo={t(`Fica até os ${idade} anos`, `Stays until age ${idade}`)}>{t(`Quando completa ${idade} anos, a aposentadoria é obrigatória. Também pode se aposentar antes.`, `On turning ${idade}, retirement is mandatory. They may also retire earlier.`)}</Passo>
      </Passos>
      <Fonte de={d.regras?.fontes} className="mt-3 block" />
    </section>
  )
}

/** As duas Turmas de 5 e quem fica de fora: o presidente do tribunal. */
export function Turmas({ d }: { d: Stf }) {
  if (!d.turmas?.length) return null
  const de = (id?: string) => d.ministros.find((m) => m.id === id)
  const chefe = de(d.presidencia.presidente)
  const anos = d.presidencia.anos ?? 2
  const membro = (m: MinistroStf, chip?: string) => (
    <li key={m.id} className="group relative w-[calc((100%-2rem)/5)] min-w-[50px] letrona:max-sm:w-[30%] text-center">
      <Foto p={m} className="aspect-square w-full rounded-xl transition-[translate] group-hover:-translate-y-0.5" />
      <LinkPessoa p={m} className="linha-inteira mt-1 block text-[0.8125rem] leading-tight font-bold after:rounded-xl" />
      {chip && <span className="mt-0.5 block text-[0.8125rem] leading-tight text-muted-foreground">{chip}</span>}
    </li>
  )
  return (
    <section id="stf-turmas">
      <h2 className={h2de3}>{t('Todos juntos ou em Turmas', 'All together or in Chambers')}</h2>
      <p className="max-w-3xl text-[0.9375rem] text-muted-foreground">{t('O STF julga com todos juntos (o Plenário) ou em duas Turmas de 5. Quem preside o STF não fica em Turma.', 'The STF decides with everyone together (the Plenary) or in two Chambers of 5. The President of the STF is not in a Chamber.')} <Fonte de={d.fonteTurmas} /></p>
      <div className="mt-4 grid gap-x-10 gap-y-6 md:grid-cols-[1fr_5fr_5fr] md:gap-x-8">
        {chefe && (
          <div>
            <h3 className="mb-2 font-extrabold">{t('Presidente', 'President')}</h3>
            <ul className="flex md:[&>li]:w-full">{membro(chefe)}</ul>
          </div>
        )}
        {d.turmas.map((x) => {
          const l = x.membros.map(de).filter((m): m is MinistroStf => !!m)
          const vazias = Math.max(0, x.cadeiras - l.length)
          return (
            <div key={x.numero}>
              <h3 className="mb-2 font-extrabold">{x.numero}{t('ª Turma', x.numero === 1 ? 'st Chamber' : 'nd Chamber')} <span className="font-normal text-muted-foreground">{l.length} {t('de', 'of')} {x.cadeiras}{vazias > 0 && t(` (${vazias} vaga aberta)`, ` (${vazias} empty seat)`)}</span></h3>
              <ul className="flex gap-2 letrona:max-sm:flex-wrap">
                {l.map((m) => membro(m, m.id === x.presidente ? t('preside a Turma', 'presides') : undefined))}
                {Array.from({ length: vazias }, (_, i) => <li key={i} className="w-[calc((100%-2rem)/5)] min-w-[50px] letrona:max-sm:w-[30%] text-center"><span aria-hidden="true" className="block aspect-square w-full rounded-xl border-2 border-dashed border-input" /><span className="mt-1 block text-[0.8125rem] leading-tight text-muted-foreground">{t('cadeira vazia', 'empty seat')}</span></li>)}
              </ul>
            </div>
          )
        })}
      </div>
      {chefe && d.presidencia.desde && (
        <p className="mt-4 max-w-3xl text-[0.9375rem]">
          {t(`${chefe.nome} preside o STF desde ${dataLonga(d.presidencia.desde)}, no período ${d.presidencia.periodo}. Os próprios ministros escolhem o presidente e o vice, para ${num(anos)} anos, sem reeleição para o período seguinte.`, `${chefe.nome} has presided over the STF since ${dataLonga(d.presidencia.desde)}, for the ${d.presidencia.periodo} term. The justices themselves choose the President and the Vice President of the Court, for ${num(anos)} years, with no re-election for the next term.`)}{' '}
          <Fonte de={d.presidencia.fontes} />
        </p>
      )}
    </section>
  )
}

/** O que o tribunal publica sobre o próprio trabalho. Só o total: os painéis por gabinete não têm arquivo para ler. */
export function TrabalhoStf({ d }: { d: Stf }) {
  const x = d.decisoes, l = d.links
  return (
    <section id="stf-trabalho" className="max-w-3xl space-y-2">
      <h2 className={h2de3}>{t('O que o STF publica sobre o trabalho dos ministros', 'What the STF publishes about the justices’ work')}</h2>
      {x && <p>{t('O tribunal todo tomou ', 'The whole court made ')}<b className="text-lg font-extrabold">{num(x.total)}</b>{t(` decisões em ${x.ano}. `, ` decisions in ${x.ano}. `)}<Fonte de={x.fonte} /></p>}
      <p className="text-[0.9375rem]">{t('Os números de cada gabinete (as decisões e os processos de cada ministro) estão nos painéis do Corte Aberta, do próprio STF. Eles só funcionam abertos no navegador e não têm um arquivo de dados que este site consiga ler e conferir. Por isso, não estão copiados aqui.', 'The numbers for each justice’s office (each justice’s decisions and cases) are on the STF’s own dashboards, called Corte Aberta. They only work when opened in a browser and have no data file that this site could read and check. That is why they are not copied here.')}</p>
      <p className="text-sm text-muted-foreground">{t('Contar decisões não mostra se elas são boas ou ruins: os casos são muito diferentes uns dos outros.', 'Counting decisions does not show whether they are good or bad: cases are very different from one another.')}</p>
      <p className="flex flex-wrap gap-x-6">
        {l?.corteAberta && <Externo href={l.corteAberta}>{t('Painéis do STF (Corte Aberta)', 'STF dashboards (Corte Aberta)')}</Externo>}
        {l?.corteAbertaSobre && <Externo href={l.corteAbertaSobre}>{t('O que é o Corte Aberta', 'What Corte Aberta is')}</Externo>}
      </p>
    </section>
  )
}

/** Noutro mandato: os ministros não trocam com a eleição, então só as regras. */
export function RegrasStf({ hoje }: { hoje: string }) {
  const { dado: d, erro } = useDados<Stf>('stf.json')
  if (erro) return <Folha><Falhou erro={erro} /></Folha>
  if (!d) return <Folha><Carregando linhas={6} /></Folha>
  return (
    <Folha className="space-y-6">
      <div className="max-w-3xl">
        <p>{t('Os ministros do STF não mudam junto com o presidente e o Congresso: cada um fica até se aposentar. Por isso, aqui estão só as regras.', 'STF justices do not change along with the President and Congress: each one stays until retirement. That is why only the rules are shown here.')}</p>
        <p><Elo para={hoje}>{t('Ver os ministros de hoje', 'See today’s justices')}</Elo></p>
      </div>
      <ComoStf d={d} />
    </Folha>
  )
}
