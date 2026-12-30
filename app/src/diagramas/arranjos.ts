import { arcos } from '@/lib/hemiciclo'

/**
 * Os três jeitos de arrumar as mesmas pessoas: o plenário em degraus, o mapa em torres e o muro de votos.
 * Cada ponto é o pé de uma peça: x no centro, y no chão, `s` a largura.
 */
export type Ponto = { x: number; y: number; s: number; some?: boolean }
export type Arranjo = 'partido' | 'estado' | 'votos'

export type Plateia = { cx: number; cy: number; R: number; k: number; vao: number; dh: number; raios: number[]; pontos: Ponto[]; angulos: number[] }
/** `grupos` diz o partido de cada cadeira (0, 1, 2...): entre um e outro fica um corredor. */
export function plateia(grupos: number[], W: number, H: number, dentro: number | undefined, margem: number, topo: number, linhas?: number): Plateia {
  const { tam, raios, lista } = arcos(grupos.length, { dentro, linhas })
  const vaos = grupos[grupos.length - 1]
  const corredor = vaos ? Math.min(tam * 0.75, 0.5 / vaos) : 0
  const ang = (i: number) => Math.PI - (Math.PI - lista[i].ang) * (1 - (vaos * corredor) / Math.PI) - grupos[i] * corredor
  const n = raios.length
  const vao = n > 1 ? raios[1] - raios[0] : tam
  const R = (W - 2 * margem) / (2 + tam)
  const dh = tam * R * 0.4
  const cy = H - 12 - dh
  const k = Math.min(0.86, (cy - topo - (n - 1) * dh - tam * R * 1.15) / R)
  return {
    cx: W / 2, cy, R, k, vao, dh, raios,
    angulos: lista.map((_, i) => ang(i)),
    pontos: lista.map((a, i) => ({ x: W / 2 + a.r * R * Math.cos(ang(i)), y: cy - a.r * R * k * Math.sin(ang(i)) - a.fila * dh, s: tam * R * 0.84 })),
  }
}

/** Onde a torre fica quando o meio do estado não serve: no Nordeste e no Sudeste umas tapariam as outras. */
const LUGAR: Record<string, [number, number]> = {
  AL: [858, 356], BA: [712, 440], CE: [762, 246], DF: [588, 484], ES: [800, 562], GO: [500, 500], MG: [652, 574], PB: [886, 296], PE: [806, 322],
  PI: [670, 304], RJ: [753, 630], RN: [842, 256], SE: [812, 396], SP: [545, 634], TO: [590, 318],
}
export type Mapa = { ufs: Record<string, { d: string; x: number; y: number }> }
export type Torre = { uf: string; x: number; y: number; n: number; alto: number; largo: number }
export type Chao = { E: number; k: number; x0: number; y0: number; torres: Torre[]; pontos: Ponto[] }
const LADO = 4
export function mapa(ufs: (string | undefined)[], m: Mapa, W: number, H: number): Chao {
  const E = Math.min((W - 8) / 900, (H - 34) / (904 * 0.56))
  const k = Math.min(0.9, (H - 34) / (904 * E))
  const x0 = (W - 900 * E) / 2 - 8 * E
  const y0 = 12
  const conta: Record<string, number> = {}
  for (const u of ufs) if (u && m.ufs[u]) conta[u] = (conta[u] ?? 0) + 1
  // com 3 por estado sobra lugar para cubos maiores
  const s = (Math.max(...Object.values(conta)) <= LADO ? 14 : 10) * E
  const pe = (uf: string) => {
    const [x, y] = LUGAR[uf] ?? [m.ufs[uf].x, m.ufs[uf].y]
    return { x: x0 + x * E, y: y0 + y * k * E }
  }
  const ja: Record<string, number> = {}
  const pontos = ufs.map((uf) => {
    if (!uf || !conta[uf]) return { x: W / 2, y: H, s, some: true }
    const i = (ja[uf] = (ja[uf] ?? 0) + 1) - 1
    // quem não enche uma fileira (os 3 do Senado) fica no meio
    const lado = Math.min(LADO, conta[uf])
    const p = pe(uf)
    return { x: p.x + ((i % LADO) - (lado - 1) / 2) * s, y: p.y - Math.floor(i / LADO) * s, s }
  })
  const torres = Object.entries(conta).map(([uf, n]) => ({ uf, n, ...pe(uf), alto: Math.ceil(n / LADO) * s, largo: LADO * s }))
  return { E, k, x0, y0, torres, pontos }
}

export type Muro = { x0: number; y0: number; s: number; linhas: number; pontos: Ponto[] }
/** Todas as cadeiras lado a lado, coluna por coluna: 513 = 57 × 9 (ou 27 × 19 no celular); 81 = 27 × 3 (ou 9 × 9). */
export function muro(total: number, W: number, H: number): Muro {
  const largo = W > 560
  const linhas = total > 100 ? (largo ? 9 : 19) : largo ? 3 : 9
  const colunas = Math.ceil(total / linhas)
  const s = Math.min((W - 8) / (colunas + 0.4), (H - 52) / linhas)
  const x0 = (W - colunas * s) / 2 - s * 0.15
  const y0 = H - 6
  return { x0, y0, s, linhas, pontos: Array.from({ length: total }, (_, i) => ({ x: x0 + (Math.floor(i / linhas) + 0.5) * s, y: y0 - (i % linhas) * s, s })) }
}
