import type { Chao, Mapa, Muro, Plateia } from './arranjos'

/** O que o plenário, o mapa e o muro usam para se desenhar no canvas. A luz vem de cima, como nos blocos dos ministérios. */
export type Cores = Record<'a' | 'b' | 'p1' | 'p2' | 'on' | 'off' | 'claro' | 'chao' | 'chao2' | 'espelho' | 'corte' | 'palco' | 'texto' | 'suave', string>
type Ctx = CanvasRenderingContext2D
const FONTE = '"Nunito Variable", sans-serif'

export const mistura = (c: string, com: number, q: number) => {
  const v = parseInt(c.slice(1), 16)
  return '#' + [16, 8, 0].map((b) => Math.round(((v >> b) & 255) * (1 - q) + com * q).toString(16).padStart(2, '0')).join('')
}
/** Um partido claro, o seguinte escuro: só separa os vizinhos, não quer dizer nada. */
export const PARTIDO = ['#d6e2f4', '#5679b0'] as const
export function leCores(el: HTMLElement, ctx: Ctx): Cores {
  const css = getComputedStyle(el)
  const v = (n: string) => ((ctx.fillStyle = css.getPropertyValue(n)), ctx.fillStyle as string)
  const p2 = v('--palco-2')
  return {
    a: v('--assento'), b: v('--assento-2'), p1: PARTIDO[0], p2: PARTIDO[1], on: v('--destaque'), off: mistura(p2, 255, 0.1), claro: '#dce7f7', palco: v('--palco'), texto: v('--palco-texto'), suave: v('--palco-suave'),
    chao: mistura(p2, 255, 0.07), chao2: mistura(p2, 255, 0.16), espelho: mistura(p2, 0, 0.18), corte: mistura(p2, 0, 0.34),
  }
}

/** Uma pessoa (peão) ou um cubo, desenhados uma vez por cor e copiados: 513 peças andam leves até em celular simples. */
export function peca(tipo: 'peao' | 'cubo', cor: string, vazio: boolean, s: number, dpr: number) {
  const c = document.createElement('canvas')
  const u = Math.ceil(s * dpr)
  c.width = Math.ceil(u * 1.6)
  c.height = Math.ceil(u * 2)
  const g = c.getContext('2d')!
  g.translate(c.width / 2, c.height - u * 0.2)
  if (tipo === 'cubo') {
    const f = u - Math.max(1, u * 0.1)
    g.translate(-u / 2, 0)
    if (vazio) {
      g.strokeStyle = cor
      g.lineWidth = Math.max(1, u * 0.1)
      g.strokeRect(u * 0.1, u * 0.1 - f, f - u * 0.2, f - u * 0.2)
      return c
    }
    g.fillStyle = cor
    g.fillRect(0, -f, f, f)
    g.fillStyle = mistura(cor, 255, 0.45)
    g.beginPath(); g.moveTo(0, -f); g.lineTo(u * 0.24, -f - u * 0.26); g.lineTo(f + u * 0.24, -f - u * 0.26); g.lineTo(f, -f); g.fill()
    g.fillStyle = mistura(cor, 0, 0.32)
    g.beginPath(); g.moveTo(f, 0); g.lineTo(f, -f); g.lineTo(f + u * 0.24, -f - u * 0.26); g.lineTo(f + u * 0.24, -u * 0.26); g.fill()
    return c
  }
  if (vazio) {
    g.strokeStyle = cor
    g.lineWidth = Math.max(1, u * 0.09)
    g.setLineDash([u * 0.16, u * 0.12])
    g.beginPath(); g.ellipse(0, -u * 0.1, u * 0.4, u * 0.22, 0, 0, 7); g.stroke()
    return c
  }
  const corpo = () => {
    g.beginPath()
    g.moveTo(-u * 0.44, 0)
    g.quadraticCurveTo(0, u * 0.2, u * 0.44, 0)
    g.lineTo(u * 0.22, -u * 0.78)
    g.quadraticCurveTo(0, -u * 0.9, -u * 0.22, -u * 0.78)
    g.closePath()
  }
  g.fillStyle = 'rgba(0,0,0,.28)'
  g.beginPath(); g.ellipse(u * 0.08, u * 0.02, u * 0.5, u * 0.18, 0, 0, 7); g.fill()
  g.fillStyle = cor
  corpo(); g.fill()
  g.save(); corpo(); g.clip()
  g.fillStyle = 'rgba(0,0,0,.24)'
  g.fillRect(u * 0.04, -u, u, u * 1.2)
  g.restore()
  g.fillStyle = mistura(cor, 255, 0.5)
  g.beginPath(); g.arc(0, -u * 1.1, u * 0.31, 0, 7); g.fill()
  g.fillStyle = 'rgba(255,255,255,.6)'
  g.beginPath(); g.arc(-u * 0.1, -u * 1.2, u * 0.09, 0, 7); g.fill()
  return c
}

export function degraus(ctx: Ctx, { cx, cy, R, k, vao, dh, raios }: Plateia, C: Cores) {
  const e = (vao / 2) * R * k
  for (let i = raios.length - 1; i >= 0; i--) {
    const a = (raios[i] - vao / 2) * R
    const b = (raios[i] + vao / 2) * R + 0.6
    const y = cy - i * dh
    const desce = i ? dh : dh * 0.9
    // a parede do degrau, virada para o meio
    ctx.fillStyle = C.espelho
    ctx.beginPath(); ctx.ellipse(cx, y, a, a * k, 0, Math.PI, 0); ctx.lineTo(cx + a, y + desce); ctx.ellipse(cx, y + desce, a, a * k, 0, 0, Math.PI, true); ctx.fill()
    ctx.fillStyle = i % 2 ? C.chao : C.chao2
    ctx.beginPath(); ctx.moveTo(cx - b, y + e); ctx.lineTo(cx - b, y); ctx.ellipse(cx, y, b, b * k, 0, Math.PI, 0); ctx.lineTo(cx + b, y + e); ctx.lineTo(cx + a, y + e); ctx.lineTo(cx + a, y)
    ctx.ellipse(cx, y, a, a * k, 0, 0, Math.PI, true); ctx.lineTo(cx - a, y + e); ctx.fill()
    // o corte da frente mostra a escada
    ctx.fillStyle = C.corte
    ctx.fillRect(cx - b, y + e, b - a, i * dh + dh * 0.9)
    ctx.fillRect(cx + a, y + e, b - a, i * dh + dh * 0.9)
  }
}

const caminhos = new Map<string, Path2D>()
const caminho = (d: string) => caminhos.get(d) ?? (caminhos.set(d, new Path2D(d)), caminhos.get(d)!)
export function terreno(ctx: Ctx, g: Chao, m: Mapa, C: Cores, uf: string, sob: string) {
  for (const [dy, cor] of [[9, C.corte], [5, C.espelho], [0, '']] as const) {
    ctx.save()
    ctx.translate(g.x0, g.y0 + dy)
    ctx.scale(g.E, g.E * g.k)
    ctx.lineJoin = 'round'
    for (const [u, e] of Object.entries(m.ufs)) {
      const p = caminho(e.d)
      ctx.fillStyle = cor || (u === uf ? C.b : u === sob ? mistura(C.chao2, 255, 0.16) : C.chao2)
      ctx.fill(p)
      ctx.strokeStyle = cor || C.palco
      ctx.lineWidth = cor ? 3 : 2.5
      ctx.stroke(p)
    }
    ctx.restore()
  }
}
export function ufEm(g: Chao, m: Mapa, ctx: Ctx, x: number, y: number) {
  ctx.save()
  ctx.setTransform(1, 0, 0, 1, 0, 0)
  const px = (x - g.x0) / g.E
  const py = (y - g.y0) / (g.E * g.k)
  const u = Object.entries(m.ufs).find(([, e]) => ctx.isPointInPath(caminho(e.d), px, py))?.[0]
  ctx.restore()
  return u
}
export function siglas(ctx: Ctx, g: Chao, C: Cores, uf: string, op: number) {
  const t = Math.max(9, Math.min(12, g.E * 19))
  ctx.globalAlpha = op
  ctx.font = `800 ${t}px ${FONTE}`
  ctx.textAlign = 'center'
  ctx.lineJoin = 'round'
  for (const o of g.torres) {
    ctx.strokeStyle = C.palco
    ctx.lineWidth = 3
    ctx.strokeText(o.uf, o.x, o.y + t + 1)
    ctx.fillStyle = o.uf === uf ? C.on : C.texto
    ctx.fillText(o.uf, o.x, o.y + t + 1)
  }
  ctx.globalAlpha = 1
}
/** A linha passa exatamente depois da última cadeira que falta, dobrando no meio da coluna quando preciso. */
export function linhaDeVotos(ctx: Ctx, { x0, y0, s, linhas }: Muro, n: number, C: Cores, op: number) {
  const x = x0 + Math.floor(n / linhas) * s - s * 0.02
  const resto = n % linhas
  const topo = y0 - linhas * s - s * 0.3
  ctx.globalAlpha = op
  ctx.strokeStyle = C.texto
  ctx.lineWidth = 3
  ctx.lineJoin = 'round'
  ctx.beginPath()
  ctx.moveTo(x + (resto ? s : 0), y0 + 5)
  if (resto) {
    ctx.lineTo(x + s, y0 - resto * s)
    ctx.lineTo(x, y0 - resto * s)
  }
  ctx.lineTo(x, topo - 8)
  ctx.stroke()
  ctx.fillStyle = C.texto
  ctx.font = `800 26px ${FONTE}`
  ctx.textAlign = 'center'
  ctx.fillText(String(n), x, topo - 14)
  ctx.globalAlpha = 1
}
