import { useMemo, useState } from 'react'
import { Switch } from '@/components/ui/switch'
import { Carregando, Externo, Falhou, Fonte, Mais } from '@/componentes/basico'
import { CampoTexto } from '@/componentes/Filtro'
import { Pilula, Rotulo } from '@/componentes/Rotulo'
import { LinkVotacao } from '@/componentes/Votacoes'
import { useDados } from '@/lib/dados'
import { corta, data, norm, num } from '@/lib/formato'
import { campo, t } from '@/lib/idioma'
import type { Catalogo, Perfil, VotacaoResumo } from '@/lib/tipos'
import { useVer } from '@/lib/urls'
import { CATS, catVoto, chaveVer, COR, nomeVoto, resultado, type Casa, type Cat } from '@/lib/votos'

type Linha = { chave: string; voto: Cat; pediu?: string; v: VotacaoResumo; casa?: Casa }
const casaDe = (k: string): Casa | undefined =>
  /^senado-vot:\d+$/.test(k) ? 'senado' : /^(?:camara-vot:)?\d+-\d+$/.test(k) ? 'camara' : undefined

export function VotosDaPessoa({ p, visual, inicial }: { p: Perfil; visual?: boolean; inicial?: string }) {
  const vs = p.votacoes!
  const { dado, erro } = useDados<Catalogo>(vs.arquivo?.replace(/^dados\//, ''))
  const { abre } = useVer()
  const [cat, setCat] = useState<Cat | ''>(CATS.find((c) => c === inicial) ?? '')
  const [q, setQ] = useState('')
  const [principais, setPrincipais] = useState(false)
  const [n, setN] = useState(12)
  const linhas = useMemo<Linha[]>(() => {
    if (!dado || !vs.votos) return []
    const c = dado.votacoes
    return vs.votos.flatMap(([k, voto, pediu]) => {
      const v = c[k] ?? c['camara-vot:' + k] ?? c['senado-vot:' + k]
      return v ? [{ chave: k, voto: catVoto(voto), pediu: pediu || undefined, v, casa: casaDe(k) }] : []
    })
  }, [dado, vs])
  const base = principais ? linhas.filter((x) => x.v.categoria === 'principal') : linhas
  const achadas = base.filter((x) => (!cat || x.voto === cat) && norm(`${x.v.proposta} ${x.v.descricao}`).includes(norm(q.trim())))
  const conta = CATS.map((c) => ({ c, n: linhas.length ? base.filter((x) => x.voto === c).length : (vs.resumo?.[c] ?? 0) })).filter((x) => x.n)
  const temPrincipais = linhas.some((x) => x.v.categoria === 'principal')
  const escopo = campo(vs.escopo, vs.escopo_en)
  if (!vs.votos)
    return (
      <div className="space-y-2">
        <p className="max-w-prose">{escopo}</p>
        <Fonte de={vs.fonte} atualizado={p.atualizado} />
      </div>
    )
  return (
    <div>
      <p className="max-w-prose text-muted-foreground">
        {escopo && escopo.replace(/\.?$/, '.')} {t('Votar Sim não é bom e votar Não não é ruim: depende do que estava em votação.', 'Voting Yes is not good and voting No is not bad: it depends on what was being voted on.')}
      </p>
      <div role="group" aria-label={t('Filtrar pelo voto', 'Filter by vote')} className="mt-4 flex flex-wrap gap-1.5">
        {conta.map((x) => (
          <Pilula key={x.c} ligada={cat === x.c} clica={() => { setCat(cat === x.c ? '' : x.c); setN(12) }}>
            <span aria-hidden="true" className="size-2.5 rounded-full ring-1 ring-background" style={{ background: COR[x.c] }} />
            {nomeVoto(x.c)} <span className="tabular-nums">{num(x.n)}</span>
          </Pilula>
        ))}
      </div>
      {visual && linhas.length > 0 && (
        <figure className="mt-5">
          {/* atalho para quem usa o mouse; a lista logo abaixo tem as mesmas votações, em links */}
          <div
            aria-hidden="true"
            className="flex flex-wrap gap-[3px]"
            onClick={(e) => {
              const x = base[Number((e.target as HTMLElement).dataset.i)]
              if (x?.casa) abre(chaveVer(x.casa, x.chave))
            }}
          >
            {base.map((x, i) => (
              <span
                key={x.chave}
                data-i={i}
                title={`${x.v.proposta ?? ''} · ${data(x.v.data)} · ${nomeVoto(x.voto)}`}
                className="size-3 cursor-pointer rounded-[3px] transition-[opacity,scale] duration-150 hover:scale-150 motion-reduce:transition-none md:size-3.5"
                style={{ background: COR[x.voto], opacity: !cat || x.voto === cat ? 1 : 0.15 }}
              />
            ))}
          </div>
          <figcaption className="mt-2 text-sm text-muted-foreground">{t('Cada quadradinho é uma votação, da mais nova para a mais antiga.', 'Each square is one vote, from newest to oldest.')}</figcaption>
        </figure>
      )}
      <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2">
        <CampoTexto className="w-full sm:w-64" valor={q} muda={(v) => { setQ(v); setN(12) }} rotulo={t('Palavra ou número', 'Word or number')} />
        {temPrincipais && (
          <Rotulo>
            <Switch checked={principais} onCheckedChange={(v) => { setPrincipais(v); setN(12) }} />
            {t('Só votações da proposta inteira', 'Only votes on the whole proposal')}
          </Rotulo>
        )}
        {dado && <p role="status" className="text-sm text-muted-foreground">{num(achadas.length)} {achadas.length === 1 ? t('votação', 'vote') : t('votações', 'votes')}</p>}
      </div>
      {erro ? <Falhou erro={erro} /> : !dado ? <Carregando className="mt-4" /> : (
        <ul className="mt-2 divide-y border-b">
          {achadas.slice(0, n).map((x) => (
            <li key={x.chave} className="relative grid grid-cols-[1fr_auto] items-center gap-4 py-3 transition-colors hover:bg-muted/60">
              <div className="min-w-0">
                {x.casa ? (
                  <LinkVotacao casa={x.casa} chave={x.chave} className="linha-inteira font-semibold">{x.v.proposta ?? t('Votação', 'Vote')}</LinkVotacao>
                ) : (
                  <Externo href={x.v.url} className="linha-inteira font-semibold">{x.v.proposta ?? t('Votação', 'Vote')}</Externo>
                )}
                <span className="ml-2 text-sm text-muted-foreground">{data(x.v.data)} · {resultado(x.v.resultado, x.v.descricao).txt}</span>
                <p lang="pt-BR" className="text-sm text-muted-foreground">{corta(x.v.descricao, 150)}</p>
              </div>
              <p className="text-right text-sm">
                <span className="inline-flex items-center gap-1.5 font-semibold"><span aria-hidden="true" className="size-2.5 rounded-full" style={{ background: COR[x.voto] }} />{nomeVoto(x.voto)}</span>
                {x.pediu && <span className="block text-xs text-muted-foreground">{t('orientação:', 'guidance:')} {nomeVoto(x.pediu)}</span>}
              </p>
            </li>
          ))}
          {!achadas.length && <li className="py-8 text-muted-foreground">{t('Nenhuma votação com esses filtros.', 'No votes match these filters.')}</li>}
        </ul>
      )}
      <div className="mt-4"><Mais resta={achadas.length - n} passo={30} mais={() => setN(n + 30)} /></div>
      <Fonte de={vs.fonte} atualizado={p.atualizado} className="mt-3 block" />
    </div>
  )
}
