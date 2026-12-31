import { t } from '@/lib/idioma'

export type FonteAula = { id: string; titulo: string; veiculo: string; url: string; data?: string }
export type Palavra = { termo: string; simples: string }
export type Item = { ic?: string; txt: string }
export type Cartao = { ic?: string; titulo: string; txt?: string; dados?: { rot: string; val: string }[]; mais?: string }
export type Coluna = { ic?: string; titulo: string; itens?: string[]; exemplo?: string }
export type Passo = { ic?: string; titulo: string; txt?: string }
export type Etapa = Passo & { fase: string; quando?: string; quem?: string }
type Cabeca = { titulo?: string; texto?: string; etiqueta?: string; ilustracao?: string; emoji?: string; fontes?: string[]; link?: { url: string; ic?: string; txt: string }; pular?: boolean }
export type SlideQuiz = Cabeca & { tipo: 'quiz'; pergunta: string; opcoes: string[]; certa: number; explica?: string }
export type Simulador = Cabeca & { tipo: 'simulador' } & (
    | { id: 'quem-cuida'; itens: { ic?: string; txt: string; quem: 'pais' | 'estado' | 'cidade' | 'todos'; explica?: string }[] }
    | { id: 'quociente'; cadeiras: number; partidos: { nome: string; votos: number }[]; passos?: string[] }
    | { id: 'votos-precisos'; casas: { nome: string; total: number; quem: string }[]; opcoes: { ic?: string; nome: string; explica?: string; casas: { sim: number; nao: number; rot?: string }[] }[] }
    | { id: 'caminho-voto'; fases: { id: string; ic?: string; nome: string }[]; etapas: Etapa[] }
    | { id: 'caminho-lei'; passos: Passo[] }
    | { id: 'lacre-digital'; inicial?: string; explica?: string }
    | { id: 'confira-boletim'; aviso?: string; secao?: { municipio?: string; zona?: string; secao?: string; local?: string }; aptos?: number; linhas: { nome: string; papel: number; site: number }[]; acerto?: string; erro?: string; qr?: string }
  )
export type De<I extends Simulador['id']> = Extract<Simulador, { id: I }>
export type Slide =
  | (Cabeca & { tipo: 'abertura' })
  | (Cabeca & { tipo: 'explica'; itens?: Item[]; coruja?: string })
  | (Cabeca & { tipo: 'cards'; cards: Cartao[] })
  | (Cabeca & { tipo: 'comparar'; colunas: Coluna[] })
  | (Cabeca & { tipo: 'numeros'; numeros: { val: string; rot: string; ic?: string }[]; nota?: string })
  | (Cabeca & { tipo: 'passos'; passos: Passo[] })
  | (Cabeca & { tipo: 'historia'; quadros: Item[]; moral?: string })
  | SlideQuiz
  | Simulador
export type TipoDe<T extends Slide['tipo']> = Extract<Slide, { tipo: T }>
export type Parte = {
  parte: number; ic: string; nome: string; resumo: string; fontes?: FonteAula[]; glossario?: Palavra[]; slides: Slide[]
  avancado?: { nome: string; resumo?: string; convite?: string; botao?: string; slides: Slide[] }
  enderecos_antigos?: Record<string, string>
}

/** Nome e resumo de cada parada: o mapa aparece antes de qualquer conteúdo chegar. */
export const PARADAS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10] as const
export const paradas = (): { n: number; nome: string; curto: string; resumo: string }[] => [
  { n: 1, nome: t('O que é política?', 'What is politics?'), curto: t('O que é política?', 'What is politics?'), resumo: t('O que é política e democracia, para que serve a Constituição e de onde vem o dinheiro de todos.', 'What politics and democracy are, what the Constitution is for, and where everyone\'s money comes from.') },
  { n: 2, nome: t('Os Três Poderes', 'The Three Branches'), curto: t('Os Três Poderes', 'The Three Branches'), resumo: t('Como o poder é dividido em Legislativo, Executivo e Judiciário, e como um Poder controla o outro.', 'How power is divided into the Legislative, the Executive and the Judiciary, and how one branch keeps a check on another.') },
  { n: 3, nome: t('País, estado e cidade', 'Country, state and city'), curto: t('País, estado e cidade', 'Country, state, city'), resumo: t('Como o Brasil se divide em União, estados e municípios, e quem cuida de cada coisa perto de você.', 'How Brazil is divided into the Union, the states and the municipalities, and who takes care of each thing near you.') },
  { n: 4, nome: t('Os cargos, um por um', 'Each office, one by one'), curto: t('Os cargos', 'The offices'), resumo: t('Quem faz o quê: presidente, governador, prefeito, senador, deputados e vereador, com mandato, idade mínima, salário e partido, e o que são os ministérios.', 'Who does what: president, governor, mayor, senator, deputies and city councilor, with term of office, minimum age, salary and party, and what the ministries are.') },
  { n: 5, nome: t('O Congresso Nacional', 'The National Congress'), curto: t('O Congresso', 'Congress'), resumo: t('Como funciona o Congresso: Câmara e Senado, comissões, Plenário, quem comanda e o que ele faz além de leis.', 'How Congress works: the Chamber and the Senate, committees, the Plenary, who is in charge and what it does besides making laws.') },
  { n: 6, nome: t('Como nasce uma lei', 'How a law is made'), curto: t('Como nasce uma lei', 'How a law is made'), resumo: t('O caminho de uma lei, da ideia até o Diário Oficial, os tipos de proposta, os votos necessários e o orçamento.', 'The path of a law, from the idea to the Official Gazette, the types of proposals, the votes needed and the budget.') },
  { n: 7, nome: t('Como funcionam as eleições', 'How elections work'), curto: t('As eleições', 'Elections'), resumo: t('Quando tem eleição, quem vota, como o voto é protegido e como os votos viram cadeiras.', 'When there are elections, who votes, how the vote is protected and how votes turn into seats.') },
  { n: 8, nome: t('Quem julga e quem fiscaliza', 'Who judges and who oversees'), curto: t('Quem julga e fiscaliza', 'Who judges and checks'), resumo: t('Quem julga, quem investiga e quem confere o trabalho de quem está no poder, e como todo mundo pode ajudar a fiscalizar.', 'Who judges, who investigates and who checks the work of the people in power, and how everyone can help oversee them.') },
  { n: 9, nome: t('Como você pode participar', 'How you can take part'), curto: t('Como participar', 'Taking part'), resumo: t('Os jeitos de participar da política além do voto, alguns desde criança.', 'Ways to take part in politics beyond voting, some of them even as a child.') },
  { n: 10, nome: t('A urna eletrônica por dentro', 'Inside the voting machine'), curto: t('A urna por dentro', 'The voting machine'), resumo: t('Como o seu voto vai da urna até o resultado, quem confere cada passo e o que alguém teria de vencer para mudar um voto sem ser percebido.', 'How your vote goes from the voting machine to the result, who checks each step and what someone would have to get past to change a vote without being noticed.') },
]

const pastas = import.meta.glob<{ default: Parte }>('../../../../conteudo/entenda/**/parte-*.json')
const raiz = '../../../../conteudo/entenda/'
const guardadas = new Map<string, Promise<{ parte: Parte; traduzida: boolean }>>()

export function carregaParte(n: number, en: boolean, teste: boolean) {
  const k = `${n}${en}${teste}`
  const ja = guardadas.get(k)
  if (ja) return ja
  const vai = (async () => {
    if (teste && n === 1) return { parte: (await import('../../../../testes/parte-teste.json')).default as unknown as Parte, traduzida: true }
    const pega = pastas[`${raiz}${en ? 'en/' : ''}parte-${n}.json`]
    if (en && pega) {
      try {
        return { parte: (await pega()).default, traduzida: true }
      } catch {
        /* sem a tradução, mostra o original em português e avisa */
      }
    }
    const pt = pastas[`${raiz}parte-${n}.json`]
    if (!pt) throw new Error('404')
    return { parte: (await pt()).default, traduzida: !en }
  })()
  guardadas.set(k, vai)
  vai.catch(() => guardadas.delete(k))
  return vai
}

type Frase = { pt: string; en: string; de: string }
/** As frases curtas da história: o que aparece antes de "Saber mais". `de` diz de que pedaço do passo cada uma saiu. */
type PerguntaCurta = { pergunta: string; opcoes: string[] }
export type Historia = { parte: number; passos: { titulo?: Frase; linhas: Frase[]; fontes?: string[]; quiz?: { pt: PerguntaCurta; en: PerguntaCurta } }[] }
/** Troca a pergunta comprida pela curta, quando a história tem uma. A original fica em "Saber mais". */
export const comCurtas = (h: Historia | undefined, passos: Slide[], en: boolean) =>
  passos.map((s, i) => {
    const q = s.tipo === 'quiz' && h?.passos[i]?.quiz
    return q ? { ...s, ...q[en ? 'en' : 'pt'] } as Slide : s
  })
const historias = import.meta.glob<{ default: Historia }>('../../../../conteudo/entenda/historia/parte-*.json')
export async function carregaHistoria(p: Parte, avancado = false): Promise<Historia | undefined> {
  try {
    const h = (await historias[`${raiz}historia/parte-${p.parte}${avancado ? '-avancado' : ''}.json`]?.())?.default
    return h?.passos.length === trilhaDe(p, avancado).passos.length ? h : undefined
  } catch {
    return undefined
  }
}

export type Trilha = { passos: Slide[]; avancado: boolean }
export const temAvancado = (p: Parte) => !!p.avancado?.slides?.length
export function trilhaDe(p: Parte, avancado: boolean): Trilha {
  const av = avancado && temAvancado(p)
  const lista = av ? p.avancado!.slides : (p.slides ?? [])
  const comeco: Slide[] = lista.some((s) => s.tipo === 'abertura') ? [] : [av ? { tipo: 'abertura', titulo: p.avancado!.nome } : { tipo: 'abertura', titulo: p.nome, texto: p.resumo }]
  return { passos: [...comeco, ...lista], avancado: av }
}

export type Endereco = { n: number; avancado: boolean; passo: number; mais?: boolean }
export function leEndereco(hash: string): Endereco | null {
  const m = /^#parte-(\d+)(-avancado)?(?:-(\d+))?(-mais)?$/.exec(hash)
  return m && { n: +m[1], avancado: !!m[2], passo: Math.max(1, +(m[3] ?? 1)), mais: !!m[4] }
}
export const endereco = ({ n, avancado, passo, mais }: Endereco) => `#parte-${n}${avancado ? '-avancado' : ''}${passo > 1 ? '-' + passo : ''}${mais ? '-mais' : ''}`
/** Endereços de antes da divisão da parte 10 (#parte-10-15 a #parte-10-28) e passos que passam do fim. */
export function acertaEndereco(p: Parte, e: Endereco): Endereco {
  const total = (av: boolean) => trilhaDe(p, av).passos.length + 1
  let { avancado, passo } = e
  if (avancado && !temAvancado(p)) avancado = false
  const antigo = !avancado && passo > total(false) ? p.enderecos_antigos?.[String(passo)] : undefined
  if (antigo) {
    avancado = antigo.startsWith('avancado')
    passo = +(/(\d+)$/.exec(antigo)?.[1] ?? 1)
  }
  return { n: e.n, avancado, passo: Math.min(passo, total(avancado)), mais: e.mais && passo < total(avancado) }
}

const limpa = (s: string) => s.replace(/\*\*|\{\{|\}\}/g, '')
export function tituloDoPasso(s: Slide, p: Parte) {
  const x = limpa(s.tipo === 'quiz' ? t('Pergunta: ', 'Question: ') + s.pergunta : s.titulo || p.nome)
  return x.length > 110 ? x.slice(0, 108).replace(/\s+\S*$/, '') + '…' : x
}

const norm = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim()
const FORA = new Set(['fontes', 'ic', 'tipo', 'id', 'ilustracao', 'emoji', 'quem'])
const textoDe = (v: unknown): string =>
  typeof v === 'string' ? v : Array.isArray(v) ? v.map(textoDe).join(' ') : v && typeof v === 'object' ? Object.entries(v).map(([k, x]) => (FORA.has(k) ? '' : textoDe(x))).join(' ') : ''
/** As palavras difíceis que aparecem neste passo. */
export function palavrasDo(s: Slide, p: Parte) {
  const txt = ` ${norm(textoDe(s))} `
  return (p.glossario ?? []).filter((g) => {
    const k = norm(g.termo)
    return k && (txt.includes(` ${k} `) || txt.includes(` ${k}s `))
  }).slice(0, 4)
}
export const glossarioDe = (p: Parte) => [...(p.glossario ?? [])].sort((a, b) => norm(a.termo).localeCompare(norm(b.termo)))
export const fontesDe = (ids: string[] | undefined, p: Parte) => (ids ?? []).flatMap((id) => p.fontes?.find((f) => f.id === id) ?? [])
export const fontesDo = (s: Slide, p: Parte) => fontesDe(s.fontes, p)