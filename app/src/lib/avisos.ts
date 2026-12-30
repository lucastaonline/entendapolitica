/** Endereços do formulário para avisar erros. Vazio enquanto o formulário não existe; só vale endereço https. */
const FORMULARIO_ERROS = ''
const FORMULARIO_RESPOSTAS = ''
const https = (u: string) => (/^https:\/\//.test(u) ? u : '')
export const formularios = { erros: https(FORMULARIO_ERROS), respostas: https(FORMULARIO_RESPOSTAS) }
