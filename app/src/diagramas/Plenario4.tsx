import { semMovimento as parado } from '@/lib/leitura'
import { useEffect, useLayoutEffect, useMemo, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react'
import { cn } from 'cn'
import { Foto, LinkPessoa } from '@/componentes/basico'
import { linhaPessoa } from '@/componentes/Hemiciclo'
import { nomeUf, norm, num, partido } from '@/lib/formato'
import { t } from '@/lib/idioma'
import type { Gente } from '@/lib/tipos'
import { useVer } from '@/lib/urls'
import { mapa, muro, plateia, type Arranjo, type Mapa, type Ponto } from './arranjos'
import { degraus, leCores, linhaDeVotos, PARTIDO, peca, siglas, terreno, ufEm } from './tinta'

type Cadeira = { p?: Gente; grupo: number }
const DURA = 620
const ATRASA = 420
const suave = (x: number) => 1 - (1 - x) ** 3
const az = (a?: string | null, b?: string | null) => norm(a).localeCompare(norm(b))

/**
 * As mesmas pessoas em três desenhos. "partido": o plenário em degraus, com os partidos de A a Z (o lugar não quer dizer nada).
 * "estado": cada pessoa vira um cubo e sobe na torre do seu estado. "votos": todas as cadeiras num muro, até a linha do que precisa.
 */
export function Plenario4({ pessoas, vagas, acesos, arranjo, malha, rostos, dentro, linhas, uf, partidoAtivo, escolhe, rotulo, gente, meta, centro }: {
  pessoas: Gente[]; vagas: number; acesos: Set<Gente> | null; arranjo: Arranjo; malha?: Mapa; rostos?: boolean; dentro?: number; linhas?: number
  uf: string; partidoAtivo: string; escolhe(x: { uf?: string; partido?: string }): void; rotulo: string; gente(n: number): string
  meta: { n: number; soPresentes?: boolean }; centro: string
}) {
  const cadeiras = useMemo<Cadeira[]>(() => {
    const l = pessoas.slice().sort((a, b) => az(a.partido, b.partido) || az(a.nome, b.nome))
    let grupo = 0
    return [
      ...l.map((p, i) => {
        if (i && p.partido !== l[i - 1].partido) grupo++
        return { p, grupo }
      }),
      ...Array.from({ length: vagas }, () => ({ grupo: grupo + 1 })),
    ]
  }, [pessoas, vagas])
  const { abre } = useVer()
  const caixa = useRef<HTMLDivElement>(null)
  const tela = useRef<HTMLCanvasElement>(null)
  const [W, setW] = useState(0)
  const [letra, setLetra] = useState(16)
  const [escolhido, setSel] = useState<{ i: number; modo: Arranjo } | null>(null)
  const [toque, setToque] = useState(false)
  const [sobRotulo, setSobRotulo] = useState('')
  const [tema, setTema] = useState(0)
  const modo: Arranjo = arranjo === 'estado' && !malha ? 'partido' : arranjo
  const sel = escolhido?.modo === modo ? escolhido.i : null
  /** O partido que se levanta: o da pessoa apontada, o do nome apontado ou o que está no filtro. */
  const realce = modo !== 'partido' ? '' : sobRotulo || (sel !== null && cadeiras[sel]?.p?.partido) || partidoAtivo

  useLayoutEffect(() => {
    const el = caixa.current!
    const mede = () => {
      setW(Math.round(el.clientWidth))
      setLetra(parseFloat(getComputedStyle(document.documentElement).fontSize))
    }
    mede()
    const ro = new ResizeObserver(mede)
    ro.observe(el)
    const mo = new MutationObserver(() => setTema((n) => n + 1))
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] })
    return () => {
      ro.disconnect()
      mo.disconnect()
    }
  }, [])

  const largo = W > 560
  // com a letra muito grande os nomes não cabem em volta do desenho: vão para a lista embaixo
  const nomesEmVolta = largo && W > letra * 32
  const H = modo === 'votos' ? (largo ? 236 : Math.round(W * 0.84)) : largo ? Math.round(Math.min(W * 0.5, 392)) : Math.round(W * (modo === 'estado' ? 0.92 : 0.65))
  const g = useMemo(() => {
    if (!W) return null
    const P = plateia(cadeiras.map((c) => c.grupo), W, H, dentro, largo ? (rostos ? 124 : 98) : 2, largo ? 28 : 2, linhas)
    const M = modo === 'estado' && malha ? mapa(cadeiras.map((c) => c.p?.uf), malha, W, H) : null
    const V = modo === 'votos' ? muro(cadeiras.length, W, H) : null
    return { P, M, V, pontos: (M ?? V ?? P).pontos }
  }, [W, H, largo, cadeiras, dentro, linhas, modo, malha, rostos])
  const estados = useMemo(() => (g?.M ? g.M.torres.slice().sort((a, b) => az(nomeUf(a.uf), nomeUf(b.uf))) : []), [g])

  // fotos dos senadores, recortadas em círculo
  const fotos = useRef(new Map<Gente, HTMLCanvasElement>())
  const pinta = useRef<() => void>(() => {})
  useEffect(() => {
    if (!rostos) return
    const prontas = fotos.current
    let vivo = true
    for (const { p } of cadeiras) {
      if (!p?.foto || prontas.has(p)) continue
      const im = new Image()
      im.referrerPolicy = 'no-referrer'
      im.src = /^https?:/.test(p.foto) ? p.foto : '/' + p.foto
      im.onload = () => {
        const c = document.createElement('canvas')
        c.width = c.height = 128
        const x = c.getContext('2d')!
        const l = Math.min(im.width, im.height)
        x.arc(64, 64, 64, 0, 7)
        x.clip()
        x.imageSmoothingQuality = 'high'
        x.drawImage(im, (im.width - l) / 2, (im.height - l) * 0.18, l, l, 0, 0, 128, 128)
        prontas.set(p, c)
        if (vivo) pinta.current()
      }
    }
    return () => void (vivo = false)
  }, [cadeiras, rostos])

  const agora = useRef<{ pontos: Ponto[]; modo: Arranjo } | null>(null)
  useEffect(() => {
    const cv = tela.current
    if (!cv || !g) return
    const ctx = cv.getContext('2d')!
    const dpr = Math.min(devicePixelRatio || 1, 2.5)
    cv.width = W * dpr
    cv.height = H * dpr
    const C = leCores(cv, ctx)
    const { M, V, P, pontos: para } = g
    const base = para[0].s
    const pecas = new Map<string, HTMLCanvasElement>()
    const pega = (tipo: 'peao' | 'cubo', cor: string, vazio: boolean) => {
      const k = tipo + cor + vazio
      let c = pecas.get(k)
      if (!c) pecas.set(k, (c = peca(tipo, cor, vazio, base, dpr)))
      return c
    }
    const de = agora.current
    const inicio: Ponto[] = de ? de.pontos : para.map((p) => ({ ...p, y: p.y + 46, some: true }))
    const fila = M ? ordemDasTorres(para, cadeiras) : null
    const sob = sel === null ? '' : (estados[sel]?.uf ?? '')
    const cor = (c: Cadeira, i: number) => {
      if (V) return i < meta.n ? (meta.soPresentes ? C.claro : C.on) : C.b
      if (realce && c.p?.partido === realce && (!acesos || !partidoAtivo || realce !== partidoAtivo || acesos.has(c.p))) return C.on
      if (acesos) return c.p && acesos.has(c.p) ? (realce && realce !== partidoAtivo ? C.a : C.on) : C.off
      return M ? C.a : c.grupo % 2 ? C.p2 : C.p1
    }
    const salta = para[0].s * 0.55
    let parou = false
    let quadro = 0
    const desenha = (q: number) => {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.clearRect(0, 0, W, H)
      ctx.globalAlpha = Math.min(1, q * 1.6)
      if (M) terreno(ctx, M, malha!, C, uf, sob)
      else if (!V) degraus(ctx, P, C)
      const tempo = q * (DURA + ATRASA)
      const l = cadeiras.map((c, i) => {
        const a = inicio[i] ?? para[i]
        const b = para[i]
        const alto = realce && c.p?.partido === realce ? salta : 0
        const e = q >= 1 ? 1 : suave(Math.max(0, Math.min(1, (tempo - (ATRASA * i) / cadeiras.length) / DURA)))
        const y = a.y + (b.y - a.y) * e
        return { c, i, e, x: a.x + (b.x - a.x) * e, y: y - (de ? Math.sin(Math.PI * e) * 24 : 0) - alto * e, z: y, s: a.s + (b.s - a.s) * e, op: (a.some ? 0 : 1 - e) + (b.some ? 0 : e) }
      })
      // de trás para a frente; o muro já sai na ordem certa
      if (q < 1 || (!M && !V)) l.sort((a, b) => a.z - b.z)
      else if (fila) l.sort((a, b) => fila[a.i] - fila[b.i])
      for (const o of l) {
        if (o.op <= 0.01) continue
        const { p } = o.c
        const tipo = (o.e < 0.5 && de ? de.modo : modo) === 'partido' ? 'peao' : 'cubo'
        const vazio = !p && !V
        const im = pega(tipo, vazio ? C.suave : cor(o.c, o.i), vazio)
        const w = (o.s * im.width) / Math.ceil(base * dpr)
        const h = (o.s * im.height) / Math.ceil(base * dpr)
        ctx.globalAlpha = o.op
        ctx.drawImage(im, o.x - w / 2, o.y - h + o.s * 0.2, w, h)
        const foto = tipo === 'peao' && rostos && p && fotos.current.get(p)
        const cara = o.y - o.s * 0.98
        if (foto) {
          const r = o.s * 0.46
          ctx.fillStyle = cor(o.c, o.i)
          ctx.beginPath(); ctx.arc(o.x, cara, r + Math.max(1.5, o.s * 0.05), 0, 7); ctx.fill()
          if (acesos && !acesos.has(p)) ctx.globalAlpha = o.op * 0.35
          ctx.drawImage(foto, o.x - r, cara - r, r * 2, r * 2)
        }
        if (q >= 1 && !M && !V && o.i === sel) {
          ctx.globalAlpha = 1
          ctx.strokeStyle = C.texto
          ctx.lineWidth = 2.5
          ctx.beginPath(); ctx.arc(o.x, foto ? cara : o.y - o.s * 0.7, o.s * (foto ? 0.56 : 0.86), 0, 7); ctx.stroke()
        }
      }
      ctx.globalAlpha = 1
      const fim = Math.max(0, (q - 0.6) / 0.4)
      if (M && fim) siglas(ctx, M, C, uf, fim)
      if (V && fim) linhaDeVotos(ctx, V, meta.n, C, fim)
      agora.current = { modo, pontos: q >= 1 ? para : l.sort((a, b) => a.i - b.i).map((o) => ({ x: o.x, y: o.y, s: o.s, some: o.op < 0.5 })) }
      parou = q >= 1
    }
    const t0 = performance.now()
    const passo = (n: number) => {
      const q = Math.max(0, Math.min(1, (n - t0) / (DURA + ATRASA)))
      desenha(q)
      if (q < 1) quadro = requestAnimationFrame(passo)
    }
    if ((!de || de.modo !== modo) && !parado()) quadro = requestAnimationFrame(passo)
    else desenha(1)
    pinta.current = () => {
      if (!parou) return
      cancelAnimationFrame(quadro)
      quadro = requestAnimationFrame(() => desenha(1))
    }
    // a letra das siglas pode chegar depois do primeiro desenho
    void document.fonts.ready.then(() => pinta.current())
    return () => cancelAnimationFrame(quadro)
  }, [g, W, H, modo, acesos, sel, tema, meta.n, meta.soPresentes, uf, cadeiras, estados, malha, rostos, realce, partidoAtivo])

  const acha = (e: PointerEvent) => {
    const r = tela.current!.getBoundingClientRect()
    const x = e.clientX - r.left
    const y = e.clientY - r.top
    if (!g || g.V) return -1
    if (g.M) {
      const torre = g.M.torres.filter((o) => Math.abs(o.x - x) < o.largo / 2 + 4 && y < o.y + 14 && y > o.y - o.alto - 6).sort((a, b) => b.y - a.y)[0]
      const alvo = torre?.uf ?? ufEm(g.M, malha!, tela.current!.getContext('2d')!, x, y)
      return estados.findIndex((o) => o.uf === alvo)
    }
    let melhor = -1
    let d = (g.pontos[0].s * 1.3 + (e.pointerType === 'mouse' ? 0 : 10)) ** 2
    g.pontos.forEach((a, i) => {
      const k = (a.x - x) ** 2 + (a.y - a.s * 0.7 - y) ** 2
      if (k < d) {
        d = k
        melhor = i
      }
    })
    return melhor
  }
  const aponta = (i: number, dedo: boolean) => {
    setToque(dedo)
    if (i !== (sel ?? -1)) setSel(i < 0 ? null : { i, modo })
  }
  const ativa = (i: number) => {
    if (g?.M) {
      const u = estados[i]?.uf
      if (u) escolhe({ uf: u === uf ? '' : u })
    } else {
      const id = cadeiras[i]?.p?.id
      if (id) abre(id)
    }
  }
  const quantos = g?.M ? estados.length : cadeiras.length
  const tecla = (e: KeyboardEvent) => {
    const i = sel ?? 0
    const novo = { ArrowRight: i + 1, ArrowUp: i + 1, ArrowLeft: i - 1, ArrowDown: i - 1, PageUp: i + 10, PageDown: i - 10, Home: 0, End: quantos - 1 }[e.key]
    if (novo !== undefined) {
      e.preventDefault()
      aponta(Math.max(0, Math.min(quantos - 1, novo)), false)
    } else if ((e.key === 'Enter' || e.key === ' ') && sel !== null) {
      e.preventDefault()
      ativa(sel)
    } else if (e.key === 'Escape' && sel !== null) setSel(null)
  }
  const partidos = useMemo(() => {
    if (!g || g.M || g.V || !nomesEmVolta) return []
    const m = new Map<string, number[]>()
    cadeiras.forEach((c, i) => c.p?.partido && m.set(c.p.partido, [...(m.get(c.p.partido) ?? []), i]))
    const { cx, cy, R, k, dh, raios, angulos } = g.P
    const s = g.pontos[0].s
    const todos = [...m].map(([nome, l]) => {
      const a = (angulos[l[0]] + angulos[l[l.length - 1]]) / 2
      const r = R + s * 0.7
      return { nome, n: l.length, x: cx + r * Math.cos(a), y: cy - r * k * Math.sin(a) - (raios.length - 1) * dh - s * (0.5 + 0.9 * Math.sin(a)) - 8 * Math.sin(a), lado: Math.cos(a) }
    }).map((x) => {
      const w = (partido(x.nome).length + 1 + String(x.n).length) * 6.9 + 14
      const top = Math.max(13, x.y)
      const quer = x.x - w * (0.5 - 0.5 * Math.max(-1, Math.min(1, x.lado * 1.7)))
      const left = Math.max(0, Math.min(W - w, quer))
      return { ...x, w, top, left, cobre: Math.abs(left - quer) > 10 }
    })
    // entram todos os nomes que cabem sem encostar em outro; quem ficou de fora aparece ao apontar e na faixa de A a Z
    const postos: typeof todos = []
    for (const x of todos.sort((a, b) => b.n - a.n)) if (!x.cobre && !postos.some((o) => Math.abs(o.top - x.top) < 23 && x.left < o.left + o.w + 2 && o.left < x.left + x.w + 2)) postos.push(x)
    return postos.sort((a, b) => az(a.nome, b.nome))
  }, [g, nomesEmVolta, cadeiras, W])
  const faixa = useMemo(() => {
    const m = new Map<string, { nome: string; n: number; grupo: number }>()
    for (const { p, grupo } of cadeiras) if (p?.partido) m.set(p.partido, { nome: p.partido, grupo, n: (m.get(p.partido)?.n ?? 0) + 1 })
    return [...m.values()]
  }, [cadeiras])
  const trilho = useRef<HTMLUListElement>(null)
  useEffect(() => {
    const ul = trilho.current
    const li = realce && ul ? ul.querySelector<HTMLElement>(`[data-partido="${CSS.escape(realce)}"]`) : null
    if (li) ul!.scrollTo({ left: li.offsetLeft - (ul!.clientWidth - li.offsetWidth) / 2, behavior: parado() ? 'auto' : 'smooth' })
  }, [realce])

  const torre = sel !== null && g?.M ? estados[sel] : undefined
  const pessoa = sel !== null && modo === 'partido' ? cadeiras[sel] : undefined
  const ponto = torre ? { x: torre.x, y: torre.y - torre.alto - 8 } : pessoa && g ? { x: g.pontos[sel!].x, y: g.pontos[sel!].y - g.pontos[sel!].s * 1.6 } : null
  const lido = g?.M ? estados[sel ?? 0] : undefined
  const lida = cadeiras[sel ?? 0]?.p
  const papel = modo === 'votos'
    ? { role: 'img', 'aria-label': t(`Muro com ${num(cadeiras.length)} cadeiras e uma linha depois da cadeira ${num(meta.n)}.`, `Wall with ${num(cadeiras.length)} seats and a line after seat ${num(meta.n)}.`) }
    : {
        role: 'slider', tabIndex: 0, onKeyDown: tecla,
        'aria-label': `${rotulo}. ` + (g?.M
          ? t('Use as setas para passar de estado em estado e Enter para escolher.', 'Use the arrow keys to move from state to state and Enter to choose.')
          : t('Use as setas para passar de pessoa em pessoa e Enter para abrir.', 'Use the arrow keys to move from person to person and Enter to open.')),
        'aria-valuemin': 1, 'aria-valuemax': Math.max(1, quantos), 'aria-valuenow': (sel ?? 0) + 1,
        'aria-valuetext': g?.M ? (lido ? `${nomeUf(lido.uf)}: ${gente(lido.n)}` : rotulo) : lida ? `${lida.nome}, ${linhaPessoa(lida)}` : t('Cadeira vazia', 'Vacant seat'),
      }
  return (
    <>
    <div ref={caixa} className="relative w-full select-none" onPointerLeave={(e) => e.pointerType === 'mouse' && setSel(null)}>
      <div
        {...papel}
        className={cn('rounded-xl outline-none focus-visible:ring-3 focus-visible:ring-destaque', modo !== 'votos' && 'touch-pan-y', sel !== null && 'cursor-pointer')}
        style={{ height: H || '18rem' }}
        onPointerMove={(e) => e.pointerType === 'mouse' && modo !== 'votos' && aponta(acha(e), false)}
        onPointerUp={(e) => {
          if (modo === 'votos') return
          const i = acha(e)
          aponta(i, e.pointerType !== 'mouse')
          if (i < 0) return
          e.currentTarget.focus({ preventScroll: true })
          // com o mouse o nome já apareceu ao apontar; no toque, o primeiro mostra a pessoa e o cartão dela abre
          if (e.pointerType === 'mouse' || g?.M) ativa(i)
        }}
      >
        <canvas ref={tela} aria-hidden="true" className="block" style={{ width: W, height: H }} />
      </div>
      {partidos.map((x) => {
        const on = partidoAtivo === x.nome || realce === x.nome
        return (
          <button
            key={x.nome}
            type="button"
            aria-pressed={partidoAtivo === x.nome}
            onClick={() => escolhe({ partido: partidoAtivo === x.nome ? '' : x.nome })}
            onPointerEnter={() => setSobRotulo(x.nome)}
            onPointerLeave={() => setSobRotulo('')}
            onFocus={() => setSobRotulo(x.nome)}
            onBlur={() => setSobRotulo('')}
            className={cn('absolute min-h-6 -translate-y-1/2 text-center rounded-md text-xs letrona:text-[0.625rem] font-bold whitespace-nowrap outline-none focus-visible:ring-3 focus-visible:ring-destaque', on ? 'bg-destaque text-destaque-texto' : 'text-palco-suave hover:bg-palco-2 hover:text-palco-texto')}
            style={{ left: x.left, top: x.top, width: x.w }}
          >
            {partido(x.nome)} <span className="tabular-nums">{x.n}</span>
          </button>
        )
      })}
      {modo === 'partido' && g && (
        <p className="pointer-events-none absolute left-1/2 -translate-x-1/2 text-center leading-none font-extrabold" style={{ bottom: largo ? 16 : 8 }}>
          <span className="block text-2xl tabular-nums md:text-4xl">{num(acesos ? acesos.size : pessoas.length)}</span>
          <span className="mt-0.5 block text-xs md:mt-1 md:text-sm">{centro}</span>
        </p>
      )}
      {ponto && (
        <div
          className={cn('papel absolute z-20 flex w-max max-w-64 items-center gap-2.5 rounded-lg bg-popover p-2 text-left text-sm leading-tight text-popover-foreground shadow-lg ring-1 ring-foreground/10', !toque && 'pointer-events-none')}
          style={{ left: Math.max(118, Math.min(W - 118, ponto.x)), top: Math.max(20, ponto.y), transform: 'translate(-50%,-100%)' }}
        >
          {torre ? (
            <p className="px-1"><b className="block text-base">{nomeUf(torre.uf)}</b>{gente(torre.n)}</p>
          ) : pessoa?.p ? (
            <>
              <Foto p={pessoa.p} className="size-12 rounded-md" />
              <div className="min-w-0 pr-1">
                <LinkPessoa p={pessoa.p} tabIndex={-1} className={cn('text-base leading-tight font-extrabold', pessoa.p.id && 'linha-inteira')} />
                <p className="text-muted-foreground">{linhaPessoa(pessoa.p)}</p>
                {pessoa.p.partido && <p className="mt-0.5 font-bold">{partido(pessoa.p.partido)}: {gente(faixa.find((x) => x.nome === pessoa.p!.partido)?.n ?? 0)}</p>}
              </div>
            </>
          ) : (
            <p className="px-1 font-bold">{t('Cadeira vazia', 'Vacant seat')}</p>
          )}
        </div>
      )}
    </div>
    {modo === 'partido' && !nomesEmVolta && (
      <ul ref={trilho} aria-label={t('Partidos, de A a Z', 'Parties, from A to Z')} className="relative -mx-4 mt-1.5 flex gap-1 overflow-x-auto px-4 md:mx-0 md:px-0 pb-1 [scrollbar-width:none]">
        {faixa.map((x) => {
          const on = realce === x.nome
          return (
            <li key={x.nome} data-partido={x.nome} className="shrink-0">
              <button type="button" aria-pressed={partidoAtivo === x.nome} onClick={() => { setSel(null); escolhe({ partido: partidoAtivo === x.nome ? '' : x.nome }) }} className={cn('flex h-11 items-center gap-1.5 rounded-lg px-2.5 text-sm font-bold whitespace-nowrap outline-none focus-visible:ring-3 focus-visible:ring-destaque focus-visible:ring-inset', on ? 'bg-destaque text-destaque-texto' : 'bg-palco-2 text-palco-texto')}>
                <span aria-hidden="true" className="size-3 rounded-full ring-1 ring-white/40" style={{ background: on ? 'var(--destaque-texto)' : PARTIDO[x.grupo % 2] }} />
                {partido(x.nome)} <span className="tabular-nums">{x.n}</span>
              </button>
            </li>
          )
        })}
      </ul>
    )}
    </>
  )
}

/** A torre mais ao sul fica na frente; dentro da torre, de baixo para cima e da esquerda para a direita. */
function ordemDasTorres(p: Ponto[], c: Cadeira[]) {
  const pe: Record<string, number> = {}
  c.forEach((x, i) => {
    const u = x.p?.uf ?? ''
    pe[u] = Math.max(pe[u] ?? -1, p[i].y)
  })
  const l = c.map((x, i) => ({ i, pe: pe[x.p?.uf ?? ''] })).sort((a, b) => a.pe - b.pe || p[b.i].y - p[a.i].y || p[a.i].x - p[b.i].x)
  const lugar: number[] = []
  l.forEach((x, n) => (lugar[x.i] = n))
  return lugar
}
