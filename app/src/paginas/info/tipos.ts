/** [português, inglês]. Marcas do texto: **negrito**, {{palavra em português}} e [[endereço|texto do link]]. */
export type Par = [string, string]
export type FonteFixa = { veiculo: string; titulo: Par; url: string; data?: string }
export type Bloco = Par | { lista: Par[] } | { fontes: FonteFixa[] } | { h3: Par }
export type Item = { titulo?: Par; corpo: Bloco[] }
export type Secao = { id: string; titulo: Par; intro?: Par[]; itens?: Item[]; situacoes?: { chave: string; nome: Par; sentido: Par; exemplo: Par }[]; resto?: Bloco[] }
export type Pagina = { titulo: Par; resumo: Par[]; secoes: Secao[] }
