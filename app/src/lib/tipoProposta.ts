import { constituicao } from '@/diagramas/pecas'
import { norm } from './formato'
import { t } from './idioma'
import type { Fonte } from './tipos'

export type Explicado = { nome: string; oque: string; fontes: Fonte[] }
export const glossario = (): Fonte => ({ veiculo: 'Congresso Nacional', titulo: t('Glossário Legislativo', 'Legislative Glossary (in Portuguese)'), url: 'https://www.congressonacional.leg.br/legislacao-e-publicacoes/glossario-legislativo' })

/**
 * O que é cada tipo de proposta fora do caminho comum do Congresso: o das Assembleias, o das Câmaras Municipais e os pedidos.
 * Textos, siglas e fontes do site atual (V.tipoProposta, js/votacoes.js). Sem tipo conhecido, não se diz nada.
 */
export function tipoLocal(sigla: string | undefined, texto: string | undefined, nivel: 'federal' | 'estadual' | 'municipal', /** o texto só vale quando começa dizendo o que é */ comeco?: boolean): Explicado | null {
  const s = (/^\s*([A-Za-zÇç.*]+)/.exec(sigla ?? '')?.[1] ?? '').replace(/\./g, '').toUpperCase()
  const inteiro = norm((texto ?? '').slice(0, 160))
  const d = comeco && !/^\W*(projeto|proposta|emenda|veto|redacao)/.test(inteiro) ? '' : inteiro
  const lei = /lei organica/.test(inteiro) && !/projeto de lei|\bpl[a-z]? /.test(inteiro)
  const est = nivel === 'estadual'
  const chefe = est ? t('o governador', 'the governor') : t('o prefeito', 'the mayor')
  const casa = est ? t('a Assembleia', 'the state legislature') : t('a Câmara Municipal', 'the city council')
  const alto = (x: string) => x[0].toUpperCase() + x.slice(1)
  const f = (nome: string, oque: string, ...fontes: Fonte[]): Explicado => ({ nome, oque, fontes: [...fontes, glossario()] })
  if (/^(REQ|RQS|RQ|REQS)$/.test(s)) return f(t('um requerimento', 'a request'), t('Um pedido feito à Casa, como votar com urgência ou adiar uma votação.', 'A request made to the house, such as voting urgently or postponing a vote.'))
  if (nivel === 'federal') return null
  if ((s === 'PEC' && est) || (est && /emenda (a|à) constituicao|emenda constitucional/.test(d) && !/lei organica/.test(d)))
    return f(t('uma mudança na Constituição do estado', 'a change to the state’s constitution'), t('Ela é a lei mais importante do estado.', 'It is the most important law of the state.'), constituicao('art. 25', 'cada estado tem a sua Constituição', 'each state has its own constitution'))
  if (/^(PELO|PELOM|ELO|PELOA|PEMLO)$/.test(s) || /emenda (a|à) lei organica/.test(d) || (!est && lei && /^(PEC|PEL|PRELO|PELOL|EMD|EME|EMEND|EMEN|EA|EMM|EMMD)$/.test(s)))
    return f(t('uma mudança na Lei Orgânica', 'a change to the city’s Organic Law'), t('Ela é como a Constituição da cidade.', 'It is like the city’s constitution.'), constituicao('art. 29', 'a Lei Orgânica de cada município', 'each city’s Organic Law'))
  if (/^(VET|VETO|VT|VTP|VPA|VTT)$/.test(s) || /^veto\b/.test(d))
    return f(t('um veto', 'a veto'), t(
      `${alto(chefe)} não concordou com um projeto aprovado e barrou ele inteiro ou uma parte. Nesta votação, ${casa} decide se mantém ou derruba o veto.`,
      `${alto(chefe)} disagreed with a bill that was passed and blocked all or part of it. In this vote, ${casa} decides whether to keep or override the veto.`), constituicao('art. 66', 'sanção e veto', 'signing and veto'))
  if (/^(PLP|PLC|PLCE|PLCM|PLCOM)$/.test(s))
    return f(t('um projeto de lei complementar', 'a complementary law bill'), t('É para assuntos em que são precisos mais votos: mais da metade de todos os membros da Casa.', 'It is for subjects that need more votes: more than half of all the members of the house.'), constituicao('art. 69', 'lei complementar', 'complementary law'))
  if (/^(PDL|PDC|PDE|PDLG|PDS)$/.test(s) || /^projeto de decreto legislativo/.test(d))
    return f(t('um projeto de decreto legislativo', 'a legislative decree bill'), t(`Uma decisão sobre assuntos que só ${casa} resolve, sem passar por ${chefe}.`, `A decision on matters that only ${casa} decides, without going to ${chefe}.`), constituicao('art. 49', 'o que só o Congresso decide', 'what only Congress decides'))
  if (/^(PRC|PRS|PR|PRE|PRES|PRL)$/.test(s) || /^projeto de resolucao/.test(d))
    return f(t('um projeto de resolução', 'a resolution bill'), t('Uma regra sobre o funcionamento da própria Casa, ou uma homenagem que ela concede.', 'A rule about how the house itself works, or an honor that it grants.'), constituicao('art. 59', 'os tipos de norma que o Legislativo vota', 'the types of rules the legislature votes on'))
  if (/^(EMD|EM|EME|EMI|EMEND|EMEN|EMM|EMMD|EA|EMA|EMS|EMC|SUBS)$/.test(s) || /^emenda (modificativa|aditiva|supressiva|substitutiva|impositiva)/.test(d))
    return f(t('uma emenda', 'an amendment'), t('Uma proposta de mudança num projeto que está sendo votado.', 'A proposed change to a bill that is being voted on.'))
  if (/^(RF|PRED|RED)$/.test(s) || /^redacao final/.test(d))
    return f(t('a redação final', 'the final wording'), t('O texto final do projeto, já com as mudanças aprovadas, votado antes de seguir em frente.', 'The final text of the bill, with the approved changes, voted on before it moves forward.'))
  if (/^(PL|PLS|PLO|PLL|PLE|PLOE|PLOL|PLOEX|PLEX|PLOM|PLORD|PLM|PLEI|PLOPL|PLOPE|PLEO|PLLEG|PLPE|PROJ|PROLE)$/.test(s) || /^projeto de lei\b/.test(d))
    return f(t('um projeto de lei', 'a bill'), t(
      `O texto de uma lei que ainda está sendo discutido e votado. Se for aprovado, vai para ${chefe} assinar (sancionar) ou vetar.`,
      `The text of a law that is still being discussed and voted on. If it is passed, it goes to ${chefe} to sign or veto.`), constituicao('arts. 61 e 66', 'projetos de lei, sanção e veto', 'bills, signing and veto'))
  return null
}
