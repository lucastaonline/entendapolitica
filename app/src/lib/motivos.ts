import { t } from './idioma'
import { norm } from './formato'

// Por que a pessoa aparece em "Outro" (ou em obstrução): os códigos que cada Casa publica, com o texto curto e o completo do site atual.
const M: Record<string, readonly [string, string, string, string]> = {
  'artigo 17': ['Presidia', 'Presiding', 'Presidia a sessão (art. 17 do Regimento da Câmara)', "Was presiding over the session (art. 17 of the Chamber's rules)"],
  'presidente (art. 51 risf)': ['Presidia', 'Presiding', 'Presidia a sessão (art. 51 do Regimento do Senado)', "Was presiding over the session (art. 51 of the Senate's rules)"],
  ps: ['Presidia', 'Presiding', 'Presidiu a sessão', 'Presided over the session'],
  pr: ['Presidia', 'Presiding', 'Presidiu a votação', 'Presided over the vote'],
  'p-nrv': ['Não votou', 'Did not vote', 'Estava presente, mas não registrou voto', 'Was present, but did not vote'],
  nr: ['Não votou', 'Did not vote', 'Não registrou voto', 'Did not vote'],
  'p-od': ['Obstrução', 'Obstruction', 'Presente, em obstrução declarada', 'Present, declaring obstruction'],
  ob: ['Obstrução', 'Obstruction', 'Em obstrução declarada', 'Declaring obstruction'],
  ncom: ['Ausente', 'Absent', 'Não compareceu', 'Did not attend'],
  aus: ['Ausente', 'Absent', 'Avisou que estaria ausente', 'Gave notice of absence'],
  ap: ['Em atividade', 'On duty', 'Em atividade parlamentar', 'Away on parliamentary duty'],
  mis: ['Em missão', 'On mission', 'Em missão oficial do Senado, no Brasil ou no exterior', 'On an official Senate mission, in Brazil or abroad'],
  rep: ['Representando', 'Representing', 'Representando a Casa em uma solenidade', 'Representing the Senate at a ceremony'],
  ls: ['De licença', 'On leave', 'Licença saúde', 'Sick leave'],
  lp: ['De licença', 'On leave', 'Licença particular', 'Personal leave'],
  lap: ['De licença', 'On leave', 'Licença paternidade ou ao adotante', 'Paternity or adoption leave'],
  lg: ['De licença', 'On leave', 'Licença à gestante', 'Maternity leave'],
  la: ['De licença', 'On leave', 'Licença à adotante', 'Adoption leave'],
  afo: ['Afastado', 'Away', 'Afastado do exercício do mandato', 'Temporarily away from office'],
  na: ['Outro', 'Other', 'Ausência sem motivo informado', 'Absence with no reason given'],
  justificado: ['Justificado', 'Excused', 'Ausência justificada', 'Excused absence'],
  'representacao externa': ['Representação externa', 'Away', 'Representava a Câmara fora dela', 'Was representing the City Council elsewhere'],
}
/** O motivo por trás do código; código desconhecido usa a legenda oficial da própria votação. */
export function motivo(bruto: string, legenda?: Record<string, string> | null): { curto: string; longo: string } {
  const x = M[norm(bruto)]
  if (x) return { curto: t(x[0], x[1]), longo: t(x[2], x[3]) }
  return { curto: bruto, longo: legenda?.[bruto] ?? bruto }
}