import { useEffect } from 'react'
import { idioma } from './idioma'
import type { Cabeca } from './tipoCabeca'

export const SITE = 'https://entendapolitica.vercel.app'
const NOME = ['Entenda Política', 'Understand Politics']

function poe(tag: 'meta' | 'link', chave: string, valor: string, atributo: string, conteudo: string | null) {
  let el = document.head.querySelector(`${tag}[${chave}="${valor}"]`)
  if (conteudo === null) return el?.remove()
  if (!el) {
    el = document.createElement(tag)
    el.setAttribute(chave, valor)
    if (tag === 'link' && chave === 'hreflang') el.setAttribute('rel', 'alternate')
    document.head.append(el)
  }
  el.setAttribute(atributo, conteudo)
}

/**
 * Título da aba, descrição e endereço oficial da página aberta. "endereco" é o caminho só com o que muda a página
 * (/cidade.html?ibge=2927408), sem filtros nem abas; sem ele, a página não existe e fica fora das buscas.
 */
export function useCabeca(titulo: string, descricao: string, endereco: string | null, vale = true) {
  const { en } = idioma
  useEffect(() => {
    if (!vale) return
    const nome = NOME[+en]
    document.title = titulo.includes(nome) ? titulo : `${titulo} | ${nome}`
    poe('meta', 'name', 'description', 'content', descricao)
    poe('meta', 'property', 'og:title', 'content', titulo)
    poe('meta', 'property', 'og:description', 'content', descricao)
    poe('meta', 'property', 'og:locale', 'content', en ? 'en_US' : 'pt_BR')
    poe('meta', 'name', 'robots', 'content', endereco === null ? 'noindex' : null)
    const pt = endereco && SITE + endereco
    const ingles = pt && pt + (pt.includes('?') ? '&' : '?') + 'lang=en'
    poe('link', 'rel', 'canonical', 'href', en ? ingles : pt)
    poe('meta', 'property', 'og:url', 'content', en ? ingles : pt)
    poe('link', 'hreflang', 'pt-BR', 'href', pt)
    poe('link', 'hreflang', 'en', 'href', ingles)
    poe('link', 'hreflang', 'x-default', 'href', pt)
  }, [titulo, descricao, endereco, en, vale])
}
export const useCabecaFixa = (c: Cabeca, endereco: string | null) => useCabeca(c.titulo[+idioma.en], c.descricao[+idioma.en], endereco)
