import { useDeferredValue, useMemo, useState } from 'react'
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router'
import { ChevronDown, History } from 'lucide-react'
import { cn } from 'cn'
import { Button } from '@/components/ui/button'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible'
import { Command, CommandEmpty, CommandInput, CommandItem, CommandList } from '@/components/ui/command'
import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Aviso, Externo, Fonte } from '@/componentes/basico'
import { h2de3 } from '@/componentes/Palco'
import { acha } from '@/lib/acha'
import { estaduais, eDF, nomeCasa, type Casa, type LugarEstado } from '@/lib/estado'
import { data, dataLonga, doEstado, hoje as diaDeHoje, nomeUf, norm, num, quantos, UFS } from '@/lib/formato'
import { campo, idioma, t } from '@/lib/idioma'
import { url, useMonta } from '@/lib/urls'
import { ComVotos } from '@/paginas/cidade/partes'

/** Os 27, para quem prefere escrever (ou não acha no mapa). */
export function EscolheEstado({ className, foca, depois, tudo }: { className?: string; foca?: boolean; depois?(): void; /** mostra a lista antes de digitar */ tudo?: boolean }) {
  const [q, setQ] = useState('')
  const lenta = useDeferredValue(q)
  const [params] = useSearchParams()
  const { hash } = useLocation()
  const navega = useNavigate()
  const monta = useMonta()
  const l = useMemo(() => Object.keys(UFS).map((x) => ({ x, n: norm(`${UFS[x]} ${x}`) })).sort((a, b) => a.n.localeCompare(b.n)), [])
  const achados = useMemo(() => (lenta.trim() ? acha(l, lenta, 27) : tudo ? l.map((x) => x.x) : []), [l, lenta, tudo])
  const rotulo = t('Nome do estado', 'State name')
  const mandato = params.get('uf') && params.get('mandato')
  return (
    <Command shouldFilter={false} className={cn('papel h-auto p-0.5 [&_[data-slot=command-input-wrapper]]:p-0 [&_[data-slot=input-group]]:h-13! [&_[data-slot=input-group]]:border-transparent [&_[data-slot=input-group]]:bg-transparent! [&_[data-slot=input-group]_svg]:size-5 [&_[data-slot=input-group]_svg]:opacity-100', className)}>
      <CommandInput value={q} onValueChange={setQ} autoFocus={foca} aria-label={rotulo} placeholder={t('Ex.: Bahia, Paraná, SP…', 'E.g.: Bahia, Paraná, SP…')} className="text-base!" />
      <CommandList className={cn('max-h-80', !tudo && !q.trim() && 'hidden')}>
        {q.trim() !== '' && <CommandEmpty>{t('Nenhum estado com esse nome.', 'No state with that name.')}</CommandEmpty>}
        {achados.map((x) => (
          <CommandItem
            key={x} value={x} className="py-2.5"
            onSelect={() => {
              depois?.()
              setQ('')
              navega(monta(url.estado(x) + (mandato ? '&mandato=' + mandato : '') + (params.get('uf') ? hash : '')))
            }}
          >
            <span className="w-8 shrink-0 text-sm font-bold text-muted-foreground">{x}</span>
            <span className="text-base font-medium">{nomeUf(x)}</span>
          </CommandItem>
        ))}
      </CommandList>
    </Command>
  )
}

export function TrocarEstado({ className }: { className?: string }) {
  const [aberta, setAberta] = useState(false)
  const monta = useMonta()
  return (
    <Dialog open={aberta} onOpenChange={setAberta}>
      <DialogTrigger asChild><Button variant="outline" className={cn('gap-1', className)}>{t('Trocar', 'Change')}<span className="max-sm:sr-only">{t(' de estado', ' state')}</span></Button></DialogTrigger>
      <DialogContent showCloseButton={false} className="top-3 translate-y-0 gap-0 overflow-hidden p-1 sm:top-[12vh] sm:max-w-xl">
        <DialogTitle className="px-3 pt-3 text-lg">{t('Trocar de estado', 'Change state')}</DialogTitle>
        <DialogDescription className="px-3 pb-1">
          {t('Escolha na lista ou ', 'Choose from the list or ')}
          <Link to={monta(url.estado())} onClick={() => setAberta(false)} className="font-semibold text-foreground underline underline-offset-3">{t('veja no mapa', 'see the map')}</Link>.
        </DialogDescription>
        <EscolheEstado foca tudo depois={() => setAberta(false)} />
      </DialogContent>
    </Dialog>
  )
}

/** Passado ou futuro: diz o que está na tela e como voltar para hoje. */
export function FaixaTermo({ d, hoje }: { d: LugarEstado; hoje: string }) {
  if (d.quando === 'agora' || !d.termo) return null
  const termo = campo(d.termo.rotulo, d.termo.rotulo_en)
  const volta = <Link to={hoje} preventScrollReset className="inline-flex min-h-11 items-center font-bold text-palco-texto underline underline-offset-3 outline-none focus-visible:ring-3 focus-visible:ring-destaque sm:min-h-0">{t('Voltar para hoje', 'Back to today')}</Link>
  const e = d.eleitos
  const quandos = d.quando !== 'futuro' || !e ? [] : Object.entries(
    ([[e.governo?.posse, t('governador e vice', 'governor and vice governor')], [e.senado?.posse, t('senadores', 'senators')], [e.camara?.posse, t('deputados federais', 'federal deputies')], [e.assembleia?.posse, estaduais(d.uf)]] as [string | undefined, string][])
      .reduce<Record<string, string[]>>((a, [dia, x]) => { if (dia) (a[dia] ??= []).push(x); return a }, {}),
  ).sort(([a], [b]) => a.localeCompare(b))
  const lista = (l: string[]) => (l.length < 2 ? l[0] : l.slice(0, -1).join(', ') + t(' e ', ' and ') + l.at(-1))
  return (
    <div className="mt-3 flex items-start gap-2.5 rounded-lg bg-palco-2 px-3 py-2 text-[0.9375rem] leading-snug">
      <History aria-hidden="true" className="mt-0.5 size-4.5 shrink-0" />
      <div className="min-w-0 sm:flex sm:flex-wrap sm:items-baseline sm:gap-x-3">
        <p>
          {d.quando === 'passado'
            ? t(`Você está vendo o passado: quem foi eleito para o mandato de ${termo}, segundo o TSE.`, `You are looking at the past: who was elected for the ${termo} term, according to the TSE.`)
            : t('Você está vendo o futuro: quem foi eleito em 2026.', 'You are looking at the future: who was elected in 2026.')}
          {quandos.map(([dia, l]) => <span key={dia}> <b>{dataLonga(dia)}</b>: {lista(l)}{t(' tomam posse.', ' take office.')}</span>)}
          {d.quando === 'passado' && d.termo.aviso && <> {campo(d.termo.aviso, d.termo.aviso_en)}</>}
        </p>
        {volta}
      </div>
    </div>
  )
}

/** Só contagem: quantos foram reeleitos e quantos chegam agora. */
export function Contagem2027({ c }: { c: Casa }) {
  const x = c.conta
  if (!x?.total) return null
  const chegam = x.troca + x.novo
  const partes: [number, string][] = [
    [x.reeleicao, x.reeleicao === 1 ? t('já tem este cargo hoje (foi reeleito)', 'already holds this office today (re-elected)') : t('já têm este cargo hoje (foram reeleitos)', 'already hold this office today (re-elected)')],
    [chegam, chegam === 1 ? t('chega agora', 'is joining now') : t('chegam agora', 'are joining now')],
  ]
  return (
    <div className="mb-8 max-w-2xl">
      <h2 className="font-bold">{quantos(x.total, 'eleito em 2026', 'eleitos em 2026', 'elected in 2026', 'elected in 2026')}</h2>
      <div aria-hidden="true" className="mt-2 flex h-5 gap-0.5 overflow-hidden rounded-md">
        {partes.filter(([n]) => n).map(([n, nome], i) => <span key={nome} className={i || !x.reeleicao ? 'bg-assento' : 'bg-primary dark:bg-assento-2'} style={{ flexGrow: n }} />)}
      </div>
      <ul className="mt-2 flex flex-wrap gap-x-6 gap-y-1 text-[0.9375rem]">
        {partes.filter(([n]) => n).map(([n, nome], i) => (
          <li key={nome} className="flex items-center gap-2">
            <span aria-hidden="true" className={cn('size-3 rounded-sm', i || !x.reeleicao ? 'bg-assento' : 'bg-primary dark:bg-assento-2')} />
            <span><b className="tabular-nums">{num(n)}</b> {nome}{i === 1 && x.troca > 0 && t(` (${num(x.troca)} com outro cargo eletivo hoje)`, ` (${num(x.troca)} with another elected office today)`)}</span>
          </li>
        ))}
      </ul>
      <p className="mt-1.5 text-sm text-muted-foreground">{t('É só uma contagem: voltar ao mesmo cargo ou chegar agora não é bom nem ruim.', 'It is just a count: returning to the same office or joining now is neither good nor bad.')}</p>
    </div>
  )
}

/** O que o site consegue ler da Assembleia, e o que falta (com o motivo). */
export function SobreACasa({ d }: { d: LugarEstado }) {
  const v = d.hoje?.deputadosEstaduais
  const i = v?.infoCasa
  if (d.quando !== 'agora' || !i) return null
  const c = i.cobertura ?? {}
  const itens = ([['lista', t('Quem são os deputados', 'Who the deputies are')], ['propostas', t('O que cada um propôs', 'What each one proposed')], ['votacoes', t('Como cada um votou', 'How each one voted')], ['gastos', t('Quanto cada um gastou', 'How much each one spent')]] as const).filter(([k]) => k in c)
  const notas = (idioma.en && i.notas_en?.length ? i.notas_en : i.notas) ?? []
  return (
    <section>
      <h2 className={h2de3}>{t('O que este site consegue mostrar', 'What this site can show')}</h2>
      <ul className="mt-3 grid gap-x-10 border-t sm:grid-cols-2">
        {itens.map(([k, nome]) => <li key={k} className="flex justify-between gap-4 border-b py-2.5"><span>{nome}</span><b className={cn(!c[k] && 'font-normal text-muted-foreground')}>{c[k] ? t('Sim', 'Yes') : t('Não', 'No')}</b></li>)}
      </ul>
      {notas.length > 0 && (
        <Collapsible>
          <CollapsibleTrigger className="group flex min-h-11 items-center gap-1.5 rounded-md font-bold outline-none focus-visible:ring-3 focus-visible:ring-ring/50">
            {t('O que falta e por quê', 'What is missing and why')}<ChevronDown aria-hidden="true" className="size-4 transition-transform group-data-[state=open]:rotate-180" />
          </CollapsibleTrigger>
          <CollapsibleContent className="max-w-prose space-y-2 pb-2 text-[0.9375rem]">
            {notas.map((x) => <p key={x}>{x}</p>)}
            <p>
              {t('O que não está aqui pode ser pedido à Casa: qualquer pessoa pode, de graça e sem dizer por quê. ', 'Anything missing here can be requested from the house: anyone can ask, for free and without saying why. ')}
              <Externo href="https://www.planalto.gov.br/ccivil_03/_ato2011-2014/2011/lei/l12527.htm">{t('Lei nº 12.527/2011', 'Law No. 12,527/2011')}</Externo>
            </p>
            {i.conferido && <p className="text-sm text-muted-foreground">{t('Conferido em', 'Checked on')} {data(i.conferido)}</p>}
          </CollapsibleContent>
        </Collapsible>
      )}
    </section>
  )
}

/** Os endereços oficiais do estado. */
export function OndeVerEstado({ d }: { d: LugarEstado }) {
  const e = d.hoje
  const i = e?.deputadosEstaduais?.infoCasa
  const g = e?.governador
  const lei = t('Lei de Acesso à Informação', 'Access to Information Law')
  const l = [
    g?.diarioOficial && { nome: t('Diário Oficial do estado', 'State Official Gazette'), href: g.diarioOficial.url, nota: g.diarioOficial.nome },
    i?.site && { nome: eDF(d.uf) ? t('Site da Câmara Legislativa', 'Legislative Chamber website') : t('Site da Assembleia', 'State Assembly website'), href: i.site, nota: campo(i.casa, i.casa_en) },
    i?.sic && { nome: t(`Pedir uma informação à ${i.sigla ?? nomeCasa(d.uf)}`, `Ask ${i.sigla ?? 'the assembly'} for information`), href: i.sic, nota: lei },
  ].filter((x) => !!x)
  if (!l.length) return null
  return (
    <section>
      <h2 className={h2de3}>{t('Onde conferir', 'Where to check')}</h2>
      <ul className="mt-3 max-w-xl divide-y border-y text-[0.9375rem]">
        {l.map((x) => <li key={x.href} className="py-2.5"><Externo href={x.href}>{x.nome}</Externo>{x.nota && <span className="block text-sm text-muted-foreground">{x.nota}</span>}</li>)}
      </ul>
    </section>
  )
}

/** Como cada deputado votou, nas Assembleias que publicam. Onde não publica, o motivo. */
export function VotosDaAssembleia({ d, hoje }: { d: LugarEstado; hoje: string }) {
  const i = d.hoje?.deputadosEstaduais?.infoCasa
  if (d.quando !== 'agora')
    return (
      <div className="max-w-prose space-y-2">
        <p>
          {d.quando === 'passado'
            ? t('O site guarda as votações só do mandato de hoje, e só das Casas que publicam o voto de cada deputado. As votações deste mandato estão no site oficial da Assembleia.', 'This site keeps only the votes of the current term, and only from the houses that publish each deputy’s vote. The votes of this term are on the assembly’s official website.')
            : t(`Os ${estaduais(d.uf)} eleitos em 2026 tomam posse em 2027. As votações deste site são as da Casa de hoje.`, `The ${estaduais(d.uf)} elected in 2026 take office in 2027. The votes on this site are those of today’s house.`)}
        </p>
        {i?.site && <p><Externo href={i.site}>{t('Site oficial', 'Official website')}: {i.sigla}</Externo></p>}
        <p><Link to={hoje} className="inline-flex min-h-11 items-center font-bold underline underline-offset-3">{t('Ver as votações de hoje', 'See today’s votes')}</Link></p>
      </div>
    )
  if (i?.cobertura?.votacoes) return <ComVotos arquivo={`votacoes/assembleias/${d.uf}.json`} noSite={t(`Votação no site da ${i.sigla ?? 'Assembleia'}`, `Vote on ${i.sigla ?? 'the assembly'}’s website`)} />
  const notas = ((idioma.en && i?.notas_en?.length === i?.notas?.length ? i?.notas_en : i?.notas) ?? []).filter((x) => /vota|voto|vote|roll-call/i.test(x))
  return (
    <div className="max-w-prose space-y-3">
      <Aviso titulo={t('Ainda não dá para mostrar o voto de cada um', 'Each one’s vote cannot be shown yet')}>
        <p>{t(`Este site só mostra votos quando a Casa publica o voto de cada deputado de um jeito que dá para ler. A ${i?.sigla ?? nomeCasa(d.uf)} não está entre elas.`, `This site only shows votes when the house publishes each deputy’s vote in a readable way. ${i?.sigla ?? nomeCasa(d.uf)} is not among them.`)}</p>
      </Aviso>
      {notas.map((x) => <p key={x}>{x}</p>)}
      <ul className="space-y-1">
        {i?.site && <li><Externo href={i.site}>{t(`Ver no site da ${i.sigla ?? 'Casa'}`, `See on ${i.sigla ?? 'the house'}’s website`)}</Externo></li>}
        {i?.sic && <li><Externo href={i.sic}>{t('Pedir uma informação (Lei de Acesso à Informação)', 'Ask for information (Access to Information Law)')}</Externo></li>}
      </ul>
    </div>
  )
}

export function OrigemCasa({ c, lida, children }: { c: Casa; /** dia em que o site da Casa foi lido */ lida?: string; children?: React.ReactNode }) {
  const velho = lida && Date.parse(diaDeHoje()) - Date.parse(lida) > 8 * 864e5
  return (
    <div className="mt-6 max-w-3xl space-y-1.5 text-sm text-muted-foreground">
      {children}
      {c.aviso && <p>{c.aviso}</p>}
      {velho && <p className="font-medium text-foreground">{t(`Lista lida em ${dataLonga(lida)}. Pode ter mudado desde então: o site oficial não pôde ser lido depois disso.`, `List read on ${dataLonga(lida)}. It may have changed since then: the official website could not be read after that date.`)}</p>}
      <Fonte de={c.fontes} atualizado={c.atualizado} />
    </div>
  )
}

/** No próximo mandato, o que já tomou posse sai do arquivo dos eleitos. */
export const JaTomaram = ({ hoje }: { hoje: string }) => (
  <Aviso>
    <p>{t('Quem foi eleito em 2026 para este cargo já tomou posse: está na página de hoje.', 'Those elected in 2026 for this office have already taken office: they are on today’s page.')}</p>
    <Link to={hoje} className="inline-flex min-h-11 items-center font-bold underline underline-offset-3">{t('Ver quem está no cargo hoje', 'See who is in office today')}</Link>
  </Aviso>
)
export const tituloEstado = (d: LugarEstado) => {
  const de = doEstado(d.uf)
  const termo = d.termo && campo(d.termo.rotulo, d.termo.rotulo_en)
  return d.quando === 'agora' || !termo
    ? t(`A política ${de}: governador, deputados, prefeitos e vereadores`, `Politics ${de}: governor, deputies, mayors and city councilors`)
    : t(`A política ${de} de ${termo}: governador, senadores e deputados eleitos`, `Politics ${de}, ${termo}: elected governor, senators and deputies`)
}
