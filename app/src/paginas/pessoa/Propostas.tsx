import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router'
import { cn } from 'cn'
import { NativeSelect, NativeSelectOption } from '@/components/ui/native-select'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import { comAspas, Externo, Fonte, Ir, Mais } from '@/componentes/basico'
import { Dobra, fraseTela, linkPontilhado, SaberMais } from '@/componentes/Dobra'
import { CampoTexto, Filtrar } from '@/componentes/Filtro'
import { Pilula } from '@/componentes/Rotulo'
import { Ele, ele, Mai, poderes } from '@/lib/cargos'
import { data, dataLonga, norm, num, quantos } from '@/lib/formato'
import { trecho } from '@/lib/fraseVoto'
import { campo, idioma, situacaoProposta, t, tema } from '@/lib/idioma'
import { listaFontes } from '@/lib/gente'
import { STATUS, ESCOPO_EN } from '@/lib/propostas'
import type { Perfil, Proposta } from '@/lib/tipos'
import { url as para, useTrocaParams } from '@/lib/urls'

const chaveSt = (s: string) => (STATUS[s] ? s : 'outra')
const nomeSt = (s: string, varias = false) => {
  const x = STATUS[chaveSt(s)]
  return t(...(varias ? x.varias : x.nome))
}
const federal = (p: Perfil) => /^(dep|sen)$/.test(p.tipo)

const ONDE: Record<string, [string, string]> = {
  senado: ['no site do Senado', 'on the Senate website'], camara: ['no site da Câmara', 'on the Chamber website'],
  estado: ['no site da Assembleia', 'on the state legislature’s website'], df: ['no site da Câmara Legislativa', 'on the Legislative Chamber website'],
  cidade: ['no site da Câmara Municipal', 'on the City Council’s website'], outro: ['no site oficial', 'on the official website'],
}
function ondeLer(p: Perfil, x: Proposta) {
  if (/\.pdf($|\?)/i.test(x.url)) return t('Ver o documento oficial', 'See the official document')
  const id = String(x.id)
  const k = /^senado/.test(id) ? 'senado' : /^camara/.test(id) ? 'camara' : /^(dest|gov)$/.test(p.tipo) ? (p.uf === 'DF' ? 'df' : 'estado') : /^(ver|pref)$/.test(p.tipo) ? 'cidade' : 'outro'
  return t(`Ver ${ONDE[k][0]}`, `See it ${ONDE[k][1]}`)
}

const OUTROS_EN: Record<string, string> = {
  dep: 'other documents (requests for information, motions, suggestions to the government and others)',
  sen: 'other documents (motions, suggestions, official letters and other requests; these are not bills)',
  pres: 'other documents sent to Congress (messages such as nominations of authorities and agreements with other countries, radio and TV license renewals and others)',
}
const NOTA_MPV_EN =
  'Provisional measures (MPV) take effect as law as soon as the President publishes them, but they expire if Congress does not approve them within 120 days. The status of MPVs and PLNs (budget bills) is the one in the National Congress; for the other proposals it is the status in the Chamber of Deputies, where they start.'

/** O texto oficial: quando é longo, primeiro um trecho, palavra por palavra; inteiro, a um toque. */
function Ementa({ txt, sigla }: { txt: string; sigla: string }) {
  const classe = 'mt-1 max-w-prose text-base text-pretty'
  const curto = trecho(txt, 180)
  if (txt.length < 230 || curto.length > txt.length - 40) return <p lang="pt-BR" className={classe}>{txt}</p>
  return (
    <div className="group/ementa">
      <p lang="pt-BR" className={cn(classe, 'group-has-open/ementa:hidden')}>“{curto}”</p>
      <details className="mt-0.5 max-w-prose">
        <summary className={cn(linkPontilhado, 'inline-flex min-h-8 cursor-pointer list-none items-center text-sm pointer-coarse:min-h-11 [&::-webkit-details-marker]:hidden')}>{t('Ver o texto inteiro', 'See the full text')}<span className="sr-only"> ({sigla})</span></summary>
        <p lang="pt-BR" className={classe}>{txt}</p>
      </details>
    </div>
  )
}

/** Os filtros ficam no endereço (prop-papel, prop-status, prop-tema, prop-q), como no site atual. `periodo`: a lista é só daquele mandato. */
export function Propostas({ p, periodo }: { p: Perfil; periodo?: string }) {
  const [busca] = useSearchParams()
  const troca = useTrocaParams()
  const [n, setN] = useState(8)
  const pr = p.propostas!
  const lista = useMemo(() => pr.lista ?? [], [pr])
  const exec = /^(pres|gov|pref)$/.test(p.tipo)
  const autores = lista.filter((x) => x.papel === 'autor').length
  const juntos = lista.filter((x) => x.papel === 'coautor').length
  const temOsDois = !exec && !!autores && !!juntos
  const pedido = busca.get('prop-papel') ?? ''
  const status = busca.get('prop-status') ?? ''
  const papel = !temOsDois ? 'todas' : /^(autor|coautor|todas)$/.test(pedido) ? pedido : 'autor'
  const st = STATUS[status] ? status : ''
  const q = busca.get('prop-q') ?? ''
  const muda = (x: Record<string, string>) => {
    troca(x)
    setN(8)
  }

  const doPapel = useMemo(() => lista.filter((x) => papel === 'todas' || x.papel === papel), [lista, papel])
  const conta = useMemo(
    () => Object.keys(STATUS).map((k) => ({ k, n: doPapel.filter((x) => chaveSt(x.status) === k).length })).filter((x) => x.n),
    [doPapel],
  )
  const temas = useMemo(() => {
    const m = new Map<string, number>()
    for (const x of doPapel) for (const k of x.temas ?? []) m.set(k, (m.get(k) ?? 0) + 1)
    return [...m].sort((a, b) => b[1] - a[1])
  }, [doPapel])
  const pedidoTema = busca.get('prop-tema') ?? ''
  const tm = temas.some(([k]) => k === pedidoTema) ? pedidoTema : ''
  const achadas = doPapel.filter(
    (x) =>
      (!st || chaveSt(x.status) === st) && (!tm || x.temas?.includes(tm)) &&
      norm(`${x.sigla} ${x.ementa} ${(x.temas ?? []).map((k) => `${k} ${tema(k)}`).join(' ')}`).includes(norm(q.trim())),
  )
  const viraram = pr.resumo?.lei ?? 0
  const antiga = lista.reduce((a, x) => (x.data && x.data < a ? x.data : a), '9')
  const escopo =
    ((idioma.en && !pr.escopo_en ? ESCOPO_EN[p.tipo] : campo(pr.escopo, pr.escopo_en)) ?? '').replace(/\.$/, '') +
    (periodo || pr.doMandato
      ? t(` no mandato de ${periodo || pr.doMandato}`, ` in the ${periodo || pr.doMandato} term`)
      : federal(p) && antiga !== '9' ? t(`, em todos os mandatos (a mais antiga é de ${antiga.slice(0, 4)})`, `, in all terms (the oldest is from ${antiga.slice(0, 4)})`) : '')

  const rodape = (
    <>
      {(pr.nota || pr.nota_en) && <p>{idioma.en ? pr.nota_en ?? (/MPV/.test(pr.nota!) ? NOTA_MPV_EN : <span lang="pt-BR">{pr.nota}</span>) : pr.nota}</p>}
      {periodo && pr.outros?.url ? (
        <p>
          {t('Os outros documentos (como requerimentos e pedidos de informação) estão na lista oficial.', 'The other documents (such as motions and requests for information) are in the official list.')}{' '}
          <Externo href={pr.outros.url}>{t('Ver a lista oficial', 'See the official list')}</Externo>
        </p>
      ) : !!pr.outros?.total && (
        <p>
          {t(
            `Além disso, ${federal(p) ? `somando todos os mandatos ${p.tipo === 'sen' ? 'no Senado' : 'na Câmara'}, ` : ''}${ele(p.genero)} apresentou ${num(pr.outros.total)} ${(pr.outros.txt ?? 'outros documentos').replace(/^./, (c) => c.toLowerCase())}.`,
            `In addition, ${federal(p) ? 'across all terms, ' : ''}${ele(p.genero)} filed ${num(pr.outros.total)} ${pr.outros.txt_en ?? OUTROS_EN[p.tipo] ?? 'other documents'}.`,
          )}{' '}
          {pr.outros.url && <Externo href={pr.outros.url}>{t('Ver a lista oficial', 'See the official list')}</Externo>}
        </p>
      )}
      {!!pr.apoios?.total && (
        <p>
          {t(
            `Assinaturas só de apoio${federal(p) ? ' (somando todos os mandatos)' : ''}: ${num(pr.apoios.total)}. ${Mai((pr.apoios.txt ?? '').replace(/^Assinaturas só de apoio:\s*/i, ''))}`,
            `Support-only signatures${federal(p) ? ' (across all terms)' : ''}: ${num(pr.apoios.total)}. ${pr.apoios.txt_en ?? `${Ele(p.genero)} signed so that someone else’s proposal could be filed (a constitutional amendment, PEC, needs ${/(\d+) assinaturas/.exec(pr.apoios.txt ?? '')?.[1] ?? '171'} signatures). Supporting only does not make a person an author or a co-author.`}`,
          )}
        </p>
      )}
      <Fonte de={pr.fonte} atualizado={p.atualizado} />
    </>
  )

  if (!lista.length)
    return (
      <div className="max-w-prose space-y-2">
        {escopo && <p>{escopo}.</p>}
        {p.tipo !== 'vp' && <p>{t('Não encontramos propostas apresentadas nesse período.', 'We found no proposals filed in this period.')}</p>}
        <div className="space-y-2 text-sm text-muted-foreground">{rodape}</div>
      </div>
    )
  return (
    <div>
      <p className={fraseTela}>{quantos(pr.resumo?.total ?? lista.length, 'proposta apresentada', 'propostas apresentadas', 'proposal filed', 'proposals filed')}{!!viraram && t(`; ${num(viraram)} ${viraram === 1 ? 'virou' : 'viraram'} lei`, `; ${num(viraram)} became law`)}.</p>
      <p className="mt-1.5 max-w-prose text-base text-muted-foreground">{t('Quantidade não mede qualidade: uma proposta pode mudar uma palavra ou uma lei inteira.', 'Quantity is not quality: one proposal may change a single word or a whole law.')}</p>
      {temOsDois && (
        <>
          <ToggleGroup
            type="single" variant="outline" spacing={0} className="mt-4 flex-wrap" value={papel} aria-label={t('Papel da pessoa', 'The person’s role')}
            onValueChange={(v) => v && muda({ 'prop-papel': v === 'autor' ? '' : v, 'prop-status': '', 'prop-tema': '' })}
          >
            <ToggleGroupItem value="autor" className="px-3!">{t(p.genero === 'F' ? 'Autora principal' : 'Autor principal', 'Main author')} ({num(autores)})</ToggleGroupItem>
            <ToggleGroupItem value="coautor" className="px-3!">{t('Assinou junto', 'Co-signed')} ({num(juntos)})</ToggleGroupItem>
            <ToggleGroupItem value="todas" className="px-3!">{t('Todas', 'All')}</ToggleGroupItem>
          </ToggleGroup>
          {papel !== 'todas' && (
            <p className="mt-1.5 text-sm text-muted-foreground">
              {papel === 'autor'
                ? t(`${Ele(p.genero)} escreveu e foi ${p.genero === 'F' ? 'a primeira' : 'o primeiro'} a assinar.`, `${Ele(p.genero)} wrote it and was the first to sign.`)
                : t(`Outra pessoa escreveu; ${ele(p.genero)} assinou como ${p.genero === 'F' ? 'coautora' : 'coautor'}.`, `Someone else wrote it; ${ele(p.genero)} signed as a co-author.`)}
            </p>
          )}
        </>
      )}
      <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-2">
        <CampoTexto className="min-w-48 flex-1 sm:max-w-72" valor={q} muda={(v) => muda({ 'prop-q': v })} rotulo={t('Palavra ou número', 'Word or number')} />
        {(conta.length > 1 || temas.length > 1) && (
          <Filtrar sempre ativos={(st ? 1 : 0) + (tm ? 1 : 0)} className="basis-full space-y-3">
            <div role="group" aria-label={t('Filtrar pela situação', 'Filter by status')} className="flex flex-wrap gap-1.5">
              {conta.map((x) => (
                <Pilula key={x.k} ligada={st === x.k} clica={() => muda({ 'prop-status': st === x.k ? '' : x.k })}>{nomeSt(x.k, true)} <span className="tabular-nums">{num(x.n)}</span></Pilula>
              ))}
            </div>
            {temas.length > 1 && (
              <NativeSelect className="w-full sm:w-auto" aria-label={t('Assunto', 'Topic')} value={tm} onChange={(e) => muda({ 'prop-tema': e.target.value })}>
                <NativeSelectOption value="">{t('Todos os assuntos', 'All topics')}</NativeSelectOption>
                {temas.map(([k, v]) => <NativeSelectOption key={k} value={k}>{tema(k)} ({v})</NativeSelectOption>)}
              </NativeSelect>
            )}
          </Filtrar>
        )}
        <p role="status" className="text-sm text-muted-foreground">{num(achadas.length)} {achadas.length === 1 ? t('proposta', 'proposal') : t('propostas', 'proposals')}</p>
      </div>
      <ul className="mt-2 divide-y border-b">
        {achadas.slice(0, n).map((x) => (
          <li key={x.id} className="py-4">
            <p className="flex flex-wrap items-baseline gap-x-3">
              <span className="text-lg font-extrabold">{situacaoProposta(x) || nomeSt(x.status)}</span>
              <span className="text-sm text-muted-foreground"><span className="font-semibold">{x.sigla}</span> · {data(x.data)}</span>
              {temOsDois && papel === 'todas' && <span className="text-sm text-muted-foreground">{x.papel === 'autor' ? t('autoria principal', 'main author') : t('assinou junto', 'co-signed')}</span>}
            </p>
            <Ementa txt={x.ementa} sigla={x.sigla} />
            <p className="mt-1 flex flex-wrap gap-x-4 text-sm text-muted-foreground">
              {!!x.temas?.length && <span>{x.temas.map(tema).join(' · ')}</span>}
              {x.url && <Externo href={x.url}>{ondeLer(p, x)}<span className="sr-only"> ({x.sigla})</span></Externo>}
              {x.lei?.url && <Externo href={x.lei.url}>{t('Ler a', 'Read')} {x.lei.nome ?? t('lei', 'the law')}</Externo>}
            </p>
          </li>
        ))}
        {!achadas.length && <li className="py-8 text-muted-foreground">{t('Nenhuma proposta com esses filtros.', 'No proposals match these filters.')}</li>}
      </ul>
      <div className="mt-4"><Mais resta={achadas.length - n} passo={20} mais={() => setN(n + 20)} /></div>
      <SaberMais>
      <Dobra titulo={t('Como ler esta lista?', 'How to read this list')} dica={t('O que entra aqui, o que fica de fora e de onde vem.', 'What is here, what is left out and where it comes from.')}>
      <div className="max-w-prose space-y-3">
        {escopo && <p>{escopo}.</p>}
        <p>
          {t('O caminho até virar lei é longo, com muitas votações.', 'The path to becoming law is long, with many votes.')}{' '}
          <Ir para={para.entenda + '#parte-6'} className="underline underline-offset-3">{t('Veja como nasce uma lei', 'See how a law is made')}</Ir>
        </p>
        {lista.some((x) => x.status === 'lei') && <p>{t('“Virou lei” inclui também decretos legislativos e resoluções, que são outras normas.', '“Became law” also includes legislative decrees and resolutions, which are other kinds of legal rules.')}</p>}
        <p>{t('Cada proposta aparece com o texto oficial (a ementa), do jeito que a Casa publicou, e o link para a página dela.', 'Each proposal appears with its official summary, in Portuguese, exactly as the legislature published it, and a link to its page.')}</p>
        {rodape}
      </div>
      </Dobra>
      </SaberMais>
    </div>
  )
}

/** Presidente, governador, prefeito: quantas leis assinou e quantos vetos. As fontes só dão as contagens. */
export function LeisAssinadas({ p }: { p: Perfil }) {
  const e = p.executivo!
  const c = poderes(p)
  const ini = e.periodo?.inicio ?? '2023'
  const desde = /^\d{4}(-01-01)?$/.test(ini) ? ini.slice(0, 4) : dataLonga(ini)
  const semArtigo = (s: string) => s.replace(/^[ao] /, '')
  const por = (s: string) => (s[0] === 'a' ? 'pela ' : 'pelo ') + semArtigo(s)
  const pr = e.leisPromulgadasPelaCasa
  const partes = [
    e.leisSancionadas != null && { n: e.leisSancionadas, nome: e.leisSancionadas === 1 ? t('lei assinada (sancionada)', 'law signed') : t('leis assinadas (sancionadas)', 'laws signed'), nota: '' },
    e.vetos != null && {
      n: e.vetos,
      nome: e.vetos === 1 ? t('veto', 'veto') : t('vetos', 'vetoes'),
      nota: e.vetosTotais != null ? t(`${num(e.vetosTotais)} da lei inteira, ${num(e.vetosParciais ?? 0)} de uma parte`, `${num(e.vetosTotais)} of a whole law, ${num(e.vetosParciais ?? 0)} of a part`) : t('da lei inteira ou de uma parte', 'of a whole law or of a part'),
    },
    !!pr && { n: pr, nome: t(`${pr === 1 ? 'lei promulgada' : 'leis promulgadas'} ${por(c.casa)}`, `laws promulgated by ${c.casa} itself`), nota: '' },
  ].filter((x) => !!x)
  if (!partes.length) return null
  const como = campo(e.nota, e.nota_en) || campo(e.obs, e.obs_en)
  return (
    <div>
      <ul className="flex flex-wrap gap-x-10 gap-y-3">
        {partes.map((x) => (
          <li key={x.nome}>
            <span className="block text-4xl leading-tight font-extrabold tabular-nums">{num(x.n)}</span>
            <span className="text-lg font-semibold">{x.nome}</span>
            {x.nota && <span className="block text-sm text-muted-foreground">{x.nota}</span>}
          </li>
        ))}
      </ul>
      <p className="mt-2 text-sm text-muted-foreground">
        {t('Desde', 'Since')} {desde}.{e.periodo?.ultimaLei && t(` A lei mais recente na fonte é de ${dataLonga(e.periodo.ultimaLei)}.`, ` The most recent law in the source is from ${dataLonga(e.periodo.ultimaLei)}.`)}
      </p>
      <p className="mt-2 max-w-prose text-base">{t(`${Mai(c.casa)} aprova as leis; ${c.chefe} assina (sanciona) ou recusa (veta), no todo ou em parte. ${Mai(c.casa)} pode derrubar o veto.`, `${Mai(c.casa)} passes laws; ${c.chefe} signs or vetoes them, in whole or in part. ${Mai(c.casa)} can override the veto.`)}</p>
      <Fonte de={e.fontes ? [...listaFontes(e.fontes)] : e.fonte} atualizado={p.atualizado} className="mt-2 block" />
      <Dobra titulo={t('O que esses números mostram?', 'What do these numbers show?')} H="h3" className="mt-4 border-y">
      <div className="max-w-prose space-y-3">
        <p>{t(`Quase todo projeto aprovado ${por(c.casa)} passa ${por(c.chefe)}, venha de quem vier. Por isso, este número mostra o que ${c.casa} aprovou e ${c.chefe} assinou, e não o que ${c.chefe} propôs.`, `Almost every bill passed by ${c.casa} goes to ${c.chefe}, no matter who proposed it. So this number shows what ${c.casa} passed and ${c.chefe} signed, not what ${c.chefe} proposed.`)}</p>
        <p>{t(`Vetar também é uma tarefa prevista ${c.regra}: o número, sozinho, não diz se as decisões foram boas ou ruins.`, `Vetoing is also a task set by ${c.regra}: the number alone does not say whether the decisions were good or bad.`)}</p>
        {!!pr && <p>{t(`${Mai(c.casa)} promulga a própria lei quando derruba um veto ou quando ${c.chefe} não sanciona nem veta no prazo.`, `${Mai(c.casa)} promulgates a law itself when it overrides a veto or when ${c.chefe} neither signs nor vetoes it in time.`)}</p>}
        {como && <p className="text-sm text-muted-foreground"><b>{t('Como contamos:', 'How we count:')}</b> <span lang={idioma.en && !e.nota_en && !e.obs_en ? 'pt-BR' : undefined}>{comAspas(como)}</span></p>}
      </div>
      </Dobra>
    </div>
  )
}
