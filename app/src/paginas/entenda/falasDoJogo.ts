import { t } from '@/lib/idioma'
import type { De } from './conteudo'

type Jogo = De<'quem-cuida'>
/** Cada pedaço que o jogo fala é uma frase inteira e fixa: a voz gravada procura por ela. */
export const nomesDoJogo = (): Record<Jogo['itens'][number]['quem'], string> => ({ pais: t('País', 'Country'), estado: t('Estado', 'State'), cidade: t('Cidade', 'City'), todos: t('Todos juntos', 'All together') })
export const recado = (certo: boolean) => (certo ? t('Isso!', 'Yes!') : t('Quase!', 'Almost!'))
export const placarDoJogo = (certas: number, n: number) => t(`Você acertou ${certas} de ${n}.`, `You got ${certas} of ${n} right.`)

/** Tudo o que o jogo pode falar. */
export const falasDoJogo = (s: Jogo) =>
  [s.titulo ?? '', ...s.itens.map((i) => i.txt), ...Object.values(nomesDoJogo()), recado(true), recado(false), ...s.itens.map((i) => i.explica ?? ''), ...Array.from({ length: s.itens.length + 1 }, (_, c) => placarDoJogo(c, s.itens.length))]
    .map((f) => f.replace(/[*{}]/g, '').trim()).filter(Boolean)
