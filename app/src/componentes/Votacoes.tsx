import { useMemo } from 'react'
import { cn } from 'cn'
import { carrega, useDados } from '@/lib/dados'
import { data, num } from '@/lib/formato'
import { fraseLista, trecho } from '@/lib/fraseVoto'
import { t } from '@/lib/idioma'
import { useMonta, useVer } from '@/lib/urls'
import { naPagina, qualProposta, type Qual } from '@/lib/votada'
import { casaCurta, chaveVer, COR, partesPlacar, type Casa } from '@/lib/votos'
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

export type Recente = VotacaoResumo & { casa: Casa; chave: string; qual: Qual }
/** As votações do texto inteiro de cada proposta, uma por proposta, da mais nova para a mais antiga (regra do site atual). */
export function useRecentes() {
  const cam = useDados<Catalogo>('votacoes/camara.json')
  const sen = useDados<Catalogo>('votacoes/senado.json')
  const lista = useMemo(() => {
    if (!cam.dado || !sen.dado) return
    const vistos = new Set<string>()
    const tudo = [['camara', cam.dado], ['senado', sen.dado]].flatMap(([casa, c]) =>
      Object.entries((c as Catalogo).votacoes).map(([chave, v]): Recente => ({ ...v, casa: casa as Casa, chave, qual: qualProposta(v, c as Catalogo) })),
    )
    return tudo
      .filter((v) => v.categoria === 'principal')
      .sort((a, b) => b.data.localeCompare(a.data) || (b.hora ?? '').localeCompare(a.hora ?? ''))
      .filter((v) => {
        const k = v.casa + '|' + (v.qual.sigla || v.propostaId || v.chave)
        return !vistos.has(k) && vistos.add(k)
      })
  }, [cam.dado, sen.dado])
  return { lista, erro: cam.erro ?? sen.erro, fontes: [cam.dado?.fonte, sen.dado?.fonte].filter((x) => !!x) }
}
const arquivo = (casa: Casa, chave: string) => `votacoes/${casa}/${chave.split(':').pop()}.json`

/** O texto oficial que pode ser citado: o da proposta, se é mesmo a que foi votada; senão, o registro da votação. */
export function citavel(v: Recente, d: Votacao) {
  const q = v.qual.cita || d.proposta?.votada || d.proposta?.numeroNaVotacao ? qualProposta(d) : v.qual
  return (q.cita && q.ementa) || v.descricao
}
/** O número da proposta nas listas, ou a página em que a Casa guarda a votação quando o número votado não é conhecido. */
export const Numero = ({ q, casa }: { q: Qual; casa: Casa }) => q.sigla ? <span lang="pt-BR">{q.sigla}</span> : q.pagina ? naPagina(q.pagina) : casaCurta(casa)

/** O assunto vem do texto oficial da proposta (ementa), que só existe no arquivo da votação. */
function Assunto({ v }: { v: Recente }) {
  const { dado } = useDados<Votacao>(arquivo(v.casa, v.chave))
  if (!dado) return <span className="inline-block h-4 w-4/5 animate-pulse rounded bg-muted" />
  return <span lang="pt-BR">“{trecho(citavel(v, dado), 150)}”</span>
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

/** Uma votação em uma linha: o que foi votado, em palavras de todo dia; o texto oficial, que diz o assunto; e o que deu. */
export function LinhaDeVoto({ casa, chave, v, qual, texto, extra }: { casa: Casa; chave: string; v: VotacaoResumo; qual: Qual; texto: React.ReactNode; extra?: string }) {
  const f = fraseLista(v, casa, qual)
  return (
    <li className="relative grid gap-x-8 gap-y-2 py-4 transition-colors hover:bg-muted/60 sm:grid-cols-[1fr_15rem] sm:items-center sm:px-2">
      <div className="min-w-0">
        <p className="text-sm text-muted-foreground">{data(v.data)} · <Numero q={qual} casa={casa} />{extra && ' · ' + extra}</p>
        <LinkVotacao casa={casa} chave={chave} className="linha-inteira text-lg leading-snug font-bold text-balance">{f.oque}</LinkVotacao>
        {texto && <p className="mt-1 line-clamp-3 leading-snug text-pretty text-muted-foreground">{texto}</p>}
      </div>
      <div>
        <p className="mb-1.5 leading-snug font-semibold">{f.deu}{f.nota && <span className="block text-sm font-normal text-muted-foreground">{f.nota}</span>}</p>
        <Barra placar={v.placar} />
      </div>
    </li>
  )
}
export const LinhaVotacao = ({ v }: { v: Recente }) => <LinhaDeVoto casa={v.casa} chave={v.chave} v={v} qual={v.qual} texto={<Assunto v={v} />} />
