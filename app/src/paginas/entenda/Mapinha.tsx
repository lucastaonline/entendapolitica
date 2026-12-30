import { Vizinhas } from '@/componentes/Vizinhas'
import { useEffect } from 'react'
import { ArrowRight } from 'lucide-react'
import { Ir } from '@/componentes/basico'
import { Palco } from '@/componentes/Palco'
import { Button } from '@/components/ui/button'
import { Bola, Mapa } from '@/diagramas/entenda/Mapa'
import { useCabecaFixa } from '@/lib/cabeca'
import { t } from '@/lib/idioma'
import { cabeca } from './cabeca'
import { useMonta, url } from '@/lib/urls'
import { paradas } from './conteudo'
import { Portas } from './Fim'
import { useFeitos } from './progresso'

export function Mapinha({ naoAchou }: { naoAchou?: boolean }) {
  useCabecaFixa(cabeca, url.entenda)
  const feitos = useFeitos()
  const monta = useMonta()
  const lista = paradas()
  const quantos = lista.filter((p) => feitos[p.n]).length
  const falta = lista.find((p) => !feitos[p.n])
  const lugares = lista.map((p) => ({ n: p.n, nome: p.nome, curto: p.curto, para: monta(`entenda.html#parte-${p.n}`), feito: !!feitos[p.n], proximo: p.n === falta?.n, comeca: !quantos }))
  // o conteúdo da próxima parada começa a chegar enquanto a pessoa olha o mapa
  useEffect(() => {
    const id = setTimeout(() => void import('./Parte'), 1200)
    return () => clearTimeout(id)
  }, [])
  return (
    <>
      <Palco className="max-w-7xl pt-6 md:pt-8">
        <h1 className="text-3xl leading-tight font-extrabold tracking-tight text-balance md:text-4xl">{t('Mapa da Política', 'Politics Map')}</h1>
        {naoAchou && <p role="alert" className="mt-3 w-fit rounded-lg bg-destaque px-4 py-2.5 font-bold text-destaque-texto">{t('Essa parada não existe. Escolha uma das 10 paradas do mapa!', 'That stop does not exist. Pick one of the 10 stops on the map!')}</p>}
        <p className="mt-2 max-w-prose text-lg text-palco-suave">{t('Toque em um lugar para aprender. A estrada amarela mostra uma ordem sugerida, mas você pode escolher qualquer um.', 'Tap a place to learn about it. The yellow road shows a suggested order, but you can choose any place.')}</p>
        {quantos > 0 && (
          <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-3">
            <p className="flex items-center gap-2 font-bold">
              <span aria-hidden="true" className="flex gap-1">{lista.map((p) => <span key={p.n} className={feitos[p.n] ? 'h-3 w-4 rounded-sm bg-[#8cc98a] md:w-6' : 'h-3 w-4 rounded-sm bg-palco-2 md:w-6'} />)}</span>
              {t(`Você já fez ${quantos} de 10`, `You have done ${quantos} of 10`)}
            </p>
            {falta && <Button asChild className="h-auto max-w-full shrink pointer-coarse:h-auto min-h-11 bg-destaque whitespace-normal text-destaque-texto hover:bg-destaque/90"><Ir para={`entenda.html#parte-${falta.n}`}>{t('Continuar: ', 'Continue: ')}{falta.nome}<ArrowRight aria-hidden="true" /></Ir></Button>}
          </div>
        )}
        <Mapa lugares={lugares} className="mx-auto mt-4 max-w-md min-[720px]:mt-6 min-[720px]:max-w-6xl" />
      </Palco>
      {!falta && <Portas />}
      <div className="mx-auto max-w-6xl px-4 pt-8 md:px-6">
        <h2 className="text-2xl font-extrabold tracking-tight">{t('As 10 paradas, em ordem', 'The 10 stops, in order')}</h2>
        <p className="mt-1 text-muted-foreground">{t('A ordem é só uma sugestão: escolha qualquer uma.', 'The order is just a suggestion: pick any stop.')}</p>
        <ol className="mt-4 grid gap-x-10 md:grid-cols-2">
          {lista.map((p) => (
            <li key={p.n} className="border-b">
              <Ir para={`entenda.html#parte-${p.n}`} className="group flex h-full gap-3 rounded-lg py-3.5 outline-none focus-visible:ring-3 focus-visible:ring-ring/60">
                <Bola n={p.n} feito={!!feitos[p.n]} className="mt-0.5 h-7 min-w-7 text-base" />
                <span className="min-w-0">
                  <span className="font-bold group-hover:underline">{p.nome}</span>
                  {feitos[p.n] ? <span className="ml-2 text-sm text-muted-foreground">{t('já fez', 'done')}</span> : p.n === falta?.n && <span className="ml-2 rounded-full bg-[#f6c026] px-2 py-0.5 text-xs font-bold text-[#1b2b47]">{quantos ? t('próxima', 'next') : t('comece aqui', 'start here')}</span>}
                  <span className="mt-0.5 block text-[0.9375rem] leading-snug text-muted-foreground">{p.resumo}</span>
                </span>
              </Ir>
            </li>
          ))}
        </ol>
      </div>
      <Vizinhas rotulo={t('Antes e depois', 'Before and after')} depois={{ n: 2, nome: t('Brasil', 'Brazil'), para: url.brasil() }} />
    </>
  )
}