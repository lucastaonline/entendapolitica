/** O que o Google e as redes sociais leem de cada página: [português, inglês]. "og" é o cartão ao compartilhar: [título, texto]. */
export type Cabeca = { titulo: [string, string]; descricao: [string, string]; og?: [string, string]; tipo?: string }
