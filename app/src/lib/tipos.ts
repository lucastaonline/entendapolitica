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
type Sabatina = { url?: string; materia?: string; ccj?: { data: string; sim?: number; nao?: number; abstencao?: number | null; unanimidade?: boolean; aprovado?: boolean }; minimoSim?: number; fontes?: Fonte[]; plenario?: { data: string; sim: number; nao: number; abstencao?: number | null; total?: number; resultado: string } }
export type MinistroStf = Gente & {
  id: string; papel?: string | null; decano?: boolean; turma: number | null; posse?: { data: string; fontes?: Fonte[] } | string; nomeacao?: { data?: string; douData?: string; aPartirDe?: string; decreto?: string; dou?: string; fontes?: Fonte[] }; presideTurma?: boolean; links?: { gabinete?: string; pasta?: string; curriculo?: string }; nascimento?: string
  naturalidade?: string; aposentadoria?: { data: string; idade: number; fontes?: Fonte[] }
  indicacao?: { presidente: string; presidenteGenero?: string; data: string; mensagem?: string; dou?: string; fontes?: Fonte[]; vaga?: { nome?: string; de?: string; motivo?: string } }
  senado?: Sabatina
}
export type Vaga = {
  de: string; motivo: string; desde: string; pendente: boolean; fontes?: Fonte[]
  indicacoes: (Sabatina & { nome: string; tramitando?: boolean; chegou?: string })[]
}
export type Stf = { cadeiras: number; maioriaSenado?: number; ministros: MinistroStf[]; vagas: Vaga[]; fontes: Fonte[]; conferido: string; fonteTurmas?: Fonte[]; idadeLimite?: number; links?: { corteAberta?: string; corteAbertaSobre?: string }; decisoes?: { total: number; ano: number; fonte?: Fonte }; turmas?: { numero: number; nome: string; presidente?: string; membros: string[]; cadeiras: number }[]; regras?: { fontes?: Fonte[] }; presidencia: { presidente: string; vice: string; desde?: string; periodo?: string; anos?: number; fontes?: Fonte[] } }

export type Placar = Partial<Record<'Sim' | 'Não' | 'Abstenção' | 'Obstrução' | 'Outro', number>> & { total: number }
/** O texto que foi mesmo votado, quando a Casa guarda a votação na página de outra proposta. */
export type Votada = { sigla: string; ementa?: string; url?: string }
export type VotacaoResumo = {
  /** na lista, só o número da proposta que foi votada */ votada?: string; numeroNaVotacao?: string
  data: string; hora?: string; propostaId?: string; proposta?: string; descricao: string; resultado?: string | null
  categoria: string; placar: Placar; url: string
}
export type Catalogo = { atualizado: string; fonte: Fonte; votacoes: Record<string, VotacaoResumo> }
export type Votacao = {
  data: string; hora?: string; descricao: string; resultado?: string | null; categoria: string; placar: Placar; url: string
  proposta?: { sigla?: string; propostaId?: string; url?: string; ementa?: string; votada?: Votada; /** o número que a proposta tinha no dia, se mudou depois */ numeroNaVotacao?: string } | null
  quorum?: { regra: string; minimoSim?: number; presentes?: number } | null
  orientacaoPartidos?: Record<string, { orientacao: string | null; lideranca?: string; tipo?: string }>
  votos: [string, string, string, string, string][]
  /** O pedido de cada liderança, do jeito que a Casa publicou. `partidos` só quando o nome dela mostra quais são. */
  orientacoes?: Orientacao[]
  /** O que quer dizer cada código de voto do Senado. */
  legenda?: Record<string, string> | null
  presidente?: string | null
  /** A descrição oficial traz um placar que não bate com a soma dos votos de cada um. */
  aviso?: { oficial: Placar; contado: Placar } | null
  fontes?: Fonte[]; atualizado?: string
}
export type Orientacao = { lideranca: string; orientacao: string | null; tipo: string; partidos?: string[] }

export type Proposta = {
  id: string; sigla: string; tipo: string; data: string; ementa: string; status: string; statusTxt?: string; dataStatus?: string
  papel: 'autor' | 'coautor'; temas?: string[]; url: string; lei?: { nome?: string; url?: string } | null
}
/** Governo e Assembleia de um estado. Quem é cada pessoa está aqui; dados/pessoas só traz os extras dela. */
export type GenteEstado = Gente & { nascimento?: string; comoAssumiu?: string; comoAssumiu_en?: string; situacao2022?: string; vago?: boolean; txt?: string; txt_en?: string; extras?: boolean | 'cidade'; nota_en?: string; aConfirmar?: boolean; diarioOficial?: { nome?: string; url: string } }
/** O que se sabe do site de uma Assembleia ou Câmara Municipal, e o que falta nele. */
export type InfoCasa = {
  casa: string; casa_en?: string; sigla?: string; site?: string; sic?: string; cobertura?: Record<string, boolean | string>
  notas?: string[]; notas_en?: string[]; conferido?: string
}
/** Os endereços oficiais da cidade (dados/municipios). */
export type OndeVer = {
  camara?: { site?: string; propostas?: string; propostasOnline?: boolean; votacoes?: string; sistema?: string; api?: string; sic?: string; motivo?: string; motivo_en?: string; conferido?: string }
  prefeitura?: {
    site?: string; transparencia?: string; sic?: string; diarioOficial?: { nome?: string; url: string }; conferido?: string
    leis?: { nome?: string; url?: string; motivo?: string; motivo_en?: string; tipo?: string }
  }
}
export type Estado = {
  uf: string; nome: string; atualizado: string; governador?: GenteEstado | null; vice?: GenteEstado | null
  deputadosEstaduais?: { eleicao: number; total?: number; casa?: string; oficial?: boolean; aviso?: string; aviso_en?: string; fonte?: Fonte; infoCasa?: InfoCasa; membros: GenteEstado[] }
  capital?: { ibge: string; nome: string }; municipios?: number; aviso?: string; aviso_en?: string
  eleicaoGoverno?: number; senadores?: string[]; deputadosFederais?: string[]; fonteMunicipios?: Fonte
}
export type Perfil = Gente & {
  id: string; tipo: string; municipio?: { ibge: string; nome: string } | string | null; fotoCredito?: string; nascimento?: string; naturalidade?: string
  escolaridade?: string; ocupacao?: { txt: string; ano: number; fonte: Fonte }; mandato?: Mandato
  mandatosAnteriores?: { cargo: string; inicio?: string; fim?: string }[]
  eleicao?: { ano: number; cargo: string; votos?: number; situacao?: string; situacao_en?: string; fonte?: Fonte }
  bens?: { ano: number; total: number; fonte: Fonte } | null
  links?: { oficial?: string; email?: string; redes?: (string | { nome?: string; url: string })[] }
  comissoes?: { sigla?: string; nome?: string; papel?: string }[]
  atualizado?: string
  propostas?: {
    escopo?: string; escopo_en?: string; resumo: Record<string, number>; porTema?: { tema: string; n: number }[]
    outros?: { total?: number; url?: string; txt?: string; txt_en?: string }; apoios?: { total: number; txt?: string; txt_en?: string }; fonte: Fontes; lista?: Proposta[]
    nota?: string; nota_en?: string
    /** A lista foi cortada para só um mandato: a frase que diz qual. */
    doMandato?: string
  } | null
  gastos?: {
    ano: number; total: number; nome?: string; nome_en?: string; porTipo?: { tipo: string; valor: number }[]; mandatoTotal?: number; desde?: string
    meses?: (string | number)[]; obs?: string; obs_en?: string; fonte: Fonte
  } | null
  votacoes?: {
    escopo?: string; escopo_en?: string; resumo?: Record<string, number>; fonte: Fontes; arquivo?: string
    votos?: [string, string, string?, string?][]; lista?: VotoNaLista[]; de?: [string, string]
  } | null
  executivo?: {
    leisSancionadas?: number; vetos?: number; vetosTotais?: number; vetosParciais?: number; periodo?: { inicio?: string; fim?: string; ultimaLei?: string | null }
    leisPromulgadasPelaCasa?: number; leisPromulgadasAposVetoTotal?: number; notaLeis?: string; notaLeis_en?: string; notaVetos?: string; notaVetos_en?: string
    nota?: string; nota_en?: string; obs?: string; obs_en?: string; fonte?: Fontes; fontes?: Fonte[]
  } | null
  comoAssumiu?: string; comoAssumiu_en?: string; interino?: boolean; votosDaChapa?: boolean; escolaridadeFonte?: Fontes; nota_en?: string; federacao?: string
  avisoLista?: string; avisoLista_en?: string; infoCasa?: InfoCasa; onde?: OndeVer; diarioOficial?: { nome?: string; url: string }; fonte?: Fontes
  extras?: boolean | 'cidade'
  /** Só quando a tela mostra um mandato que já acabou. */
  antigo?: { lista?: string }
} & { [k: `eleito${number}`]: Partial<EleitoAntes> | undefined; [k: `situacao${number}`]: string | undefined }
export type EleitoAntes = { nome: string; nomeCivil?: string; partido?: string; votos?: number; votosDaChapa?: boolean; situacao?: string; situacao_en?: string; fonte?: Fontes; fontes?: Fonte[] }
export type VotoNaLista = {
  id?: string; data?: string; proposta?: string; descricao?: string; voto: string; resultado?: string; url?: string; categoria?: string; placar?: Placar
  ori?: string; oriDe?: string; urlProposta?: string
}

export type Cidade = {
  ibge: string; nome: string; uf: string; atualizado: string
  prefeito?: Prefeitura | null; vice?: Prefeitura | null
  aviso?: string; aviso_en?: string
  maisVotado2024?: { txt: string; txt_en?: string; motivos?: string[]; processo?: string; fontes: Fonte[] }
  vereadores: {
    total: number; aviso?: string; aviso_en?: string; fonte?: Fonte; membros: Gente[]; oficial?: boolean
    infoCasa?: InfoCasa
  }
  onde?: OndeVer
}
export type Prefeitura = Gente & {
  interino?: boolean; comoAssumiu?: string; comoAssumiu_en?: string; vago?: boolean; txt?: string; txt_en?: string; nota_en?: string
  deixou?: { txt?: string; txt_en?: string; fontes?: Fonte[] }; aConfirmar?: boolean; votosDaChapa?: boolean
  executivo?: { leisSancionadas?: number; periodo?: { inicio?: string }; nota?: string; nota_en?: string; fonte?: Fonte }
}
/** Votações de uma Assembleia (dados/votacoes/assembleias) ou Câmara Municipal (dados/votacoes/camaras). */
export type VotacoesCidade = {
  uf?: string; casa: string; nome?: string; nome_en?: string; site?: string
  total: number; recentes: number; atualizado: string; escopo?: string; escopo_en?: string; fontes: Fonte[]
  pessoas: [id: string, nome: string, partido: string | null, foto: string | null, genero?: 'M' | 'F' | null][]
  votacoes: VotacaoLocal[]
}
export type VotacaoLocal = {
  id: string; data: string; proposta?: string | null; descricao?: string | null; ementa?: string | null; resultado?: string | null; url: string; urlProposta?: string | null
  /** Algumas Casas não publicam a conta: só o voto de cada um. */
  placar?: Placar | null
  votos: Record<string, number[]>
}
export type EleitosBr = Pick<EleitosUf, 'senado' | 'fontes' | 'atualizado'> & {
  camara?: { posse: string; vagas: number; membros: Eleito[] }
  presidencia?: { posse: string; fim: string; presidente?: Eleito; vice?: Eleito }
  posses?: { presidente?: string; governador?: string; congresso?: string; assembleias?: { padrao: string; excecoes?: Record<string, string> } }
  contas?: Partial<Record<'presidencia' | 'governadores' | 'senado' | 'camara' | 'assembleias', Conta>>
}
/** Quem foi eleito em 2026 e ainda vai tomar posse (dados/eleitos). */
export type Eleito = {
  id: string; link?: string; tipo: string; cargo: string; uf: string; nome: string; genero?: 'M' | 'F'; partido?: string; foto?: string; votos?: number; votosDaChapa?: boolean; turno?: number
  situacao: string; situacao_en?: string; posse: string; chegada?: 'reeleicao' | 'troca' | 'novo'; atual?: { id: string; cargo: string; onde?: string }; antes?: { cargo: string; onde?: string }; suplentes?: Eleito[]
}
export type Conta = { total: number; reeleicao: number; troca: number; novo: number }
export type EleitosUf = {
  governo?: { posse: string; fim: string; governador?: Eleito; vice?: Eleito }
  senado?: { posse: string; fim?: string; fontes?: Fonte[]; eleitos: Eleito[]; continuam: (Gente & { fimMandato: string; link?: string; eleito2026?: { cargo: string }; assume?: { nome: string; partido?: string; genero?: 'M' | 'F'; foto?: string; tse?: string } })[] }
  camara?: { posse: string; fim: string; vagas: number; membros: Eleito[] }
  assembleia?: { casa: string; casa_en?: string; posse: string; fim: string; vagas: number; fontePosse?: Fonte; membros: Eleito[] }
  contas?: Partial<Record<'senado' | 'camara' | 'assembleia', Conta>>; fontes: { candidaturas?: Fonte; resultados?: Fonte; posse?: Fonte[] }; atualizado: string
}
export type Termo = { id: string; eleicao: number; inicio: string; fim: string; rotulo: string; rotulo_en: string; congresso?: { inicio: string; fim: string }; aviso?: string; aviso_en?: string }
