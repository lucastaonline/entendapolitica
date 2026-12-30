import { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react'
import { cn } from 'cn'
import { Badge } from '@/components/ui/badge'
import { DialogTitle } from '@/components/ui/dialog'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { useSite } from '@/lib/contexto'
import { useDados } from '@/lib/dados'
import { dataLonga, hora, nomeUf, norm, num, partido } from '@/lib/formato'
import { frase, t } from '@/lib/idioma'
import type { Gente, Placar, Votacao } from '@/lib/tipos'
import { casaNome, categoria, CATS, catVoto, COR, fontesOrientacao, nomeVoto, partesPlacar, quorum, resultado, TOTAL, type Cat, type Casa } from '@/lib/votos'
import { Aviso, Carregando, Externo, Falhou, Fonte, LinkPessoa, Mais } from './basico'
import { CampoTexto } from './Filtro'
import { Hemiciclo } from './Hemiciclo'
import { Barra } from './Votacoes'

const Topo4 = lazy(() => import('@/diagramas/Votacao4').then((m) => ({ default: m.Topo })))
const Colunas4 = lazy(() => import('@/diagramas/Votacao4').then((m) => ({ default: m.Colunas })))

type Eleitor = Gente & { voto: Cat; bruto: string }
const MAX = 40
const corDe = (p: Gente) => COR[(p as Eleitor).voto]

export function ModalVotacao({ casa, id }: { casa: Casa; id: string }) {
  const { layout, quatro } = useSite()
  const raiz = useRef<HTMLDivElement>(null)
  const abas = useRef<HTMLDivElement>(null)
  // de uma votação para outra, sem fechar a janela: começa do alto
  useEffect(() => { raiz.current?.closest('[role=dialog]')?.scrollTo(0, 0) }, [])
  const { dado: d, erro } = useDados<Votacao>(`votacoes/${casa}/${id}.json`)
  const [aba, setAba] = useState('pessoas')
  const [q, setQ] = useState('')
  const [sigla, setSigla] = useState('')
  const [cat, setCat] = useState<Cat | ''>('')
  const [n, setN] = useState(MAX)

  const gente = useMemo<Eleitor[]>(
    () => (d?.votos ?? []).map((v) => ({ id: v[0], nome: v[1], partido: v[2], uf: v[3], voto: catVoto(v[4]), bruto: v[4] })).sort((a, b) => norm(a.nome).localeCompare(norm(b.nome))),
    [d],
  )
  const porVoto = useMemo(() => gente.slice().sort((a, b) => CATS.indexOf(a.voto) - CATS.indexOf(b.voto) || norm(a.partido).localeCompare(norm(b.partido)) || norm(a.nome).localeCompare(norm(b.nome))), [gente])
  const partidos = useMemo(() => {
    const m = new Map<string, Placar>()
    for (const p of gente) {
      const x = m.get(p.partido ?? '') ?? { total: 0 }
      x[p.voto] = (x[p.voto] ?? 0) + 1
      x.total++
      m.set(p.partido ?? '', x)
    }
    return [...m].sort((a, b) => norm(a[0]).localeCompare(norm(b[0])))
  }, [gente])

  if (!d)
    return (
      <div ref={raiz} className="p-6">
        <DialogTitle className="mb-6 pr-12 text-lg">{erro ? t('Votação não encontrada', 'Vote not found') : t('Carregando a votação', 'Loading the vote')}</DialogTitle>
        {erro ? <Falhou erro={erro} /> : <Carregando />}
      </div>
    )

  const r = resultado(d.resultado, d.descricao)
  const c = categoria(d.categoria)
  const qr = quorum(d, casa)
  const partes = partesPlacar(d.placar)
  const faltou = TOTAL[casa] - d.placar.total
  const achadas = gente.filter((p) => (!sigla || p.partido === sigla) && (!cat || p.voto === cat) && norm(p.nome).includes(norm(q.trim())))
  const orienta = d.orientacaoPartidos ?? {}
  const temOrienta = Object.values(orienta).some((o) => o?.orientacao)
  const ementa = d.proposta?.ementa

  const legenda = (
    <ul className="flex flex-wrap gap-x-5 gap-y-1.5">
      {partes.map((x) => (
        <li key={x.cat} className="flex items-baseline gap-1.5">
          <span aria-hidden="true" className="size-3 self-center rounded-full" style={{ background: COR[x.cat] }} />
          <span className="text-lg font-semibold tabular-nums">{num(x.n)}</span> {nomeVoto(x.cat)}
        </li>
      ))}
    </ul>
  )
  const escolhe = (c: Cat) => {
    const nova = cat === c ? '' : c
    setCat(nova)
    setSigla('')
    setN(MAX)
    setAba('pessoas')
    if (nova) abas.current?.scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })
  }
  return (
    <div ref={raiz}>
      <header className="px-5 pt-6 pr-16 sm:px-8 sm:pt-8">
        <p className="text-sm text-muted-foreground">{casaNome(casa)} · {dataLonga(d.data)}{d.hora && `, ${hora(d.hora)}`}</p>
        <DialogTitle className={cn('mt-1 text-2xl leading-tight', layout !== 1 ? 'font-extrabold' : 'font-semibold')}>
          {d.proposta?.sigla ?? t('Votação', 'Vote')}: {r.txt.toLowerCase()}
        </DialogTitle>
      </header>
      <div className="px-5 pb-10 sm:px-8">
        <p lang="pt-BR" className="mt-3 max-w-prose leading-relaxed">{ementa || d.descricao}</p>
        <p className="mt-1 flex flex-wrap gap-x-4 text-sm text-muted-foreground">
          <span>{ementa ? t('Texto oficial (ementa)', 'Official text (summary, in Portuguese)') : t('Descrição oficial', 'Official description (in Portuguese)')}</span>
          {d.proposta?.url && <Externo href={d.proposta.url}>{t('Ver a proposta', 'See the proposal')}</Externo>}
        </p>

        {quatro ? (
          <Suspense fallback={<div className="h-[40rem]" />}><Topo4 d={d} casa={casa} id={id} pessoas={porVoto} cor={corDe} cat={cat} escolhe={escolhe} /></Suspense>
        ) : layout !== 1 ? (
          <div className={cn('mt-6 -mx-5 bg-secondary px-4 pt-6 pb-5 sm:-mx-8 sm:px-8 [--palco-2:var(--muted)] [--palco-suave:var(--muted-foreground)] [--palco-texto:var(--foreground)]', layout === 3 && 'mt-5 pt-5')}>
            <Hemiciclo className={layout === 3 ? 'mx-auto max-w-lg' : undefined} pessoas={porVoto} cor={corDe} rotulo={t('Voto de cada pessoa', 'Each person’s vote')} centro={<p className={cn('text-3xl leading-tight font-extrabold', layout === 3 ? 'sm:text-2xl' : 'sm:text-4xl')}>{r.txt}<span className="mt-1 block text-sm font-normal text-muted-foreground">{t('cada ponto é um voto', 'each dot is one vote')}</span></p>} />
            <div className="mt-4 [&_ul]:justify-center">{legenda}</div>
          </div>
        ) : (
          <div className="mt-6">
            {legenda}
            <Barra placar={d.placar} className="mt-3 h-4 rounded" />
          </div>
        )}
        {!quatro && faltou > 0 && <p className="mt-2 text-sm text-muted-foreground">{t(`${num(faltou)} não registraram voto.`, `${num(faltou)} did not record a vote.`)}</p>}

        {!quatro && <div className="mt-5 grid gap-x-8 gap-y-4 text-sm sm:grid-cols-2">
          <div>
            <Badge variant="outline">{c.nome}</Badge>
            <p className="mt-1.5">{c.explica}</p>
            <Fonte de={c.fontes} />
          </div>
          {qr && (
            <div>
              <Badge variant="outline">{t('Quantos votos precisava', 'How many votes were needed')}</Badge>
              <p className="mt-1.5">{qr.txt}</p>
              <Fonte de={qr.fontes} />
            </div>
          )}
        </div>}
        {d.aviso && <Aviso className="mt-5"><p>{frase('aviso', d.aviso, d.aviso_en)}</p></Aviso>}

        <Tabs ref={abas} value={aba} onValueChange={setAba} className="mt-8 scroll-mt-4">
          <TabsList variant="line" className="w-full justify-start border-b max-md:h-13! pointer-coarse:h-13!">
            <TabsTrigger value="pessoas" className="flex-none px-3">{t('Por pessoa', 'By person')}</TabsTrigger>
            <TabsTrigger value="partidos" className="flex-none px-3">{t('Por partido', 'By party')}</TabsTrigger>
          </TabsList>
          <TabsContent value="pessoas" className="pt-3 text-[0.9375rem]">
            <div className="flex flex-wrap items-center gap-2">
              <CampoTexto className="w-full sm:w-56" valor={q} muda={setQ} rotulo={t('Procurar pelo nome', 'Search by name')} />
              <div role="group" aria-label={t('Filtrar pelo voto', 'Filter by vote')} className="flex flex-wrap gap-1.5">
                {partes.map((x) => (
                  <button key={x.cat} type="button" aria-pressed={cat === x.cat} onClick={() => { setCat(cat === x.cat ? '' : x.cat); setN(MAX) }} className="flex h-9 items-center gap-1.5 rounded-full border border-input px-3 text-sm outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50 aria-pressed:border-primary aria-pressed:bg-primary aria-pressed:text-primary-foreground pointer-coarse:h-11">
                    <span aria-hidden="true" className="size-2.5 rounded-full ring-1 ring-background" style={{ background: COR[x.cat] }} />
                    {nomeVoto(x.cat)}
                  </button>
                ))}
                {sigla && <button type="button" onClick={() => setSigla('')} className="h-9 rounded-full bg-primary px-3 text-sm text-primary-foreground pointer-coarse:h-11">{partido(sigla)} ✕<span className="sr-only"> {t('tirar este filtro', 'remove this filter')}</span></button>}
              </div>
            </div>
            <p role="status" className="py-2 text-sm text-muted-foreground">{t(`${num(achadas.length)} pessoas`, `${num(achadas.length)} people`)}</p>
            <ul className="grid gap-x-8 sm:grid-cols-2">
              {achadas.slice(0, n).map((p) => (
                <li key={p.id} className="relative flex items-center gap-3 border-b py-2 hover:bg-muted/60">
                  <div className="min-w-0 flex-1">
                    <LinkPessoa p={p} className="linha-inteira font-medium" />
                    <p className="text-sm text-muted-foreground">{partido(p.partido)} · {nomeUf(p.uf)}</p>
                  </div>
                  <span className="flex items-center gap-1.5 text-sm font-medium"><span aria-hidden="true" className="size-2.5 rounded-full" style={{ background: COR[p.voto] }} />{nomeVoto(p.voto)}</span>
                </li>
              ))}
            </ul>
            <div className="mt-4"><Mais resta={achadas.length - n} passo={MAX} mais={() => setN(n + MAX)} todos={() => setN(1e4)} /></div>
          </TabsContent>
          <TabsContent value="partidos" className="pt-1 text-[0.9375rem]">
            {quatro ? <Suspense fallback={<Carregando />}><Colunas4 partidos={partidos} casa={casa} orienta={orienta} toca={(s) => { setSigla(s); setCat(''); setN(MAX); setAba('pessoas') }} /></Suspense> : <ul className="divide-y">
              {partidos.map(([s, pl]) => (
                <li key={s}>
                  <button type="button" onClick={() => { setSigla(s); setCat(''); setN(MAX); setAba('pessoas') }} className="grid w-full grid-cols-[1fr_auto] items-center gap-x-4 gap-y-1.5 py-2.5 text-left outline-none hover:bg-muted/60 focus-visible:ring-3 focus-visible:ring-inset focus-visible:ring-ring/50 sm:grid-cols-[8.5rem_1fr_11rem]">
                    <span className="font-medium">{partido(s)}</span>
                    <Barra placar={pl} className="max-sm:order-3 max-sm:col-span-2" />
                    <span className="text-sm text-muted-foreground tabular-nums max-sm:text-right">{partesPlacar(pl).map((x) => `${x.n} ${nomeVoto(x.cat)}`).join(', ')}
                      {orienta[s]?.orientacao && <span className="block">{t('Liderança pediu:', 'Leadership asked for:')} {nomeVoto(orienta[s].orientacao!)}</span>}
                    </span>
                  </button>
                </li>
              ))}
            </ul>}
            {!quatro && temOrienta && <p className="mt-3 text-sm text-muted-foreground">{t('A liderança de cada partido pode pedir um voto antes da votação. Só aparece quando a Casa publicou.', 'Each party’s leadership may ask for a vote beforehand. It only appears when the house published it.')} <Fonte de={fontesOrientacao} /></p>}
          </TabsContent>
        </Tabs>

        <div className="mt-6 space-y-1 border-t pt-4 text-sm text-muted-foreground">
          <p>{t('Votar Sim não é bom e votar Não não é ruim: depende do que estava em votação.', 'Voting Yes is not good and voting No is not bad: it depends on what was being voted on.')}</p>
          {d.placar.Outro ? <p>{t('Outro: estava ausente, de licença, em missão oficial ou presidindo a sessão.', 'Other: was absent, on leave, on an official mission or chairing the session.')}</p> : null}
          {d.placar.Obstrução ? <p>{t('Obstrução: recurso previsto nas regras da Casa: o líder anuncia que o partido está em obstrução, e os parlamentares dele deixam de contar para o número mínimo de presentes, para adiar ou evitar aquela votação.', 'Obstruction: a tool allowed by the house rules: the leader announces the party is in obstruction, and its members stop counting toward the minimum attendance, to delay or avoid that vote.')}</p> : null}
          <p className="flex flex-wrap gap-x-4"><Externo href={d.url}>{t('Ver a votação no site oficial', 'See the vote on the official site')}</Externo><Fonte de={d.fontes} atualizado={d.atualizado} /></p>
        </div>
      </div>
    </div>
  )
}
