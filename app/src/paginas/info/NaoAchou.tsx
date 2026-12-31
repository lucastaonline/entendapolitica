import { useLocation } from 'react-router'
import { CampoBusca, destinos } from '@/componentes/Moldura'
import { Palco } from '@/componentes/Palco'
import { Ir } from '@/componentes/basico'
import { cadeiraVazia } from '@/diagramas/entenda/pecasEntenda'
import { useCabecaFixa } from '@/lib/cabeca'
import { t } from '@/lib/idioma'
import { cabeca } from './cabeca404'
import { paraQue } from '../inicio/Inicio'
import { Desenho } from './partes'

/** O endereço não existe. O servidor responde 404 de verdade com 404.html, e a página mostra os caminhos que existem. */
export default function NaoAchou() {
  const { pathname } = useLocation()
  useCabecaFixa(cabeca, null)
  return (
    <Palco className="pt-6">
      <div className="grid items-center gap-x-10 md:grid-cols-[1fr_16rem]">
        <div>
          <p className="font-bold text-destaque">{t('Erro 404', 'Error 404')}</p>
          <h1 className="text-[1.75rem] leading-[1.1] font-extrabold tracking-tight md:text-4xl">{t('Ops! Esta página não existe', 'Oops! This page does not exist')}</h1>
          <p className="mt-2 max-w-xl text-palco-suave md:text-lg">{t('O endereço pode estar escrito errado, ou a página mudou de lugar. Sem problema: escolha por onde continuar.', 'The address may be typed wrong, or the page may have moved. No problem: choose where to go next.')}</p>
          <p className="mt-1 text-sm break-all text-palco-suave" translate="no">{pathname}</p>
        </div>
        <Desenho de={cadeiraVazia} className="mx-auto w-40 max-md:hidden md:w-64" />
      </div>
      <div className="papel mt-5 max-w-xl rounded-lg"><CampoBusca grande className="w-full bg-background" /></div>
      <ul className="mt-5 grid grid-cols-2 gap-3 letrona:max-[359px]:grid-cols-1 md:grid-cols-4">
        {destinos().map((d, n) => (
          <li key={d.para}>
            <Ir para={d.para} className="flex h-full min-h-24 flex-col items-start gap-2 rounded-2xl bg-palco-2 p-4 text-lg font-extrabold outline-none hover:outline-2 hover:outline-destaque focus-visible:ring-3 focus-visible:ring-destaque">
              <span className="flex w-full items-center justify-between"><d.Icone aria-hidden="true" className="size-7" /><span aria-hidden="true" className="text-palco-suave">{n + 1}</span></span>
              {d.nome}
              <span className="text-[0.9375rem] leading-snug font-normal text-palco-suave">{paraQue()[n]}</span>
            </Ir>
          </li>
        ))}
      </ul>
    </Palco>
  )
}
