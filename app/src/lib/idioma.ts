// Idioma da tela. O App troca o idioma e remonta a árvore (key), por isso as funções podem ser simples.
export const idioma = { en: false }

export const t = (pt: string, en: string) => (idioma.en ? en : pt)
/** Campo dos JSON que traz a versão em inglês ao lado: texto e texto_en. */
export const campo = (pt?: string | null, en?: string | null) => (idioma.en ? en || pt || '' : pt || '')

type Dicionario = {
  situacao(txt?: string | null, en?: string | null): string
  aviso(txt?: string | null, en?: string | null): string
  obs(txt?: string | null, en?: string | null): string
  gasto(tipo: string): string
  papel(p: string): string
  escolaridade(v: string): string
  profissao(v: string): string
  status(x: { status: string; statusTxt?: string }): string
  resultado(r?: string | null): string
}
let dic: Dicionario | null = null

/** As traduções dos termos oficiais continuam numa fonte só: js/traducoes.js, do site atual. */
export async function carregaIngles() {
  if (dic) return
  const [{ STATUS }, { dataLonga, norm }, mapas] = await Promise.all([
    import('./propostas'),
    import('./formato'),
    import('../legado/en.json'),
  ])
  const w = window as unknown as { EP?: Record<string, unknown> }
  const antes = idioma.en
  idioma.en = true
  w.EP = {
    ...w.EP,
    en: true,
    esc: (s: unknown) => String(s ?? ''),
    pt: (s: string) => s,
    tr: (_: string, en: string) => en,
    norm,
    dataLonga,
    STATUS: Object.fromEntries(Object.entries(STATUS).map(([k, v]) => [k, { txt: v.nome[1] }])),
    cargo,
  }
  chave = norm
  extras = mapas.default as { cargos: Record<string, string>; temas: Record<string, string> }
  await import('../../../js/traducoes.js')
  dic = w.EP.trd as Dicionario
  idioma.en = antes
}
// as chaves de en.json estão em minúsculas e sem acento
let chave: (s: string) => string = (s) => s
let extras: { cargos: Record<string, string>; temas: Record<string, string> } | null = null

const limpa = (s: string) => s.replace(/<[^>]+>/g, '')
type Chave = 'gasto' | 'papel' | 'escolaridade' | 'profissao' | 'resultado'
/** Termo oficial (que os robôs gravam em português) no idioma da tela. */
export function oficial(tipo: Chave, v?: string | null): string {
  if (!v) return ''
  return idioma.en && dic ? limpa(dic[tipo](v)) : v
}
export function frase(tipo: 'situacao' | 'aviso' | 'obs', v?: string | null, en?: string | null): string {
  if (!v) return ''
  return idioma.en && dic ? limpa(dic[tipo](v, en)) : v
}
export const situacaoProposta = (x: { status: string; statusTxt?: string }) =>
  idioma.en && dic ? limpa(dic.status(x)) : x.statusTxt || ''
export const cargo = (c?: string | null) => (c ? (idioma.en && extras?.cargos[chave(c)]) || c : '')
export const tema = (c: string) => (idioma.en && extras?.temas[chave(c)]) || c
