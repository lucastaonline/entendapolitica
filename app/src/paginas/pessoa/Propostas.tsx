import { useMemo, useState } from 'react'
import { cn } from 'cn'
import { NativeSelect, NativeSelectOption } from '@/components/ui/native-select'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import { Externo, Fonte, Mais } from '@/componentes/basico'
import { CampoTexto } from '@/componentes/Filtro'
import { Pilula } from '@/componentes/Rotulo'
import { data, dataLonga, norm, num } from '@/lib/formato'
import { campo, frase, situacaoProposta, t, tema } from '@/lib/idioma'
import { listaFontes } from '@/lib/gente'
import { STATUS } from '@/lib/propostas'
import type { Perfil } from '@/lib/tipos'

const chaveSt = (s: string) => (STATUS[s] ? s : 'outra')
const nomeSt = (s: string, varias = false) => {
  const x = STATUS[chaveSt(s)]
  return t(...(varias ? x.varias : x.nome))
}

/** `inicial`: a situação escolhida no desenho do resumo; aí a lista abre com tudo o que ele contou. */
export function Propostas({ p, visual, inicial }: { p: Perfil; visual?: boolean; inicial?: string }) {
  const pr = p.propostas!
  const lista = useMemo(() => pr.lista ?? [], [pr])
  const temOsDois = lista.some((x) => x.papel === 'autor') && lista.some((x) => x.papel === 'coautor')
  const [papel, setPapel] = useState(temOsDois && !inicial ? 'autor' : 'todas')
  const [st, setSt] = useState(inicial && STATUS[inicial] ? inicial : '')
  const [tm, setTm] = useState('')
  const [q, setQ] = useState('')
  const [n, setN] = useState(8)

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
  const achadas = doPapel.filter(
    (x) => (!st || chaveSt(x.status) === st) && (!tm || x.temas?.includes(tm)) && norm(`${x.sigla} ${x.ementa}`).includes(norm(q.trim())),
  )
  const escopo = campo(pr.escopo, pr.escopo_en)
  const escolheSt = (k: string) => {
    setSt(st === k ? '' : k)
    setN(8)
  }

  if (!lista.length)
    return (
      <div className="space-y-2">
        <p className="max-w-prose">{escopo || t('Nenhuma proposta registrada.', 'No proposals on record.')}</p>
        <Fonte de={pr.fonte} atualizado={p.atualizado} />
      </div>
    )
  return (
    <div>
      <p className="max-w-prose text-muted-foreground">
        {escopo && escopo.replace(/\.?$/, '.')} {t('Quantidade não mede qualidade: uma proposta pode mudar uma palavra ou uma lei inteira.', 'Quantity is not quality: one proposal may change a single word or a whole law.')}
      </p>
      {temOsDois && (
        <ToggleGroup
          type="single" variant="outline" spacing={0} className="mt-4" value={papel} aria-label={t('Papel da pessoa', 'The person’s role')}
          onValueChange={(v) => {
            if (!v) return
            setPapel(v)
            setSt('')
            setTm('')
            setN(8)
          }}
        >
          <ToggleGroupItem value="autor" className="px-3!">{t('Autoria principal', 'Main author')} ({num(pr.resumo.autor)})</ToggleGroupItem>
          <ToggleGroupItem value="coautor" className="px-3!">{t('Assinou junto', 'Co-signed')} ({num(pr.resumo.coautor)})</ToggleGroupItem>
          <ToggleGroupItem value="todas" className="px-3!">{t('Todas', 'All')}</ToggleGroupItem>
        </ToggleGroup>
      )}
      <div role="group" aria-label={t('Filtrar pela situação', 'Filter by status')} className={visual ? 'mt-6 grid gap-x-6 gap-y-2 md:grid-cols-2' : 'mt-4 flex flex-wrap gap-1.5'}>
        {conta.map((x) =>
          visual ? (
            <button
              key={x.k} type="button" aria-pressed={st === x.k} onClick={() => escolheSt(x.k)}
              className="self-start rounded-2xl p-3 text-left outline-none transition-colors hover:bg-secondary focus-visible:ring-3 focus-visible:ring-ring/50 aria-pressed:bg-secondary"
            >
              <span className="flex items-baseline gap-2"><span className="text-3xl font-extrabold tabular-nums">{num(x.n)}</span><span className="font-bold">{nomeSt(x.k, true)}</span></span>
              <span aria-hidden="true" className="mt-1.5 flex flex-wrap gap-1">
                {Array.from({ length: Math.min(x.n, 300) }, (_, i) => (
                  <span key={i} className={cn('rounded-full', x.n > 120 ? 'size-1.5' : 'size-3', x.k === 'lei' ? 'bg-destaque ring-1 ring-destaque-texto/40' : 'bg-assento')} />
                ))}
              </span>
            </button>
          ) : (
            <Pilula key={x.k} ligada={st === x.k} clica={() => escolheSt(x.k)}>{nomeSt(x.k, true)} <span className="tabular-nums">{num(x.n)}</span></Pilula>
          ),
        )}
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-2">
        <CampoTexto className="w-full sm:w-64" valor={q} muda={(v) => { setQ(v); setN(8) }} rotulo={t('Palavra ou número', 'Word or number')} />
        {temas.length > 1 && (
          <NativeSelect className="w-full sm:w-auto" aria-label={t('Assunto', 'Topic')} value={tm} onChange={(e) => { setTm(e.target.value); setN(8) }}>
            <NativeSelectOption value="">{t('Todos os assuntos', 'All topics')}</NativeSelectOption>
            {temas.map(([k, v]) => <NativeSelectOption key={k} value={k}>{tema(k)} ({v})</NativeSelectOption>)}
          </NativeSelect>
        )}
        <p role="status" className="text-sm text-muted-foreground">{num(achadas.length)} {achadas.length === 1 ? t('proposta', 'proposal') : t('propostas', 'proposals')}</p>
      </div>
      <ul className="mt-2 divide-y border-b">
        {achadas.slice(0, n).map((x) => (
          <li key={x.id} className="py-4">
            <p className="flex flex-wrap items-baseline gap-x-3">
              <span className="font-semibold">{x.sigla}</span>
              <span className="text-sm text-muted-foreground">{data(x.data)}</span>
              <span className="text-sm font-medium">{situacaoProposta(x) || nomeSt(x.status)}</span>
            </p>
            <p lang="pt-BR" className="mt-1 max-w-prose text-pretty">{x.ementa}</p>
            <p className="mt-1 flex flex-wrap gap-x-4 text-sm text-muted-foreground">
              <Externo href={x.url}>{t('Ver no site oficial', 'See on the official site')}</Externo>
              {x.lei?.url && <Externo href={x.lei.url}>{x.lei.nome ?? t('Ver a lei', 'See the law')}</Externo>}
            </p>
          </li>
        ))}
        {!achadas.length && <li className="py-8 text-muted-foreground">{t('Nenhuma proposta com esses filtros.', 'No proposals match these filters.')}</li>}
      </ul>
      <div className="mt-4"><Mais resta={achadas.length - n} passo={20} mais={() => setN(n + 20)} /></div>
      <div className="mt-5 max-w-prose space-y-2 text-sm text-muted-foreground">
        {!!pr.outros?.total && (
          <p>
            {t(`Além disso, apresentou ${num(pr.outros.total)} outros documentos, como requerimentos e emendas.`, `They also filed ${num(pr.outros.total)} other documents, such as requests and amendments.`)}{' '}
            {pr.outros.url && <Externo href={pr.outros.url}>{t('Lista oficial', 'Official list')}</Externo>}
          </p>
        )}
        {!!pr.apoios?.total && <p>{t(`E ${num(pr.apoios.total)} assinaturas só de apoio, para que outra proposta possa andar.`, `And ${num(pr.apoios.total)} support-only signatures, so that another proposal can move forward.`)}</p>}
        <Fonte de={pr.fonte} atualizado={p.atualizado} />
      </div>
    </div>
  )
}

/** Presidente, governador, prefeito: leis que assinou e vetos. */
export function LeisAssinadas({ e, casa }: { e: NonNullable<Perfil['executivo']>; casa: string }) {
  const partes = [
    e.leisSancionadas != null && { n: e.leisSancionadas, nome: t('leis assinadas', 'laws signed'), nota: '' },
    e.vetos != null && {
      n: e.vetos, nome: t('vetos', 'vetoes'),
      nota: e.vetosTotais != null ? t(`${e.vetosTotais} da lei inteira, ${e.vetosParciais} de uma parte`, `${e.vetosTotais} of a whole law, ${e.vetosParciais} of a part`) : '',
    },
  ].filter((x) => !!x)
  if (!partes.length) return null
  const obs = frase('obs', e.obs, e.obs_en) || campo(e.nota, e.nota_en)
  return (
    <div>
      <ul className="flex flex-wrap gap-x-10 gap-y-3">
        {partes.map((x) => (
          <li key={x.nome}>
            <span className="block text-3xl font-semibold tabular-nums">{num(x.n)}</span>
            {x.nome}
            {x.nota && <span className="block text-sm text-muted-foreground">{x.nota}</span>}
          </li>
        ))}
      </ul>
      {e.periodo?.inicio && <p className="mt-2 text-sm text-muted-foreground">{t('Desde', 'Since')} {dataLonga(e.periodo.inicio)}</p>}
      <p className="mt-3 max-w-prose">
        {t(
          `${casa} aprova as leis; quem governa assina (sanciona) ou recusa (veta), no todo ou em parte, e o veto pode ser derrubado. O número, sozinho, não diz se as decisões foram boas ou ruins.`,
          `${casa} passes laws; the head of government signs or vetoes them, in whole or in part, and a veto can be overridden. The number alone does not say whether decisions were good or bad.`,
        )}
      </p>
      {obs && <p className="mt-2 max-w-prose text-sm text-muted-foreground">{obs}</p>}
      <Fonte de={[...listaFontes(e.fonte), ...listaFontes(e.fontes)]} className="mt-2 block" />
    </div>
  )
}
