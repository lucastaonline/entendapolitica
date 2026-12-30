import { useEffect, useRef } from 'react'
import { DialogTitle } from '@/components/ui/dialog'
import type { Casa } from '@/lib/votos'
import { Ficha } from './votacao/Ficha'

/** A votação do Congresso na janela do meio. O conteúdo é o mesmo da página votacao.html. */
export function ModalVotacao({ casa, id }: { casa: Casa; id: string }) {
  const raiz = useRef<HTMLDivElement>(null)
  // de uma votação para outra, sem fechar a janela: começa do alto
  useEffect(() => { raiz.current?.closest('[role=dialog]')?.scrollTo(0, 0) }, [])
  return <div ref={raiz}><Ficha casa={casa} id={id} Titulo={DialogTitle} /></div>
}