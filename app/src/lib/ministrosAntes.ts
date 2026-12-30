import { useMemo } from 'react'
import { useDados } from './dados'
import { data, dataLonga, maiuscula, norm } from './formato'
import { idioma, t } from './idioma'
import type { Fonte } from './tipos'

export type PessoaAntes = { nome: string; tipo: 'titular' | 'interino' | 'substituto'; periodos: [string | null, string | null][]; f: number[]; conhecido?: string; posto?: string; cargoNoAto?: string; obs?: string; obs_en?: string }
type Anulada = { nome: string; tipo: string; nomeacao: string; anulacao: string; outrasAnulacoes?: string[]; f: number[] }
export type PastaAntes = { nome: string; nome_en?: string; pessoas: PessoaAntes[]; semEfeito?: Anulada[]; lacunas?: [string, string][]; lacunaFonte?: string }
export type GovernoAntes = { presidente: string; inicio: string; fim: string; nota?: string; nota_en?: string; pastas: PastaAntes[]; fontes: Fonte[] }

export const nomePasta = (p: PastaAntes) => (idioma.en && p.nome_en) || p.nome
/** "Ministério da Saúde" vira "Saúde". A ordem e o número de ?ver=minh: vêm deste nome, como sempre foi. */
const area = (n: string) =>
  maiuscula(n.replace(/^Minist[ée]rio (da|do|de|das|dos) /i, '').replace(/^Ministry (of the|of|for the|for) /i, '').replace(/ da Presid[êe]ncia da Rep[úu]blica$/i, '').replace(/ of the Presidency( of the Republic)?$/i, '').trim())
/** O que cabe embaixo do bloco. */
export const curtoPasta = (p: PastaAntes) =>
  /transição|transition/i.test(p.nome) ? t('Equipe de transição', 'Transition team') : maiuscula(area(nomePasta(p)).replace(/^Ministro de Estado Extraordinário (da|do|de) |^Ministério Extraordinário (da|do|de) /i, '').replace(/ \(.*\)$/, ''))

/** O desenho de hoje para o mesmo assunto; pastas sem assunto parecido ficam com um prédio neutro. */
const ASSUNTOS: [RegExp, string][] = [
  [/transicao|reforma institucional|estrategic|longo prazo|gabinete pessoal|secretaria de governo/, ''],
  [/casa civil/, 'casa-civil'], [/controladoria|transparencia/, 'controladoria-geral-da-uniao'], [/seguranca institucional/, 'gabinete-de-seguranca-institucional'],
  [/defesa|forcas armadas|aeronautica|marinha|exercito/, 'defesa'], [/justica|seguranca publica/, 'justica-e-seguranca-publica'],
  [/trabalho/, 'trabalho-e-emprego'], [/previdencia/, 'previdencia-social'],
  [/desenvolvimento social|assistencia social|seguranca alimentar|cidadania/, 'desenvolvimento-e-assistencia-social-familia-e-combate-a-fome'],
  [/agrari|fundiaria/, 'desenvolvimento-agrario-e-agricultura-familiar'], [/direitos humanos/, 'direitos-humanos-e-da-cidadania'],
  [/planejamento|orcamento/, 'planejamento-e-orcamento'], [/administracao/, 'gestao-e-da-inovacao-em-servicos-publicos'],
  [/pesca/, 'pesca-e-aquicultura'], [/agricultura/, 'agricultura-e-pecuaria'], [/ciencia/, 'ciencia-tecnologia-e-inovacao'], [/educacao/, 'educacao'], [/cultura/, 'cultura'],
  [/comunicacoes/, 'comunicacoes'], [/comunicacao/, 'secretaria-de-comunicacao-social'], [/economia|fazenda/, 'fazenda'],
  [/micro e pequena/, 'empreendedorismo-da-microempresa-e-da-empresa-de-pequeno-porte'], [/industria/, 'desenvolvimento-industria-comercio-e-servicos'],
  [/transportes|infraestrutura/, 'transportes'], [/portos|aviacao/, 'portos-e-aeroportos'], [/integracao|desenvolvimento regional/, 'integracao-e-do-desenvolvimento-regional'],
  [/meio ambiente/, 'meio-ambiente-e-mudanca-do-clima'], [/igualdade racial/, 'igualdade-racial'], [/mulher/, 'mulheres'], [/saude/, 'saude'], [/cidades/, 'cidades'],
  [/relacoes exteriores/, 'relacoes-exteriores'], [/minas/, 'minas-e-energia'], [/esporte/, 'esporte'], [/turismo/, 'turismo'],
  [/relacoes institucionais|politic/, 'secretaria-de-relacoes-institucionais'], [/secretaria-geral/, 'secretaria-geral'],
]
export const assunto = (p: PastaAntes) => ASSUNTOS.find(([r]) => r.test(norm(p.nome)))?.[1] ?? ''

export const doTipo = (p: PastaAntes, tipo: PessoaAntes['tipo']) => p.pessoas.filter((x) => x.tipo === tipo)
export const quemChefiou = (p: PastaAntes) =>
  doTipo(p, 'titular').map((x) => x.nome).join('; ') || (doTipo(p, 'interino').length ? t('Só interinos neste período', 'Only acting ministers in this period') : t('A fonte não traz ministro', 'The source shows no minister'))
export const fontesPasta = (p: PastaAntes, g: GovernoAntes) => [...new Set([...p.pessoas, ...(p.semEfeito ?? [])].flatMap((x) => x.f))].map((i) => g.fontes[i]).filter(Boolean)

const vizinho = (iso: string, n: number) => new Date(Date.parse(`${iso}T12:00:00Z`) + n * 864e5).toISOString().slice(0, 10)
/** O último dia do governo (nos dados, o fim do mandato já é o primeiro dia do seguinte). */
export const ultimoDia = (g: GovernoAntes, fimMandato: string) => (g.fim === fimMandato ? vizinho(g.fim, -1) : g.fim)
/** "21/09" e "22/09" viram um período só quando um dos dois é um dia só; saídas e voltas continuam separadas. */
export function periodos(p: PessoaAntes) {
  const l: [string | null, string | null][] = []
  for (const [a, b] of p.periodos) {
    const u = l.at(-1)
    if (u?.[1] && a && vizinho(u[1], 1) === a && (u[0] === u[1] || a === b)) u[1] = b
    else l.push([a, b])
  }
  return l.map(([a, b]) =>
    !a ? t(`até ${data(b)}`, `until ${data(b)}`)
    : !b ? t(`desde ${data(a)} (a fonte não traz a data de saída)`, `from ${data(a)} (the source gives no end date)`)
    : a === b ? data(a) : t(`${data(a)} a ${data(b)}`, `${data(a)} – ${data(b)}`))
}
export const deAte = (g: GovernoAntes, fim: string) => t(`De ${dataLonga(g.inicio)} a ${dataLonga(ultimoDia(g, fim))}`, `From ${dataLonga(g.inicio)} to ${dataLonga(ultimoDia(g, fim))}`)

/** Quem chefiou cada pasta num mandato que já acabou, um governo de cada vez. */
export function useMinistrosAntes(mandato?: string) {
  const { dado, erro } = useDados<{ fim: string; governos: GovernoAntes[] }>(mandato ? `historico/ministros/${mandato}.json` : null)
  const governos = useMemo(() => dado?.governos.map((g) => ({ ...g, pastas: g.pastas.slice().sort((a, b) => norm(area(nomePasta(a))).localeCompare(norm(area(nomePasta(b))))) })), [dado])
  return { governos, fim: dado?.fim ?? '', erro }
}
