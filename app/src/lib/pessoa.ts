import { useMemo } from 'react'
import { useDados } from './dados'
import { dataLonga, hoje, norm, ufDoIbge } from './formato'
import { listaFontes, useAchado, type Achado } from './gente'
import { idioma, t } from './idioma'
import type { Cidade, EleitoAntes, Estado, Executivo, Fonte, Fontes, Gente, GenteEstado, Ministros, Perfil, Prefeitura, Proposta } from './tipos'
import { balde, cargoT, fontesMandato, noPeriodo, type Historia, type MandatoT } from './trajetoria'

/** Cargo que não tem uma pessoa para mostrar: vago, ou ninguém ainda foi proclamado eleito. */
export type Vazio = { titulo: string; txt: string; fontes: Fonte[]; cidade?: Cidade; uf?: string }
export type PessoaAchada = { p?: Perfil; a: Achado; vazio?: Vazio; erro?: Error }

type Exec = NonNullable<Perfil['executivo']>
/**
 * Leis e vetos podem vir de dois lugares: o diário ou portal do governo (na lista) e o sistema da Casa (nos extras).
 * Cada número fica com a fonte e a explicação de onde ele saiu, como no site atual (juntaExecutivo).
 */
function juntaExecutivo(a: Exec, b: Exec): Exec {
  const leis = a.leisSancionadas == null && b.leisSancionadas != null
  const vetos = a.vetos == null && b.vetos != null
  const deLeis = leis ? b : a
  const deVetos = vetos ? b : a
  if ((!leis && !vetos) || !deLeis.notaLeis || !deVetos.notaVetos) return a
  const e: Exec = { ...a }
  if (leis) {
    e.leisSancionadas = b.leisSancionadas
    e.periodo = { ...(a.periodo ?? b.periodo), ultimaLei: b.periodo?.ultimaLei ?? null }
  }
  if (vetos) Object.assign(e, { vetos: b.vetos, vetosTotais: b.vetosTotais, vetosParciais: b.vetosParciais })
  const f = (x: Exec) => (x.fontes?.length ? x.fontes : listaFontes(x.fonte))
  e.fontes = [...f(b), ...f(a)]
  e.nota = `${deLeis.notaLeis} ${deVetos.notaVetos}`
  e.nota_en = deLeis.notaLeis_en && deVetos.notaVetos_en ? `${deLeis.notaLeis_en} ${deVetos.notaVetos_en}` : undefined
  return e
}

const TIPO = /^(vgov|gov|dest|vpref|pref|ver)-/
export function usePessoa(id: string | null): PessoaAchada {
  const a = useAchado(id)
  const g = a.gente as (Gente & GenteEstado & Prefeitura & { extras?: boolean | 'cidade' }) | undefined
  const cam = g?.extras
  const doCidade = cam === 'cidade' && a.cidade
  const x1 = useDados<Partial<Perfil>>(cam === true ? `pessoas/${id}.json` : null)
  const x2 = useDados<{ pessoas: Record<string, Partial<Perfil>> }>(doCidade ? `camaras/extras/${a.cidade!.ibge}.json` : null)
  const min = useDados<Ministros>(a.tipo === 'ministro' ? 'manual/ministros.json' : null).dado
  const exec = useDados<Executivo>(a.tipo === 'ministro' ? 'executivo.json' : null).dado
  const espera = (cam === true && !x1.dado && !x1.erro) || (doCidade && !x2.dado && !x2.erro)
  const x = cam === true ? x1.dado : doCidade ? x2.dado?.pessoas[id!] : undefined

  return useMemo(() => {
    if (a.perfil) return { a, p: a.perfil }
    if (!g) {
      const semPrefeito = a.cidade && id?.startsWith('pref-') && a.cidade.maisVotado2024
      if (semPrefeito) return { a, vazio: { titulo: `${t('Prefeitura de', 'Mayor’s office of')} ${a.cidade!.nome} (${a.cidade!.uf})`, txt: idioma.en && semPrefeito.txt_en ? semPrefeito.txt_en : semPrefeito.txt, fontes: semPrefeito.fontes, cidade: a.cidade } }
      return { a, erro: a.erro }
    }
    if (!g.nome) {
      const vice = /^v/.test(id ?? '')
      const onde = a.cidade ? `${a.cidade.nome} (${a.cidade.uf})` : a.estado?.nome ?? ''
      const nome = a.cidade
        ? t(vice ? 'Vice-prefeitura de' : 'Prefeitura de', vice ? 'Vice mayor of' : 'Mayor of')
        : a.estado ? t(vice ? 'Vice-governo:' : 'Governo:', vice ? 'Vice governor of' : 'Governor of') : ''
      const txt = (idioma.en && g.txt_en) || g.txt || g.nota || ''
      return {
        a,
        vazio: {
          titulo: a.tipo === 'ministro' ? g.cargo ?? '' : `${nome} ${onde}`, cidade: a.cidade, uf: a.estado?.uf, fontes: listaFontes(g.fontes ?? (g as { fonte?: Fontes }).fonte),
          txt: [(g.vago || a.tipo === 'ministro') && !/vag[oa]|vacant/i.test(txt) ? t('O cargo está vago.', 'The office is vacant.') : '', txt].filter(Boolean).join(' '),
        },
      }
    }
    if (espera) return { a }
    const tipo = TIPO.exec(id!)?.[1] ?? a.tipo.slice(0, 3)
    const c = a.cidade
    const de = a.estado?.deputadosEstaduais
    const lista = tipo === 'ver' ? c?.vereadores : tipo === 'dest' ? de : c
    const base: Record<string, unknown> = {
      ...g, id, tipo, avisoLista: lista?.aviso, avisoLista_en: lista?.aviso_en, infoCasa: c?.vereadores.infoCasa ?? de?.infoCasa, onde: c?.onde,
      ...(c && { municipio: { ibge: c.ibge, nome: c.nome } }),
      fonte: (g as { fonte?: Fontes }).fonte ?? (tipo === 'ver' ? c?.vereadores.fonte : tipo === 'dest' ? de?.fonte : /^v?pref$/.test(tipo) && !g.interino ? (g.fontes as Fontes) : undefined),
    }
    if (min && exec && min.mandatoInicio < (exec.presidente.mandato.inicio ?? '')) {
      const d = dataLonga(exec.presidente.mandato.inicio)
      base.avisoLista = `Um novo mandato de presidente começou em ${d}. Esta lista de ministros é do mandato anterior e está sendo atualizada: alguns ministros podem ter mudado.`
      base.avisoLista_en = `A new presidential term began on ${d}. This list of ministers is from the previous term and is being updated: some ministers may have changed.`
    }
    if (!x) return { a, p: base as Perfil }
    const p = { ...base, ...x, id, tipo } as Perfil
    // dos extras vem o que a pessoa fez; quem ela é e onde está continuam sendo os da lista
    for (const k of ['uf', 'municipio', 'cargo', 'avisoLista', 'avisoLista_en'] as const) if (base[k] != null) (p as Record<string, unknown>)[k] = base[k]
    if (g.fontes && x.fontes) p.fontes = [...listaFontes(g.fontes as Fontes), ...listaFontes(x.fontes as Fontes)]
    const e0 = base.executivo as Exec | undefined
    if (e0 && x.executivo) p.executivo = juntaExecutivo(x.executivo, e0)
    return { a, p }
  }, [id, a.perfil, a.gente?.nome, a.cidade, a.estado, a.ministerio, a.stf, a.erro, x, espera, min, exec, idioma.en])
}

const igual = (a: Partial<Gente>, b: Partial<Gente>) => norm(a.nomeCivil || a.nome) === norm(b.nomeCivil || b.nome) || norm(a.nome) === norm(b.nome)
const maisNovo = (p: Perfil, re: RegExp) => Math.max(0, ...Object.entries(p).filter(([k, v]) => v && re.test(k)).map(([k]) => Number(k.slice(-4))))
export type NaEleicao = { ano: number; votos?: number; situacao?: string; situacao_en?: string; chapa?: boolean; fontes: Fonte[] }
/** A eleição que levou a pessoa ao cargo, e quem foi eleito quando não foi ela. */
export function eleicaoDe(p: Perfil): { dela?: NaEleicao; outro?: EleitoAntes & { ano: number } } {
  const r: ReturnType<typeof eleicaoDe> = {}
  const ano = maisNovo(p, /^eleito\d{4}$/)
  const e = p[`eleito${ano}`]
  const mesma = !!e?.nome && igual(e, p)
  if (e?.nome && !mesma) r.outro = { ...(e as EleitoAntes), ano }
  if (p.eleicao) r.dela = { ano: p.eleicao.ano, votos: p.eleicao.votos, situacao: p.eleicao.situacao, situacao_en: p.eleicao.situacao_en, fontes: listaFontes(p.eleicao.fonte) }
  else if (mesma) r.dela = { ano, votos: e!.votos, situacao: e!.situacao, situacao_en: e!.situacao_en, chapa: e!.votosDaChapa, fontes: e!.fontes?.length ? e!.fontes : listaFontes(e!.fonte) }
  else if (!e) {
    const as = maisNovo(p, /^situacao\d{4}$/)
    const s = p[`situacao${as}`] ?? p.situacao
    if (p.votos != null || s) r.dela = { ano: as || (p.tipo === 'dest' ? 2022 : 2024), votos: p.votos, situacao: s, chapa: p.votosDaChapa, fontes: listaFontes(p.fonte) }
  }
  return r
}

/** Todas as fontes que o perfil cita, sem repetir endereço. As listas longas têm o link em cada linha. */
export function todasAsFontes(o: unknown): Fonte[] {
  const vistas = new Map<string, Fonte>()
  const anda = (v: unknown) => {
    if (!v || typeof v !== 'object') return
    if (Array.isArray(v)) return v.forEach(anda)
    const f = v as Fonte
    if (f.url && (f.veiculo || f.titulo)) {
      if (!vistas.has(f.url)) vistas.set(f.url, f)
      return
    }
    for (const [k, w] of Object.entries(v)) if (!/^(lista|votos)$|^_/.test(k)) anda(w)
  }
  anda(o)
  return [...vistas.values()]
}

export const dentro = (fr: [string, string]) => (x: { data?: string }) => !x.data || (x.data >= fr[0] && x.data.slice(0, 10) <= fr[1])

/** O perfil de hoje: de deputados e senadores com mais de um mandato na mesma Casa, só as propostas do mandato de hoje. */
export function perfilDeHoje(p: Perfil, h?: Historia): Perfil {
  const md = h?.atual
  const l = p.propostas?.lista
  if (!md?.m || !l?.length || !/^(dep|sen)$/.test(p.tipo) || (h?.mandatos.length ?? 0) < 2) return p
  const f = l.filter(dentro(md.fr))
  if (f.length === l.length) return p
  return { ...p, propostas: { ...p.propostas!, lista: f, resumo: resumoDe(f), doMandato: noPeriodo(md) } }
}
export function resumoDe(l: Proposta[]): Record<string, number> {
  const r: Record<string, number> = { total: l.length, autor: 0, coautor: 0 }
  for (const x of l) {
    r[x.papel ?? 'coautor'] = (r[x.papel ?? 'coautor'] ?? 0) + 1
    r[x.status] = (r[x.status] ?? 0) + 1
  }
  return r
}

type Curta = Omit<Proposta, 'url' | 'tipo'> & { url?: string; tipo?: string }
const URL_PROP: Record<string, string> = { camara: 'https://www.camara.leg.br/propostas-legislativas/', senado: 'https://www25.senado.leg.br/web/atividade/materias/-/materia/' }
const buscaAutor = (m: NonNullable<MandatoT['m']>) =>
  m.casa === 'camara'
    ? `https://www.camara.leg.br/busca-portal?contextoBusca=BuscaProposicoes&pagina=1&order=data&abaEspecifica=true&q=autores.ideCadastro%3A%20${m.id}`
    : `https://www25.senado.leg.br/web/atividade/materias/-/materia/autor/${m.id}/p/1`

/** O mesmo formato de um perfil, só com o que é daquele mandato antigo. */
export function useVista(b?: Perfil, md?: MandatoT, h?: Historia): { p?: Perfil; erro?: Error } {
  const m = md?.m
  const cid = md?.ue ? h?.arq?.ues[md.ue] : undefined
  const municipio = cid?.[0] ? { ibge: cid[0], nome: cid[1] } : md?.it.cid ? b?.municipio : undefined
  const ibge = municipio && typeof municipio === 'object' ? municipio.ibge : undefined
  const uf = md && /^(gov|vgov|dest|ddist)$/.test(md.c) ? md.uf : undefined
  const outro = useDados<Perfil>(m?.pf && m.pf !== b?.id ? `pessoas/${m.pf}.json` : null)
  const arq = useDados<{ m: Record<string, Curta[]> }>(m && !m.pf && m.pl ? `trajetoria/propostas/${balde(`${m.casa}-${m.id}`, 64)}.json` : null)
  const cidade = useDados<Cidade>(ibge ? `cidades/${ufDoIbge(ibge)}/${ibge}.json` : null)
  const estado = useDados<Estado>(uf ? `estados/${uf}.json` : null)
  return useMemo(() => {
    if (!b || !md) return {}
    if ((m?.pf && m.pf !== b.id && !outro.dado && !outro.erro) || (m && !m.pf && m.pl && !arq.dado && !arq.erro)) return {}
    const g = b.genero
    const f = m?.pf ? (m.pf === b.id ? b : outro.dado) : undefined
    const p: Perfil = {
      id: b.id, nome: b.nome, nomeCivil: b.nomeCivil, genero: g, foto: b.foto, fotoCredito: b.fotoCredito, nascimento: b.nascimento,
      tipo: md.c === 'ddist' ? 'dest' : md.c, cargo: cargoT(md.c, g), uf: md.c === 'ddist' ? 'DF' : /^(pres|vp)$/.test(md.c) ? undefined : md.uf,
      partido: md.p, municipio, mandato: { inicio: md.i, fim: md.f ?? undefined }, atualizado: b.atualizado, antigo: { lista: m ? buscaAutor(m) : undefined },
      onde: cidade.dado?.onde, infoCasa: cidade.dado?.vereadores.infoCasa ?? estado.dado?.deputadosEstaduais?.infoCasa,
    }
    const escopo = { escopo: `Propostas apresentadas como ${cargoT(md.c, g).toLowerCase()}`, escopo_en: `Bills and other proposals filed as ${cargoT(md.c, g).toLowerCase()}` }
    const curtas = m && !m.pf ? arq.dado?.m[m.casa === 'camara' ? `camara:${m.id}:${m.leg}` : `senado:${m.id}:${m.i}`] : undefined
    if (f?.propostas) {
      const l = (f.propostas.lista ?? []).filter(dentro(md.fr))
      p.propostas = { ...escopo, lista: l, resumo: resumoDe(l), fonte: f.propostas.fonte }
      p.antigo!.lista = f.propostas.outros?.url ?? p.antigo!.lista
    } else if (curtas && m) {
      const l = curtas.map((x) => {
        const [casa, n] = String(x.id).split(':')
        return { tipo: (x.sigla ?? '').split(' ')[0], url: URL_PROP[casa] ? URL_PROP[casa] + n : '', ...x } as Proposta
      })
      p.propostas = {
        ...escopo, lista: l, resumo: resumoDe(l),
        fonte: [...fontesMandato(m), {
          veiculo: m.casa === 'camara' ? 'Câmara dos Deputados' : 'Senado Federal', url: buscaAutor(m),
          titulo: m.casa === 'camara' ? 'Busca oficial de proposições por autor' : 'Matérias por autor (página oficial)',
        }],
      }
    }
    // votações e gastos: o site guarda só os do mandato que está em curso
    if (f && md.andando) {
      if (f.votacoes) p.votacoes = { ...f.votacoes, resumo: undefined, de: md.fr }
      if (f.gastos?.total != null) p.gastos = f.gastos
      if (f !== b) p.comissoes = f.comissoes
    }
    return { p }
  }, [b, md, outro.dado, outro.erro, arq.dado, arq.erro, cidade.dado, estado.dado, idioma.en])
}
export const passou = (d?: string) => !!d && d < hoje()
