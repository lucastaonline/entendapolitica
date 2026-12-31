import { campo, idioma, t } from './idioma'
import { data, hoje, ufDoIbge } from './formato'
import { useDados } from './dados'
import type { Cidade, Conta, Eleicao2026, EleitosBr, Estado, Executivo, Fonte, Fontes, Gente, ListaCasa, Ministerio, Ministros, Perfil, Prefeitura, Stf, Termo } from './tipos'

export const listaFontes = (f: Fontes): Fonte[] => (!f ? [] : Array.isArray(f) ? f : [f])

/** Selo das eleições de 2026: mesma regra para todo mundo; "não concorreu" não aparece nas listas. */
export function texto2026(e?: Eleicao2026, genero?: string, curto = false): string {
  if (!e?.situacao || (curto && e.situacao === 'nao-concorreu')) return ''
  // quem foi eleito para outro cargo: o selo precisa dizer qual, senão parece que foi para o cargo de hoje
  if (!curto || e.situacao === 'eleito') {
    const pronto = campo(e.txt, e.txt_en)
    if (pronto) return pronto
  }
  const a = genero === 'F' ? 'a' : 'o'
  const txt: Record<string, [string, string]> = {
    eleito: [`Eleit${a} em 2026`, 'Elected in 2026'],
    reeleito: [`Reeleit${a} em 2026`, 'Re-elected in 2026'],
    'segundo-turno': ['2º turno em 2026', 'Runoff in 2026'],
    'nao-eleito': [`Não eleit${a} em 2026`, 'Not elected in 2026'],
    suplente: ['Suplente em 2026', 'Alternate in 2026'],
    candidato: [`Candidat${a} em 2026`, 'Candidate in 2026'],
    'nao-concorreu': ['Não concorreu em 2026', 'Did not run in 2026'],
  }
  const x = txt[e.situacao]
  return x ? x[idioma.en ? 1 : 0] : ''
}

export const cargoSenador = (g?: string) => (g === 'F' ? t('Senadora', 'Senator') : t('Senador', 'Senator'))
export const cargoDeputado = (g?: string) => (g === 'F' ? t('Deputada federal', 'Federal Deputy') : t('Deputado federal', 'Federal Deputy'))
export const cargoGovernador = (g?: string, vice = false) =>
  vice
    ? g === 'F' ? t('Vice-governadora', 'Vice Governor') : g ? t('Vice-governador', 'Vice Governor') : t('Vice-governador(a)', 'Vice Governor')
    : g === 'F' ? t('Governadora', 'Governor') : t('Governador', 'Governor')
export const cargoEstadual = (uf: string, g?: string) =>
  uf === 'DF' ? (g === 'F' ? t('Deputada distrital', 'District Deputy') : t('Deputado distrital', 'District Deputy')) : g === 'F' ? t('Deputada estadual', 'State Deputy') : t('Deputado estadual', 'State Deputy')
export const cargoVereador = (g?: string) => (g === 'F' ? t('Vereadora', 'City Councilor') : t('Vereador', 'City Councilor'))
export const cargoPrefeito = (g?: string, vice = false, interino = false) =>
  interino && !vice
    ? g === 'F' ? t('Prefeita interina', 'Acting Mayor') : t('Prefeito interino', 'Acting Mayor')
  : vice
    ? g === 'F' ? t('Vice-prefeita', 'Vice Mayor') : t('Vice-prefeito', 'Vice Mayor')
    : g === 'F' ? t('Prefeita', 'Mayor') : t('Prefeito', 'Mayor')

export type EleitoBr = { nome: string; nomeCivil?: string; partido: string; genero?: 'M' | 'F'; uf?: string; eleito?: number; situacao?: string; situacao_en?: string; fontes?: Fonte[] }
export type HistBr = {
  presidente: EleitoBr; vice: EleitoBr; nota?: string; nota_en?: string; mudancas?: Mudanca[]
  senado: { total: number; membros: EleitoBr[]; suplementar?: { uf: string; txt: string; txt_en?: string }[]; aviso?: string; aviso_en?: string; fontes?: Fonte[] }
  camara: { total: number; membros: EleitoBr[]; aviso?: string; aviso_en?: string; fonte?: Fonte }
}
/** O que mudou durante um mandato que já acabou (por exemplo, o vice que assumiu). */
export type Mudanca = { data: string; txt: string; txt_en?: string; fontes: Fonte[] }
type Chefe = [nome: string, nomeCivil: string | null, partido: string, genero: 'M' | 'F' | null, turno?: number]
type HistCidades = {
  eleicao: number; fonte: Fonte; aviso?: string; aviso_en?: string; depois?: Record<string, number>
  avisoVice?: string; avisoVice_en?: string; avisoPartidoVice?: string; avisoPartidoVice_en?: string
  cidades: Record<string, {
    p?: Chefe; v?: Chefe; ver?: [string, string, 'M' | 'F'][]
    /** o nome que a cidade tinha */ nm?: string; /** cadeiras, quando faltam nomes */ vagas?: number; /** eleitos com candidatura negada */ exc?: number
    /** eleições suplementares */ supP?: string[]; supV?: string[]
  } | undefined>
}

export type Lado = { lista?: Gente[]; total?: number; fontes: Fonte[]; atualizado?: string; aviso?: string; erro?: Error; /** só no próximo mandato */ conta?: Conta; posse?: string }
export type Brasil = { termo?: Termo; termos: Termo[]; /** não é o mandato de hoje */ passado: boolean; quando: Quando; governo: Lado; senado: Lado; camara: Lado; /** só no próximo mandato */ eleitos?: EleitosBr; /** só nos mandatos que já acabaram */ mudancas?: Mudanca[] }

export const atual = (ts: Termo[]) => ts.find((x) => x.inicio <= hoje() && hoje() < x.fim)
export type Quando = 'agora' | 'passado' | 'futuro'
export const quando = (x: Termo): Quando => (x.inicio > hoje() ? 'futuro' : hoje() >= x.fim ? 'passado' : 'agora')
/** Ainda há eleito sem posse? O presidente toma posse em janeiro, e o Congresso, em fevereiro. */
export const faltaPosse = (x: Termo) => (x.congresso?.inicio ?? x.inicio) > hoje()
/** O mandato pedido no endereço. Entre a posse do presidente e a do Congresso, ?mandato= do mandato de hoje mostra quem ainda vai assumir. */
export function doMandato(termos: Termo[], id: string): { termo?: Termo; quando: Quando } {
  const pedido = termos.find((x) => x.id === id)
  const q = pedido && (faltaPosse(pedido) ? 'futuro' : quando(pedido))
  return q && q !== 'agora' ? { termo: pedido, quando: q } : { termo: atual(termos), quando: 'agora' }
}
export const rotulo = (x: Termo) => campo(x.rotulo, x.rotulo_en)

/** Quem está no cargo hoje ou, noutro mandato, quem foi eleito segundo o TSE: sempre no mesmo formato. */
export function useBrasil(mandato: string, precisa: { senado?: boolean; camara?: boolean } = {}): Brasil {
  const { dado: indice } = useDados<{ brasil: Termo[] }>('historico/indice.json')
  const termos = indice?.brasil ?? []
  const { termo, quando: q } = doMandato(termos, mandato)
  const passado = q !== 'agora'
  const hist = useDados<HistBr>(q === 'passado' ? `historico/brasil/${termo!.id}.json` : null)
  const exec = useDados<Executivo>(passado ? null : 'executivo.json')
  const sen = useDados<ListaCasa>(!passado && precisa.senado ? 'senado.json' : null)
  const cam = useDados<ListaCasa>(!passado && precisa.camara ? 'camara.json' : null)

  if (passado) {
    const h = hist.dado
    const eleito = (cargo: (g?: string) => string) => (x: EleitoBr): Gente => ({
      ...x, cargo: cargo(x.genero), nota: x.eleito ? t(`Eleit${x.genero === 'F' ? 'a' : 'o'} em ${x.eleito}`, `Elected in ${x.eleito}`) : undefined,
    })
    const sup = (h?.senado.suplementar ?? []).map((x) => campo(x.txt, x.txt_en))
    return {
      termo, termos, passado, quando: q, mudancas: h?.mudancas,
      governo: {
        erro: hist.erro, aviso: campo(h?.nota, h?.nota_en),
        lista: h && [
          { ...h.presidente, cargo: h.presidente.genero === 'F' ? t('Presidenta', 'President') : t('Presidente', 'President'), nota: campo(h.presidente.situacao, h.presidente.situacao_en) },
          { ...h.vice, cargo: t('Vice-presidente', 'Vice President'), nota: campo(h.vice.situacao, h.vice.situacao_en) },
        ],
        fontes: h ? [...listaFontes(h.presidente.fontes), ...listaFontes(h.vice.fontes)] : [],
      },
      senado: { erro: hist.erro, lista: h?.senado.membros.map(eleito(cargoSenador)), total: h?.senado.total, fontes: listaFontes(h?.senado.fontes), aviso: [campo(h?.senado.aviso, h?.senado.aviso_en), ...sup].filter(Boolean).join(' ') },
      camara: { erro: hist.erro, lista: h?.camara.membros.map(eleito(cargoDeputado)), total: h?.camara.total, fontes: listaFontes(h?.camara.fonte), aviso: campo(h?.camara.aviso, h?.camara.aviso_en) },
    }
  }
  const e = exec.dado
  return {
    termo, termos, passado, quando: q,
    governo: {
      erro: exec.erro,
      lista: e && [
        { ...e.presidente, cargo: e.presidente.genero === 'F' ? t('Presidenta', 'President') : t('Presidente', 'President'), desde: e.presidente.mandato.inicio, fontes: e.presidente.mandato.fonte },
        { ...e.vice, cargo: t('Vice-presidente', 'Vice President'), desde: e.vice.mandato.inicio, fontes: e.vice.mandato.fonte },
      ],
      fontes: e ? [...listaFontes(e.fontes), ...listaFontes(e.presidente.mandato.fonte)] : [],
    },
    senado: { erro: sen.erro, lista: sen.dado?.membros.map((x) => ({ ...x, cargo: cargoSenador(x.genero) })), total: sen.dado?.total, fontes: listaFontes(sen.dado?.fonte), atualizado: sen.dado?.atualizado },
    camara: { erro: cam.erro, lista: cam.dado?.membros.map((x) => ({ ...x, cargo: cargoDeputado(x.genero) })), total: cam.dado?.total, fontes: listaFontes(cam.dado?.fonte), atualizado: cam.dado?.atualizado },
  }
}

const suplementar = (datas: string[] | undefined, pt: string, en: string) =>
  (datas ?? []).map((d) => t(`Houve eleição suplementar para ${pt} em ${data(d)}: quem foi eleito nela não aparece aqui.`, `There was a special election for ${en} on ${data(d)}: whoever was elected in it is not shown here.`))
function notasAntes(h: HistCidades, x: HistCidades['cidades'][string]): Record<'cidade' | 'governo' | 'camara', string[]> {
  if (!x) return { cidade: [], governo: [], camara: [] }
  const n = x.ver?.length ?? 0
  return {
    cidade: x.nm ? [t(`Nesta eleição, o TSE chamava a cidade de “${x.nm}”.`, `In this election, the TSE listed the city as “${x.nm}”.`)] : [],
    governo: [
      !x.p && t('O TSE não mostra prefeito eleito nesta eleição: ela pode ter sido anulada.', 'The TSE does not show an elected mayor in this election: it may have been annulled.'),
      x.p && !x.v && (campo(h.avisoVice, h.avisoVice_en) || t('Nos dados do TSE, o vice desta chapa não aparece.', 'In the TSE data, the vice mayor of this ticket does not appear.')),
      x.v && !x.v[2] && campo(h.avisoPartidoVice, h.avisoPartidoVice_en),
      ...suplementar(x.supP, 'prefeito', 'mayor'),
    ].filter((y): y is string => !!y),
    camara: [
      x.vagas && (n
        ? t(`O TSE lista ${n} vereadores eleitos, mas a Câmara tinha ${x.vagas} cadeiras: faltam nomes nos dados abertos.`, `The TSE lists ${n} elected city councilors, but the council had ${x.vagas} seats: some names are missing from the open data.`)
        : t(`O TSE não mostra os vereadores eleitos nesta eleição (a Câmara tinha ${x.vagas} cadeiras).`, `The TSE does not show the city councilors elected in this election (the council had ${x.vagas} seats).`)),
      ...suplementar(x.supV, 'vereador', 'city councilor'),
      x.exc && (x.exc === 1
        ? t('Nos dados do TSE, 1 pessoa aparece como eleita, mas com a candidatura marcada como renúncia, falecimento ou registro negado: ela não entra na lista.', 'In the TSE data, 1 person appears as elected, but with the candidacy marked as withdrawn, deceased or rejected: this person is not on the list.')
        : t(`Nos dados do TSE, ${x.exc} pessoas aparecem como eleitas, mas com a candidatura marcada como renúncia, falecimento ou registro negado: elas não entram na lista.`, `In the TSE data, ${x.exc} people appear as elected, but with the candidacy marked as withdrawn, deceased or rejected: they are not on the list.`)),
    ].filter((y): y is string => !!y),
  }
}

export type LugarCidade = { termo?: Termo; termos: Termo[]; passado: boolean; cidade?: Cidade; erro?: Error; antes?: { semDado: boolean; primeira?: number; prefeito?: Gente; vice?: Gente; vereadores: Gente[]; aviso: string; /** o que falta ou mudou: na cidade, em quem governa e na Câmara */ notas: Record<'cidade' | 'governo' | 'camara', string[]>; fontes: Fonte[] } }
export function useCidade(ibge: string, mandato: string): LugarCidade {
  const uf = ufDoIbge(ibge)
  const { dado: indice } = useDados<{ cidades: Termo[] }>('historico/indice.json')
  const termos = indice?.cidades ?? []
  const agora = atual(termos)
  const termo = termos.find((x) => x.id === mandato) ?? agora
  const passado = !!mandato && !!termo && termo !== agora
  const c = useDados<Cidade>(uf ? `cidades/${uf}/${ibge}.json` : null)
  const h = useDados<HistCidades>(passado ? `historico/cidades/${uf}/${termo.id}.json` : null)
  const x = h.dado?.cidades[ibge]
  const pessoa = (p: Chefe | undefined, vice: boolean): Gente | undefined => {
    if (!p) return undefined
    const [nome, civil, partido, g, turno] = p
    const eleito = `Eleit${g === 'F' ? 'a' : 'o'}`
    return {
      nome, nomeCivil: civil ?? undefined, partido, genero: g ?? undefined, cargo: cargoPrefeito(g ?? undefined, vice),
      nota: vice
        ? x?.p && t(`${eleito} na chapa de ${x.p[0]}`, `Elected on ${x.p[0]}’s ticket`)
        : turno ? t(`${eleito} no ${turno}º turno`, turno > 1 ? 'Elected in the runoff' : 'Elected in the first round') : undefined,
    }
  }
  return {
    termo, termos, passado, cidade: c.dado, erro: c.erro ?? h.erro ?? (uf ? undefined : new Error('404')),
    antes: passado && h.dado
      ? {
          semDado: !x, primeira: h.dado.depois?.[ibge], prefeito: pessoa(x?.p, false), vice: pessoa(x?.v, true),
          vereadores: (x?.ver ?? []).map((v) => ({ nome: v[0], partido: v[1], genero: v[2], cargo: cargoVereador(v[2]) })),
          aviso: campo(h.dado.aviso, h.dado.aviso_en), notas: notasAntes(h.dado, x), fontes: [h.dado.fonte],
        }
      : undefined,
  }
}

export type Achado = {
  tipo: 'perfil' | 'cidade' | 'estado' | 'stf' | 'ministro' | 'busca'
  gente?: Gente; perfil?: Perfil; cidade?: Cidade; estado?: Estado; ministerio?: Ministerio; stf?: Stf
  erro?: Error
}
type LinhaBusca = [string, string, string, string, string, string | null, string?]
const TEM_PERFIL = /^(dep|sen|pres|vp)-/
/** Acha uma pessoa por qualquer id do site (o mesmo de ?ver= e pessoa.html?id=). */
export function useAchado(id: string | null): Achado {
  const perfil = !!id && TEM_PERFIL.test(id)
  const ibge = id && /^(?:v?pref|ver)-(\d{7})/.exec(id)?.[1]
  const uf = id && /^(?:v?gov|dest)-([A-Z]{2})/.exec(id)?.[1]
  const eStf = !!id?.startsWith('stf-')
  const eMin = !!id?.startsWith('min-')
  const p = useDados<Perfil>(perfil ? `pessoas/${id}.json` : null)
  const c = useDados<Cidade>(ibge ? `cidades/${ufDoIbge(ibge)}/${ibge}.json` : null)
  const e = useDados<Estado>(uf ? `estados/${uf}.json` : null)
  const s = useDados<Stf>(eStf ? 'stf.json' : null)
  const m = useDados<Ministros>(eMin ? 'manual/ministros.json' : null)
  const b = useDados<LinhaBusca[]>(id && !perfil && !ibge && !uf && !eStf && !eMin ? 'busca.json' : null)
  if (!id) return { tipo: 'busca', erro: new Error('404') }
  if (perfil) return { tipo: 'perfil', gente: p.dado, perfil: p.dado, erro: p.erro }
  if (ibge) {
    const d = c.dado
    const vice = id!.startsWith('vpref')
    const pref = id!.startsWith('pref')
    const g: Gente | null | undefined = d && (vice ? d.vice : pref ? d.prefeito : d.vereadores.membros.find((x) => x.id === id))
    return {
      tipo: 'cidade', cidade: d, erro: c.erro ?? (d && !g ? new Error('404') : undefined),
      gente: g ? { ...g, uf: d!.uf, cargo: vice || pref ? cargoPrefeito(g.genero, vice, (g as Prefeitura).interino) : cargoVereador(g.genero) } : undefined,
    }
  }
  if (uf) {
    const d = e.dado
    const vice = id!.startsWith('vgov')
    const dep = id!.startsWith('dest')
    const g = d && (dep ? d.deputadosEstaduais?.membros.find((x) => x.id === id) : vice ? d.vice : d.governador)
    const f = g?.genero === 'F'
    const cargo = dep
      ? uf === 'DF' ? t(f ? 'Deputada distrital' : 'Deputado distrital', 'District Deputy') : t(f ? 'Deputada estadual' : 'Deputado estadual', 'State Deputy')
      : vice ? t(f ? 'Vice-governadora' : 'Vice-governador', 'Vice Governor') : t(f ? 'Governadora' : 'Governador', 'Governor')
    return { tipo: 'estado', estado: d, erro: e.erro ?? (d && !g ? new Error('404') : undefined), gente: g ? { ...g, uf, cargo } : undefined }
  }
  if (eStf) {
    const g = s.dado?.ministros.find((x) => x.id === id)
    return { tipo: 'stf', stf: s.dado, gente: g && { ...g, cargo: g.genero === 'F' ? t('Ministra do STF', 'Supreme Court Justice') : t('Ministro do STF', 'Supreme Court Justice') }, erro: s.erro ?? (s.dado && !g ? new Error('404') : undefined) }
  }
  if (eMin) {
    const x = m.dado?.ministerios.find((k) => k.id === id)
    return {
      tipo: 'ministro', ministerio: x, erro: m.erro ?? (m.dado && !x ? new Error('404') : undefined),
      gente: x && { id: x.id, nome: x.nome ?? '', partido: x.partido, genero: x.genero, cargo: campo(x.ministerio, x.ministerio_en), desde: x.desde, fontes: x.fonte },
    }
  }
  const l = b.dado?.find((x) => x[0] === id)
  return {
    tipo: 'busca', erro: b.erro ?? (b.dado && !l ? new Error('404') : undefined),
    gente: l && { id: l[0], nome: l[1], cargo: campo(l[2], l[6]), uf: l[3], partido: l[4] },
  }
}
export const temPerfil = (id: string) => TEM_PERFIL.test(id)
