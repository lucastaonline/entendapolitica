import { cn } from 'cn'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Carregando, Falhou, Fonte, Foto, LinkPessoa } from '@/componentes/basico'
import { Cena3d } from '@/componentes/Cena3d'
import { Hemiciclo } from '@/componentes/Hemiciclo'
import { Folha, h2de3, Palco } from '@/componentes/Palco'
import { useDados } from '@/lib/dados'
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
const oque = () => t('O Supremo Tribunal Federal tem 11 cadeiras. O presidente do Brasil indica, o Senado aprova, e a pessoa pode ficar até os 75 anos.', 'The Supreme Court has 11 seats. Brazil’s president nominates, the Senate approves, and the person may stay until age 75.')
function vazias(d: Stf) {
  const v = d.vagas.length
  const n = d.ministros.length + v
  return t(`${n} cadeiras, ${v ? num(v) + (v > 1 ? ' vazias' : ' vazia') : 'nenhuma vazia'}`, `${n} seats, ${v || 'none'} vacant`)
}
const conferido = (d: Stf) => <Fonte de={d.fontes} atualizado={d.conferido} className="mt-5 block" />

export function Stf1() {
  const { dado: d, erro } = useDados<Stf>('stf.json')
  if (erro) return <Falhou erro={erro} />
  if (!d) return <Carregando linhas={10} />
  return (
    <>
      <p className="mb-3 max-w-2xl text-muted-foreground">{oque()}</p>
      <TabelaStf d={d} />
      {conferido(d)}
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

export function Stf2() {
  const { dado: d, erro } = useDados<Stf>('stf.json')
  if (erro) return <div className="p-6"><Falhou erro={erro} /></div>
  return (
    <>
      <Palco className="pt-1 pb-8">
        {!d ? <div className="aspect-[1.9]" /> : (
          <Hemiciclo
            className="mx-auto max-w-[min(54rem,calc((100dvh-14rem)*1.9))] min-w-[min(100%,34rem)]"
            pessoas={d.ministros} vagas={d.vagas.length} rostos linhas={1} mostraUf={false}
            rotulo={t('Ministros do STF', 'Supreme Court Justices')}
            centro={<div className="w-full"><Cena3d nome="tribunal" escala={0.72} className="mx-auto h-24 w-full max-sm:scale-[0.55] sm:h-40" /><p className="text-lg font-extrabold">{vazias(d)}</p></div>}
          />
        )}
      </Palco>
      <div className="mx-auto max-w-6xl px-4 pt-6 md:px-6">
        <h2 className="text-2xl font-extrabold">{t('Ministros do STF', 'Supreme Court Justices')}</h2>
        <p className="mt-0.5 mb-5 max-w-2xl text-muted-foreground">{oque()}</p>
        {d && (
          <>
            <ul className="grid grid-cols-2 gap-x-4 gap-y-7 sm:grid-cols-3 lg:grid-cols-5">
              {d.ministros.map((m) => (
                <li key={m.id} className="group relative">
                  <Foto p={m} className="aspect-[5/6] w-full rounded-2xl transition-[scale] duration-200 group-hover:scale-[1.03]" />
                  <LinkPessoa p={m} className="linha-inteira mt-2 block text-lg leading-tight font-extrabold" />
                  {papel(m, d) && <p className="font-bold">{papel(m, d)}</p>}
                  <p className="text-sm text-muted-foreground">{t('Indicado por', 'Nominated by')} <span lang="pt-BR">{m.indicacao?.presidente}</span></p>
                  <p className="text-sm text-muted-foreground">{t('Pode ficar até', 'May stay until')} {m.aposentadoria?.data.slice(0, 4)}</p>
                </li>
              ))}
            </ul>
            {d.vagas.map((v) => <div key={v.de} className={cn('mt-8 max-w-3xl rounded-2xl border-2 border-dashed border-input p-5')}><CadeiraVazia v={v} d={d} /></div>)}
            {conferido(d)}
          </>
        )}
      </div>
    </>
  )
}

/** Layout 3: os 11 lugares com rosto, o tribunal abrindo a fila; as datas de cada um ficam na tabela. */
export function Stf3() {
  const { dado: d, erro } = useDados<Stf>('stf.json')
  if (erro) return <Folha><Falhou erro={erro} /></Folha>
  const rosto = 'aspect-square w-full rounded-xl md:aspect-[6/5]'
  return (
    <>
      <Palco className="pt-4 pb-5">
        <h2 className="sr-only">{t('Ministros do STF', 'Supreme Court Justices')}</h2>
        <ul className="grid min-h-96 grid-cols-4 gap-x-2.5 gap-y-3 text-center md:grid-cols-6 md:gap-x-4 md:gap-y-4">
          {d && (
            <>
              <li className="grid content-center">
                <Cena3d nome="tribunal" escala={0.42} className="h-16 w-full max-md:scale-[0.8] md:h-24 md:scale-125" />
                <p className="mt-1 text-xs leading-tight font-bold md:mt-3 md:text-base">{vazias(d)}</p>
              </li>
              {d.ministros.map((m) => (
                <li key={m.id} className="group relative">
                  <Foto p={m} className={cn(rosto, 'bg-palco-2 text-palco-texto transition-[scale] duration-200 group-hover:scale-[1.03]')} />
                  <LinkPessoa p={m} className="linha-inteira mt-1.5 block text-[0.8125rem] leading-tight font-bold focus-visible:ring-destaque md:text-base" />
                  {papel(m, d) && <p className="text-xs leading-tight text-palco-suave md:text-sm">{papel(m, d)}</p>}
                </li>
              ))}
              {d.vagas.map((v) => (
                <li key={v.de}>
                  <span aria-hidden="true" className={cn(rosto, 'grid place-items-center border-2 border-dashed border-palco-suave/60')} />
                  <p className="mt-1.5 text-[0.8125rem] leading-tight font-bold md:text-base">{t('Cadeira vazia', 'Vacant seat')}</p>
                </li>
              ))}
            </>
          )}
        </ul>
      </Palco>
      <Folha>
        <p aria-hidden="true" className={h2de3}>{t('Quem indicou e até quando pode ficar', 'Who nominated them and how long they may stay')}</p>
        <p className="mt-0.5 mb-3 max-w-3xl text-muted-foreground">{oque()}</p>
        {d ? <><TabelaStf d={d} />{conferido(d)}</> : <Carregando linhas={10} />}
      </Folha>
    </>
  )
}
