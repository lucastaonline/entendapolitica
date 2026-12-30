export type Assento = { x: number; y: number }
export type Plenario = { assentos: Assento[]; tam: number; proporcao: number }

/** Cadeiras em meio círculo, com o maior tamanho que couber, ordenadas pelo ângulo. O raio vai até 1; `fila` 0 é a de dentro. */
export function arcos(total: number, o: { dentro?: number; linhas?: number } = {}) {
  const r0 = o.dentro ?? 0.42
  let melhor: { tam: number; raios: number[]; quantos: number[] } | null = null
  for (let nl = o.linhas ?? 1; nl <= (o.linhas ?? 14); nl++) {
    const raios = nl === 1 ? [1] : Array.from({ length: nl }, (_, i) => r0 + ((1 - r0) * i) / (nl - 1))
    const soma = raios.reduce((a, b) => a + b, 0)
    const quantos = raios.map((r) => Math.floor((total * r) / soma))
    let falta = total - quantos.reduce((a, b) => a + b, 0)
    for (let i = nl - 1; falta > 0; i = (i - 1 + nl) % nl, falta--) quantos[i]++
    const tam = Math.min(
      nl === 1 ? 1 : (1 - r0) / (nl - 1),
      ...raios.map((r, i) => (quantos[i] > 1 ? (2 * r * Math.sin(Math.PI / (quantos[i] - 1) / 2)) : 1)),
    )
    if (!melhor || tam > melhor.tam) melhor = { tam, raios, quantos }
  }
  const { tam, raios, quantos } = melhor!
  const lista = raios.flatMap((r, i) =>
    Array.from({ length: quantos[i] }, (_, k) => ({ r, fila: i, ang: quantos[i] === 1 ? Math.PI / 2 : Math.PI * (1 - k / (quantos[i] - 1)) })),
  )
  lista.sort((a, b) => b.ang - a.ang || b.r - a.r)
  return { tam: Math.min(tam, 0.42), raios, lista }
}

/** O mesmo, com as coordenadas em % da caixa. Pessoas vizinhas na lista ficam em fatias vizinhas. */
export function plenario(total: number, o: { dentro?: number; linhas?: number } = {}): Plenario {
  const { tam: t, lista } = arcos(total, o)
  return {
    tam: (100 * t) / (2 + t),
    proporcao: (2 + t) / (1 + t),
    assentos: lista.map(({ r, ang }) => ({
      x: (100 * (1 + t / 2 + r * Math.cos(ang))) / (2 + t),
      y: (100 * (1 + t / 2 - r * Math.sin(ang))) / (1 + t),
    })),
  }
}
