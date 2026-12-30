import type { CSSProperties, ReactNode } from 'react'
import { cn } from 'cn'
import type { Fonte } from '@/lib/tipos'
import { laje } from './iso'
import { Iso, Seta } from './pecas'

type PropsParada = {
  desenho: () => string
  titulo: string
  children?: ReactNode
  torres?: ReactNode
  vazio?: boolean
  /** chão amarelo: há registro oficial de que isto aconteceu */
  passou?: boolean
  desenhoClasse?: string
}
/** Uma parada de um caminho: o prédio, o que ele é e o que aconteceu ali. No celular o texto fica do lado. */
export function Parada({ desenho, titulo, children, torres, vazio, passou, desenhoClasse = 'w-28 md:w-40' }: PropsParada) {
  return (
    <div className={cn('flex min-w-0 items-center gap-3 md:block md:text-center', torres && 'max-md:flex-wrap')}>
      <div className={cn('flex shrink-0 items-end justify-center', torres && 'md:gap-1')}>
        <Iso svg={() => laje() + desenho()} caixa="-37 -36 74 84" className={cn('sobe', desenhoClasse, vazio && 'opacity-60')} style={passou ? ({ '--laje-a': '#fbd564', '--laje-b': '#e9b832', '--laje-c': '#c08f16' } as CSSProperties) : undefined} />
        {torres && <div className="max-md:ml-2">{torres}</div>}
      </div>
      <div className={cn('min-w-0 leading-snug', torres && 'max-md:w-full')}>
        <h3 className="text-sm font-bold text-(--suave-aqui)">{titulo}</h3>
        {children}
      </div>
    </div>
  )
}
/** A mesma seta, deitada no computador e em pé no celular. */
export function Setas({ txt, className, ida, ...p }: { verbo: string; titulo: string; txt: string; fontes: Fonte[]; ida?: boolean; className?: string }) {
  return (
    <>
      <Seta {...p} para={ida ? 'dois' : 'direita'} className={cn('max-md:hidden', className)}><p>{txt}</p></Seta>
      <Seta {...p} para={ida ? 'dois-baixo' : 'baixo'} className="ml-6 justify-self-start md:hidden"><p>{txt}</p></Seta>
    </>
  )
}
