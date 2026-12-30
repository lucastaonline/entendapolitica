import { frase, oficial, t } from './idioma'
import { data, dataLonga, dinheiroCurto, hoje, idade, num } from './formato'
import { listaFontes } from './gente'
import type { Fonte, Perfil } from './tipos'

/** "Eleito por QP", "por média" e "Suplente" são termos do TSE: aqui vão as frases que o site já usa na trajetória. */
export function comoEntrou(s?: string, en?: string, f?: boolean) {
  if (!s) return undefined
  if (/^Eleit[oa] por QP$/i.test(s)) return t(`${f ? 'Eleita' : 'Eleito'} pelas vagas que os votos do partido garantiram (quociente partidário).`, 'Elected through the seats the party’s votes secured (party quota).')
  if (/^Eleit[oa] por média$/i.test(s)) return t(`${f ? 'Eleita' : 'Eleito'} numa das vagas que sobraram, que vão para os partidos com as maiores médias de votos.`, 'Elected in one of the leftover seats, which go to the parties with the highest vote averages.')
  if (/^Suplente$/i.test(s)) return t('Suplente: ficou na fila e pode assumir se uma vaga abrir.', 'Alternate: next in line, can take office if a seat opens up.')
  return frase('situacao', s, en)
}

export type Fato = { nome: string; valor: string; nota?: string; fontes?: Fonte[]; tempo?: true }

/** Os fatos da ficha, na ordem do site atual. O que não existe no dado simplesmente não aparece. */
export function fatos(p: Perfil, tudo = true): Fato[] {
  const f = p.genero === 'F'
  const l: Fato[] = []
  const obs = frase('obs', p.mandato?.obs, p.mandato?.obs_en)
  const acabou = !!p.mandato?.fim && p.mandato.fim < hoje()
  if (p.mandato?.inicio)
    l.push({
      tempo: true, nome: t('No cargo desde', 'In office since'), valor: dataLonga(p.mandato.inicio),
      nota: [p.mandato.como === 'suplente' ? t('Era suplente e assumiu a vaga.', 'Was an alternate and took over the seat.') : '', acabou ? '' : obs].filter(Boolean).join(' ') || undefined,
      fontes: listaFontes(p.mandato.fonte),
    })
  if (p.mandato?.fim)
    l.push(acabou
      ? { tempo: true, nome: t('Mandato terminou em', 'Term ended on'), valor: dataLonga(p.mandato.fim), nota: obs || undefined, fontes: listaFontes(p.mandato.fonte) }
      : { tempo: true, nome: t('Mandato até', 'Term ends'), valor: dataLonga(p.mandato.fim) })
  const e = p.eleicao
  if (e)
    l.push({
      nome: t(`Eleição de ${e.ano}`, `${e.ano} election`),
      valor: e.votos != null ? e.votos === 1 ? t('1 voto', '1 vote') : t(`${num(e.votos)} votos`, `${num(e.votos)} votes`) : comoEntrou(e.situacao, e.situacao_en, f) ?? '',
      nota: e.votos != null ? comoEntrou(e.situacao, e.situacao_en, f) : undefined, fontes: listaFontes(e.fonte),
    })
  const anos = idade(p.nascimento)
  if (anos) l.push({ nome: t('Idade', 'Age'), valor: t(`${anos} anos`, `${anos} years old`), nota: t(`${f ? 'Nascida' : 'Nascido'} em ${data(p.nascimento)}`, `Born ${data(p.nascimento)}`) })
  if (p.naturalidade) l.push({ nome: t('Nasceu em', 'Born in'), valor: p.naturalidade })
  if (!tudo) return l
  if (p.escolaridade) l.push({ nome: t('Escolaridade', 'Education'), valor: oficial('escolaridade', p.escolaridade), nota: t('declarada ao TSE', 'as declared to the TSE') })
  if (p.ocupacao) l.push({ nome: t('Ocupação', 'Occupation'), valor: oficial('profissao', p.ocupacao.txt), nota: t(`declarada ao TSE em ${p.ocupacao.ano}`, `as declared to the TSE in ${p.ocupacao.ano}`), fontes: [p.ocupacao.fonte] })
  if (p.bens)
    l.push({
      nome: t(`Bens declarados em ${p.bens.ano}`, `Assets declared in ${p.bens.ano}`), valor: dinheiroCurto(p.bens.total),
      nota: t('Valor que a própria pessoa declarou ao se candidatar. É uma lista de bens: não mostra dívidas nem renda.', 'Amount the person declared when running for office. It is a list of assets: it does not show debts or income.'), fontes: [p.bens.fonte],
    })
  return l
}

/**
 * A conta de gastos não fecha: um total negativo quer dizer que faltou parte dos lançamentos no
 * arquivo de onde o robô leu. Nesse caso o número não aparece em lugar nenhum: só o aviso e a página oficial.
 */
export const gastosEmConferencia = (g: NonNullable<Perfil['gastos']>) => g.total < 0 || (g.mandatoTotal ?? 0) < 0

export type Secao = 'resumo' | 'propostas' | 'votacoes' | 'gastos' | 'historico'
export type Numero = { secao: Secao; valor: string; nome: string }
/** Os números que abrem cada parte do perfil. */
export function numeros(p: Perfil): Numero[] {
  const l: Numero[] = []
  if (p.propostas) {
    l.push({ secao: 'propostas', valor: num(p.propostas.resumo.total ?? 0), nome: t('propostas', 'proposals') })
    l.push({ secao: 'propostas', valor: num(p.propostas.resumo.lei ?? 0), nome: t('viraram lei', 'became law') })
  }
  if (p.executivo?.leisSancionadas != null) l.push({ secao: 'propostas', valor: num(p.executivo.leisSancionadas), nome: t('leis assinadas', 'laws signed') })
  if (p.executivo?.vetos != null) l.push({ secao: 'propostas', valor: num(p.executivo.vetos), nome: t('vetos', 'vetoes') })
  if (p.votacoes?.resumo) l.push({ secao: 'votacoes', valor: num(p.votacoes.resumo.total ?? 0), nome: t('votações', 'votes') })
  if (p.gastos) l.push({ secao: 'gastos', valor: gastosEmConferencia(p.gastos) ? t('Conferindo', 'Checking') : dinheiroCurto(p.gastos.total), nome: t(`gastos em ${p.gastos.ano}`, `spending in ${p.gastos.ano}`) })
  return l
}
