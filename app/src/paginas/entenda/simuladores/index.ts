import type { ComponentType } from 'react'
import type { De, Simulador } from '../conteudo'

export type Id = Simulador['id']
export type Simuladores = Partial<Record<Id, ComponentType<{ s: never }>>>
type Carrega = { [I in Id]: () => Promise<{ default: ComponentType<{ s: De<I> }> }> }
/** Cada joguinho é um arquivo: só chega na parada que usa. */
export const SIMULADORES: Carrega = {
  'quem-cuida': () => import('./QuemCuida'),
  'caminho-lei': () => import('./CaminhoLei'),
  'votos-precisos': () => import('./VotosPrecisos'),
  quociente: () => import('./Quociente'),
  'caminho-voto': () => import('./CaminhoVoto'),
  'lacre-digital': () => import('./LacreDigital'),
  'confira-boletim': () => import('./ConfiraBoletim'),
}