import type { ReactNode } from 'react'
import { t } from '@/lib/idioma'
import type { Fonte as TipoFonte } from '@/lib/tipos'
import { camara, escola, lixo, onibus, policia, posto, praca, prefeitura, rua } from './modelosCidade'
import { constituicao } from './pecas'
import { Quarteirao } from './Quarteirao'

type Dono = 'cidade' | 'estado' | 'juntos'
export type Parte = { id: string; nome: string; titulo: string; dono: Dono; txt: string; fontes: TipoFonte[]; desenho(): string }

const lei = (nome: string, url: string, titulo: string): TipoFonte => ({ veiculo: nome, url, titulo })
const cf30 = () => constituicao('art. 30', 'do que a cidade cuida', 'what the city takes care of')
const cf211 = () => constituicao('art. 211', 'quem cuida de cada parte da educação', 'who takes care of each part of education')
export const agenciaPrefeitos = (): TipoFonte => ({
  veiculo: 'Agência Câmara', data: '2024-09-26', url: 'https://www.camara.leg.br/noticias/1098891-conheca-as-funcoes-de-prefeitos-e-vereadores-e-como-fiscaliza-los',
  titulo: 'Conheça as funções de prefeitos e vereadores e como fiscalizá-los',
})
const eleicao = () => constituicao('art. 29', 'eleição, mandato de 4 anos e número de vereadores', 'election, 4-year term and number of councilors')

/** De trás para a frente: os prédios altos no fundo, as ruas na frente. Os textos e as leis são os da página "Entenda" e de "Quem faz o quê". */
export const partesDaCidade = (): Parte[] => [
  {
    id: 'escola', nome: t('Escola', 'School'), titulo: t('Creches e escolas', 'Daycare centers and schools'), dono: 'cidade', desenho: escola,
    txt: t('A cidade cuida das creches, das pré-escolas e de escolas de ensino fundamental. O ensino médio fica principalmente com o estado.', 'The city takes care of daycare centers, preschools and elementary schools. High schools are mainly the job of the state.'),
    fontes: [cf211(), lei('LDB', 'https://www.planalto.gov.br/ccivil_03/leis/l9394.htm', 'Lei nº 9.394/1996 (Lei de Diretrizes e Bases da Educação), arts. 10, 11 e 30')],
  },
  {
    id: 'camara', nome: t('Câmara', 'Council'), titulo: t('Câmara Municipal', 'City Council'), dono: 'cidade', desenho: camara,
    txt: t('Aqui trabalham os vereadores. Eles fazem as leis da cidade e fiscalizam o prefeito.', 'This is where the councilors work. They make the city’s laws and oversee the mayor.'),
    fontes: [eleicao(), constituicao('art. 31', 'a Câmara fiscaliza a prefeitura', 'the council oversees the city government')],
  },
  {
    id: 'prefeitura', nome: t('Prefeitura', 'City hall'), titulo: t('Prefeitura', 'City hall'), dono: 'cidade', desenho: prefeitura,
    txt: t('É o governo da cidade. Quem comanda é o prefeito. O vice fica no lugar quando ele precisa se afastar.', 'It is the city’s government, headed by the mayor. The vice mayor stands in when the mayor is away.'),
    fontes: [eleicao(), cf30()],
  },
  {
    id: 'policia', nome: t('Polícia', 'Police'), titulo: t('Polícias Militar e Civil', 'Military and Civil Police'), dono: 'estado', desenho: policia,
    txt: t('Ficam na cidade, mas quem comanda é o governador do estado.', 'They are in the city, but they are under the command of the state governor.'),
    fontes: [constituicao('art. 144', 'as polícias e os bombeiros são do estado', 'police and fire departments belong to the state')],
  },
  {
    id: 'praca', nome: t('Praça', 'Square'), titulo: t('Praças', 'Squares'), dono: 'cidade', desenho: praca,
    txt: t('As praças são da cidade. Quem cuida é a prefeitura.', 'Squares belong to the city. The city government takes care of them.'),
    fontes: [lei('Lei 6.766', 'https://www.planalto.gov.br/ccivil_03/leis/l6766.htm', 'Lei nº 6.766/1979, art. 22 (ruas e praças passam a ser do município)')],
  },
  {
    id: 'posto', nome: t('Posto de saúde', 'Clinic'), titulo: t('Posto de saúde do bairro', 'Neighborhood health clinic'), dono: 'juntos', desenho: posto,
    txt: t('Quem cuida é a cidade, com ajuda do estado e do país. Juntos, eles fazem o SUS, o sistema público de saúde.', 'The city takes care of it, with help from the state and the country. Together they run the SUS, the public health system.'),
    fontes: [lei('Lei do SUS', 'https://www.planalto.gov.br/ccivil_03/leis/l8080.htm', 'Lei nº 8.080/1990 (Lei do SUS), arts. 4º, 17 e 18'), constituicao('art. 198', 'o SUS', 'the SUS')],
  },
  {
    id: 'lixo', nome: t('Lixo', 'Garbage'), titulo: t('Coleta de lixo', 'Garbage collection'), dono: 'cidade', desenho: lixo,
    txt: t('Recolher o lixo das casas e limpar as ruas é tarefa da cidade.', 'Collecting garbage from homes and cleaning the streets is the city’s job.'),
    fontes: [lei('Lei 11.445', 'https://www.planalto.gov.br/ccivil_03/_ato2007-2010/2007/lei/l11445.htm', 'Lei nº 11.445/2007 (saneamento básico), arts. 3º e 8º')],
  },
  {
    id: 'onibus', nome: t('Ônibus', 'Bus'), titulo: t('Ônibus dentro da cidade', 'Buses inside the city'), dono: 'cidade', desenho: onibus,
    txt: t('Os ônibus que circulam dentro da cidade são com a prefeitura.', 'The buses that run inside the city are up to the city government.'),
    fontes: [cf30()],
  },
  {
    id: 'rua', nome: t('Rua e luz', 'Streets, lights'), titulo: t('Ruas e luz dos postes', 'Streets and streetlights'), dono: 'cidade', desenho: rua,
    txt: t('Buraco na rua do bairro? Poste apagado? Quem conserta é a prefeitura.', 'A pothole in your street? A streetlight out? The city government fixes them.'),
    fontes: [lei('Lei 6.766', 'https://www.planalto.gov.br/ccivil_03/leis/l6766.htm', 'Lei nº 6.766/1979, art. 22 (ruas e praças passam a ser do município)'), constituicao('art. 149-A', 'a luz dos postes', 'street lighting')],
  },
]
/** Onde cada parte fica no quarteirão de 3 × 3. */
const LUGAR = [[0, 0], [0, 1], [1, 0], [0, 2], [1, 1], [2, 0], [1, 2], [2, 1], [2, 2]] as const
const quem: Record<Dono, () => string> = {
  cidade: () => t('Quem cuida: a cidade', 'Who takes care: the city'),
  estado: () => t('Quem cuida: o estado', 'Who takes care: the state'),
  juntos: () => t('Quem cuida: a cidade, com ajuda', 'Who takes care: the city, with help'),
}

/** A cidade em blocos. Cada um diz do que se trata e quem cuida daquilo. */
export function CenaCidade({ mais, className }: { mais?: Partial<Record<string, ReactNode>>; className?: string }) {
  return (
    <Quarteirao
      n={3} className={className} rotulo={t('Quem cuida de quê na cidade', 'Who takes care of what in the city')}
      lotes={partesDaCidade().map((p, i) => ({
        ...p, lugar: LUGAR[i], jeito: p.dono === 'estado' ? 'outro' : undefined, selo: quem[p.dono](),
        corpo: <><p>{p.txt}</p>{mais?.[p.id] && <div className="border-t pt-3">{mais[p.id]}</div>}</>,
      }))}
    />
  )
}
