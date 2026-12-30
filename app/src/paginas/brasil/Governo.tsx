import { useState } from 'react'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Carregando,  Fonte,  LinkPessoa, Mais } from '@/componentes/basico'
import { useDados } from '@/lib/dados'
import { dataLonga, norm, partido } from '@/lib/formato'
import { listaFontes, type Brasil } from '@/lib/gente'
import { campo, t } from '@/lib/idioma'
import type { Gente, Ministerio, Ministros } from '@/lib/tipos'
import { periodo } from './Brasil'

export const depois = (p: Gente, d: Brasil) => (p.desde ? t(`no cargo desde ${dataLonga(p.desde)}`, `in office since ${dataLonga(p.desde)}`) : p.nota || periodo(d))

export function useMinisterios() {
  const { dado, erro } = useDados<Ministros>('manual/ministros.json')
  const [q, setQ] = useState('')
  const l = dado?.ministerios.filter((m) => norm(`${m.ministerio} ${m.ministerio_en ?? ''} ${m.nome ?? ''}`).includes(norm(q.trim())))
  return { l, erro, q, setQ, total: dado?.ministerios.length, atualizado: dado?.atualizado, deQuando: dado?.mandatoInicio }
}
export const comoGente = (m: Ministerio): Gente => ({ id: m.id, nome: m.nome || t('Cargo vago', 'Vacant'), partido: m.partido })
export const buscaMin = () => t('Ministério ou nome', 'Ministry or name')

/** Cada ministério numa linha: quem comanda, partido e desde quando. */
export function TabelaMinisterios({ l, q, atualizado }: { l?: Ministerio[]; q: string; atualizado?: string }) {
  const [n, setN] = useState(12)
  return (
    <>
      {!l ? <Carregando /> : (
        <Table aria-label={t('Ministros', 'Ministers')}>
          <TableHeader className="max-sm:sr-only">
            <TableRow><TableHead>{t('Ministério', 'Ministry')}</TableHead><TableHead>{t('Quem comanda', 'Who heads it')}</TableHead><TableHead className="max-sm:hidden">{t('Partido', 'Party')}</TableHead><TableHead className="max-sm:hidden">{t('Desde', 'Since')}</TableHead></TableRow>
          </TableHeader>
          <TableBody>
            {l.slice(0, q ? 99 : n).map((m) => (
              <TableRow key={m.id} className="relative max-sm:grid max-sm:py-2">
                <TableCell className="text-[0.9375rem] whitespace-normal max-sm:order-2 max-sm:py-0 max-sm:text-sm max-sm:text-muted-foreground">{campo(m.ministerio, m.ministerio_en)}</TableCell>
                <TableCell className="py-3 whitespace-normal max-sm:py-0"><LinkPessoa p={comoGente(m)} className="linha-inteira text-[0.9375rem] font-medium" /></TableCell>
                <TableCell className="max-sm:hidden">{m.partido ? partido(m.partido) : <span className="text-muted-foreground">{t('sem partido informado', 'no party on record')}</span>}</TableCell>
                <TableCell className="text-muted-foreground max-sm:hidden">{dataLonga(m.desde)}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}
      {l && !q && <div className="mt-4"><Mais resta={l.length - n} passo={99} mais={() => setN(99)} /></div>}
      {l && <Fonte de={l.flatMap((m) => listaFontes(m.fonte)).slice(0, 12)} atualizado={atualizado} className="mt-4 block" />}
    </>
  )
}
