import { useState } from 'react'
import { cn } from 'cn'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { nomeUf, num, partido } from '@/lib/formato'
import { t } from '@/lib/idioma'
import type { Gente } from '@/lib/tipos'
import { CampoTexto, Contagem, EscolhaPartido, EscolhaUf, type Filtro } from './Filtro'
import { Foto, LinkPessoa, Mais, Selo2026 } from './basico'

/** Pessoas em tabela. No celular, partido e estado descem para baixo do nome. */
export function TabelaPessoas({ f, titulo, buscaRotulo, passo = 40, coluna }: {
  f: Filtro; titulo: string; buscaRotulo: string; passo?: number
  coluna?: { nome: string; valor(p: Gente): React.ReactNode }
}) {
  const [n, setN] = useState(passo)
  const lista = f.achadas.slice(0, n)
  const temUf = f.ufs.length > 1
  const conta = (g: string) => f.todas.filter((x) => x.genero === g).length
  const [mulheres, homens] = [conta('F'), conta('M')]
  const tem2026 = f.todas.some((x) => x.eleicao2026)
  return (
    <div className="grid items-start gap-x-12 lg:grid-cols-[minmax(0,1fr)_15rem]">
      <div className="min-w-0">
        <div className="grid grid-cols-2 gap-2 sm:flex">
          <CampoTexto className="col-span-2 sm:max-w-72" valor={f.q} muda={f.setQ} rotulo={buscaRotulo} />
          <EscolhaPartido f={f} className={cn('w-full sm:w-auto lg:hidden', !temUf && 'col-span-2')} />
          <EscolhaUf f={f} className="w-full sm:w-auto" />
        </div>
        <Contagem f={f} className="mt-1" />
        {f.achadas.length === 0 ? (
          <p className="border-t py-8 text-muted-foreground">{t('Ninguém com esses filtros.', 'No one matches these filters.')}</p>
        ) : (
          <Table aria-label={titulo}>
            <TableHeader className="max-sm:sr-only">
              <TableRow>
                <TableHead>{t('Nome', 'Name')}</TableHead>
                <TableHead className="max-sm:hidden">{t('Partido', 'Party')}</TableHead>
                {temUf && <TableHead className="max-sm:hidden">{t('Estado', 'State')}</TableHead>}
                {coluna && <TableHead className="max-sm:hidden">{coluna.nome}</TableHead>}
                {tem2026 && <TableHead className="max-sm:hidden">{t('Eleições de 2026', '2026 elections')}</TableHead>}
              </TableRow>
            </TableHeader>
            <TableBody>
              {lista.map((p, i) => (
                <TableRow key={p.id ?? p.nome + i} className="relative">
                  <TableCell className="py-2 whitespace-normal">
                    <div className="flex items-center gap-3">
                      <Foto p={p} className="size-11 rounded-full" />
                      <div className="min-w-0">
                        <LinkPessoa p={p} className={cn('text-[0.9375rem] font-medium', p.id && 'linha-inteira')} />
                        <p className="text-muted-foreground sm:hidden">{[partido(p.partido), temUf && nomeUf(p.uf)].filter(Boolean).join(' · ')}</p>
                        {p.nota && <p className="text-muted-foreground">{p.nota}</p>}
                        <Selo2026 p={p} className="mt-1 sm:hidden" />
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="max-sm:hidden">{partido(p.partido)}</TableCell>
                  {temUf && <TableCell className="max-sm:hidden">{nomeUf(p.uf)}</TableCell>}
                  {coluna && <TableCell className="max-sm:hidden">{coluna.valor(p)}</TableCell>}
                  {tem2026 && <TableCell className="text-muted-foreground max-sm:hidden"><Selo2026 p={p} /></TableCell>}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
        <div className="mt-4"><Mais resta={f.achadas.length - n} passo={passo} mais={() => setN(n + passo)} todos={() => setN(1e4)} /></div>
        {mulheres + homens > 0 && <p className="mt-3 text-[0.9375rem]">{t(`Nesta lista há ${num(mulheres)} ${mulheres === 1 ? 'mulher' : 'mulheres'} e ${num(homens)} ${homens === 1 ? 'homem' : 'homens'}.`, `This list has ${num(mulheres)} ${mulheres === 1 ? 'woman' : 'women'} and ${num(homens)} ${homens === 1 ? 'man' : 'men'}.`)}</p>}
      </div>
      <Partidos f={f} />
    </div>
  )
}

/** Quantas cadeiras tem cada partido, em ordem alfabética. Clicar mostra as pessoas dele. */
function Partidos({ f }: { f: Filtro }) {
  const maior = Math.max(...f.partidos.map((x) => x.n), 1)
  return (
    <section aria-labelledby="partidos" className="sticky top-4 max-h-[calc(100dvh-6rem)] overflow-y-auto max-lg:hidden">
      <h2 id="partidos" className="mb-2 h-10 content-center text-sm font-medium">{t('Partidos', 'Parties')} <span className="font-normal text-muted-foreground">{t('de A a Z', 'A to Z')}</span></h2>
      <ul>
        {f.partidos.map((x) => {
          const on = f.partido === x.partido
          return (
            <li key={x.partido}>
              <button
                type="button"
                aria-pressed={on}
                onClick={() => f.escolhe({ partido: on ? '' : x.partido })}
                className={cn('grid w-full grid-cols-[1fr_auto] gap-x-2 rounded-md px-2 py-1 text-left text-[0.8125rem] outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-inset focus-visible:ring-ring/50', on && 'bg-secondary font-medium')}
              >
                <span className="truncate">{partido(x.partido)}</span>
                <span className="tabular-nums text-muted-foreground">{num(x.n)}</span>
                <span aria-hidden="true" className="col-span-2 mt-0.5 h-[3px] rounded-full bg-secondary">
                  <span className={cn('block h-full rounded-full', on ? 'bg-destaque' : f.partido ? 'bg-assento-2' : 'bg-primary')} style={{ width: `${(100 * x.n) / maior}%` }} />
                </span>
              </button>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
