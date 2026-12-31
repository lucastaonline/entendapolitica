import { useMemo, useState, type ReactNode } from 'react'
import { useSearchParams } from 'react-router'
import { cn } from 'cn'
import { Carregando, comAspas, Falhou, Fonte, Mais } from '@/componentes/basico'
import { Toque } from '@/componentes/Dobra'
import { Iso } from '@/diagramas/pecas'
import { alturaTorre, torre } from '@/diagramas/Pilhas'
import { useDados } from '@/lib/dados'
import { data, num } from '@/lib/formato'
import { fraseLocal, naLista, nomeCurto, trecho } from '@/lib/fraseVoto'
import { campo, t } from '@/lib/idioma'
import type { Placar, VotacaoLocal, VotacoesCidade } from '@/lib/tipos'
import { useMonta, useVer } from '@/lib/urls'
import { catVoto } from '@/lib/votos'

/** O placar oficial. Algumas Casas publicam só o voto de cada um: aí a conta é a da lista. */
export function placarLocal(v: VotacaoLocal): Placar {
  if (v.placar && (v.placar.Sim || v.placar['Não'] || v.placar['Abstenção'])) return { ...v.placar, total: v.placar.total ?? (v.placar.Sim ?? 0) + (v.placar['Não'] ?? 0) + (v.placar['Abstenção'] ?? 0) }
  const p: Placar = { total: 0 }
  for (const [bruto, quem] of Object.entries(v.votos)) {
    if (!quem?.length) continue
    const c = catVoto(bruto)
    p[c] = (p[c] ?? 0) + quem.length
    p.total += quem.length
  }
  return p
}

function LinkLocal({ id, className, children }: { id: string; className?: string; children: ReactNode }) {
  const { abre } = useVer()
  const monta = useMonta()
  const [q] = useSearchParams()
  const nova = new URLSearchParams(q)
  nova.set('ver', 'vl:' + id)
  return (
    <a
      href={monta(`${location.pathname}?${nova}#votacoes`)}
      className={cn('rounded-sm outline-none focus-visible:ring-3 focus-visible:ring-ring/60', className)}
      onClick={(e) => {
        if (e.ctrlKey || e.metaKey || e.shiftKey || e.button) return
        e.preventDefault()
        e.currentTarget.focus()
        abre('vl:' + id)
      }}
    >
      {children}
    </a>
  )
}

const LADO = 2
/** As votações de uma Assembleia ou Câmara Municipal: torres do Sim e do Não na mesma escala. Tocar abre a votação inteira. */
export function ComVotos({ arquivo }: { arquivo: string }) {
  const { dado: d, erro } = useDados<VotacoesCidade>(arquivo)
  const [n, setN] = useState(6)
  const teto = useMemo(() => alturaTorre(Math.max(9, ...(d?.votacoes ?? []).map((v) => { const p = placarLocal(v); return Math.max(p.Sim ?? 0, p['Não'] ?? 0) })), LADO), [d])
  if (erro) return <Falhou erro={erro} />
  if (!d) return <Carregando linhas={4} />
  const cabem = d.votacoes.length
  const cidade = arquivo.includes('/camaras/')
  const casa = nomeCurto(d.casa ?? '', cidade, d.uf)
  return (
    <div>
      <Toque>{t('Toque numa votação para ver como cada pessoa votou.', 'Tap a vote to see how each person voted.')}</Toque>
      <ul className="mt-1 grid gap-x-10 md:grid-cols-2">
        {d.votacoes.slice(0, n).map((v) => <Cartao key={v.id} v={v} teto={teto} nivel={cidade ? 'municipal' : 'estadual'} casa={casa} />)}
      </ul>
      <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-muted-foreground">
        <Mais resta={cabem - n} passo={12} mais={() => setN(n + 12)} />
        <p>{d.total > cabem
          ? t(`Mostrando ${num(Math.min(n, cabem))} das ${num(cabem)} mais recentes (os dados têm ${num(d.total)}). As outras estão na página de cada pessoa, em “Como votou”.`, `Showing ${num(Math.min(n, cabem))} of the ${num(cabem)} most recent (the data has ${num(d.total)}). The others are on each person’s page, under “Votes”.`)
          : t(`Mostrando ${num(Math.min(n, cabem))} de ${num(cabem)}.`, `Showing ${num(Math.min(n, cabem))} of ${num(cabem)}.`)}</p>
      </div>
      <p className="mt-3 max-w-prose text-sm text-muted-foreground">{campo(d.escopo, d.escopo_en)}</p>
      <Fonte de={d.fontes} atualizado={d.atualizado} className="mt-1 block" />
    </div>
  )
}

function Cartao({ v, teto, nivel, casa }: { v: VotacaoLocal; teto: number; nivel: 'estadual' | 'municipal'; casa: { nome: string; en: string } }) {
  const p = placarLocal(v)
  const f = fraseLocal(v, p, nivel, casa)
  const [sim, nao] = [p.Sim ?? 0, p['Não'] ?? 0]
  const svgs = useMemo(() => [torre([{ cat: 'Sim', n: sim }], LADO), torre([{ cat: 'Não', n: nao }], LADO)], [sim, nao])
  return (
    <li className="bloco relative flex items-end gap-3 border-b py-4 hover:bg-muted/50">
      <span aria-hidden="true" className="flex w-22 shrink-0 gap-1">
        {svgs.map((s, i) => (
          <span key={i} className="flex-1 text-center">
            <Iso svg={s} caixa={`-32 ${-teto - 3} 64 ${teto + 38}`} className="bloco-peca" />
            <b className="block text-sm leading-tight tabular-nums">{num(i ? nao : sim)}</b>
            <span className="block text-[0.8125rem] leading-tight text-muted-foreground">{i ? t('Não', 'No') : t('Sim', 'Yes')}</span>
          </span>
        ))}
      </span>
      <div className="min-w-0 flex-1 self-center">
        <p className="text-sm text-muted-foreground">{data(v.data)}{v.proposta && <> · <span lang="pt-BR">{v.proposta}</span></>}</p>
        <LinkLocal id={v.id} className="linha-inteira text-lg leading-snug font-bold text-balance">{f.oque}</LinkLocal>
        <p className="mt-0.5 leading-snug font-semibold">{comAspas(f.deu)}{naLista(f) && <span className="block text-sm font-normal text-muted-foreground">{naLista(f)}</span>}</p>
        {(v.ementa || v.descricao) && <p lang="pt-BR" className="mt-0.5 line-clamp-3 text-[0.9375rem] leading-snug text-muted-foreground">“{trecho(v.ementa || v.descricao || '')}”</p>}
      </div>
    </li>
  )
}
