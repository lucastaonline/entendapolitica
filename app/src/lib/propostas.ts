/** Situação das propostas, na ordem em que aparecem. [português, inglês] */
export const STATUS: Record<string, { nome: [string, string]; varias: [string, string] }> = {
  lei: { nome: ['Virou lei', 'Became law'], varias: ['Viraram lei', 'Became law'] },
  aprovada: { nome: ['Aprovada numa etapa (ainda não é lei)', 'Approved at one stage (not law yet)'], varias: ['Aprovadas numa etapa', 'Approved at one stage'] },
  andando: { nome: ['Em discussão', 'Under discussion'], varias: ['Em discussão', 'Under discussion'] },
  junta: { nome: ['Junto com outra', 'Joined to a similar bill'], varias: ['Junto com outra parecida', 'Joined to a similar bill'] },
  arquivada: { nome: ['Arquivada', 'Shelved'], varias: ['Arquivadas', 'Shelved'] },
  rejeitada: { nome: ['Rejeitada ou vetada', 'Rejected or vetoed'], varias: ['Rejeitadas ou vetadas', 'Rejected or vetoed'] },
  parada: { nome: ['Parou', 'Stopped'], varias: ['Pararam sem ser rejeitadas', 'Stopped without being rejected'] },
  retirada: { nome: ['Autor desistiu', 'Withdrawn'], varias: ['Autor desistiu', 'Withdrawn by the author'] },
  outra: { nome: ['Outra situação', 'Other status'], varias: ['Outra situação', 'Other status'] },
}

/** O que entra na conta das propostas, quando o arquivo só traz o texto em português. */
export const ESCOPO_EN: Record<string, string> = {
  dep: 'Bills and other proposals filed as a federal deputy', sen: 'Bills and other proposals filed as a senator', dest: 'Bills filed as a state deputy', ver: 'Bills filed as a city councilor',
  pres: 'Proposals sent by the President to Congress in the current term (since January 1, 2023)',
  vp: 'The Vice President does not file bills: proposals are sent to Congress on behalf of the executive branch by the President. When the Vice President stands in for the President (during trips, for example), what they sign counts as an act of the Presidency.',
}
