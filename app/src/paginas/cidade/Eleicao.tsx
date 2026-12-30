import type { ReactNode } from 'react'
import { Elo, Externo, Fonte, Foto, LinkPessoa } from '@/componentes/basico'
import { h2de3 } from '@/componentes/Palco'
import { junta } from '@/componentes/Termo'
import { lei6766, lei11445, leiDasEleicoes } from '@/diagramas/leis'
import { laje } from '@/diagramas/iso'
import { camara, chapa, prefeitura } from '@/diagramas/modelosCidade'
import { votantes } from '@/diagramas/modelosPoderes'
import { urnaSecreta } from '@/diagramas/modelosVotos'
import { Passo, Passos } from '@/diagramas/Passos'
import { constituicao, Iso } from '@/diagramas/pecas'
import { useDados } from '@/lib/dados'
import { dataLonga, diaAntes, hoje, partido } from '@/lib/formato'
import { cargo, idioma, t } from '@/lib/idioma'
import type { Cidade, Fonte as TFonte, Gente } from '@/lib/tipos'
import { atual, rotulo, type LugarCidade } from '@/lib/gente'
import { url, useDesce } from '@/lib/urls'

type CargoSup = 'prefeito' | 'vice' | 'vereadores'
type Suplementar = { data: string; situacao: string; cargos: CargoSup[]; eleitos?: Partial<Record<CargoSup, { nome: string; partido: string; tse: string }[]>>; fonte?: TFonte }
type Eleito = { link?: string; nome: string; partido: string; genero?: 'M' | 'F'; foto?: string; cargo: string; posse: string; hoje?: { cargo?: string }; deixou?: unknown }
type Municipal = {
  proxima?: { ano: number; turno1: string; turno2: string; posse: string; mandato: number[]; fontes: TFonte[] }
  fontesSuplementares?: TFonte[]; fontesEleitos?: TFonte[]
  cidades?: Record<string, { suplementares?: Suplementar[]; eleitos2026?: Eleito[] }>
}
const minuscula = (s: string) => (idioma.en ? s.toLowerCase() : s.charAt(0).toLowerCase() + s.slice(1))
const cargoNovo = (s: string) => {
  const sup = /^([12]).? suplente/.exec(s)
  return sup ? t(minuscula(s), sup[1] === '1' ? '1st alternate senator' : '2nd alternate senator') : minuscula(cargo(s))
}

/** A próxima eleição da cidade em três passos, as eleições fora de época e quem foi eleito em 2026 para outro cargo. */
/** No lugar da próxima eleição, num mandato que já acabou: a eleição que escolheu quem veio depois. */
export function DepoisDele({ d, c }: { d: LugarCidade; c: Cidade }) {
  const m = d.termo!
  const x = d.termos.find((y) => y.inicio === m.fim)
  useDesce(true)
  const hojeEm = !x || x === atual(d.termos)
  return (
    <section id="proxima-eleicao" className="max-w-prose scroll-mt-6">
      <h2 className={h2de3}>{t('E depois?', 'And then?')}</h2>
      <p className="mt-2">
        {t(`Este mandato acabou em ${dataLonga(diaAntes(m.fim))}.`, `This term ended on ${dataLonga(diaAntes(m.fim))}.`)}
        {x && ' ' + t(`Quem veio depois foi escolhido na eleição de ${x.eleicao}, para o mandato de ${rotulo(x)}.`, `The next ones were chosen in the ${x.eleicao} election, for the ${rotulo(x)} term.`)}
      </p>
      {x && <p className="mt-2"><Elo para={url.cidade(c.ibge) + (hojeEm ? '' : '&mandato=' + x.id)}>{hojeEm ? t('Ver quem está no cargo hoje', 'See who is in office today') : t(`Ver o mandato de ${rotulo(x)}`, `See the ${rotulo(x)} term`)}</Elo></p>}
    </section>
  )
}

export function ProximaEleicao({ c }: { c: Cidade }) {
  const { dado: d } = useDados<Municipal>('eleitos/municipal.json')
  const p = d?.proxima
  useDesce(!!p)
  if (!p) return null
  const passou = p.turno1 <= hoje()
  const { suplementares: sup = [], eleitos2026: e26 = [] } = d.cidades?.[c.ibge] ?? {}
  const mandato = p.mandato.join(t(' a ', ' to '))
  return (
    <section id="proxima-eleicao" className="scroll-mt-6">
      <h2 className={h2de3}>{passou ? t(`A eleição de ${p.ano}`, `The ${p.ano} election`) : t('A próxima eleição', 'The next election')}</h2>
      <Passos className="md:grid-cols-3">
        <Passo desenho={votantes} titulo={t(`Domingo, ${dataLonga(p.turno1)}`, `Sunday, ${dataLonga(p.turno1)}`)}>
          {passou
            ? t(`A cidade escolheu o prefeito (ou a prefeita), o vice e os vereadores, para o mandato de ${mandato} (4 anos).`, `The city chose the mayor, the vice mayor and the city councilors, for the ${mandato} term (4 years).`)
            : t(`A cidade escolhe o prefeito (ou a prefeita), o vice e os vereadores, para o mandato de ${mandato} (4 anos).`, `The city chooses the mayor, the vice mayor and the city councilors, for the ${mandato} term (4 years).`)}
        </Passo>
        <Passo desenho={urnaSecreta} titulo={t(`2º turno: ${dataLonga(p.turno2)}`, `Runoff: ${dataLonga(p.turno2)}`)}>
          {t('Só para prefeito, nas cidades com mais de 200 mil eleitores em que ninguém tiver mais da metade dos votos válidos.', 'For mayor only, in cities with more than 200,000 voters where no one gets more than half of the valid votes.')}
        </Passo>
        <Passo desenho={prefeitura} titulo={t(`Posse: ${dataLonga(p.posse)}`, `Taking office: ${dataLonga(p.posse)}`)}>
          {t('Até lá, quem está no cargo continua.', 'Until then, the people in office stay.')}
        </Passo>
      </Passos>
      <p className="mt-3"><Fonte de={p.fontes} /></p>

      {sup.length > 0 && (
        <div className="mt-8 max-w-3xl">
          <h3 className="text-lg font-extrabold">{t('Eleição suplementar', 'Special election')}</h3>
          <p className="mt-1 text-[0.9375rem] text-pretty text-muted-foreground">
            {t('Quando a Justiça Eleitoral anula a eleição de uma cidade (por exemplo, porque quem ganhou teve a candidatura negada), os eleitores votam de novo, fora da data de sempre. Isso se chama eleição suplementar.', 'When the electoral courts annul a city’s election (for example, because the winner’s candidacy was rejected), voters vote again, outside the usual date. This is called a special election.')}{' '}
            <Fonte de={d.fontesSuplementares} />
          </p>
          <ul className="mt-3 divide-y border-y">
            {sup.map((s) => <Sup key={s.data + s.cargos} s={s} nome={c.nome} />)}
          </ul>
        </div>
      )}

      {e26.length > 0 && (
        <div className="mt-8">
          <h3 className="text-lg font-extrabold">{t('Daqui, eleitos em 2026', 'From here, elected in 2026')}</h3>
          <p className="mt-1 max-w-3xl text-[0.9375rem] text-pretty text-muted-foreground">
            {t(`Estas pessoas têm (ou tinham) um cargo em ${c.nome} e foram eleitas em 2026. Ninguém pode ter dois cargos eletivos ao mesmo tempo: na posse do cargo novo, a pessoa deixa o da cidade, e a vaga de vereador fica com o suplente. Quem é prefeito e concorre a outro cargo deixa a prefeitura 6 meses antes da eleição.`, `These people hold (or held) an office in ${c.nome} and were elected in 2026. No one can hold two elected offices at the same time: on taking the new office, the person leaves the city one, and a city council seat goes to the alternate. A mayor who runs for another office leaves city hall 6 months before the election.`)}{' '}
            <Fonte de={[constituicao('art. 14, § 6º, art. 27, § 1º, e art. 54, II, "d"', 'um cargo eletivo por vez', 'one elected office at a time'), ...(d.fontesEleitos ?? [])]} />
          </p>
          <ul className="mt-3 grid gap-x-10 border-t sm:grid-cols-2 lg:grid-cols-3">
            {e26.map((x) => (
              <li key={x.link ?? x.nome} className="relative flex items-center gap-3 border-b py-3">
                <Foto p={x} className="size-16 rounded-lg" />
                <div className="min-w-0 text-[0.9375rem] leading-snug">
                  <LinkPessoa p={{ id: x.link, nome: x.nome, partido: x.partido, genero: x.genero, foto: x.foto } as Gente} className="linha-inteira font-extrabold" /> <span className="text-muted-foreground">{partido(x.partido)}</span>
                  <p>{t(`Eleit${x.genero === 'F' ? 'a' : 'o'}`, 'Elected')} {cargoNovo(x.cargo)}</p>
                  <p className="text-sm text-muted-foreground">
                    {x.hoje?.cargo && <>{x.deixou ? t('Era', 'Was') : t('Hoje:', 'Today:')} {minuscula(cargo(x.hoje.cargo))} · </>}
                    {/suplente/.test(x.cargo) ? t('assume se a vaga do senador ficar aberta', 'takes the seat if the senator’s seat becomes vacant') : x.posse > hoje() ? t(`posse em ${dataLonga(x.posse)}`, `takes office on ${dataLonga(x.posse)}`) : t(`posse foi em ${dataLonga(x.posse)}`, `took office on ${dataLonga(x.posse)}`)}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  )
}

function Sup({ s, nome }: { s: Suplementar; nome: string }) {
  const NOMES: Record<CargoSup, string> = { prefeito: t('prefeito', 'mayor'), vice: t('vice-prefeito', 'vice mayor'), vereadores: t('vereadores', 'city councilors') }
  const PARA: Record<CargoSup, string> = { prefeito: t('Para prefeito', 'For mayor'), vice: t('Para vice-prefeito', 'For vice mayor'), vereadores: t('Para vereador', 'For the city council') }
  const lista = junta(s.cargos.map((k) => NOMES[k] ?? k))
  const dia = dataLonga(s.data)
  const eleitos = (['prefeito', 'vice', 'vereadores'] as const).filter((k) => s.eleitos?.[k]?.length)
  return (
    <li className="space-y-2 py-4 text-[0.9375rem]">
      <p className="text-pretty">
        {s.situacao === 'marcada' ? t(`Está marcada uma eleição suplementar em ${nome} para ${dia}, para escolher ${lista}.`, `A special election is scheduled in ${nome} for ${dia}, to choose the ${lista}.`)
          : s.situacao === 'sem-resultado' ? t(`Foi marcada uma eleição suplementar em ${nome} para ${dia} (${lista}), mas o DivulgaCandContas, do TSE, não mostra ninguém eleito nela: ela pode ter sido suspensa ou adiada, ou o resultado pode estar em julgamento.`, `A special election was scheduled in ${nome} for ${dia} (${lista}), but DivulgaCandContas, a TSE website, shows no one elected in it: it may have been suspended or postponed, or the result may be under review.`)
          : t(`Em ${dia}, ${nome} teve uma eleição suplementar para escolher ${lista}.`, `On ${dia}, ${nome} held a special election to choose the ${lista}.`)}{' '}
        <Fonte de={s.fonte} />
      </p>
      {eleitos.length > 0 && (
        <dl className="space-y-1.5">
          {eleitos.map((k) => (
            <div key={k}>
              <dt className="font-bold">{PARA[k]}</dt>
              <dd className="flex flex-wrap gap-x-5 gap-y-1">
                {s.eleitos![k]!.map((x) => <span key={x.tse}><Externo href={x.tse}><span lang="pt-BR">{x.nome}</span></Externo> <span className="text-muted-foreground">({partido(x.partido)})</span></span>)}
              </dd>
            </div>
          ))}
        </dl>
      )}
    </li>
  )
}

const Papel = ({ desenho, titulo, children }: { desenho: () => string; titulo: string; children: ReactNode }) => (
  <li className="grid grid-cols-[5.5rem_1fr] items-center gap-x-3 md:block">
    <Iso svg={() => laje(40, 40, 4) + desenho()} caixa="-37 -30 74 80" className="sobe w-full md:w-28" />
    <div><h3 className="leading-tight font-extrabold">{titulo}</h3><p className="text-[0.9375rem] leading-snug text-pretty">{children}</p></div>
  </li>
)
/** O que fazem o prefeito, o vice e os vereadores, em qualquer cidade. */
export function Papeis() {
  useDesce(true)
  return (
    <section id="papeis" className="scroll-mt-6">
      <h2 className={h2de3}>{t('Quem faz o quê na cidade', 'Who does what in a city')}</h2>
      <ul className="mt-3 grid gap-5 md:grid-cols-3">
        <Papel desenho={prefeitura} titulo={t('Prefeito ou prefeita', 'Mayor')}>
          {t('Chefia o governo da cidade. A cidade cuida, por exemplo, das creches e escolas de ensino fundamental, dos postos de saúde, da coleta de lixo, dos ônibus que circulam dentro dela e das ruas e praças.', 'Leads the city government. The city takes care of things like daycare centers and elementary schools, health clinics, garbage collection, the buses that run inside the city, and streets and squares.')}
        </Papel>
        <Papel desenho={chapa} titulo={t('Vice-prefeito ou vice-prefeita', 'Vice mayor')}>
          {t('É eleito junto com o prefeito, na mesma chapa. Substitui o prefeito quando ele precisa se afastar e assume o cargo se ele sair.', 'Is elected together with the mayor, on the same ticket. Stands in for the mayor when needed and takes over if the mayor leaves office.')}
        </Papel>
        <Papel desenho={camara} titulo={t('Vereadores e vereadoras', 'City councilors')}>
          {t('Fazem as leis da cidade na Câmara Municipal e fiscalizam o prefeito. Quanto mais gente mora na cidade, mais vereadores ela pode ter: a Constituição põe um limite, que vai de 9 nas cidades pequenas até 55 nas maiores.', 'Make the city’s laws in the City Council and oversee the mayor. The bigger the city, the more councilors it can have: the Constitution sets a limit that goes from 9 in small cities to 55 in the biggest.')}
        </Papel>
      </ul>
      <p className="mt-3 text-[0.9375rem]">
        {t('Todos têm mandato de 4 anos.', 'All of them serve 4-year terms.')}{' '}
        <Fonte de={[constituicao('art. 29', 'prefeito, vice e vereadores: eleição, mandato e número de vereadores', 'mayor, vice mayor and councilors: election, term and number of councilors'), constituicao('art. 30', 'do que a cidade cuida', 'what cities take care of'), constituicao('art. 31', 'a Câmara Municipal fiscaliza a prefeitura', 'the City Council oversees the city government'), leiDasEleicoes(), lei11445(), lei6766()]} />
      </p>
      <p><Elo para="entenda.html#parte-3">{t('Aprenda mais no Mapa da Política', 'Learn more on the Politics Map')}</Elo></p>
    </section>
  )
}
