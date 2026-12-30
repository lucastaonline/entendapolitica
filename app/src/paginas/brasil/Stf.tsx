import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Fonte, Foto, LinkPessoa } from '@/componentes/basico'
import { data, dataLonga, num } from '@/lib/formato'
import { listaFontes } from '@/lib/gente'
import { t } from '@/lib/idioma'
import type { MinistroStf, Stf, Vaga } from '@/lib/tipos'

export const papel = (m: MinistroStf, d: Stf) =>
  m.id === d.presidencia.presidente ? t('Presidente do STF', 'Chief Justice') : m.id === d.presidencia.vice ? t('Vice-presidente do STF', 'Deputy Chief Justice') : ''
export const posse = (m: MinistroStf) => (typeof m.posse === 'string' ? m.posse : m.posse?.data) ?? ''

export function CadeiraVazia({ v, d }: { v: Vaga; d: Stf }) {
  const i = v.indicacoes[0]
  return (
    <>
      <p className="font-medium">{t(`Cadeira vazia: era de ${v.de}`, `Vacant seat: it was ${v.de}’s`)}</p>
      <p className="text-sm text-muted-foreground">
        {v.motivo === 'aposentadoria' ? t(`Ele se aposentou em ${dataLonga(v.desde)}.`, `He retired on ${dataLonga(v.desde)}.`) : dataLonga(v.desde)}{' '}
        {i?.plenario && t(
          `A Presidência da República indicou ${i.nome}. Em ${dataLonga(i.plenario.data)}, o Senado ${i.plenario.resultado === 'rejeitada' ? 'rejeitou' : 'votou'} a indicação: ${num(i.plenario.sim)} Sim e ${num(i.plenario.nao)} Não.`,
          `The Presidency nominated ${i.nome}. On ${dataLonga(i.plenario.data)}, the Senate ${i.plenario.resultado === 'rejeitada' ? 'rejected' : 'voted on'} the nomination: ${num(i.plenario.sim)} Yes and ${num(i.plenario.nao)} No.`,
        )}{' '}
        {!v.pendente && t(`Até ${data(d.conferido)}, o Senado não tinha outra indicação para esta vaga.`, `As of ${data(d.conferido)}, the Senate had no other nomination for this seat.`)}
      </p>
      <Fonte de={[...listaFontes(v.fontes), ...listaFontes(i?.fontes)]} />
    </>
  )
}

export function TabelaStf({ d }: { d: Stf }) {
  return (
      <Table aria-label={t('Ministros do STF', 'Supreme Court Justices')}>
        <TableHeader className="max-sm:sr-only">
          <TableRow><TableHead>{t('Ministro', 'Justice')}</TableHead><TableHead className="max-sm:hidden">{t('Indicado por', 'Nominated by')}</TableHead><TableHead className="max-sm:hidden">{t('Desde', 'Since')}</TableHead><TableHead className="max-sm:hidden">{t('Pode ficar até', 'May stay until')}</TableHead></TableRow>
        </TableHeader>
        <TableBody>
          {d.ministros.map((m) => (
            <TableRow key={m.id} className="relative">
              <TableCell className="whitespace-normal">
                <div className="flex items-center gap-3">
                  <Foto p={m} className="size-11 rounded-full" />
                  <div>
                    <LinkPessoa p={m} className="linha-inteira text-[0.9375rem] font-medium" />
                    {papel(m, d) && <p className="text-muted-foreground">{papel(m, d)}</p>}
                    <p className="text-muted-foreground sm:hidden">{t('Indicado por', 'Nominated by')} {m.indicacao?.presidente}, {posse(m).slice(0, 4)}</p>
                  </div>
                </div>
              </TableCell>
              <TableCell className="max-sm:hidden" lang="pt-BR">{m.indicacao?.presidente}</TableCell>
              <TableCell className="text-muted-foreground max-sm:hidden">{dataLonga(posse(m))}</TableCell>
              <TableCell className="text-muted-foreground max-sm:hidden">{dataLonga(m.aposentadoria?.data)}</TableCell>
            </TableRow>
          ))}
          {d.vagas.map((v) => (
            <TableRow key={v.de}>
              <TableCell colSpan={4} className="whitespace-normal">
                <div className="flex items-start gap-3"><span aria-hidden="true" className="size-11 shrink-0 rounded-full border-2 border-dashed border-input" /><div className="max-w-3xl"><CadeiraVazia v={v} d={d} /></div></div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
  )
}
