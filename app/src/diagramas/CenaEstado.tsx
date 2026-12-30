import type { ReactNode } from 'react'
import { eDF } from '@/lib/estado'
import { t } from '@/lib/idioma'
import type { Fonte as TipoFonte } from '@/lib/tipos'
import { camara, policia } from './modelosCidade'
import { bombeiros, cidades, escolaMedia, estrada, hospital } from './modelosEstado'
import { palacioEstado, tribunal } from './modelosPoderes'
import { constituicao } from './pecas'
import { Quarteirao } from './Quarteirao'

type Dono = 'estado' | 'juntos' | 'cidade' | 'pais' | 'ninguem'
type Parte = { id: string; nome: string; titulo: string; dono: Dono; txt: string; fontes: TipoFonte[]; desenho?(): string }

const lei = (nome: string, url: string, titulo: string): TipoFonte => ({ veiculo: nome, url, titulo })
const seguranca = () => constituicao('art. 144', 'as polícias e os bombeiros são do estado', 'police and fire departments belong to the state')

/** De trás para a frente. Os textos são os de "Quem faz o quê"; as leis foram conferidas uma a uma no site do Planalto. */
function partes(uf: string): Parte[] {
  const df = eDF(uf)
  return [
    {
      id: 'escola', nome: t('Escola', 'School'), titulo: t('Escolas de ensino médio', 'High schools'), dono: 'estado', desenho: escolaMedia,
      txt: df
        ? t('O governo do Distrito Federal cuida do ensino médio e também do que é da cidade nos estados: creches, pré-escolas e ensino fundamental.', 'The Federal District’s government takes care of high schools and also of what cities do in the states: daycare centers, preschools and elementary schools.')
        : t('O ensino médio fica principalmente com o estado. O ensino fundamental ele divide com as cidades.', 'High schools are mainly the job of the state. It shares elementary schools with the cities.'),
      fontes: [constituicao('art. 211', 'quem cuida de cada parte da educação', 'who takes care of each part of education'), lei('LDB', 'https://www.planalto.gov.br/ccivil_03/leis/l9394.htm', 'Lei nº 9.394/1996 (Lei de Diretrizes e Bases da Educação), arts. 10, 11 e 30')],
    },
    {
      id: 'assembleia', nome: df ? t('Câmara', 'Chamber') : t('Assembleia', 'Assembly'), titulo: df ? t('Câmara Legislativa', 'Legislative Chamber') : t('Assembleia Legislativa', 'State Legislative Assembly'), dono: 'estado', desenho: camara,
      txt: df
        ? t('Aqui trabalham os deputados distritais. Eles fazem as leis do Distrito Federal e fiscalizam o governador.', 'This is where district deputies work. They make the Federal District’s laws and oversee the governor.')
        : t('Aqui trabalham os deputados estaduais. Eles fazem as leis do estado e fiscalizam o governador.', 'This is where state deputies work. They make the state’s laws and oversee the governor.'),
      fontes: [df ? constituicao('art. 32', 'o Distrito Federal, o governador e os deputados distritais', 'the Federal District, the governor and the district deputies') : constituicao('art. 27', 'os deputados estaduais', 'state deputies')],
    },
    {
      id: 'palacio', nome: t('Governo', 'Government'), titulo: df ? t('Governo do Distrito Federal', 'Government of the Federal District') : t('Governo do estado', 'State government'), dono: 'estado', desenho: palacioEstado,
      txt: t('Quem comanda é o governador ou a governadora. O vice fica no lugar quando ele precisa se afastar.', 'It is headed by the governor. The vice governor stands in when the governor is away.'),
      fontes: [df ? constituicao('art. 32', 'o Distrito Federal, o governador e os deputados distritais', 'the Federal District, the governor and the district deputies') : constituicao('art. 28', 'o governador e o vice', 'the governor and the vice governor')],
    },
    {
      id: 'tribunal', nome: t('Justiça', 'Courts'), titulo: t('Tribunal de Justiça', 'State Court of Justice'), dono: df ? 'pais' : 'estado', desenho: tribunal,
      txt: df
        ? t('Resolve as brigas que chegam à Justiça. No Distrito Federal, quem organiza e paga o tribunal é o país, não o governador.', 'It settles the disputes that reach the courts. In the Federal District, the country, not the governor, organizes and pays for the court.')
        : t('Resolve as brigas que chegam à Justiça do estado. Os juízes não são escolhidos pelo voto nem recebem ordens do governador.', 'It settles the disputes that reach the state’s courts. Judges are not elected and do not take orders from the governor.'),
      fontes: df ? [constituicao('art. 21, XIII', 'o país organiza e mantém a Justiça do Distrito Federal', 'the country organizes and maintains the Federal District’s courts')]
        : [constituicao('art. 125', 'cada estado organiza a sua Justiça', 'each state organizes its own courts'), constituicao('arts. 2º e 93, I', 'os poderes são independentes; os juízes entram por concurso', 'the branches are independent; judges enter through public exams')],
    },
    {
      id: 'policia', nome: t('Polícia', 'Police'), titulo: t('Polícias Militar e Civil', 'Military and Civil Police'), dono: 'estado', desenho: policia,
      txt: t('A Polícia Militar cuida da segurança nas ruas. A Polícia Civil investiga os crimes. Quem comanda as duas é o governador.', 'The Military Police keep the streets safe. The Civil Police investigate crimes. The governor commands both.')
        + (df ? t(' No Distrito Federal, quem paga as polícias é o país.', ' In the Federal District, the country pays for the police.') : ''),
      fontes: df ? [seguranca(), constituicao('art. 21, XIV', 'o país mantém as polícias e os bombeiros do Distrito Federal', 'the country maintains the Federal District’s police and fire departments')] : [seguranca()],
    },
    {
      id: 'hospital', nome: t('Hospital', 'Hospital'), titulo: t('Hospitais de referência', 'Major hospitals'), dono: 'juntos', desenho: hospital,
      txt: df
        ? t('O Distrito Federal cuida dos hospitais e também dos postos de saúde. Junto com o país, ele faz o SUS, o sistema público de saúde.', 'The Federal District takes care of hospitals and also of health clinics. Together with the country, it runs the SUS, the public health system.')
        : t('O estado cuida dos hospitais que recebem gente de várias cidades e dos bancos de sangue. Junto com as cidades e o país, ele faz o SUS, o sistema público de saúde.', 'The state takes care of hospitals that serve people from several cities and of blood banks. Together with the cities and the country, it runs the SUS, the public health system.'),
      fontes: [lei('Lei do SUS', 'https://www.planalto.gov.br/ccivil_03/leis/l8080.htm', `Lei nº 8.080/1990 (Lei do SUS), arts. 4º, 17${df ? ', 18 e 19' : ' e 18'}`), constituicao('art. 198', 'o SUS', 'the SUS')],
    },
    {
      id: 'bombeiros', nome: t('Bombeiros', 'Firefighters'), titulo: t('Corpo de Bombeiros', 'Fire department'), dono: 'estado', desenho: bombeiros,
      txt: t('Ajudam as pessoas em incêndios, enchentes e outros desastres. Quem comanda é o governador.', 'They help people in fires, floods and other disasters. The governor is in command.')
        + (df ? t(' No Distrito Federal, quem paga é o país.', ' In the Federal District, the country pays for them.') : ''),
      fontes: df ? [seguranca(), constituicao('art. 21, XIV', 'o país mantém as polícias e os bombeiros do Distrito Federal', 'the country maintains the Federal District’s police and fire departments')] : [seguranca()],
    },
    {
      id: 'estrada', nome: t('Estrada', 'Road'), titulo: df ? t('Estradas do Distrito Federal', 'Roads of the Federal District') : t('Estradas estaduais', 'State roads'), dono: 'estado', desenho: estrada,
      txt: df
        ? t('Cada governo cuida do trânsito e das placas nas suas estradas. As do Distrito Federal (DF) são com o governador; as do país (BR) são com o governo federal.', 'Each government takes care of traffic and signs on its own roads. The Federal District’s roads (DF) are up to the governor; national roads (BR) are up to the federal government.')
        : t('Cada governo cuida do trânsito e das placas nas suas estradas. As do estado são com o governador; as do país (as BR) são com o governo federal.', 'Each government takes care of traffic and signs on its own roads. State roads are up to the governor; national roads (named BR) are up to the federal government.'),
      fontes: [lei('Código de Trânsito', 'https://www.planalto.gov.br/ccivil_03/leis/l9503compilado.htm', 'Lei nº 9.503/1997 (Código de Trânsito Brasileiro), art. 21')],
    },
    df
      ? {
          id: 'cidades', nome: t('Sem prefeitura', 'No city hall'), titulo: t('Aqui não tem prefeitura', 'There is no city hall here'), dono: 'ninguem',
          txt: t('O Distrito Federal não é dividido em cidades com prefeito e vereadores. Quem cuida dessas coisas é o próprio governo do DF, e as leis são feitas pela Câmara Legislativa.', 'The Federal District is not divided into cities with mayors and city councilors. The Federal District’s own government takes care of those things, and its laws are made by the Legislative Chamber.'),
          fontes: [constituicao('art. 32', 'o Distrito Federal não pode ser dividido em municípios', 'the Federal District may not be divided into cities')],
        }
      : {
          id: 'cidades', nome: t('Cidades', 'Cities'), titulo: t('As cidades do estado', 'The state’s cities'), dono: 'cidade', desenho: cidades,
          txt: t('Cada cidade tem o seu prefeito e a sua Câmara Municipal. Elas cuidam das ruas, do lixo, das creches e dos postos de saúde.', 'Each city has its own mayor and city council. They take care of streets, garbage, daycare centers and health clinics.'),
          fontes: [constituicao('arts. 29 e 30', 'o prefeito, a Câmara Municipal e do que a cidade cuida', 'the mayor, the city council and what the city takes care of')],
        },
  ]
}
const LUGAR = [[0, 0], [0, 1], [1, 0], [0, 2], [1, 1], [2, 0], [1, 2], [2, 1], [2, 2]] as const
const quem: Record<Dono, (df: boolean) => string> = {
  estado: (df) => (df ? t('Quem cuida: o Distrito Federal', 'Who takes care: the Federal District') : t('Quem cuida: o estado', 'Who takes care: the state')),
  juntos: (df) => (df ? t('Quem cuida: o Distrito Federal, com ajuda', 'Who takes care: the Federal District, with help') : t('Quem cuida: o estado, com ajuda', 'Who takes care: the state, with help')),
  cidade: () => t('Quem cuida: cada cidade', 'Who takes care: each city'), pais: () => t('Quem cuida: o país', 'Who takes care: the country'), ninguem: () => t('Quem cuida: o Distrito Federal', 'Who takes care: the Federal District'),
}

/** O estado em blocos. Cada um diz do que se trata e quem cuida daquilo. */
export function CenaEstado({ uf, mais, className }: { uf: string; mais?: Partial<Record<string, ReactNode>>; className?: string }) {
  return (
    <Quarteirao
      n={3} className={className} rotulo={eDF(uf) ? t('Quem cuida de quê no Distrito Federal', 'Who takes care of what in the Federal District') : t('Quem cuida de quê no estado', 'Who takes care of what in the state')}
      lotes={partes(uf).map((p, i) => ({
        ...p, lugar: LUGAR[i], jeito: p.dono === 'ninguem' ? 'vazio' : p.dono === 'cidade' || p.dono === 'pais' ? 'outro' : undefined, chao: p.dono === 'ninguem', recuo: p.id === 'assembleia' || p.id === 'estrada', selo: quem[p.dono](eDF(uf)),
        corpo: <><p>{p.txt}</p>{mais?.[p.id] && <div className="border-t pt-3">{mais[p.id]}</div>}</>,
      }))}
    />
  )
}
