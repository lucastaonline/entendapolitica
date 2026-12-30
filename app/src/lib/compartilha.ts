import { idioma, t } from './idioma'

export type Canal = 'whatsapp' | 'telegram' | 'facebook' | 'link' | 'aparelho'
/** O endereço desta página (ou do site, quando se compartilha o começo), com a marca de por onde ele foi mandado. */
export function endereco(canal: Canal, origem: string, caminho?: string) {
  const u = new URL(caminho ?? location.href, location.origin)
  for (const k of [...u.searchParams.keys()]) if (/^utm_|^(lang|teste)$/.test(k)) u.searchParams.delete(k)
  if (idioma.en) u.searchParams.set('lang', 'en')
  u.searchParams.set('utm_source', canal)
  u.searchParams.set('utm_medium', 'compartilhar')
  u.searchParams.set('utm_campaign', origem)
  return u.href
}
/** O que vai escrito antes do endereço: o site inteiro, ou o nome desta página. */
export const texto = (caminho?: string) =>
  caminho === '/' || (!caminho && location.pathname === '/')
    ? t('A política do Brasil explicada de um jeito fácil: como funciona, quem está no poder e o que cada político propôs. Tudo com fonte:', 'Brazilian politics made easy: how it works, who is in power and what each politician proposed. Everything with sources:')
    : document.title.replace(/ \| [^|]+$/, '') + ':'
