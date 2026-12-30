import { useMemo, type ReactNode } from 'react'
import { useSearchParams } from 'react-router'
import { ChevronDown } from 'lucide-react'
import { SheetTitle } from '@/components/ui/sheet'
import { laje } from '@/diagramas/iso'
import { desenhoPasta, VISTA } from '@/diagramas/MinistrosAntes4'
import { Iso } from '@/diagramas/pecas'
import { data } from '@/lib/formato'
import { campo, idioma, t } from '@/lib/idioma'
import { deAte, doTipo, fontesPasta, nomePasta, periodos, useMinistrosAntes, type PastaAntes, type PessoaAntes } from '@/lib/ministrosAntes'
import { Aviso, Carregando, Elo, Falhou } from './basico'
import { Lista } from './ListaDeFontes'

/** ?ver=minh:<governo>.<pasta>: quem chefiou um ministério num mandato que já acabou, com as datas da fonte. */
export default function GavetaMinisterio({ ver }: { ver: string }) {
  const [q] = useSearchParams()
  const { governos, fim, erro } = useMinistrosAntes(q.get('mandato') || undefined)
  const [i, k] = ver.replace('minh:', '').split('.').map(Number)
  const g = governos?.[i]
  const p = g?.pastas[k]
  const svg = useMemo(() => laje() + (p ? desenhoPasta(p) : ''), [p])
  const fontes = p && g ? fontesPasta(p, g) : []
  return (
    <>
      <div className="flex items-end gap-4 bg-palco py-6 pr-15 pl-6 text-palco-texto">
        <Iso svg={svg} caixa={VISTA} className="w-24 shrink-0" />
        <SheetTitle className="text-xl leading-tight font-extrabold text-palco-texto" lang={p && idioma.en && !p.nome_en ? 'pt-BR' : undefined}>{p ? nomePasta(p) : t('Ministério', 'Ministry')}</SheetTitle>
      </div>
      <div className="space-y-5 px-6 pt-5 pb-10">
        {erro ? <Falhou erro={erro} /> : !governos ? (q.get('mandato') ? <Carregando /> : <Nada />) : p && g ? (
          <>
            <p className="text-sm text-muted-foreground">{t('Governo de', 'Government of')} <span lang="pt-BR">{g.presidente}</span>. {deAte(g, fim)}.</p>
            <Quem p={p} />
            <p className="text-sm text-muted-foreground">
              {t('As datas são as da fonte oficial, da nomeação até a saída. Uma pessoa pode ter mais de um período, quando saiu e voltou ao cargo.', 'The dates are those in the official source, from appointment to departure. A person may have more than one period, when they left and came back.')}
            </p>
            {fontes.length > 0 && <Dobra titulo={t('Fontes', 'Sources')} n={fontes.length}><Lista l={fontes} /></Dobra>}
          </>
        ) : <Nada />}
      </div>
    </>
  )
}
const Nada = () => <p>{t('Não achamos este ministério neste mandato.', 'We could not find this ministry in this term.')} <Elo para="/brasil.html#executivo">{t('Ver quem governa', 'See who governs')}</Elo></p>

function Quem({ p }: { p: PastaAntes }) {
  const titulares = doTipo(p, 'titular')
  const interinos = doTipo(p, 'interino')
  const substitutos = doTipo(p, 'substituto')
  return (
    <>
      <section>
        <h3 className="mb-2 text-lg font-extrabold">{t('Quem chefiou', 'Who headed it')}</h3>
        {titulares.length > 0 ? <Pessoas l={titulares} /> : <p>{interinos.length ? t('Neste período, só aparecem interinos.', 'In this period, only acting ministers appear.') : t('Neste período, a fonte não traz ministro nesta pasta.', 'In this period, the source shows no minister for this office.')}</p>}
      </section>
      {p.semEfeito?.map((s) => <p key={s.nome + s.nomeacao} className="text-sm">{anulada(s)}</p>)}
      {p.lacunas?.map(([a, b]) => (
        <Aviso key={a}><p>
          {p.lacunaFonte !== 'dou'
            ? t(`A lista oficial não traz ninguém à frente desta pasta de ${data(a)} a ${data(b)}.`, `The official list shows no one heading this office from ${data(a)} to ${data(b)}.`)
            : p.semEfeito?.some((s) => s.nomeacao >= a && s.nomeacao <= b)
              ? t(`O Diário Oficial não traz nomeação válida de ministro de ${data(a)} a ${data(b)}.`, `The Official Gazette shows no valid minister appointment from ${data(a)} to ${data(b)}.`)
              : t(`O Diário Oficial não traz nomeação de ministro de ${data(a)} a ${data(b)}.`, `The Official Gazette shows no minister appointed from ${data(a)} to ${data(b)}.`)}
        </p></Aviso>
      ))}
      {interinos.length > 0 && (
        <Dobra titulo={t('Interinos', 'Acting ministers')} n={interinos.length}>
          <p className="mb-3 text-sm text-muted-foreground">{t('Interino é quem respondeu pelo ministério por um tempo, no lugar do ministro.', 'An acting minister is someone who ran the ministry for a while, in the minister’s place.')}</p>
          <Pessoas l={interinos} />
        </Dobra>
      )}
      {substitutos.length > 0 && (
        <Dobra titulo={t('Quadro “Interino” da lista oficial', 'The list’s “Interino” table')} n={substitutos.length}>
          <p className="mb-3 text-sm text-muted-foreground">{t('A lista da Biblioteca da Presidência também tem um quadro chamado “Interino”, com estas pessoas e estes períodos (em geral, longos). Ele aparece aqui como está na lista.', 'The Presidency Library list also has a table called “Interino” (acting), with these people and periods (usually long ones). It is shown here as it appears in the list.')}</p>
          <Pessoas l={substitutos} />
        </Dobra>
      )}
    </>
  )
}
function anulada(s: NonNullable<PastaAntes['semEfeito']>[number]) {
  const o = (s.outrasAnulacoes ?? []).map((d) => data(d))
  return [
    s.tipo === 'interino'
      ? t(`A nomeação interina de ${s.nome}, em ${data(s.nomeacao)}, foi tornada sem efeito (anulada) por um decreto de ${data(s.anulacao)}.`, `The acting appointment of ${s.nome} on ${data(s.nomeacao)} was made void by a decree of ${data(s.anulacao)}.`)
      : t(`A nomeação de ${s.nome}, em ${data(s.nomeacao)}, foi tornada sem efeito (anulada) por um decreto de ${data(s.anulacao)}.`, `The appointment of ${s.nome} on ${data(s.nomeacao)} was made void by a decree of ${data(s.anulacao)}.`),
    o.length === 1 && t(`Outro decreto, de ${o[0]}, diz o mesmo.`, `Another decree, of ${o[0]}, says the same.`),
    o.length > 1 && t(`Outros decretos, de ${o.join(' e ')}, dizem o mesmo.`, `Other decrees, of ${o.join(' and ')}, say the same.`),
  ].filter(Boolean).join(' ')
}
const Dobra = ({ titulo, n, children }: { titulo: string; n: number; children: ReactNode }) => (
  <details className="group border-t pt-2">
    <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-3 rounded-sm font-bold outline-none focus-visible:ring-3 focus-visible:ring-ring/60">
      <span>{titulo} <span className="font-normal text-muted-foreground">{n}</span></span>
      <ChevronDown aria-hidden="true" className="size-4 transition-transform group-open:rotate-180" />
    </summary>
    <div className="pt-1 pb-2">{children}</div>
  </details>
)
const Pessoas = ({ l }: { l: PessoaAntes[] }) => (
  <ol className="space-y-3 border-l-2 border-foreground/20 pl-4">
    {l.map((x) => (
      <li key={x.nome + x.periodos[0]} className="relative before:absolute before:top-1.5 before:-left-[1.3125rem] before:size-2 before:rounded-full before:bg-primary">
        <p className="leading-tight font-bold"><span lang="pt-BR">{x.nome}</span>{x.conhecido && <span className="font-normal"> ({x.conhecido})</span>}</p>
        {periodos(x).map((y) => <p key={y} className="text-sm text-muted-foreground tabular-nums">{y}</p>)}
        {x.posto && <p lang="pt-BR" className="text-sm">{x.posto}</p>}
        {x.cargoNoAto && <p className="text-sm">{t('No decreto, o cargo aparece como', 'In the decree, the office appears as')} <span lang="pt-BR">“{x.cargoNoAto}”</span>.</p>}
        {x.obs && <p className="text-sm">{campo(x.obs, x.obs_en)}</p>}
      </li>
    ))}
  </ol>
)
