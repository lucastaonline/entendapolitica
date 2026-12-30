import { campo, frase, oficial, t } from './idioma'
import { data, dataLonga, dinheiroCurto, hoje, idade, norm, num, partido } from './formato'
import { listaFontes } from './gente'
import { eleicaoDe } from './pessoa'
import type { Fonte, MinistroStf, Perfil, Stf } from './tipos'

/** "Eleito por QP", "por média" e "Suplente" são termos do TSE: aqui vão as frases que o site já usa na trajetória. */
export function comoEntrou(s?: string, en?: string, f?: boolean) {
  if (!s) return undefined
  if (/^Eleit[oa] por QP$/i.test(s)) return t(`${f ? 'Eleita' : 'Eleito'} pelas vagas que os votos do partido garantiram (quociente partidário).`, 'Elected through the seats the party’s votes secured (party quota).')
  if (/^Eleit[oa] por média$/i.test(s)) return t(`${f ? 'Eleita' : 'Eleito'} numa das vagas que sobraram, que vão para os partidos com as maiores médias de votos.`, 'Elected in one of the leftover seats, which go to the parties with the highest vote averages.')
  if (/^Suplente$/i.test(s)) return t('Suplente: ficou na fila e pode assumir se uma vaga abrir.', 'Alternate: next in line, can take office if a seat opens up.')
  return frase('situacao', s, en)
}

export type Fato = { nome: string; valor: string; nota?: string; fontes?: Fonte[]; tempo?: true }

const votosTxt = (n?: number, chapa?: boolean) =>
  n == null ? '' : (n === 1 ? t('1 voto', '1 vote') : t(`${num(n)} votos`, `${num(n)} votes`)) + (chapa ? t(' (da chapa)', ' (for the ticket)') : '')

/** Os fatos da ficha, na ordem do site atual. O que não existe no dado simplesmente não aparece. */
export function fatos(p: Perfil, tudo = true): Fato[] {
  const f = p.genero === 'F'
  const l: Fato[] = []
  const obs = frase('obs', p.mandato?.obs, p.mandato?.obs_en)
  const acabou = !!p.mandato?.fim && p.mandato.fim < hoje()
  const chegou = campo(p.comoAssumiu, p.comoAssumiu_en)
  const inicio = p.mandato?.inicio ?? p.desde
  const { dela, outro } = eleicaoDe(p)
  if (dela) {
    const como = comoEntrou(dela.situacao, dela.situacao_en, f)
    const votos = votosTxt(dela.votos, dela.chapa)
    if (votos || como) l.push({ nome: t(`Eleição de ${dela.ano}`, `${dela.ano} election`), valor: votos || como!, nota: votos ? como : undefined, fontes: dela.fontes })
  }
  if (outro)
    l.push({
      nome: t(`Eleição de ${outro.ano}`, `${outro.ano} election`), valor: outro.nome + (outro.partido ? ` (${partido(outro.partido)})` : ''),
      nota: [t('Foi quem venceu a eleição para este cargo.', 'Won the election for this office.'), votosTxt(outro.votos, outro.votosDaChapa)].filter(Boolean).join(' '), fontes: outro.fontes?.length ? outro.fontes : listaFontes(outro.fonte),
    })
  if (inicio)
    l.push({
      tempo: true, nome: t('No cargo desde', 'In office since'), valor: dataLonga(inicio),
      nota: [p.mandato?.como === 'suplente' ? t('Era suplente e assumiu a vaga.', 'Was an alternate and took over the seat.') : '', acabou ? '' : obs, chegou].filter(Boolean).join(' ') || undefined,
      fontes: listaFontes(p.mandato?.fonte),
    })
  else if (chegou) l.push({ nome: t('Como chegou ao cargo', 'How they took office'), valor: chegou })
  if (p.mandato?.fim)
    l.push(acabou
      ? { tempo: true, nome: t('Mandato terminou em', 'Term ended on'), valor: dataLonga(p.mandato.fim), nota: obs || undefined, fontes: listaFontes(p.mandato.fonte) }
      : { tempo: true, nome: t('Mandato até', 'Term ends'), valor: dataLonga(p.mandato.fim) })
  const anos = idade(p.nascimento)
  if (anos) l.push({ nome: t('Idade', 'Age'), valor: t(`${anos} anos`, `${anos} years old`), nota: t(`${f ? 'Nascida' : 'Nascido'} em ${data(p.nascimento)}`, `Born ${data(p.nascimento)}`) })
  if (p.naturalidade) l.push({ nome: t('Nasceu em', 'Born in'), valor: p.naturalidade })
  if (p.nomeCivil && norm(p.nomeCivil) !== norm(p.nome)) l.push({ nome: t('Nome completo', 'Full name'), valor: p.nomeCivil })
  const nota = p.tipo === 'min' ? '' : campo(p.nota, p.nota_en)
  if (nota) l.push({ nome: t('Observação', 'Note'), valor: nota })
  if (!tudo) return l
  if (p.escolaridade) l.push({ nome: t('Escolaridade', 'Education'), valor: oficial('escolaridade', p.escolaridade), nota: t('declarada ao TSE', 'as declared to the TSE'), fontes: listaFontes(p.escolaridadeFonte) })
  if (p.ocupacao) l.push({ nome: t('Ocupação', 'Occupation'), valor: oficial('profissao', p.ocupacao.txt), nota: t(`declarada ao TSE em ${p.ocupacao.ano}`, `as declared to the TSE in ${p.ocupacao.ano}`), fontes: [p.ocupacao.fonte] })
  if (p.bens)
    l.push({
      nome: t(`Bens declarados em ${p.bens.ano}`, `Assets declared in ${p.bens.ano}`), valor: dinheiroCurto(p.bens.total),
      nota: t('Valor que a própria pessoa declarou ao se candidatar. É uma lista de bens: não mostra dívidas nem renda. Valores de anos diferentes não dão para comparar.', 'Amount the person declared when running for office. It is a list of assets: it does not show debts or income. Amounts from different years cannot be compared.'), fontes: [p.bens.fonte],
    })
  return l
}

/** Indicação, posse e saída de cada ministro do STF. */
export function fatosStf(m: MinistroStf, d?: Stf): Fato[] {
  const l: Fato[] = []
  const i = m.indicacao
  if (i) l.push({ nome: t('Quem indicou', 'Nominated by'), valor: i.presidente, nota: t(`na Presidência da República, em ${dataLonga(i.data)}`, `President of Brazil, on ${dataLonga(i.data)}`), fontes: i.fontes })
  const po = typeof m.posse === 'string' ? { data: m.posse, fontes: undefined } : m.posse
  if (po?.data) l.push({ nome: t('No STF desde', 'On the court since'), valor: dataLonga(po.data), fontes: po.fontes, nota: m.decano ? t('É quem está há mais tempo no STF.', 'The longest-serving justice.') : undefined })
  if (m.aposentadoria) l.push({ nome: t('Pode ficar até', 'May stay until'), valor: dataLonga(m.aposentadoria.data), nota: t(`quando faz ${m.aposentadoria.idade} anos`, `when turning ${m.aposentadoria.idade}`), fontes: m.aposentadoria.fontes })
  if (m.turma) l.push({ nome: t('Turma', 'Panel'), valor: t(`${m.turma}ª Turma`, `Panel ${m.turma}`), nota: m.presideTurma ? t('preside a Turma', 'presides over it') : undefined, fontes: d?.fonteTurmas })
  else if (m.papel === 'presidente') l.push({ nome: t('Turma', 'Panel'), valor: t('Nenhuma', 'None'), nota: t('Quem preside o STF não fica em Turma.', 'The court’s president is not on a panel.'), fontes: d?.fonteTurmas })
  if (m.papel === 'presidente' && d?.presidencia.desde)
    l.push({ nome: t('Preside o STF desde', 'Court president since'), valor: dataLonga(d.presidencia.desde), nota: d.presidencia.periodo && t(`período ${d.presidencia.periodo}`, `${d.presidencia.periodo} term`), fontes: d.presidencia.fontes })
  const anos = idade(m.nascimento)
  if (anos) l.push({ nome: t('Idade', 'Age'), valor: t(`${anos} anos`, `${anos} years old`), nota: t(`nasceu em ${dataLonga(m.nascimento)}`, `born on ${dataLonga(m.nascimento)}`) })
  if (m.naturalidade) l.push({ nome: t('Nasceu em', 'Born in'), valor: m.naturalidade })
  if (m.nomeCivil && norm(m.nomeCivil) !== norm(m.nome)) l.push({ nome: t('Nome completo', 'Full name'), valor: m.nomeCivil })
  return l
}

/**
 * A conta de gastos não fecha: um total negativo quer dizer que faltou parte dos lançamentos no
 * arquivo de onde o robô leu. Nesse caso o número não aparece em lugar nenhum: só o aviso e a página oficial.
 */
export const gastosEmConferencia = (g: NonNullable<Perfil['gastos']>) => g.total < 0 || (g.mandatoTotal ?? 0) < 0

export type Secao = 'sobre' | 'propostas' | 'votacoes' | 'gastos' | 'trajetoria'
export type Numero = { secao: Secao; valor: string; nome: string }
/** Os números que abrem cada parte do perfil. */
export function numeros(p: Perfil): Numero[] {
  const l: Numero[] = []
  const nome = (n: number, um: string, varios: string, one: string, many: string) => (n === 1 ? t(um, one) : t(varios, many))
  if (p.propostas) {
    l.push({ secao: 'propostas', valor: num(p.propostas.resumo.total ?? 0), nome: nome(p.propostas.resumo.total ?? 0, 'proposta', 'propostas', 'proposal', 'proposals') })
    l.push({ secao: 'propostas', valor: num(p.propostas.resumo.lei ?? 0), nome: nome(p.propostas.resumo.lei ?? 0, 'virou lei', 'viraram lei', 'became law', 'became law') })
  }
  if (p.executivo?.leisSancionadas != null) l.push({ secao: 'propostas', valor: num(p.executivo.leisSancionadas), nome: nome(p.executivo.leisSancionadas, 'lei assinada', 'leis assinadas', 'law signed', 'laws signed') })
  if (p.executivo?.vetos != null) l.push({ secao: 'propostas', valor: num(p.executivo.vetos), nome: nome(p.executivo.vetos, 'veto', 'vetos', 'veto', 'vetoes') })
  if (p.votacoes?.resumo) l.push({ secao: 'votacoes', valor: num(p.votacoes.resumo.total ?? 0), nome: nome(p.votacoes.resumo.total ?? 0, 'votação', 'votações', 'vote', 'votes') })
  if (p.gastos) l.push({ secao: 'gastos', valor: gastosEmConferencia(p.gastos) ? t('Conferindo', 'Checking') : dinheiroCurto(p.gastos.total), nome: t(`gastos em ${p.gastos.ano}`, `spending in ${p.gastos.ano}`) })
  return l
}
