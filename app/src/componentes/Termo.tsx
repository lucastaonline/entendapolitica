import { Link } from 'react-router'
import { ChevronDown, History } from 'lucide-react'
import { cn } from 'cn'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible'
import { Aviso, Externo } from '@/componentes/basico'
import { h2de3 } from '@/componentes/Palco'
import { data, dataLonga, num, quantos } from '@/lib/formato'
import type { Lado, Quando } from '@/lib/gente'
import { campo, idioma, t } from '@/lib/idioma'
import type { InfoCasa, Termo } from '@/lib/tipos'

export const junta = (l: string[]) => (l.length < 2 ? l[0] : l.slice(0, -1).join(', ') + t(' e ', ' and ') + l.at(-1))
/** Uma faixa no alto da página: que mandato é este, quando cada um toma posse e como voltar para hoje. */
export function Faixa({ quando, termo, posses = [], hoje, soTermo }: { /** a parte aberta não muda com a eleição */ soTermo?: boolean; quando: Quando; termo?: Termo; posses?: [string | undefined, string][]; hoje: string }) {
  if (quando === 'agora' || !termo) return null
  const nome = campo(termo.rotulo, termo.rotulo_en)
  const dias: Record<string, string[]> = {}
  if (quando === 'futuro') for (const [dia, x] of posses) if (dia) (dias[dia] ??= []).push(x)
  return (
    <div className="mt-3 flex items-start gap-2.5 rounded-lg bg-palco-2 px-3 py-2 text-[0.9375rem] leading-snug">
      <History aria-hidden="true" className="mt-0.5 size-4.5 shrink-0" />
      <div className="min-w-0 sm:flex sm:flex-wrap sm:items-baseline sm:gap-x-3">
        <p>
          {soTermo ? t(`Você escolheu o mandato de ${nome}.`, `You chose the ${nome} term.`) : quando === 'passado'
            ? t(`Você está vendo o passado: quem foi eleito para o mandato de ${nome}, segundo o TSE.`, `You are looking at the past: who was elected for the ${nome} term, according to the TSE.`)
            : t('Você está vendo o futuro: quem foi eleito em 2026, segundo o TSE.', 'You are looking at the future: who was elected in 2026, according to the TSE.')}
          {Object.keys(dias).sort().map((dia) => <span key={dia}> <b>{dataLonga(dia)}</b>: {junta(dias[dia])}{t(' tomam posse.', ' take office.')}</span>)}
          {quando === 'passado' && termo.aviso && <> {campo(termo.aviso, termo.aviso_en)}</>}
        </p>
        <Link to={hoje} preventScrollReset className="inline-flex min-h-11 items-center font-bold text-palco-texto underline underline-offset-3 outline-none focus-visible:ring-3 focus-visible:ring-destaque sm:min-h-0">{t('Voltar para hoje', 'Back to today')}</Link>
      </div>
    </div>
  )
}

/** Só contagem: quantos foram reeleitos e quantos chegam agora. */
export function Contagem2027({ c }: { c: Lado }) {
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

/** No próximo mandato, o que já tomou posse sai do arquivo dos eleitos. */
export const JaTomaram = ({ hoje }: { hoje: string }) => (
  <Aviso>
    <p>{t('Quem foi eleito em 2026 para este cargo já tomou posse: está na página de hoje.', 'Those elected in 2026 for this office have already taken office: they are on today’s page.')}</p>
    <Link to={hoje} className="inline-flex min-h-11 items-center font-bold underline underline-offset-3">{t('Ver quem está no cargo hoje', 'See who is in office today')}</Link>
  </Aviso>
)

/** O que o site consegue ler de uma Assembleia ou Câmara Municipal, e o que falta (com o motivo). */
export function SobreCasa({ i, plural, id }: { i?: InfoCasa; plural: string; id?: string }) {
  if (!i) return null
  const c = i.cobertura ?? {}
  const itens = ([['lista', t(`Quem são os ${plural}`, `Who the ${plural} are`)], ['propostas', t('O que cada um propôs', 'What each one proposed')], ['votacoes', t('Como cada um votou', 'How each one voted')], ['gastos', t('Quanto cada um gastou', 'How much each one spent')]] as const).filter(([k]) => k in c)
  const notas = (idioma.en && i.notas_en?.length ? i.notas_en : i.notas) ?? []
  return (
    <section id={id}>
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
