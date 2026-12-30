import { useMemo } from 'react'
import { cn } from 'cn'
import { carrega, useDados } from '@/lib/dados'
import { corta, data, num } from '@/lib/formato'
import { t } from '@/lib/idioma'
import { useMonta, useVer } from '@/lib/urls'
import { casaCurta, chaveVer, COR, partesPlacar, resultado, type Casa } from '@/lib/votos'
import type { Catalogo, Placar, Votacao, VotacaoResumo } from '@/lib/tipos'

/** A mesma barra em todo lugar: tamanho = quantas pessoas votaram assim. */
export function Barra({ placar, className }: { placar: Placar; className?: string }) {
  return (
    <span aria-hidden="true" className={cn('flex h-2 w-full gap-px overflow-hidden rounded-full', className)}>
      {partesPlacar(placar).map((x) => <span key={x.cat} style={{ flexGrow: x.n, background: COR[x.cat] }} />)}
    </span>
  )
}
export const placarTxt = (p: Placar) => t(`${num(p.Sim ?? 0)} Sim, ${num(p.Não ?? 0)} Não`, `${num(p.Sim ?? 0)} Yes, ${num(p.Não ?? 0)} No`)

export type Recente = VotacaoResumo & { casa: Casa; chave: string }
/** As votações do texto inteiro de cada proposta, uma por proposta, da mais nova para a mais antiga (regra do site atual). */
export function useRecentes() {
  const cam = useDados<Catalogo>('votacoes/camara.json')
  const sen = useDados<Catalogo>('votacoes/senado.json')
  const lista = useMemo(() => {
    if (!cam.dado || !sen.dado) return
    const vistos = new Set<string>()
    const tudo = [['camara', cam.dado], ['senado', sen.dado]].flatMap(([casa, c]) =>
      Object.entries((c as Catalogo).votacoes).map(([chave, v]): Recente => ({ ...v, casa: casa as Casa, chave })),
    )
    return tudo
      .filter((v) => v.categoria === 'principal')
      .sort((a, b) => b.data.localeCompare(a.data) || (b.hora ?? '').localeCompare(a.hora ?? ''))
      .filter((v) => {
        const k = v.casa + '|' + (v.propostaId || v.proposta || v.chave)
        return !vistos.has(k) && vistos.add(k)
      })
  }, [cam.dado, sen.dado])
  return { lista, erro: cam.erro ?? sen.erro, fontes: [cam.dado?.fonte, sen.dado?.fonte].filter((x) => !!x) }
}
const arquivo = (casa: Casa, chave: string) => `votacoes/${casa}/${chave.split(':').pop()}.json`

/** O assunto vem do texto oficial da proposta (ementa), que só existe no arquivo da votação. */
function Assunto({ v }: { v: Recente }) {
  const { dado } = useDados<Votacao>(arquivo(v.casa, v.chave))
  if (!dado) return <span className="inline-block h-4 w-4/5 animate-pulse rounded bg-muted" />
  return <span lang="pt-BR">{corta(dado.proposta?.ementa || v.descricao, 170)}</span>
}
export function LinkVotacao({ casa, chave, className, children }: { casa: Casa; chave: string; className?: string; children: React.ReactNode }) {
  const { abre } = useVer()
  const monta = useMonta()
  return (
    <a
      href={monta(`/votacao.html?casa=${casa}&id=${chave.split(':').pop()}`)}
      className={cn('rounded-sm outline-none focus-visible:ring-3 focus-visible:ring-ring/60', className)}
      onPointerEnter={() => void carrega(arquivo(casa, chave)).catch(() => {})}
      onClick={(e) => {
        if (e.ctrlKey || e.metaKey || e.shiftKey || e.button) return
        e.preventDefault()
        e.currentTarget.focus()
        abre(chaveVer(casa, chave))
      }}
    >
      {children}
    </a>
  )
}

export function LinhaVotacao({ v, cartao }: { v: Recente; cartao?: boolean }) {
  const r = resultado(v.resultado, v.descricao)
  return (
    <li className={cn('relative transition-colors', cartao ? 'flex flex-col rounded-2xl bg-card p-5 ring-1 ring-foreground/8 hover:ring-foreground/25' : 'grid gap-x-8 gap-y-2 py-4 hover:bg-muted/60 sm:grid-cols-[1fr_12rem] sm:items-center sm:px-2')}>
      <div className="min-w-0">
        <p className="text-sm text-muted-foreground">{casaCurta(v.casa)} · {data(v.data)}</p>
        <LinkVotacao casa={v.casa} chave={v.chave} className="linha-inteira text-base font-semibold">{v.proposta ?? t('Votação', 'Vote')}</LinkVotacao>
        <p className={cn('mt-1 text-pretty', cartao ? 'text-[0.9375rem] leading-snug' : 'text-sm text-muted-foreground')}><Assunto v={v} /></p>
      </div>
      <div className={cn('text-sm', cartao && 'mt-auto pt-4')}>
        <p className="mb-1.5 flex justify-between gap-3"><span className="font-semibold">{r.txt}</span><span className="tabular-nums text-muted-foreground">{placarTxt(v.placar)}</span></p>
        <Barra placar={v.placar} />
      </div>
    </li>
  )
}
