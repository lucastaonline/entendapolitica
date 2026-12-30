import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router'
import { Carregando, Externo, Falhou, Fonte, Mais } from '@/componentes/basico'
import { CampoTexto } from '@/componentes/Filtro'
import { Pilula } from '@/componentes/Rotulo'
import { LinkVotacao } from '@/componentes/Votacoes'
import { useDados } from '@/lib/dados'
import { corta, data, norm, num } from '@/lib/formato'
import { campo, idioma, t } from '@/lib/idioma'
import type { Catalogo, Perfil, VotacaoResumo } from '@/lib/tipos'
import { useTrocaParams } from '@/lib/urls'
import { categoria, CATS, catVoto, COR, fontesOrientacao, nomeVoto, resultado, type Casa, type Cat } from '@/lib/votos'

type Linha = { chave: string; voto: Cat; ori?: string; oriDe?: string; v: Partial<VotacaoResumo>; casa?: Casa; url?: string }
const casaDe = (k: string): Casa | undefined =>
  /^senado-vot:\d+$/.test(k) ? 'senado' : /^(?:camara-vot:)?\d+-\d+$/.test(k) ? 'camara' : undefined
const ESCOPO_EN: Record<string, string> = {
  dep: 'Roll-call votes (where each member’s vote is recorded) in the full Chamber of Deputies since February 2023',
  sen: 'Open votes (with each senator’s vote recorded) in the full Senate since February 2023. Secret votes, such as choosing authorities, are not included: in those, individual votes are not published',
}
const ORIENTA: Record<string, [string, string]> = {
  f: ['orientação da federação do partido', 'the party federation’s guidance'], b: ['orientação do bloco do partido', 'the party bloc’s guidance'], p: ['orientação do partido', 'the party’s guidance'],
}
const TIPOS = ['principal', 'mudanca', 'procedimento'] as const
const nomeTipo = (k: string) => ({ principal: t('Texto principal', 'Main text'), mudanca: t('Mudanças no texto', 'Changes to the text'), procedimento: t('Procedimentos', 'Procedures') })[k] ?? categoria(k).nome

/** Como a pessoa votou. Filtros no endereço: voto-tipo (o mesmo do site atual) e voto. */
export function VotosDaPessoa({ p }: { p: Perfil }) {
  const vs = p.votacoes!
  const { dado, erro } = useDados<Catalogo>(vs.lista ? null : vs.arquivo?.replace(/^dados\//, ''))
  const [busca] = useSearchParams()
  const troca = useTrocaParams()
  const [q, setQ] = useState('')
  const [n, setN] = useState(12)
  const cat = CATS.find((c) => c === busca.get('voto'))
  const linhas = useMemo<Linha[] | undefined>(() => {
    const [de, ate] = vs.de ?? []
    const cabe = (d?: string) => !de || (!!d && d >= de && d <= (ate || '9'))
    if (vs.lista)
      return vs.lista.filter((x) => cabe(x.data)).map((x, i) => ({ chave: String(i), voto: catVoto(x.voto), ori: x.ori, oriDe: x.oriDe, v: x as Partial<VotacaoResumo>, url: x.url }))
    if (!dado) return undefined
    const c = dado.votacoes
    return (vs.votos ?? [])
      .map(([k, voto, ori, oriDe]): Linha => {
        const v = c[k] ?? c['camara-vot:' + k] ?? c['senado-vot:' + k] ?? c[k.split(':').pop()!] ?? {}
        return { chave: k, voto: catVoto(voto), ori: ori || undefined, oriDe, v, casa: casaDe(k), url: v.url }
      })
      .filter((x) => cabe(x.v.data))
      .sort((a, b) => (b.v.data ?? '').localeCompare(a.v.data ?? ''))
  }, [dado, vs])
  const muda = (x: Record<string, string>) => {
    troca(x)
    setN(12)
  }
  const todas = linhas ?? []
  const contaTipo = TIPOS.map((k) => ({ k, n: todas.filter((x) => x.v.categoria === k).length })).filter((x) => x.n)
  const tipo = contaTipo.find((x) => x.k === busca.get('voto-tipo'))?.k
  const base = tipo ? todas.filter((x) => x.v.categoria === tipo) : todas
  const achadas = base.filter((x) => (!cat || x.voto === cat) && norm(`${x.v.proposta ?? ''} ${x.v.descricao ?? ''}`).includes(norm(q.trim())))
  const conta = CATS.map((c) => ({ c, n: linhas ? base.filter((x) => x.voto === c).length : (vs.resumo?.[c] ?? 0) })).filter((x) => x.n)
  const escopo = ((idioma.en && !vs.escopo_en ? ESCOPO_EN[p.tipo] : campo(vs.escopo, vs.escopo_en)) ?? '').replace(/\.$/, '')
  const naoVotou = p.tipo === 'ver'
    ? t('“Outro” quer dizer que não votou, estava ausente (com ou sem justificativa), representava a Câmara fora dela ou presidia a sessão.', '“Other” means the person did not vote, was absent (excused or not), was representing the City Council elsewhere or was presiding over the session.')
    : t('“Outro” quer dizer que estava ausente, de licença, em missão oficial ou presidindo a sessão.', '“Other” means the person was absent, on leave, on an official mission or presiding over the session.')
  return (
    <div>
      <p className="max-w-prose text-muted-foreground">
        {escopo && escopo + '. '}{t('Votar Sim não é bom e votar Não não é ruim: depende do que estava em votação.', 'Voting Yes is not good and voting No is not bad: it depends on what was being voted on.')}
      </p>
      {contaTipo.length > 1 && (
        <div role="group" aria-label={t('Filtrar pelo tipo de votação', 'Filter by type of vote')} className="mt-4 flex flex-wrap gap-1.5">
          <Pilula ligada={!tipo} clica={() => muda({ 'voto-tipo': '' })}>{t('Todas', 'All')} <span className="tabular-nums">{num(todas.length)}</span></Pilula>
          {contaTipo.map((x) => (
            <Pilula key={x.k} ligada={tipo === x.k} clica={() => muda({ 'voto-tipo': x.k })}>{nomeTipo(x.k)} <span className="tabular-nums">{num(x.n)}</span></Pilula>
          ))}
        </div>
      )}
      {tipo && <p className="mt-1.5 max-w-prose text-sm text-muted-foreground">{categoria(tipo).explica}</p>}
      <div role="group" aria-label={t('Filtrar pelo voto', 'Filter by vote')} className="mt-3 flex flex-wrap gap-1.5">
        {conta.map((x) => (
          <Pilula key={x.c} ligada={cat === x.c} clica={() => muda({ voto: cat === x.c ? '' : x.c })}>
            <span aria-hidden="true" className="size-2.5 rounded-full ring-1 ring-background" style={{ background: COR[x.c] }} />
            {nomeVoto(x.c)} <span className="tabular-nums">{num(x.n)}</span>
          </Pilula>
        ))}
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2">
        <CampoTexto className="w-full sm:w-64" valor={q} muda={(v) => { setQ(v); setN(12) }} rotulo={t('Palavra ou número', 'Word or number')} />
        {linhas && <p role="status" className="text-sm text-muted-foreground">{num(achadas.length)} {achadas.length === 1 ? t('votação', 'vote') : t('votações', 'votes')}</p>}
      </div>
      {erro ? <Falhou erro={erro} /> : !linhas ? <Carregando className="mt-4" /> : (
        <ul className="mt-2 divide-y border-b">
          {achadas.slice(0, n).map((x) => {
            const nome = x.v.proposta || t('Votação', 'Vote')
            return (
              <li key={x.chave} className="relative grid grid-cols-[1fr_auto] items-center gap-4 py-3 transition-colors hover:bg-muted/60">
                <div className="min-w-0">
                  {x.casa && x.v.data ? (
                    <LinkVotacao casa={x.casa} chave={x.chave} className="linha-inteira font-semibold">{nome}</LinkVotacao>
                  ) : x.url ? (
                    <Externo href={x.url} className="linha-inteira font-semibold">{nome}</Externo>
                  ) : <span className="font-semibold">{nome}</span>}
                  <span className="ml-2 text-sm text-muted-foreground">
                    {data(x.v.data)}{(x.v.resultado || x.v.descricao) && ` · ${resultado(x.v.resultado, x.v.descricao).txt}`}
                  </span>
                  {x.v.descricao && <p lang="pt-BR" className="text-sm text-muted-foreground">{corta(x.v.descricao, 180)}</p>}
                </div>
                <p className="max-w-40 text-right text-sm">
                  <span className="inline-flex items-center gap-1.5 font-semibold"><span aria-hidden="true" className="size-2.5 rounded-full" style={{ background: COR[x.voto] }} />{nomeVoto(x.voto)}</span>
                  {x.ori && <span className="block text-xs text-muted-foreground">{t(...(ORIENTA[x.oriDe ?? ''] ?? ORIENTA.p))}: {nomeVoto(x.ori)}</span>}
                </p>
              </li>
            )
          })}
          {!achadas.length && <li className="py-8 text-muted-foreground">{todas.length ? t('Nenhuma votação com esses filtros.', 'No votes match these filters.') : t('Nenhuma votação registrada nesse período.', 'No votes on record in this period.')}</li>}
        </ul>
      )}
      <div className="mt-4"><Mais resta={achadas.length - n} passo={30} mais={() => setN(n + 30)} /></div>
      <div className="mt-4 max-w-prose space-y-2 text-sm text-muted-foreground">
        {conta.some((x) => x.c === 'Outro') && <p>{naoVotou}</p>}
        {conta.some((x) => x.c === 'Obstrução') && (
          <p>{t('“Obstrução” é um recurso previsto nas regras da Casa: o líder anuncia que o partido está em obstrução, e os parlamentares dele deixam de contar para o número mínimo de presentes, para adiar ou evitar aquela votação.', '“Obstruction” is a tool allowed by the rules: the party leader announces it, and the party’s members stop counting toward the minimum number of members present, in order to delay or prevent that vote.')}</p>
        )}
        {todas.some((x) => x.ori) && (
          <p>
            {t('A orientação é só um pedido do líder: cada parlamentar decide o próprio voto.', 'The guidance is only a request from the leader: each member decides their own vote.')} <Fonte de={fontesOrientacao} />
          </p>
        )}
        <Fonte de={vs.fonte} atualizado={p.atualizado} className="block" />
      </div>
    </div>
  )
}
