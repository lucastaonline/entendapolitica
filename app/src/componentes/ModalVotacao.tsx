import { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react'
import { DialogTitle } from '@/components/ui/dialog'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { useDados } from '@/lib/dados'
import { dataLonga, hora, nomeUf, norm, num, partido } from '@/lib/formato'
import { frase, t } from '@/lib/idioma'
import type { Gente, Placar, Votacao } from '@/lib/tipos'
import { casaNome, CATS, catVoto, COR,  nomeVoto, partesPlacar, resultado, type Cat, type Casa } from '@/lib/votos'
import { Aviso, Carregando, Externo, Falhou, Fonte, LinkPessoa, Mais } from './basico'
import { CampoTexto } from './Filtro'

const Topo4 = lazy(() => import('@/diagramas/Votacao4').then((m) => ({ default: m.Topo })))
const Colunas4 = lazy(() => import('@/diagramas/Votacao4').then((m) => ({ default: m.Colunas })))

type Eleitor = Gente & { voto: Cat; bruto: string }
const MAX = 40
const corDe = (p: Gente) => COR[(p as Eleitor).voto]

export function ModalVotacao({ casa, id }: { casa: Casa; id: string }) {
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
  const partes = partesPlacar(d.placar)
  const achadas = gente.filter((p) => (!sigla || p.partido === sigla) && (!cat || p.voto === cat) && norm(p.nome).includes(norm(q.trim())))
  const orienta = d.orientacaoPartidos ?? {}
  const ementa = d.proposta?.ementa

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
        <DialogTitle className="mt-1 text-2xl leading-tight font-extrabold">
          {d.proposta?.sigla ?? t('Votação', 'Vote')}: {r.txt.toLowerCase()}
        </DialogTitle>
      </header>
      <div className="px-5 pb-10 sm:px-8">
        <p lang="pt-BR" className="mt-3 max-w-prose leading-relaxed">{ementa || d.descricao}</p>
        <p className="mt-1 flex flex-wrap gap-x-4 text-sm text-muted-foreground">
          <span>{ementa ? t('Texto oficial (ementa)', 'Official text (summary, in Portuguese)') : t('Descrição oficial', 'Official description (in Portuguese)')}</span>
          {d.proposta?.url && <Externo href={d.proposta.url}>{t('Ver a proposta', 'See the proposal')}</Externo>}
        </p>

        <Suspense fallback={<div className="h-96" />}><Topo4 d={d} casa={casa} id={id} pessoas={porVoto} cor={corDe} cat={cat} escolhe={escolhe} /></Suspense>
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
            <Suspense fallback={<Carregando />}><Colunas4 partidos={partidos} casa={casa} orienta={orienta} toca={(s) => { setSigla(s); setCat(''); setN(MAX); setAba('pessoas') }} /></Suspense>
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
