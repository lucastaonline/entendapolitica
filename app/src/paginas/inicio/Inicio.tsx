import { lazy, Suspense, type ReactNode } from 'react'
import { ArrowRight } from 'lucide-react'
import { Carregando, Falhou, Fonte,  Ir,  NoSiteAtual } from '@/componentes/basico'
import { destinos } from '@/componentes/Moldura'
import { h2de3, Palco } from '@/componentes/Palco'
import { LinhaVotacao, useRecentes } from '@/componentes/Votacoes'
import { t } from '@/lib/idioma'
import { url, useTitulo } from '@/lib/urls'

const Inicio4 = lazy(() => import('@/diagramas/Inicio4'))

export const titulo = () => t('Entenda a política sem complicação', 'Understand Brazilian politics, the easy way')
export const promessa = () => t('Tudo tem fonte oficial, e ninguém aqui diz em quem você deve votar.', 'Everything has an official source, and nobody here tells you who to vote for.')
export const paraQue = () => [
  t('Como o Brasil funciona, em paradas curtas com desenhos 3D.', 'How Brazil works, in short stops with 3D drawings.'),
  t('Quem governa, quem faz as leis e quem julga o país.', 'Who governs, who makes the laws and who judges the country.'),
  t('O governador e os deputados do seu estado.', 'The governor and the deputies of your state.'),
  t('O prefeito e os vereadores da sua cidade.', 'The mayor and the city councilors of your city.'),
]
type D = ReturnType<typeof destinos>[number]
export function Vai({ d, className, children }: { d: D; className?: string; children: ReactNode }) {
  return d.pronto ? <Ir para={d.para} className={className}>{children}</Ir> : <NoSiteAtual caminho={d.para} selo={false} className={className}>{children}</NoSiteAtual>
}

export default function Inicio() {
  useTitulo('')
  return <Suspense fallback={<Palco className="min-h-[40rem]"><h1 className="text-[1.75rem] leading-[1.08] font-extrabold md:text-[2.75rem]">{titulo()}</h1></Palco>}><Inicio4 /></Suspense>
}

function Recentes({ n }: { n: number }) {
  const { lista, erro, fontes } = useRecentes()
  if (erro) return <Falhou erro={erro} />
  if (!lista) return <Carregando linhas={3} />
  return (
    <>
      <ul className="mt-2 divide-y border-y">
        {lista.slice(0, n).map((v) => <LinhaVotacao key={v.casa + v.chave} v={v} />)}
      </ul>
      <Fonte de={fontes} className="mt-3 block" />
    </>
  )
}
const VerMais = ({ para, children }: { para: string; children: ReactNode }) => (
  <Ir para={para} className="inline-flex items-center gap-1 rounded-sm font-medium text-primary underline-offset-4 hover:underline">
    {children}<ArrowRight aria-hidden="true" className="size-4" />
  </Ir>
)
export function UltimasVotacoes({ n }: { n: number }) {
  return (
    <section aria-labelledby="ultimas">
      <h2 id="ultimas" className={h2de3}>{t('O que o Congresso acabou de votar', 'What Congress has just voted on')}</h2>
      <Recentes n={n} />
      <p className="mt-3"><VerMais para={url.brasil('votacoes')}>{t('Ver mais votações', 'See more votes')}</VerMais></p>
    </section>
  )
}
