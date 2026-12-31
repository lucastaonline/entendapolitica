import { Aviso, comAspas, Externo, Fonte } from '@/componentes/basico'
import { Dobra, SaberMais } from '@/componentes/Dobra'
import { gastosEmConferencia } from '@/lib/fatos'
import { dinheiro } from '@/lib/formato'
import { listaFontes } from '@/lib/gente'
import { campo, frase, idioma, oficial, t } from '@/lib/idioma'
import type { Perfil } from '@/lib/tipos'

const MESES: [string, string][] = [
  ['janeiro', 'January'], ['fevereiro', 'February'], ['março', 'March'], ['abril', 'April'], ['maio', 'May'], ['junho', 'June'],
  ['julho', 'July'], ['agosto', 'August'], ['setembro', 'September'], ['outubro', 'October'], ['novembro', 'November'], ['dezembro', 'December'],
]
/** Os meses vêm como "2026-09"; nos arquivos mais antigos, só o número. */
const mes = (m: string | number) => t(...(MESES[Number(String(m).split('-').at(-1)) - 1] ?? ['', '']))
export const mesAno = (d?: string) => (d ? t(`${mes(d.slice(0, 7))} de ${d.slice(0, 4)}`, `${mes(d.slice(0, 7))} ${d.slice(0, 4)}`) : '')

export function Gastos({ p }: { p: Perfil }) {
  const g = p.gastos!
  const local = p.tipo === 'dest' || p.tipo === 'ver'
  const quem = { ver: ['vereador', 'city councilor'], dest: p.uf === 'DF' ? ['deputado distrital', 'district deputy'] : ['deputado estadual', 'state deputy'], sen: ['senador', 'senator'] }[p.tipo as string] ?? ['deputado', 'deputy']
  const verba = local
    ? t(`Além do salário, cada ${quem[0]} pode usar uma verba para pagar despesas do trabalho, como escritório, combustível e divulgação. Não é salário. Cada Casa tem as suas regras e os seus limites.`, `Besides the salary, each ${quem[1]} can use an allowance to pay for work expenses, such as offices, fuel and publicity. It is not a salary. Each legislature has its own rules and limits.`)
    : t(`Todo ${quem[0]} tem uma verba por mês para pagar despesas do trabalho, como passagens, escritório, combustível e divulgação. Não é salário. O limite muda de estado para estado.`, `Every ${quem[1]} has a monthly allowance (the cota) to pay for work expenses, such as flights, offices, fuel and publicity. It is not a salary. The limit is different for each state.`)
  const oficial1 = listaFontes(g.fonte)[0]
  if (gastosEmConferencia(g))
    return (
      <div className="max-w-prose space-y-4">
        <Aviso titulo={t(`Estamos conferindo os gastos de ${g.ano}`, `We are checking the ${g.ano} spending`)}>
          <p>{t('Os números que recebemos não fecham a conta, então não mostramos o valor aqui. Na página oficial, dá para ver cada gasto.', 'The figures we received do not add up, so we do not show the amount here. On the official page, you can see every expense.')}</p>
          {oficial1 && <p className="mt-1.5"><Externo href={oficial1.url} className="font-medium">{t('Ver os gastos na página oficial', 'See the spending on the official page')}</Externo></p>}
        </Aviso>
        <p>{verba}</p>
      </div>
    )
  const tipos = g.porTipo ?? []
  const maior = Math.max(...tipos.map((x) => x.valor), 1)
  const ms = g.meses ?? []
  const quando = ms.length > 1
    ? t(`de ${mes(ms[0])} a ${mes(ms.at(-1)!)} de ${g.ano}`, `from ${mes(ms[0])} to ${mes(ms.at(-1)!)} ${g.ano}`)
    : ms.length ? t(`em ${mes(ms[0])} de ${g.ano}`, `in ${mes(ms[0])} ${g.ano}`) : t(`em ${g.ano}`, `in ${g.ano}`)
  const nome = campo(g.nome, g.nome_en)
  return (
    <div>
      <p className="text-4xl leading-tight font-extrabold tracking-tight tabular-nums md:text-5xl">{dinheiro(g.total)}</p>
      <p className="text-lg font-semibold">{t('gastos', 'spent')} {quando}</p>
      <p className="mt-2 max-w-prose text-base">
        {local
          ? t('Esse dinheiro paga despesas do trabalho, como escritório, combustível e divulgação. Não é salário.', 'This money pays for work expenses, such as offices, fuel and publicity. It is not a salary.')
          : t('Esse dinheiro paga despesas do trabalho, como passagens, escritório e divulgação. Não é salário.', 'This money pays for work expenses, such as flights, offices and publicity. It is not a salary.')}{' '}
        {t('Gastar mais ou menos não quer dizer, sozinho, trabalhar mais ou menos.', 'Spending more or less does not, on its own, mean working more or less.')}
      </p>
      {g.mandatoTotal != null && <p className="mt-2 text-muted-foreground">{t('Ao todo:', 'In total:')} {dinheiro(g.mandatoTotal)} {t('desde', 'since')} {mesAno(g.desde ?? '2023-02')}</p>}
      {!!tipos.length && <h3 className="mt-7 text-lg font-extrabold">{t('No que foi gasto', 'What it was spent on')}</h3>}
      {tipos.length ? (
        <ul className="mt-2 max-w-3xl space-y-3 text-base">
          {tipos.map((x) => (
            <li key={x.tipo}>
              <p className="flex flex-wrap justify-between gap-x-6">
                <span className="min-w-0 flex-[1_1_9rem]" lang={idioma.en && oficial('gasto', x.tipo) === x.tipo ? 'pt-BR' : undefined}>{oficial('gasto', x.tipo)}</span>
                <span className="font-medium whitespace-nowrap tabular-nums">{dinheiro(x.valor)}</span>
              </p>
              <span aria-hidden="true" className="mt-1 block h-2 rounded-full bg-secondary">
                <span className="block h-full rounded-full bg-primary" style={{ width: `${Math.max(0, (100 * x.valor) / maior)}%` }} />
              </span>
            </li>
          ))}
        </ul>
      ) : <p className="mt-4">{t('A Casa não separa estes gastos por tipo: aqui aparecem só os totais.', 'The legislature does not break this spending down by type: only the totals are shown here.')}</p>}
      <Fonte de={g.fonte} atualizado={p.atualizado} className="mt-5 block" />
      <SaberMais>
        <Dobra titulo={t('Que dinheiro é esse?', 'What is this money?')} dica={t('Quem pode usar, qual é o limite e o que entra nesta conta.', 'Who can use it, what the limit is and what is counted here.')}>
          <div className="max-w-prose space-y-3">
            <p>{verba}</p>
            {nome && <p><b>{t('O que entra aqui:', 'What is counted here:')}</b> <span lang={idioma.en && !g.nome_en ? 'pt-BR' : undefined}>{nome}</span></p>}
            {p.tipo === 'sen' ? (
              // o aviso que vem nos dados cita um nome interno e só existe em português
              <p>{comAspas(t(
                `O nome oficial é “Cota para o exercício da atividade parlamentar” (CEAPS). O Senado devolve o dinheiro que a pessoa gastou no trabalho. A soma de todo o período começa em ${mesAno(g.desde ?? '2023-02')}, do mesmo jeito para todos.`,
                `The official name is “Cota para o exercício da atividade parlamentar” (CEAPS). The Senate pays back the money the person spent on the job. The all-time total starts in ${mesAno(g.desde ?? '2023-02')}, the same way for everyone.`,
              ))}</p>
            ) : g.obs && <p>{frase('obs', g.obs, g.obs_en)}</p>}
          </div>
        </Dobra>
      </SaberMais>
    </div>
  )
}

export function Comissoes({ p }: { p: Perfil }) {
  if (!p.comissoes?.length) return null
  return (
    <div>
      <p className="mb-2 max-w-prose text-muted-foreground">{t('Comissões são grupos menores que estudam as propostas de um assunto antes da votação de todos.', 'Committees are smaller groups that study proposals on a subject before everyone votes. Committee names are official names in Portuguese.')}</p>
      <ul className="divide-y">
        {p.comissoes.map((c, i) => (
          <li key={i} className="grid grid-cols-[1fr_auto] gap-4 py-2.5">
            <span lang="pt-BR">{c.nome ?? c.sigla}{c.nome && c.sigla && c.sigla !== c.nome && <span className="text-muted-foreground"> ({c.sigla})</span>}</span>
            <span className="text-muted-foreground">{oficial('papel', c.papel)}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}
