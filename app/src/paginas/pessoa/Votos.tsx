import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router'
import { cn } from 'cn'
import { Carregando, comAspas, Externo, Falhou, Fonte, Mais } from '@/componentes/basico'
import { Dobra, fraseTela, SaberMais } from '@/componentes/Dobra'
import { CampoTexto, Filtrar } from '@/componentes/Filtro'
import { Pilula } from '@/componentes/Rotulo'
import { LinkVotacao, Numero } from '@/componentes/Votacoes'
import { useDados } from '@/lib/dados'
import { corta, data, norm, num } from '@/lib/formato'
import { fraseLista, fraseLocal, naLista, nomeCurto, semPlacar, trecho } from '@/lib/fraseVoto'
import { campo, idioma, t } from '@/lib/idioma'
import type { Catalogo, Perfil, VotacaoLocal, VotacaoResumo } from '@/lib/tipos'
import { useTrocaParams } from '@/lib/urls'
import { qualProposta, siglasDe, type Qual } from '@/lib/votada'
import { categoria, CATS, catVoto, COR, fontesOrientacao, nomeVoto, resultado, type Casa, type Cat } from '@/lib/votos'

type Linha = { chave: string; voto: Cat; ori?: string; oriDe?: string; v: Partial<VotacaoResumo>; qual?: Qual; casa?: Casa; url?: string }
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

/** A frase do que foi votado, a mesma das outras listas. Sem o placar, não dá para dizer o que deu: vale o que a Casa publicou. */
function fraseDe(x: Linha, p: Perfil) {
  if (!x.v.placar || !x.v.data) return
  if (x.casa) return fraseLista(x.v as VotacaoResumo, x.casa, x.qual)
  const cidade = p.tipo === 'ver'
  const f = fraseLocal(x.v as unknown as VotacaoLocal, x.v.placar, cidade ? 'municipal' : 'estadual', nomeCurto(p.infoCasa?.casa ?? '', cidade, p.uf))
  return { oque: f.oque, deu: f.deu, nota: naLista(f) }
}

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
        return { chave: k, voto: catVoto(voto), ori: ori || undefined, oriDe, v, qual: casaDe(k) && qualProposta(v, dado), casa: casaDe(k), url: v.url }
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
  const achadas = base.filter((x) => (!cat || x.voto === cat) && norm(`${x.casa ? siglasDe(x.v) : (x.v.proposta ?? '')} ${x.v.descricao ?? ''}`).includes(norm(q.trim())))
  const conta = CATS.map((c) => ({ c, n: linhas ? base.filter((x) => x.voto === c).length : (vs.resumo?.[c] ?? 0) })).filter((x) => x.n)
  const escopo = ((idioma.en && !vs.escopo_en ? ESCOPO_EN[p.tipo] : campo(vs.escopo, vs.escopo_en)) ?? '').replace(/\.$/, '')
  const naoVotou = p.tipo === 'ver'
    ? t('“Outro” quer dizer que não votou, estava ausente (com ou sem justificativa), representava a Câmara fora dela ou presidia a sessão.', '“Other” means the person did not vote, was absent (excused or not), was representing the City Council elsewhere or was presiding over the session.')
    : t('“Outro” quer dizer que estava ausente, de licença, em missão oficial ou presidindo a sessão.', '“Other” means the person was absent, on leave, on an official mission or presiding over the session.')
  const quantas = linhas ? todas.length : (vs.resumo?.total ?? 0)
  return (
    <div>
      <p className={fraseTela}>{t(`${p.nome} aparece em ${num(quantas)} ${quantas === 1 ? 'votação' : 'votações'}.`, `${p.nome} is on record in ${num(quantas)} ${quantas === 1 ? 'vote' : 'votes'}.`)}</p>
      <p className="mt-1.5 max-w-prose text-base text-muted-foreground">{t('Votar Sim não é bom e votar Não não é ruim: depende do que estava em votação.', 'Voting Yes is not good and voting No is not bad: it depends on what was being voted on.')}</p>
      <div role="group" aria-label={t('Filtrar pelo voto', 'Filter by vote')} className="mt-4 flex flex-wrap gap-1.5">
        {conta.map((x) => (
          <Pilula key={x.c} ligada={cat === x.c} clica={() => muda({ voto: cat === x.c ? '' : x.c })}>
            <span aria-hidden="true" className="size-2.5 rounded-full ring-1 ring-background" style={{ background: COR[x.c] }} />
            {nomeVoto(x.c)} <span className="tabular-nums">{num(x.n)}</span>
          </Pilula>
        ))}
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-2">
        <CampoTexto className="min-w-48 flex-1 sm:max-w-72" valor={q} muda={(v) => { setQ(v); setN(12) }} rotulo={t('Palavra ou número', 'Word or number')} />
        {contaTipo.length > 1 && (
          <Filtrar sempre ativos={tipo ? 1 : 0} className="basis-full">
            <div role="group" aria-label={t('Filtrar pelo tipo de votação', 'Filter by type of vote')} className="flex flex-wrap gap-1.5">
              <Pilula ligada={!tipo} clica={() => muda({ 'voto-tipo': '' })}>{t('Todas', 'All')} <span className="tabular-nums">{num(todas.length)}</span></Pilula>
              {contaTipo.map((x) => (
                <Pilula key={x.k} ligada={tipo === x.k} clica={() => muda({ 'voto-tipo': x.k })}>{nomeTipo(x.k)} <span className="tabular-nums">{num(x.n)}</span></Pilula>
              ))}
            </div>
            {tipo && <p className="mt-1.5 max-w-prose text-sm text-muted-foreground">{categoria(tipo).explica}</p>}
          </Filtrar>
        )}
        {linhas && <p role="status" className={cn('text-sm text-muted-foreground', !(cat || tipo || q.trim()) && 'sr-only')}>{num(achadas.length)} {achadas.length === 1 ? t('votação', 'vote') : t('votações', 'votes')}</p>}
      </div>
      {erro ? <Falhou erro={erro} /> : !linhas ? <Carregando className="mt-4" /> : (
        <ul className="mt-3 divide-y border-y">
          {achadas.slice(0, n).map((x) => {
            const f = fraseDe(x, p)
            const nome = f?.oque ?? ((x.qual ? x.qual.sigla : x.v.proposta) || t('Votação', 'Vote'))
            const elo = 'linha-inteira text-lg leading-snug font-bold text-balance'
            const oficial = x.v.descricao
            return (
              <li key={x.chave} className="relative grid gap-x-8 gap-y-2 py-4 transition-colors hover:bg-muted/60 sm:grid-cols-[9.5rem_1fr] sm:px-2">
                <p>
                  <span className="flex items-center gap-2 text-lg leading-snug font-extrabold"><span aria-hidden="true" className="size-3 shrink-0 rounded-full" style={{ background: COR[x.voto] }} /><span><span className="sr-only">{t('Voto:', 'Vote:')} </span>{nomeVoto(x.voto)}</span></span>
                  {x.ori && <span className="block text-sm leading-snug text-muted-foreground">{t(...(ORIENTA[x.oriDe ?? ''] ?? ORIENTA.p))}: {nomeVoto(x.ori)}</span>}
                </p>
                <div className="min-w-0">
                  <p className="text-sm text-muted-foreground">{data(x.v.data)}{f && (x.casa && x.qual ? <> · <Numero q={x.qual} casa={x.casa} /></> : x.v.proposta && <> · <span lang="pt-BR">{x.v.proposta}</span></>)}</p>
                  {x.casa && x.v.data ? (
                    <LinkVotacao casa={x.casa} chave={x.chave} className={elo}>{nome}</LinkVotacao>
                  ) : x.url ? (
                    <Externo href={x.url} className={elo}>{nome}</Externo>
                  ) : <span className="text-lg leading-snug font-bold">{nome}</span>}
                  {f ? <p className="mt-0.5 leading-snug font-semibold">{comAspas(f.deu)}{f.nota && <span className="block text-sm font-normal text-muted-foreground">{f.nota}</span>}</p>
                    : x.v.resultado && <p className="mt-0.5 leading-snug font-semibold">{resultado(x.v.resultado, x.v.descricao).txt}</p>}
                  {oficial && <p lang="pt-BR" className="mt-1 max-w-prose leading-snug text-pretty text-muted-foreground">“{x.casa ? corta(semPlacar(oficial), 180) : trecho(oficial, 180)}”</p>}
                </div>
              </li>
            )
          })}
          {!achadas.length && <li className="py-8 text-muted-foreground">{todas.length ? t('Nenhuma votação com esses filtros.', 'No votes match these filters.') : t('Nenhuma votação registrada nesse período.', 'No votes on record in this period.')}</li>}
        </ul>
      )}
      <div className="mt-4"><Mais resta={achadas.length - n} passo={30} mais={() => setN(n + 30)} /></div>
      <Fonte de={vs.fonte} atualizado={p.atualizado} className="mt-4 block" />
      <SaberMais>
        <Dobra titulo={t('Como ler esta lista?', 'How to read this list')} dica={t('Quais votações entram aqui e o que cada voto quer dizer.', 'Which votes are here and what each choice means.')}>
          <div className="max-w-prose space-y-3">
            {escopo && <p>{escopo}.</p>}
            {conta.some((x) => x.c === 'Outro') && <p>{naoVotou}</p>}
            {conta.some((x) => x.c === 'Obstrução') && (
              <p>{t('“Obstrução” é um recurso previsto nas regras da Casa: o líder anuncia que o partido está em obstrução, e os parlamentares dele deixam de contar para o número mínimo de presentes, para adiar ou evitar aquela votação.', '“Obstruction” is a tool allowed by the rules: the party leader announces it, and the party’s members stop counting toward the minimum number of members present, in order to delay or prevent that vote.')}</p>
            )}
            {todas.some((x) => x.ori) && (
              <p>
                {t('A orientação é só um pedido do líder: cada parlamentar decide o próprio voto.', 'The guidance is only a request from the leader: each member decides their own vote.')} <Fonte de={fontesOrientacao} />
              </p>
            )}
          </div>
        </Dobra>
      </SaberMais>
    </div>
  )
}
