import { useCabeca } from '@/lib/cabeca'
import { nomeUf } from '@/lib/formato'
import { cargo as emIngles, idioma, t } from '@/lib/idioma'
import type { Perfil } from '@/lib/tipos'
import { useTrilha, type Passo } from '@/lib/trilha'
import { url } from '@/lib/urls'
import { cabeca } from './cabeca'

type Quem = Pick<Perfil, 'id' | 'tipo' | 'cargo' | 'uf' | 'municipio' | 'genero'> & { nome?: string; pasta?: string }

/** De onde a pessoa é: a lista do Brasil, o estado ou a cidade em que ela aparece. */
function lugares(p: Quem): Passo[] {
  const brasil = (secao: string, nome: string): Passo[] => [{ nome, para: url.brasil(secao), porta: 'brasil' }]
  if (/^(sen|supl)/.test(p.tipo)) return brasil('senado', t('Senado', 'Senate'))
  if (p.tipo === 'dep') return brasil('camara', t('Câmara dos Deputados', 'Chamber of Deputies'))
  if (p.tipo === 'stf') return brasil('judiciario', t('STF', 'Supreme Court'))
  if (/^(min|pres|vp)$/.test(p.tipo) || !p.uf) return brasil('executivo', t('Governo do Brasil', 'Brazil’s government'))
  const l: Passo[] = [{ nome: nomeUf(p.uf), para: url.estado(p.uf), porta: 'estado' }]
  const m = p.municipio
  if (m && typeof m !== 'string') l.push({ nome: m.nome, para: url.cidade(m.ibge), porta: 'cidade' })
  return l
}
const oCargo = (p: Quem) => (p.pasta ? [emIngles(p.cargo), p.pasta].filter(Boolean).join(' · ') : emIngles(p.cargo))

/** Título, descrição e caminho do perfil. "antes" é o mandato antigo aberto, quando há um. */
export function useDaPessoa(p: Quem | null, antes?: { cargo: string; periodo: string }, vale = true) {
  const nome = p?.nome ?? ''
  const c = p ? oCargo(p) : ''
  const f = p?.genero === 'F'
  const titulo = !p ? cabeca.titulo[+idioma.en] : antes ? `${nome}: ${antes.cargo}, ${antes.periodo}` : c ? `${nome}, ${c}` : nome
  const descricao = !p ? cabeca.descricao[+idioma.en]
    : p.tipo === 'stf' ? t(`Quem é ${nome}, ${c}: quem indicou, como o Senado votou, quando tomou posse e até quando pode ficar. Tudo com fonte.`, `Who ${nome} is (${c}): who nominated ${f ? 'her' : 'him'}, how the Senate voted, when ${f ? 'she' : 'he'} took office and how long ${f ? 'she' : 'he'} can stay. Everything with sources.`)
      : t(`Quem é ${nome} (${c}), o que propôs, o que foi aprovado e o que virou lei. Tudo com fonte.`, `Who ${nome} (${c}) is, what ${f ? 'she' : 'he'} proposed, what was approved and what became law. Everything with sources.`)
  useCabeca(titulo, descricao, p && url.pessoa(p.id), vale)
  useTrilha(p ? lugares(p) : [], nome, vale)
}
/** Enquanto o perfil não chega, ou quando ele não existe. */
export function useSemNome(naoExiste: boolean) {
  useCabeca(naoExiste ? t('Pessoa não encontrada', 'Person not found') : cabeca.titulo[+idioma.en], cabeca.descricao[+idioma.en], naoExiste ? null : url.pessoa(new URLSearchParams(location.search).get('id') ?? ''))
}
