import { ArrowRight } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Cena3d } from '@/componentes/Cena3d'
import { Folha, h2de3, Palco } from '@/componentes/Palco'
import { ListaVotacoes } from '@/componentes/ListaVotacoes'
import { Barra, LinkVotacao, useRecentes } from '@/componentes/Votacoes'
import { useDados } from '@/lib/dados'
import { corta, dataLonga, num } from '@/lib/formato'
import { t } from '@/lib/idioma'
import type { Votacao } from '@/lib/tipos'
import { casaNome, resultado } from '@/lib/votos'

export const Votos1 = () => (
  <>
    <h2 className="sr-only">{t('Votações mais novas', 'Latest votes')}</h2>
    <ListaVotacoes passo={8} />
  </>
)

export function Votos2() {
  const { lista } = useRecentes()
  const v = lista?.[0]
  const { dado } = useDados<Votacao>(v && `votacoes/${v.casa}/${v.chave.split(':').pop()}.json`)
  return (
    <>
      <Palco className="pt-2">
        <div className="grid min-h-72 items-center gap-6 md:grid-cols-[20rem_1fr] md:gap-10">
          <Cena3d nome="urna" opcoes={{ peq: true }} escala={1.05} className="h-64 max-md:hidden" />
          {v && (
            <div>
              <p className="font-bold text-destaque">{t('A mais nova', 'The latest')}</p>
              <h2 className="mt-1 text-3xl font-extrabold">{v.proposta}: {resultado(v.resultado, v.descricao).txt.toLowerCase()}</h2>
              <p lang="pt-BR" className="mt-2 max-w-2xl text-lg leading-snug">{corta(dado?.proposta?.ementa || v.descricao, 180)}</p>
              <p className="mt-4 flex max-w-xl justify-between text-xl font-extrabold tabular-nums"><span>{num(v.placar.Sim ?? 0)} {t('Sim', 'Yes')}</span><span>{num(v.placar.Não ?? 0)} {t('Não', 'No')}</span></p>
              <Barra placar={v.placar} className="mt-1.5 h-4 max-w-xl" />
              <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2">
                <Button asChild size="lg" className="rounded-full bg-destaque text-destaque-texto hover:bg-destaque/85"><LinkVotacao casa={v.casa} chave={v.chave}>{t('Ver como cada um votou', 'See how each one voted')} <ArrowRight aria-hidden="true" /></LinkVotacao></Button>
                <span className="text-sm text-palco-suave">{casaNome(v.casa)}, {dataLonga(v.data)}</span>
              </div>
            </div>
          )}
        </div>
      </Palco>
      <div className="mx-auto max-w-6xl px-4 pt-7 md:px-6">
        <h2 className="mb-4 text-2xl font-extrabold">{t('Votações mais novas', 'Latest votes')}</h2>
        <ListaVotacoes passo={9} cartao />
      </div>
    </>
  )
}

/** Layout 3: a urna e a votação mais nova em cima; as outras em linhas, com o resultado sempre no mesmo lugar. */
export function Votos3() {
  const { lista } = useRecentes()
  const v = lista?.[0]
  const { dado } = useDados<Votacao>(v && `votacoes/${v.casa}/${v.chave.split(':').pop()}.json`)
  return (
    <>
      <Palco className="pt-4 pb-5">
        <div className="grid min-h-56 items-center gap-8 md:grid-cols-[14rem_1fr]">
          <Cena3d nome="urna" opcoes={{ peq: true }} escala={0.85} className="h-52 max-md:hidden" />
          {v && (
            <div>
              <p className="text-sm text-palco-suave">{t('A mais nova', 'The latest')} · {casaNome(v.casa)}, {dataLonga(v.data)}</p>
              <h2 className="mt-0.5 text-2xl font-extrabold">{v.proposta}: {resultado(v.resultado, v.descricao).txt.toLowerCase()}</h2>
              <p lang="pt-BR" className="mt-1 max-w-2xl leading-snug">{corta(dado?.proposta?.ementa || v.descricao, 150)}</p>
              <div className="mt-3 grid max-w-2xl items-end gap-x-6 gap-y-3 sm:grid-cols-[1fr_auto]">
                <div>
                  <p className="flex justify-between font-extrabold tabular-nums"><span>{num(v.placar.Sim ?? 0)} {t('Sim', 'Yes')}</span><span>{num(v.placar.Não ?? 0)} {t('Não', 'No')}</span></p>
                  <Barra placar={v.placar} className="mt-1 h-3" />
                </div>
                <Button asChild size="lg" className="bg-destaque text-destaque-texto hover:bg-destaque/85"><LinkVotacao casa={v.casa} chave={v.chave}>{t('Ver como cada um votou', 'See how each one voted')} <ArrowRight aria-hidden="true" /></LinkVotacao></Button>
              </div>
            </div>
          )}
        </div>
      </Palco>
      <Folha>
        <h2 className={h2de3 + ' mb-3'}>{t('Votações mais novas', 'Latest votes')}</h2>
        <ListaVotacoes passo={8} />
      </Folha>
    </>
  )
}
