import { campo, idioma, t } from './idioma'
import { hoje, ufDoIbge } from './formato'
import { useDados } from './dados'
import type { Cidade, Eleicao2026, Estado, Executivo, Fonte, Fontes, Gente, ListaCasa, Ministerio, Ministros, Perfil, Prefeitura, Stf, Termo } from './tipos'

export const listaFontes = (f: Fontes): Fonte[] => (!f ? [] : Array.isArray(f) ? f : [f])

/** Selo das eleições de 2026: mesma regra para todo mundo; "não concorreu" não aparece nas listas. */
export function texto2026(e?: Eleicao2026, genero?: string, curto = false): string {
  if (!e?.situacao || (curto && e.situacao === 'nao-concorreu')) return ''
  if (!curto) {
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
  presidente: EleitoBr; vice: EleitoBr
  senado: { total: number; membros: EleitoBr[]; aviso?: string; aviso_en?: string; fontes?: Fonte[] }
  camara: { total: number; membros: EleitoBr[]; aviso?: string; aviso_en?: string; fonte?: Fonte }
}
type HistCidades = {
  fonte: Fonte; aviso?: string; aviso_en?: string; depois?: Record<string, number>
  cidades: Record<string, { p?: [string, string, string, 'M' | 'F']; v?: [string, string, string, 'M' | 'F']; ver?: [string, string, 'M' | 'F'][] } | undefined>
}

export type Lado = { lista?: Gente[]; total?: number; fontes: Fonte[]; atualizado?: string; aviso?: string; erro?: Error }
export type Brasil = { termo?: Termo; termos: Termo[]; passado: boolean; governo: Lado; senado: Lado; camara: Lado }

export const atual = (ts: Termo[]) => ts.find((x) => x.inicio <= hoje() && hoje() < x.fim)
export const quando = (x: Termo) => (x.inicio > hoje() ? 'futuro' : hoje() >= x.fim ? 'passado' : 'agora')
export const rotulo = (x: Termo) => campo(x.rotulo, x.rotulo_en)

/** Quem está no cargo hoje ou, noutro mandato, quem foi eleito segundo o TSE: sempre no mesmo formato. */
export function useBrasil(mandato: string, precisa: { senado?: boolean; camara?: boolean } = {}): Brasil {
  const { dado: indice } = useDados<{ brasil: Termo[] }>('historico/indice.json')
  const termos = indice?.brasil ?? []
  const agora = atual(termos)
  const termo = termos.find((x) => x.id === mandato) ?? agora
  const passado = !!mandato && !!termo && termo !== agora
  const hist = useDados<HistBr>(passado ? `historico/brasil/${termo.id}.json` : null)
  const exec = useDados<Executivo>(passado ? null : 'executivo.json')
  const sen = useDados<ListaCasa>(!passado && precisa.senado ? 'senado.json' : null)
  const cam = useDados<ListaCasa>(!passado && precisa.camara ? 'camara.json' : null)

  if (passado) {
    const h = hist.dado
    const eleito = (cargo: (g?: string) => string) => (x: EleitoBr): Gente => ({
      ...x, cargo: cargo(x.genero), nota: x.eleito ? t(`Eleit${x.genero === 'F' ? 'a' : 'o'} em ${x.eleito}`, `Elected in ${x.eleito}`) : undefined,
    })
    return {
      termo, termos, passado,
      governo: {
        erro: hist.erro,
        lista: h && [
          { ...h.presidente, cargo: h.presidente.genero === 'F' ? t('Presidenta', 'President') : t('Presidente', 'President'), nota: campo(h.presidente.situacao, h.presidente.situacao_en) },
          { ...h.vice, cargo: t('Vice-presidente', 'Vice President'), nota: campo(h.vice.situacao, h.vice.situacao_en) },
        ],
        fontes: h ? [...listaFontes(h.presidente.fontes), ...listaFontes(h.vice.fontes)] : [],
      },
      senado: { erro: hist.erro, lista: h?.senado.membros.map(eleito(cargoSenador)), total: h?.senado.total, fontes: listaFontes(h?.senado.fontes), aviso: campo(h?.senado.aviso, h?.senado.aviso_en) },
      camara: { erro: hist.erro, lista: h?.camara.membros.map(eleito(cargoDeputado)), total: h?.camara.total, fontes: listaFontes(h?.camara.fonte), aviso: campo(h?.camara.aviso, h?.camara.aviso_en) },
    }
  }
  const e = exec.dado
  return {
    termo, termos, passado,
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

export type LugarCidade = { termo?: Termo; termos: Termo[]; passado: boolean; cidade?: Cidade; erro?: Error; antes?: { semDado: boolean; primeira?: number; prefeito?: Gente; vice?: Gente; vereadores: Gente[]; aviso: string; fontes: Fonte[] } }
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
  const pessoa = (p: [string, string, string, 'M' | 'F'] | undefined, vice: boolean): Gente | undefined =>
    p && { nome: p[0], nomeCivil: p[1], partido: p[2], genero: p[3], cargo: cargoPrefeito(p[3], vice) }
  return {
    termo, termos, passado, cidade: c.dado, erro: c.erro ?? h.erro ?? (uf ? undefined : new Error('404')),
    antes: passado && h.dado
      ? {
          semDado: !x, primeira: h.dado.depois?.[ibge], prefeito: pessoa(x?.p, false), vice: pessoa(x?.v, true),
          vereadores: (x?.ver ?? []).map((v) => ({ nome: v[0], partido: v[1], genero: v[2], cargo: cargoVereador(v[2]) })),
          aviso: campo(h.dado.aviso, h.dado.aviso_en), fontes: [h.dado.fonte],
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
