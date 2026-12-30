import { C, caixa, e, gente, laje, naEsq, naTela, PELE, pol, t, type Cor } from './iso'

/** As três formas de votar: no painel, levantando a mão (ou ficando sentado) e na urna secreta. */
export const painelVotos = () => {
  let s = laje() + caixa(4, 8, 0, 3, 3, 8, C.cinza) + caixa(33, 8, 0, 3, 3, 8, C.cinza) + caixa(2, 7, 7, 36, 4, 25, C.grafite)
  for (let i = 0; i < 24; i++) s += e(5 + (i % 4) * 8.2, 28.5 - Math.floor(i / 4) * 3.7, 5, 1.6, 11.1, '#dfe6f1') + e(10.6 + (i % 4) * 8.2, 28.5 - Math.floor(i / 4) * 3.7, 1.8, 1.6, 11.1, ['var(--voto-sim)', 'var(--voto-nao)', 'var(--voto-sim)'][(i * 5) % 3])
  return s + gente(12, 27, 0, C.azul, PELE[1], 0.9) + gente(24, 29, 0, C.lilas, PELE[3], 0.9)
}
export const maosLevantadas = () => {
  let s = laje()
  const lugares = [[9, 9, 1], [21, 9, 1], [33, 9, 0], [9, 21, 1], [21, 21, 0], [33, 21, 1], [9, 33, 1], [21, 33, 1], [33, 33, 1]] as const
  lugares.forEach(([x, y, mao], i) => {
    const pele = PELE[(i * 2 + 1) % 5]
    const [a, b] = naTela([x, y, 8])
    s += gente(x, y, 0, [C.azul, C.tijolo, C.lilas, C.folha, C.ouro][i % 5], pele, 1)
    if (mao) s += `<path d="M${a + 2.4} ${b + 1}L${a + 6} ${b - 9}" stroke="${pele}" stroke-width="2.200" stroke-linecap="round"/><circle cx="${a + 6.2}" cy="${b - 10}" r="1.700" fill="${pele}"/>`
  })
  return s
}
export const urnaSecreta = () =>
  laje() + caixa(8, 10, 0, 24, 20, 20, C.branco) + t(15, 18.6, 10, 2.6, 20.1, C.grafite[2]) +
  pol([[16.5, 20, 20], [23.5, 20, 20], [23.5, 20, 31], [16.5, 20, 31]], '#fbeecb') +
  naEsq(20, 30.1, 6.5, `<g fill="none" stroke="${C.marinho[2]}" stroke-width="1.600"><path d="M-3-3.500v-3a3 3 0 0 1 6 0v3"/><rect x="-4.500" y="-3.500" width="9" height="7" rx="1" fill="${C.ouro[0]}" stroke-width="1"/></g>`)

/** As cores dos quatro tipos de votação: neutras, e as mesmas da legenda. */
export const COR_TIPO: Record<string, Cor> = { principal: C.branco, mudanca: C.ouro, procedimento: C.azul, outra: C.lilas }
export const TIPOS = ['principal', 'mudanca', 'procedimento', 'outra'] as const
const PASSO = 11
const POR_VOTO = 0.95
export const altoMes = (n: number) => n * POR_VOTO
/** Um ano visto de lado: 12 meses em fila, cada um com a altura do número de votações. */
export function anoEmMeses(meses: Record<string, number>[], base: Cor) {
  let s = caixa(0, 0, -5, PASSO * 12 + 3, 14, 5, base)
  meses.forEach((m, i) => {
    let z = 0
    for (const k of TIPOS) {
      const n = m[k] ?? 0
      if (!n) continue
      s += caixa(3 + i * PASSO, 3, z, PASSO - 3, 8, altoMes(n), COR_TIPO[k])
      z += altoMes(n)
    }
    if (!z) s += t(3 + i * PASSO, 3, PASSO - 3, 8, 0.05, base[1])
  })
  return s
}
/** Até onde a torre do mês `i` sobe no desenho: as primeiras da fila começam mais no alto. */
export const topoMes = (i: number, n: number) => altoMes(n) - 3 - (i * PASSO) / 2
export const caixaAno = (topo: number) => `-16 ${-topo - 2} 138 ${topo + 84}`