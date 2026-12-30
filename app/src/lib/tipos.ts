export type Fonte = { veiculo: string; titulo: string; url: string; data?: string }
export type Fontes = Fonte | Fonte[] | null | undefined
export type Eleicao2026 = { situacao: string; cargo?: string; txt?: string; txt_en?: string; fonte?: Fonte }

/** Uma pessoa em qualquer lista do site. Sem id = lista de um mandato que já passou (só nome e partido, do TSE). */
export type Gente = {
  id?: string
  nome: string
  nomeCivil?: string
  cargo?: string
  partido?: string | null
  uf?: string
  foto?: string | null
  genero?: 'M' | 'F'
  eleicao2026?: Eleicao2026
  nota?: string
  votos?: number
  situacao?: string
  exercicio?: string
  exercicio_en?: string
  url?: string
  desde?: string
  fontes?: Fontes
}
export type ListaCasa = { total: number; porPartido: { partido: string; n: number }[]; membros: Gente[]; fonte: Fonte; atualizado: string }
export type Mandato = { inicio?: string; fim?: string; situacao?: string; obs?: string | null; obs_en?: string; fonte?: Fontes; como?: string }
export type Executivo = { presidente: Gente & { mandato: Mandato }; vice: Gente & { mandato: Mandato }; fontes?: Fonte[] }
export type Ministerio = {
  id: string; ministerio: string; ministerio_en?: string; oQueFaz: string; oQueFaz_en?: string; nome?: string; genero?: 'M' | 'F'
  partido?: string | null; interino?: boolean; desde?: string; fonte?: Fontes; nota?: string; nota_en?: string; vago?: boolean
}
export type Ministros = { atualizado: string; mandatoInicio: string; ministerios: Ministerio[] }

/** A votação do nome no Senado. O voto é secreto: só existe o total. */
type Sabatina = { url?: string; minimoSim?: number; fontes?: Fonte[]; plenario?: { data: string; sim: number; nao: number; abstencao?: number | null; total?: number; resultado: string } }
export type MinistroStf = Gente & {
  id: string; papel?: string | null; decano?: boolean; turma: number | null; posse?: { data: string } | string; nascimento?: string
  naturalidade?: string; aposentadoria?: { data: string; idade: number; fontes?: Fonte[] }
  indicacao?: { presidente: string; presidenteGenero?: string; data: string; fontes?: Fonte[]; vaga?: { nome?: string; de?: string } }
  senado?: Sabatina
}
export type Vaga = {
  de: string; motivo: string; desde: string; pendente: boolean; fontes?: Fonte[]
  indicacoes: (Sabatina & { nome: string })[]
}
export type Stf = { cadeiras: number; maioriaSenado?: number; ministros: MinistroStf[]; vagas: Vaga[]; fontes: Fonte[]; conferido: string; presidencia: { presidente: string; vice: string } }

export type Placar = Partial<Record<'Sim' | 'Não' | 'Abstenção' | 'Obstrução' | 'Outro', number>> & { total: number }
export type VotacaoResumo = {
  data: string; hora?: string; propostaId?: string; proposta?: string; descricao: string; resultado?: string | null
  categoria: string; placar: Placar; url: string
}
export type Catalogo = { atualizado: string; fonte: Fonte; votacoes: Record<string, VotacaoResumo> }
export type Votacao = {
  data: string; hora?: string; descricao: string; resultado?: string | null; categoria: string; placar: Placar; url: string
  proposta?: { sigla?: string; url?: string; ementa?: string } | null
  quorum?: { regra: string; minimoSim?: number; presentes?: number } | null
  orientacaoPartidos?: Record<string, { orientacao: string | null; lideranca?: string; tipo?: string }>
  votos: [string, string, string, string, string][]
  aviso?: string | null; aviso_en?: string | null; fontes?: Fonte[]; atualizado?: string
}

export type Proposta = {
  id: string; sigla: string; tipo: string; data: string; ementa: string; status: string; statusTxt?: string; dataStatus?: string
  papel: 'autor' | 'coautor'; temas?: string[]; url: string; lei?: { nome?: string; url?: string } | null
}
/** Governo e Assembleia de um estado. Quem é cada pessoa está aqui; dados/pessoas só traz os extras dela. */
type GenteEstado = Gente & { nascimento?: string; comoAssumiu?: string; comoAssumiu_en?: string; situacao2022?: string }
export type Estado = {
  uf: string; nome: string; atualizado: string; governador?: GenteEstado | null; vice?: GenteEstado | null
  deputadosEstaduais?: { eleicao: number; fonte?: Fonte; membros: GenteEstado[] }
}
export type Perfil = Gente & {
  id: string; tipo: string; municipio?: string | null; fotoCredito?: string; nascimento?: string; naturalidade?: string
  escolaridade?: string; ocupacao?: { txt: string; ano: number; fonte: Fonte }; mandato?: Mandato
  mandatosAnteriores?: { cargo: string; inicio?: string; fim?: string }[]
  eleicao?: { ano: number; cargo: string; votos?: number; situacao?: string; situacao_en?: string; fonte?: Fonte }
  bens?: { ano: number; total: number; fonte: Fonte } | null
  links?: { oficial?: string; email?: string; redes?: (string | { nome?: string; url: string })[] }
  comissoes?: { sigla?: string; nome?: string; papel?: string }[]
  atualizado?: string
  propostas?: {
    escopo?: string; escopo_en?: string; resumo: Record<string, number>; porTema?: { tema: string; n: number }[]
    outros?: { total: number; url?: string; txt?: string }; apoios?: { total: number; txt?: string }; fonte: Fonte; lista: Proposta[]
  } | null
  gastos?: {
    ano: number; total: number; porTipo: { tipo: string; valor: number }[]; mandatoTotal?: number; desde?: string
    meses?: number[]; obs?: string; obs_en?: string; fonte: Fonte
  } | null
  votacoes?: {
    escopo?: string; escopo_en?: string; resumo?: Record<string, number>; fonte: Fonte; arquivo?: string
    votos?: [string, string, string?, string?][]
  } | null
  executivo?: {
    leisSancionadas?: number; vetos?: number; vetosTotais?: number; vetosParciais?: number; periodo?: { inicio?: string }
    nota?: string; nota_en?: string; obs?: string; obs_en?: string; fonte?: Fontes; fontes?: Fonte[]
  }
}

export type Cidade = {
  ibge: string; nome: string; uf: string; atualizado: string
  prefeito?: Prefeitura | null; vice?: Prefeitura | null
  aviso?: string; aviso_en?: string
  maisVotado2024?: { txt: string; txt_en?: string; motivos?: string[]; processo?: string; fontes: Fonte[] }
  vereadores: {
    total: number; aviso?: string; aviso_en?: string; fonte?: Fonte; membros: Gente[]; oficial?: boolean
    infoCasa?: {
      casa: string; casa_en?: string; site?: string; cobertura?: Record<string, boolean>; notas?: string[]; notas_en?: string[]; conferido?: string
    }
  }
  onde?: {
    camara?: { site?: string; propostas?: string; votacoes?: string; sic?: string; motivo?: string; motivo_en?: string }
    prefeitura?: { site?: string; transparencia?: string; sic?: string; diarioOficial?: { nome: string; url: string } }
  }
}
export type Prefeitura = Gente & {
  interino?: boolean; comoAssumiu?: string; comoAssumiu_en?: string; vago?: boolean; txt?: string; txt_en?: string
  deixou?: { txt?: string; txt_en?: string; fontes?: Fonte[] }; aConfirmar?: boolean; votosDaChapa?: boolean
  executivo?: { leisSancionadas?: number; periodo?: { inicio?: string }; nota?: string; nota_en?: string; fonte?: Fonte }
}
export type VotacoesCidade = {
  total: number; recentes: number; atualizado: string; escopo?: string; escopo_en?: string; fontes: Fonte[]
  pessoas: [string, string, string, ...unknown[]][]
  votacoes: {
    id: string; data: string; proposta: string; descricao: string; resultado?: string; url: string; placar: Placar
    votos: Record<string, number[]>; urlProposta?: string
  }[]
}
export type Termo = { id: string; eleicao: number; inicio: string; fim: string; rotulo: string; rotulo_en: string; aviso?: string; aviso_en?: string }
