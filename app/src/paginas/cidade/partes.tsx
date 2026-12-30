import { useDeferredValue, useMemo, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router'
import { ChevronDown, MapPin } from 'lucide-react'
import { cn } from 'cn'
import { Button } from '@/components/ui/button'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible'
import { Command, CommandEmpty, CommandInput, CommandItem, CommandList } from '@/components/ui/command'
import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Aviso, Carregando, Externo, Falhou, Fonte, LinkPessoa, Mais } from '@/componentes/basico'
import { Barra, placarTxt } from '@/componentes/Votacoes'
import { acha } from '@/lib/acha'
import { useDados } from '@/lib/dados'
import { data, nomeUf, norm, num, partido } from '@/lib/formato'
import { campo, idioma, t } from '@/lib/idioma'
import { COR, nomeVoto, type Cat } from '@/lib/votos'
import type { Cidade, Fonte as TFonte, VotacoesCidade } from '@/lib/tipos'
import { url, useMonta } from '@/lib/urls'

type Cid = [string | number, string, string]
export const BRASILIA = '5300108'
export const NORONHA = '2605459'

/** Procura a cidade pelo nome. Trocar de cidade mantém o mandato escolhido, como no site atual. */
export function EscolheCidade({ className, foca, depois, uf }: { className?: string; foca?: boolean; depois?(): void; /** só as cidades deste estado */ uf?: string }) {
  const [q, setQ] = useState('')
  const lenta = useDeferredValue(q)
  const { dado } = useDados<Cid[]>('cidades.json')
  const [params] = useSearchParams()
  const navega = useNavigate()
  const monta = useMonta()
  const l = useMemo(
    () => (dado ? [...dado, [BRASILIA, 'Brasília', 'DF'] as Cid, [NORONHA, 'Fernando de Noronha', 'PE'] as Cid].filter((x) => !uf || x[2] === uf).map((x) => ({ x, n: norm(x[1]) })) : []),
    [dado, uf],
  )
  const achadas = useMemo(() => (lenta.trim().length < 2 ? [] : acha(l, lenta, 8)), [l, lenta])
  const rotulo = t('Nome da cidade', 'City name')
  const mandato = uf ? '' : params.get('mandato') // no estado, ?mandato= é o do governador
  return (
    <Command shouldFilter={false} className={cn('papel h-auto p-0.5 [&_[data-slot=command-input-wrapper]]:p-0 [&_[data-slot=input-group]]:h-13! [&_[data-slot=input-group]]:border-transparent [&_[data-slot=input-group]]:bg-transparent! [&_[data-slot=input-group]_svg]:size-5 [&_[data-slot=input-group]_svg]:opacity-100', className)}>
      <CommandInput value={q} onValueChange={setQ} autoFocus={foca} aria-label={rotulo} placeholder={uf ? rotulo : t('Ex.: Salvador, Campinas, Bom Jesus…', 'E.g.: Salvador, Campinas, Bom Jesus…')} className="text-base!" />
      <CommandList className={cn('max-h-80', q.trim().length < 2 && 'hidden')}>
        {q.trim().length > 1 && dado && <CommandEmpty>{t('Nenhuma cidade com esse nome. Confira se está escrito certo.', 'No city with that name. Check the spelling.')}</CommandEmpty>}
        {achadas.map((x) => (
          <CommandItem
            key={x[0]} value={String(x[0])} className="py-2.5"
            onSelect={() => {
              depois?.()
              setQ('')
              navega(monta(url.cidade(String(x[0])) + (mandato ? '&mandato=' + mandato : '')))
            }}
          >
            <MapPin aria-hidden="true" />
            <span className="min-w-0 truncate text-base"><span lang="pt-BR" className="font-medium">{x[1]}</span> <span className="text-muted-foreground">{nomeUf(x[2])}</span></span>
          </CommandItem>
        ))}
      </CommandList>
    </Command>
  )
}

export function TrocarCidade({ className }: { className?: string }) {
  const [aberta, setAberta] = useState(false)
  return (
    <Dialog open={aberta} onOpenChange={setAberta}>
      <DialogTrigger asChild><Button variant="outline" className={className}>{t('Trocar cidade', 'Change city')}</Button></DialogTrigger>
      <DialogContent showCloseButton={false} className="top-3 translate-y-0 gap-0 overflow-hidden p-1 sm:top-[12vh] sm:max-w-xl">
        <DialogTitle className="px-3 pt-3 text-lg">{t('Trocar cidade', 'Change city')}</DialogTitle>
        <DialogDescription className="px-3 pb-1">{t('Digite pelo menos 2 letras do nome.', 'Type at least 2 letters of the name.')}</DialogDescription>
        <EscolheCidade foca depois={() => setAberta(false)} />
      </DialogContent>
    </Dialog>
  )
}

const MOTIVOS: Record<string, [string, string]> = {
  'abuso de poder politico': ['usar o cargo público para ganhar a eleição', 'abuse of political power: using public office to win the election'],
  'abuso de poder economico': ['usar dinheiro de forma irregular para ganhar a eleição', 'abuse of economic power: using money irregularly to win the election'],
  'uso indevido de meios de comunicacao': ['usar rádio, TV, internet ou jornal de forma irregular na campanha', 'misuse of the media: using radio, TV, the internet or newspapers irregularly in the campaign'],
  'captacao ilicita de sufragio': ['compra de votos', 'vote buying'],
  'conduta vedada': ['algo que a lei proíbe quem está no governo de fazer na campanha', 'something the law forbids public officials from doing during a campaign'],
}
const motivo = (m: string) => {
  const x = MOTIVOS[norm(m).replace(/\s+/g, ' ').trim()]
  if (idioma.en) return x ? x[1] : m
  return m.charAt(0).toLowerCase() + m.slice(1) + (x ? ` (${x[0]})` : '')
}

/** Cidade sem prefeito eleito em 2024 nos dados do TSE: quem teve mais votos e por que não aparece como eleito. */
export function Eleicao2024({ c, className, linha }: { c: Cidade; className?: string; linha?: boolean }) {
  const mv = c.maisVotado2024
  if (!mv?.txt) return null
  const m = (mv.motivos ?? []).filter(Boolean)
  const titulo = t('Eleição de 2024', '2024 election')
  const corpo = (
    <>
      <p>
        {campo(mv.txt, mv.txt_en)}{' '}
        {mv.fontes[0] && <Externo href={mv.fontes[0].url}>{t('fonte:', 'source:')} {mv.fontes[0].veiculo}</Externo>}
      </p>
      {m.length > 0 && (
        <p className="mt-2">
          {m.length === 1 ? t('Motivo registrado no processo: ', 'Ground recorded in the case: ') : t('Motivos registrados no processo: ', 'Grounds recorded in the case: ')}
          {m.map(motivo).join('; ')}.
        </p>
      )}
      <Fonte de={mv.fontes} className="mt-2 block" />
    </>
  )
  if (linha) return <div className={className}><h2 className="font-bold">{titulo}</h2>{corpo}</div>
  return <Aviso titulo={titulo} className={cn('text-[0.9375rem]', className)}>{corpo}</Aviso>
}
/** O texto da eleição de 2024 já tem o próprio quadro: sai do aviso de cima. */
export function avisoCidade(c: Cidade) {
  const mv = c.maisVotado2024
  const sem = (x?: string, y?: string) => (x && y ? x.replace(y, '').replace(/\s{2,}/g, ' ').trim() : x)
  return campo(sem(c.aviso, mv?.txt), sem(c.aviso_en, mv?.txt_en))
}

type Lugar = { nome: string; href?: string; nota?: string }
export function OndeConferir({ c, titulo }: { c: Cidade; titulo: string }) {
  const p = c.onde?.prefeitura ?? {}
  const cm = c.onde?.camara ?? {}
  const lei = t('Lei de Acesso à Informação', 'Access to Information Law')
  const grupos: [string, Lugar[]][] = [
    [t('Prefeitura', 'City government'), [
      { nome: t('Site da prefeitura', 'City government website'), href: p.site },
      { nome: t('Portal da transparência', 'Transparency portal'), href: p.transparencia },
      { nome: t('Diário Oficial', 'Official Gazette'), href: p.diarioOficial?.url },
      { nome: t('Pedir uma informação à prefeitura', 'Ask the city government for information'), href: p.sic, nota: lei },
    ]],
    [t('Câmara Municipal', 'City Council'), [
      { nome: t('Site da Câmara Municipal', 'City Council website'), href: cm.site ?? c.vereadores.infoCasa?.site },
      { nome: t('As propostas no site da Câmara', 'Proposals on the council’s website'), href: cm.propostas },
      { nome: t('Pedir uma informação à Câmara', 'Ask the City Council for information'), href: cm.sic, nota: lei },
    ]],
  ]
  const cheios = grupos.map(([g, l]) => [g, l.filter((x) => x.href)] as const).filter(([, l]) => l.length)
  if (!cheios.length) return null
  return (
    <section aria-labelledby="onde">
      <h2 id="onde" className={titulo}>{t('Onde conferir', 'Where to check')}</h2>
      <div className="mt-3 grid gap-x-12 gap-y-6 text-[0.9375rem] sm:grid-cols-2">
        {cheios.map(([g, l]) => (
          <div key={g}>
            <h3 className="text-sm text-muted-foreground">{g}</h3>
            <ul className="mt-1 divide-y">
              {l.map((x) => (
                <li key={x.nome} className="py-2">
                  <Externo href={x.href!}>{x.nome}</Externo>
                  {x.nota && <span className="block text-sm text-muted-foreground">{x.nota}</span>}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  )
}

/** O voto de cada vereador, onde a Câmara publica. Onde não publica, o motivo. */
export function VotosDaCamara({ c }: { c: Cidade }) {
  const info = c.vereadores.infoCasa
  if (info?.cobertura?.votacoes) return <ComVotos arquivo={`votacoes/camaras/${c.ibge}.json`} noSite={t('Votação no site da Câmara', 'Vote on the council’s website')} />
  const notas = (idioma.en && info?.notas_en?.length === info?.notas?.length ? info?.notas_en : info?.notas)?.filter((x) => /vota|voto|vote|roll-call/i.test(x)) ?? []
  const semLeitura = !info?.cobertura
  const motivoCamara = semLeitura && campo(c.onde?.camara?.motivo ?? undefined, c.onde?.camara?.motivo_en ?? undefined)
  const site = info?.site ?? c.onde?.camara?.site
  return (
    <div className="max-w-prose space-y-2">
      {semLeitura && (
        <p>{t(
          'Este site não tem o voto de cada vereador desta Câmara: ela não está entre as Câmaras com dados abertos que o site lê.',
          'This site does not have each city councilor’s vote in this council: it is not among the councils with open data that the site reads.',
        )}</p>
      )}
      {notas.map((x) => <p key={x}>{x}</p>)}
      {motivoCamara && <p>{motivoCamara}</p>}
      {site && <p><Externo href={site}>{t('Ver no site da Câmara', 'See on the council’s website')}</Externo></p>}
    </div>
  )
}

const ORDEM = ['Sim', 'Não', 'Abstenção', 'NR'] as const
const nomeGrupo = (g: string) => (g === 'NR' ? t('Não registrou voto', 'No vote recorded') : nomeVoto(g))
/** Algumas Casas publicam só a lista de votos, sem o placar: aí a conta é a da lista. */
function Contagem({ v }: { v: VotacoesCidade['votacoes'][number] }) {
  const n = (k: string) => v.votos[k]?.length ?? 0
  const p = v.placar ?? { Sim: n('Sim'), Não: n('Não'), Abstenção: n('Abstenção'), Obstrução: n('Obstrução'), Outro: n('Outro'), total: 0 }
  if (!p.Sim && !p.Não) return null
  return <><span className="mb-1.5 block text-muted-foreground tabular-nums">{placarTxt(p)}</span><Barra placar={p} /></>
}

/** As votações de uma Assembleia ou Câmara Municipal, com o voto de cada um. */
export function ComVotos({ arquivo, noSite }: { arquivo: string; noSite: string }) {
  const { dado: d, erro } = useDados<VotacoesCidade>(arquivo)
  const [n, setN] = useState(5)
  if (erro) return <Falhou erro={erro} />
  if (!d) return <Carregando linhas={4} />
  const fontes: TFonte[] = d.fontes
  return (
    <div>
      <ul className="divide-y border-y">
        {d.votacoes.slice(0, n).map((v) => (
          <li key={v.id}>
            <Collapsible>
              <CollapsibleTrigger className="group grid w-full gap-x-8 gap-y-2 rounded-md py-4 text-left outline-none focus-visible:ring-3 focus-visible:ring-ring/50 sm:grid-cols-[1fr_13rem_1rem] sm:items-center">
                <span className="min-w-0">
                  <span className="text-sm text-muted-foreground">{data(v.data)}</span>
                  <span className="block font-semibold">{v.proposta}</span>
                  <span lang="pt-BR" className="mt-0.5 line-clamp-2 text-sm text-muted-foreground group-data-[state=open]:line-clamp-none">{v.descricao}</span>
                </span>
                <span className="text-sm">
                  <span lang="pt-BR" className="block font-semibold">{v.resultado || t('Resultado não informado', 'Result not reported')}</span>
                  <Contagem v={v} />
                </span>
                <ChevronDown aria-hidden="true" className="size-4 text-muted-foreground transition-transform group-data-[state=open]:rotate-180 max-sm:hidden" />
              </CollapsibleTrigger>
              <CollapsibleContent className="pb-5">
                <div className="grid gap-x-8 gap-y-4 sm:grid-cols-3">
                  {ORDEM.filter((g) => v.votos[g]?.length).map((g) => (
                    <div key={g}>
                      <p className="flex items-center gap-2 text-sm font-semibold">
                        <span aria-hidden="true" className="size-2.5 rounded-full" style={{ background: COR[(g === 'NR' ? 'Outro' : g) as Cat] }} />
                        {nomeGrupo(g)} <span className="font-normal text-muted-foreground tabular-nums">{num(v.votos[g].length)}</span>
                      </p>
                      <ul className="mt-1 text-sm">
                        {v.votos[g].map((i) => d.pessoas[i]).sort((a, b) => norm(a[1]).localeCompare(norm(b[1]))).map((p) => (
                          <li key={p[0]} className="py-1"><LinkPessoa p={{ id: p[0], nome: p[1] }} className="underline decoration-current/30 underline-offset-3 hover:decoration-current" /> <span className="text-muted-foreground">{partido(p[2])}</span></li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
                <p className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-sm">
                  <Externo href={v.url}>{noSite}</Externo>
                  {v.urlProposta && <Externo href={v.urlProposta}>{t('A proposta', 'The proposal')}</Externo>}
                </p>
              </CollapsibleContent>
            </Collapsible>
          </li>
        ))}
      </ul>
      <div className="mt-4"><Mais resta={d.votacoes.length - n} passo={10} mais={() => setN(n + 10)} /></div>
      {d.total > d.votacoes.length && n >= d.votacoes.length && <p className="mt-2 text-sm text-muted-foreground">{t(`Aqui estão as ${num(d.votacoes.length)} mais recentes, de ${num(d.total)}.`, `These are the ${num(d.votacoes.length)} most recent, out of ${num(d.total)}.`)}</p>}
      <p className="mt-3 max-w-prose text-sm text-muted-foreground">{campo(d.escopo, d.escopo_en)}</p>
      <Fonte de={fontes} atualizado={d.atualizado} className="mt-1 block" />
    </div>
  )
}
