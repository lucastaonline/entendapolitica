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
