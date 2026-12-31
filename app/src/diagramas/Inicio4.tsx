import { Compartilhar } from '@/componentes/Compartilhar'
import { ArrowRight } from 'lucide-react'
import { Foto, Ir, LinkPessoa } from '@/componentes/basico'
import { Toque } from '@/componentes/Dobra'
import { CampoBusca, destinos } from '@/componentes/Moldura'
import { Folha, Palco } from '@/componentes/Palco'
import { lembra } from '@/lib/contexto'
import { useBrasil } from '@/lib/gente'
import { t } from '@/lib/idioma'
import { url } from '@/lib/urls'
import { paraQue, promessa, titulo, UltimasVotacoes } from '@/paginas/inicio/Inicio'
import { camara, prefeitura } from './modelosCidade'
import { congresso, palacioEstado, palacioPlanalto, stf, tribunal, votantes } from './modelosPoderes'
import { constituicao } from './pecas'
import { Quarteirao, type Lote } from './Quarteirao'

const poder = {
  executivo: () => t('Executivo: põe as leis em prática', 'Executive: puts the laws into practice'),
  legislativo: () => t('Legislativo: faz as leis e fiscaliza', 'Legislative: makes the laws and oversees'),
  judiciario: () => t('Judiciário: julga', 'Judiciary: judges'),
}
const TRAS = [0, 0] as const
const ESQ = [0, 1] as const
const DIR = [1, 0] as const
const FRENTE = [1, 1] as const
const fora = 'inline-flex items-center gap-1.5 font-bold text-primary underline underline-offset-3'
const Entrar = ({ para, children }: { para: string; children: string }) => <p><Ir para={para} className={fora}>{children}<ArrowRight aria-hidden="true" className="size-4" /></Ir></p>

/** Os três andares da política. Em cada um: quem vota na frente, quem governa à direita, quem faz as leis à esquerda e quem julga no fundo. */
function useNiveis(): Lote[][] {
  const { governo } = useBrasil('', { senado: false, camara: false })
  const cidade = url.cidade(lembra('ep-cidade') ?? undefined)
  const poderes = (art: string, pt: string, en: string) => [constituicao(art, pt, en)]
  return [
    [
      {
        id: 'stf', lugar: TRAS, desenho: stf, nome: 'STF', titulo: t('Supremo Tribunal Federal (STF)', 'Supreme Court (STF)'), selo: poder.judiciario(),
        corpo: <><p>{t('Junto com outros tribunais, julga, resolve conflitos e faz as leis serem cumpridas.', 'Together with other courts, it judges, settles conflicts and makes sure the laws are followed.')}</p><Entrar para={url.brasil('judiciario')}>{t('Ver os ministros', 'See the justices')}</Entrar></>,
        fontes: [constituicao('art. 92', 'os órgãos do Poder Judiciário', 'the bodies of the Judiciary'), constituicao('art. 102', 'o que faz o STF', 'what the Supreme Court does')],
      },
      {
        id: 'congresso', lugar: ESQ, desenho: congresso, nome: t('Congresso', 'Congress'), titulo: t('Congresso Nacional', 'National Congress'), selo: poder.legislativo(),
        corpo: <><p>{t('São duas Casas: a Câmara, com 513 deputados federais, e o Senado, com 81 senadores.', 'There are two Houses: the Chamber, with 513 federal deputies, and the Senate, with 81 senators.')}</p><Entrar para={url.brasil('camara')}>{t('Ver os deputados', 'See the deputies')}</Entrar><Entrar para={url.brasil('senado')}>{t('Ver os senadores', 'See the senators')}</Entrar></>,
        fontes: poderes('art. 44', 'o Congresso Nacional', 'the National Congress'),
      },
      {
        id: 'planalto', lugar: DIR, desenho: palacioPlanalto, nome: t('Presidência', 'Presidency'), titulo: t('Presidência da República', 'Presidency of Brazil'), selo: poder.executivo(),
        corpo: (
          <>
            {governo.lista?.map((p) => <div key={p.nome} className="flex items-center gap-2.5"><Foto p={p} className="size-11 rounded-md" /><p className="leading-tight"><span className="block text-sm text-muted-foreground">{p.cargo}</span><LinkPessoa p={p} className="font-extrabold underline decoration-current/30 underline-offset-3 hover:decoration-current" /></p></div>)}
            <Entrar para={url.brasil('executivo')}>{t('Ver os ministros', 'See the ministers')}</Entrar>
          </>
        ),
        fontes: poderes('art. 76', 'quem exerce o Poder Executivo', 'who holds the Executive power'),
      },
      {
        id: 'voto1', lugar: FRENTE, desenho: votantes, nome: t('Quem vota', 'Voters'), titulo: t('Quem vota escolhe:', 'Voters choose:'),
        corpo: <><p>{t('o presidente com o vice, os senadores e os deputados federais.', 'the president with the vice president, the senators and the federal deputies.')}</p><p className="text-muted-foreground">{t('Os ministros do STF não são eleitos.', 'Supreme Court justices are not elected.')}</p></>,
        fontes: [constituicao('art. 77', 'a eleição do presidente', 'the presidential election'), constituicao('art. 45', 'a eleição dos deputados federais', 'the election of federal deputies'), constituicao('art. 46', 'a eleição dos senadores', 'the election of senators'), constituicao('art. 101', 'a escolha dos ministros do STF', 'how Supreme Court justices are chosen')],
      },
    ],
    [
      {
        id: 'tj', lugar: TRAS, desenho: tribunal, nome: t('Tribunal', 'Court'), titulo: t('Tribunal de Justiça', 'State Court of Justice'), selo: poder.judiciario(),
        corpo: <p>{t('Com os juízes do estado, julga e resolve conflitos.', 'With the state’s judges, it judges and settles conflicts.')}</p>, fontes: poderes('art. 125', 'a Justiça dos estados', 'the state courts'),
      },
      {
        id: 'assembleia', lugar: ESQ, desenho: camara, nome: t('Assembleia', 'Assembly'), titulo: t('Assembleia Legislativa', 'State Legislative Assembly'), selo: poder.legislativo(),
        corpo: <><p>{t('Os deputados estaduais fazem as leis do estado.', 'State deputies make the state’s laws.')}</p><Entrar para={url.estado()}>{t('Escolher o estado', 'Choose the state')}</Entrar></>, fontes: poderes('art. 27', 'os deputados estaduais', 'state deputies'),
      },
      {
        id: 'governo', lugar: DIR, desenho: palacioEstado, nome: t('Governo', 'Government'), titulo: t('Governo do estado', 'State government'), selo: poder.executivo(),
        corpo: <><p>{t('Quem comanda é o governador ou a governadora. O estado cuida, por exemplo, das polícias Militar e Civil e das escolas de ensino médio.', 'It is headed by the governor. The state takes care of things like the Military and Civil Police and high schools.')}</p><Entrar para={url.estado()}>{t('Escolher o estado', 'Choose the state')}</Entrar></>,
        fontes: [constituicao('art. 28', 'o governador e o vice', 'the governor and the vice governor'), constituicao('art. 144', 'as polícias e os bombeiros são do estado', 'police and fire departments belong to the state')],
      },
      {
        id: 'voto2', lugar: FRENTE, desenho: votantes, nome: t('Quem vota', 'Voters'), titulo: t('Quem vota escolhe:', 'Voters choose:'),
        corpo: <p>{t('o governador com o vice e os deputados estaduais.', 'the governor with the vice governor, and the state deputies.')}</p>,
        fontes: [constituicao('art. 27', 'os deputados estaduais', 'state deputies'), constituicao('art. 28', 'o governador e o vice', 'the governor and the vice governor')],
      },
    ],
    [
      {
        id: 'nada', lugar: TRAS, jeito: 'vazio', nome: t('Sem tribunal', 'No court'), titulo: t('A cidade não tem um tribunal próprio', 'The city has no court of its own'), selo: poder.judiciario(),
        corpo: <p>{t('Na cidade, quem julga são juízes do estado ou juízes federais.', 'In the city, cases are judged by state judges or by federal judges.')}</p>, fontes: poderes('art. 92', 'os órgãos do Poder Judiciário', 'the bodies of the Judiciary'),
      },
      {
        id: 'vereadores', lugar: ESQ, desenho: camara, nome: t('Câmara', 'Council'), titulo: t('Câmara Municipal', 'City Council'), selo: poder.legislativo(),
        corpo: <><p>{t('Os vereadores fazem as leis da cidade e fiscalizam o prefeito.', 'City councilors make the city’s laws and oversee the mayor.')}</p><Entrar para={cidade}>{t('Ver a sua cidade', 'See your city')}</Entrar></>,
        fontes: [constituicao('art. 29', 'os vereadores', 'city councilors'), constituicao('art. 31', 'a Câmara fiscaliza a prefeitura', 'the council oversees the city government')],
      },
      {
        id: 'prefeitura', lugar: DIR, desenho: prefeitura, nome: t('Prefeitura', 'City hall'), titulo: t('Prefeitura', 'City hall'), selo: poder.executivo(),
        corpo: <><p>{t('Quem comanda é o prefeito ou a prefeita. A cidade cuida, por exemplo, das creches, do posto de saúde, do lixo e das ruas.', 'It is headed by the mayor. The city takes care of things like daycare centers, the health clinic, garbage and the streets.')}</p><Entrar para={cidade}>{t('Ver a sua cidade', 'See your city')}</Entrar></>,
        fontes: [constituicao('art. 29', 'o prefeito e o vice', 'the mayor and the vice mayor'), constituicao('art. 30', 'do que a cidade cuida', 'what the city takes care of')],
      },
      {
        id: 'voto3', lugar: FRENTE, desenho: votantes, nome: t('Quem vota', 'Voters'), titulo: t('Quem vota escolhe:', 'Voters choose:'),
        corpo: <p>{t('o prefeito com o vice e os vereadores.', 'the mayor with the vice mayor, and the city councilors.')}</p>, fontes: poderes('art. 29', 'eleição do prefeito, do vice e dos vereadores', 'election of the mayor, vice mayor and councilors'),
      },
    ],
  ]
}

/** O começo do site: o país, o estado e a cidade como três quarteirões. São o caminho e, ao mesmo tempo, o desenho de quem faz o quê. */
export default function Inicio4() {
  const [entenda, ...andares] = destinos()
  const niveis = useNiveis()
  const txt = paraQue()
  return (
    <>
      <Palco className="pt-1 pb-6">
        <div className="grid items-end gap-x-10 gap-y-3 lg:grid-cols-[1.25fr_1fr]">
          <div>
            <h1 className="text-[1.75rem] leading-[1.08] font-extrabold md:text-[2.75rem]">{titulo()}</h1>
            <CampoBusca grande className="mt-3 w-full max-w-lg border-white/30 bg-palco-2 text-palco-texto hover:bg-assento-2/60 focus-visible:ring-destaque max-md:h-12 md:mt-4 [&_kbd]:border-white/25 [&_kbd]:bg-transparent" />
          </div>
          <Ir para={entenda.para} className="group flex items-center gap-3 rounded-xl bg-destaque px-4 py-2.5 text-destaque-texto outline-none transition-colors hover:bg-destaque/90 focus-visible:ring-3 focus-visible:ring-white md:py-3.5">
            <span aria-hidden="true" className="text-3xl leading-none font-extrabold md:text-4xl">1</span>
            <span className="min-w-0 flex-1">
              <span className="flex flex-wrap items-baseline gap-x-2 text-lg leading-tight font-extrabold">{t('Comece por aqui: entenda', 'Start here: learn')}</span>
              <span className="block leading-snug max-md:hidden">{txt[0]}</span>
            </span>
            <ArrowRight aria-hidden="true" className="size-5 shrink-0" />
          </Ir>
        </div>
        <h2 className="mt-4 text-lg font-extrabold md:mt-6 md:text-xl">{t('Quem governa, quem faz as leis e quem julga?', 'Who governs, who makes the laws and who judges?')}</h2>
        <ol className="mt-1 grid gap-x-8 gap-y-1 md:grid-cols-3">
          {andares.map((d, i) => (
            <li key={d.para} className="grid items-center gap-x-3 max-md:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)] letrona:max-[420px]:grid-cols-1">
              <Quarteirao n={2} lotes={niveis[i]} rotulo={d.nome} />
              <Ir para={d.para} className="group flex items-center gap-2.5 self-stretch rounded-xl px-2 py-2 outline-none transition-colors hover:bg-palco-2 focus-visible:ring-3 focus-visible:ring-destaque max-md:-mr-2 max-md:flex-col max-md:items-start max-md:justify-center max-md:gap-0.5 md:mt-1 md:bg-palco-2/60 md:px-4 md:py-3">
                <span aria-hidden="true" className="text-3xl leading-none font-extrabold text-palco-suave tabular-nums md:text-4xl">{i + 2}</span>
                <span className="min-w-0 md:flex-1">
                  <span className="flex flex-wrap items-center gap-x-2 text-xl leading-tight font-extrabold md:items-baseline">{d.nome} <ArrowRight aria-hidden="true" className="size-5 text-palco-suave md:hidden" /></span>
                  <span className="block text-[0.9375rem] leading-snug text-palco-suave max-md:hidden">{txt[i + 1]}</span>
                </span>
                <ArrowRight aria-hidden="true" className="size-5 shrink-0 text-palco-suave transition-transform group-hover:translate-x-1 max-md:hidden" />
              </Ir>
            </li>
          ))}
        </ol>
        <div className="mt-3 flex flex-wrap items-center gap-x-8 gap-y-2">
          <Toque>{t('Toque num prédio para saber o que ele faz.', 'Tap a building to see what it does.')}</Toque>
          <p className="text-sm text-palco-suave">{promessa()}</p>
        </div>
      </Palco>
      <Folha>
        <UltimasVotacoes n={3} />
        <p className="mt-8 flex flex-wrap items-center gap-x-4 gap-y-3 border-t pt-6">
          <span className="min-w-60 flex-1 text-lg font-bold">{t('Conhece alguém que ia gostar de entender a política?', 'Know someone who would like to understand politics?')}</span>
          <Compartilhar origem="inicio" caminho="/" className="h-11 px-4 text-base font-bold">{t('Compartilhar o site', 'Share the site')}</Compartilhar>
        </p>
      </Folha>
    </>
  )
}
