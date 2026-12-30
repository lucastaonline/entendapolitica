import { cn } from 'cn'
import { Aviso, Carregando, Externo, Falhou, Fonte } from '@/componentes/basico'
import { gastosEmConferencia } from '@/lib/fatos'
import { data, dinheiro, maiuscula, num, partido } from '@/lib/formato'
import { cargo, frase, oficial, t } from '@/lib/idioma'
import { useTrajetoria } from '@/lib/trajetoria'
import type { Perfil } from '@/lib/tipos'

const MESES: [string, string][] = [
  ['janeiro', 'January'], ['fevereiro', 'February'], ['março', 'March'], ['abril', 'April'], ['maio', 'May'], ['junho', 'June'],
  ['julho', 'July'], ['agosto', 'August'], ['setembro', 'September'], ['outubro', 'October'], ['novembro', 'November'], ['dezembro', 'December'],
]
const mes = (n: number) => t(...MESES[n - 1])

export function Gastos({ p, visual }: { p: Perfil; visual?: boolean }) {
  const g = p.gastos!
  const verba = t('É uma verba para as despesas do trabalho. Não é salário.', 'It is an allowance for work expenses. It is not salary.')
  if (gastosEmConferencia(g))
    return (
      <div className="max-w-prose space-y-4">
        <Aviso titulo={t(`Estamos conferindo os gastos de ${g.ano}`, `We are checking the ${g.ano} spending`)}>
          <p>{t('Os números que recebemos não fecham a conta, então não mostramos o valor aqui. Na página oficial, dá para ver cada gasto.', 'The figures we received do not add up, so we do not show the amount here. On the official page, you can see every expense.')}</p>
          <p className="mt-1.5"><Externo href={g.fonte.url} className="font-medium">{t('Ver os gastos na página oficial', 'See the spending on the official page')}</Externo></p>
        </Aviso>
        <p>{verba}</p>
      </div>
    )
  const maior = Math.max(...g.porTipo.map((x) => x.valor), 1)
  const quando = g.meses?.length
    ? t(`de ${mes(g.meses[0])} a ${mes(g.meses.at(-1)!)} de ${g.ano}`, `from ${mes(g.meses[0])} to ${mes(g.meses.at(-1)!)} ${g.ano}`)
    : t(`em ${g.ano}`, `in ${g.ano}`)
  return (
    <div>
      <p className={cn('tabular-nums', visual ? 'text-4xl font-extrabold md:text-5xl' : 'text-3xl font-semibold tracking-tight')}>{dinheiro(g.total)}</p>
      <p>{t('gastos', 'spent')} {quando}</p>
      {g.mandatoTotal != null && <p className="mt-1 text-muted-foreground">{dinheiro(g.mandatoTotal)} {t('desde', 'since')} {data(g.desde)}</p>}
      <p className="mt-3 max-w-prose">{verba} {frase('obs', g.obs, g.obs_en)}</p>
      <ul className={cn('mt-5 max-w-3xl', visual ? 'space-y-4' : 'space-y-3')}>
        {g.porTipo.slice(0, 8).map((x) => (
          <li key={x.tipo}>
            <p className="flex justify-between gap-6">
              <span lang={oficial('gasto', x.tipo) === x.tipo ? 'pt-BR' : undefined}>{oficial('gasto', x.tipo)}</span>
              <span className="font-medium whitespace-nowrap tabular-nums">{dinheiro(x.valor)}</span>
            </p>
            <span aria-hidden="true" className={cn('mt-1 block rounded-full bg-secondary', visual ? 'h-4' : 'h-2')}>
              <span className={cn('block h-full rounded-full', visual ? 'bg-assento-2' : 'bg-primary')} style={{ width: `${Math.max(0, (100 * x.valor) / maior)}%` }} />
            </span>
          </li>
        ))}
      </ul>
      <Fonte de={g.fonte} atualizado={p.atualizado} className="mt-5 block" />
    </div>
  )
}

/** Eleições em que a pessoa concorreu e cargos que ocupou. */
export function Historico({ id, genero, anteriores, visual }: { id: string; genero?: string; anteriores?: Perfil['mandatosAnteriores']; visual?: boolean }) {
  const { passos, erro } = useTrajetoria(id, genero)
  if (erro) return <Falhou erro={erro} />
  if (!passos) return <Carregando linhas={4} />
  if (!passos.length)
    return anteriores?.length ? (
      <ul className="divide-y">
        {anteriores.map((m) => (
          <li key={m.cargo + m.inicio} className="py-2.5">
            <span className="font-medium">{maiuscula(cargo(m.cargo))}</span> <span className="text-muted-foreground">{data(m.inicio)} – {data(m.fim)}</span>
          </li>
        ))}
      </ul>
    ) : (
      <p className="text-muted-foreground">{t('Ainda não temos o histórico de eleições desta pessoa.', 'We do not have this person’s election history yet.')}</p>
    )
  return (
    <ol className={visual ? 'ml-2 space-y-6 border-l-4 border-assento pl-7' : 'divide-y'}>
      {passos.map((x) => (
        <li key={x.chave} className={cn('relative', !visual && 'grid grid-cols-[3.5rem_1fr] gap-4 py-3')}>
          {visual && <span aria-hidden="true" className={cn('absolute top-1 -left-[2.5rem] size-5 rounded-full border-4 border-background', x.eleito ? 'bg-destaque ring-2 ring-foreground/70' : 'bg-assento')} />}
          <p className={cn('tabular-nums text-muted-foreground', visual && 'text-sm font-bold')}>{x.ano || ''}</p>
          <div>
            <p className={visual ? 'text-xl leading-snug font-extrabold' : 'font-medium'}>
              {x.cargo}
              {x.lugar && <span className="font-normal text-muted-foreground"> · <span lang="pt-BR">{x.lugar}</span></span>}
            </p>
            <p>
              {x.resultado}
              <span className="text-muted-foreground">
                {x.votos != null && <> · {num(x.votos)} {x.votos === 1 ? t('voto', 'vote') : t('votos', 'votes')}</>}
                {x.partido && <> · {partido(x.partido)}</>}
              </span>
            </p>
            {x.texto && <p className="text-sm">{x.texto}</p>}
            <Fonte de={x.fontes} className="block" />
          </div>
        </li>
      ))}
    </ol>
  )
}

export function Comissoes({ p }: { p: Perfil }) {
  if (!p.comissoes?.length) return null
  return (
    <div>
      <p className="mb-2 max-w-prose text-muted-foreground">{t('Comissões são grupos menores que estudam as propostas de um assunto antes da votação de todos.', 'Committees are smaller groups that study proposals on a subject before everyone votes.')}</p>
      <ul className="divide-y">
        {p.comissoes.map((c, i) => (
          <li key={i} className="grid grid-cols-[1fr_auto] gap-4 py-2.5">
            <span lang="pt-BR">{c.nome ?? c.sigla}</span>
            <span className="text-muted-foreground">{oficial('papel', c.papel)}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}
