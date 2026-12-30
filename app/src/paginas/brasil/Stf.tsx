import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Externo, Fonte, Foto, LinkPessoa } from '@/componentes/basico'
import { data, dataLonga, num } from '@/lib/formato'
import { listaFontes } from '@/lib/gente'
import { t } from '@/lib/idioma'
import type { MinistroStf, Stf, Vaga } from '@/lib/tipos'

export const papel = (m: MinistroStf, d: Stf) =>
  m.id === d.presidencia.presidente ? t('Presidente do STF', 'President of the STF')
    : m.id === d.presidencia.vice ? t('Vice-presidente do STF', 'Vice President of the STF')
      : m.decano ? t(m.genero === 'F' ? 'Decana: há mais tempo no STF' : 'Decano: há mais tempo no STF', 'Dean: longest-serving') : ''
export const posse = (m: MinistroStf) => (typeof m.posse === 'string' ? m.posse : m.posse?.data) ?? ''

type Placar = { sim?: number; nao?: number; abstencao?: number | null }
/** "34 Sim, 42 Não e 1 Abstenção" */
export const placar = (p: Placar) => {
  const l = [[p.sim, t('Sim', 'Yes')], [p.nao, t('Não', 'No')], [p.abstencao || undefined, t('Abstenção', p.abstencao === 1 ? 'Abstention' : 'Abstentions')]].filter((x) => x[0] != null).map(([n, x]) => `${num(n as number)} ${x}`)
  return l.length < 2 ? l.join('') : l.slice(0, -1).join(', ') + t(' e ', ' and ') + l.at(-1)
}
export function CadeiraVazia({ v, d, semTitulo }: { v: Vaga; d: Stf; semTitulo?: boolean }) {
  const morreu = v.motivo === 'falecimento'
  return (
    <>
      {!semTitulo && <p className="font-medium">{t('Cadeira vazia', 'Empty seat')}</p>}
      <div className="space-y-1.5 text-[0.9375rem]">
        <p>{t(`Era de ${v.de}, que ${morreu ? 'morreu' : 'se aposentou'} em ${dataLonga(v.desde)}.`, `It belonged to ${v.de}, who ${morreu ? 'died' : 'retired'} on ${dataLonga(v.desde)}.`)}</p>
        {v.indicacoes.map((i) => {
          const p = i.plenario
          return (
            <p key={i.materia ?? i.nome}>
              {!p ? t(`A Presidência da República indicou ${i.nome}.`, `The President nominated ${i.nome}.`) + (i.tramitando && i.chegou ? t(` A indicação chegou ao Senado em ${dataLonga(i.chegou)} e está em análise.`, ` The nomination reached the Senate on ${dataLonga(i.chegou)} and is under review.`) : '')
                : p.resultado === 'rejeitada' ? t(`A Presidência da República indicou ${i.nome}. Em ${dataLonga(p.data)}, o Senado rejeitou a indicação: ${placar(p)}.`, `The President nominated ${i.nome}. On ${dataLonga(p.data)}, the Senate rejected the nomination: ${placar(p)}.`)
                  : t(`O Senado aprovou a indicação de ${i.nome} em ${dataLonga(p.data)} (${placar(p)}). Falta a posse.`, `The Senate approved the nomination of ${i.nome} on ${dataLonga(p.data)} (${placar(p)}). The swearing-in has not happened.`)}
              {i.url && <> <Externo href={i.url}>{t(`${i.materia ?? 'Indicação'} no Senado`, `${i.materia ?? 'Nomination'} at the Senate`)}</Externo></>}
            </p>
          )
        })}
        {!v.pendente && <p>{t(`Até ${data(d.conferido)}, o Senado não tinha outra indicação para esta vaga.`, `As of ${data(d.conferido)}, the Senate had no other nomination for this seat.`)}</p>}
      </div>
      <Fonte de={[...listaFontes(v.fontes), ...v.indicacoes.flatMap((i) => listaFontes(i.fontes))]} />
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
