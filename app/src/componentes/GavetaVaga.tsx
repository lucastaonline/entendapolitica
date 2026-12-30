import { Iso } from '@/diagramas/pecas'
import { cadeira } from '@/diagramas/modelosPoderes'
import { SheetTitle } from '@/components/ui/sheet'
import { useDados } from '@/lib/dados'
import { t } from '@/lib/idioma'
import type { Stf } from '@/lib/tipos'
import { CadeiraVazia } from '@/paginas/brasil/Stf'
import { Carregando, Falhou, Elo } from './basico'

/** ?ver=stf:vaga-N: a cadeira do STF que está sem ninguém. */
export default function GavetaVaga({ n }: { n: number }) {
  const { dado: d, erro } = useDados<Stf>('stf.json')
  const v = d?.vagas[n]
  return (
    <>
      <div className="flex items-end gap-4 bg-palco py-6 pr-15 pl-6 text-palco-texto">
        <Iso svg={() => cadeira()} caixa="-20 -14 40 46" className="w-20 shrink-0" />
        <SheetTitle className="text-2xl font-extrabold text-palco-texto">{t('Cadeira vazia no STF', 'Empty seat at the STF')}</SheetTitle>
      </div>
      <div className="space-y-4 px-6 pt-5 pb-10">
        {erro ? <Falhou erro={erro} /> : !d ? <Carregando /> : v ? <CadeiraVazia v={v} d={d} semTitulo /> : <p>{t('Esta cadeira já tem alguém: não há mais essa vaga no STF.', 'This seat is taken: this vacancy no longer exists at the STF.')}</p>}
        <p><Elo para="/brasil.html#judiciario">{t('Ver todas as cadeiras do STF', 'See all STF seats')}</Elo></p>
      </div>
    </>
  )
}
