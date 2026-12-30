import { laje } from './iso'
import { camara as salao } from './modelosCidade'
import { cidades } from './modelosEstado'
import { Iso } from './pecas'

const camara = () => laje(40, 40, 4) + salao()

/** Os blocos pequenos do topo de "Votações" e "Cidades". */
export default function EstadoBlocos({ qual, className }: { qual: 'votacao' | 'cidades'; className?: string }) {
  return <Iso svg={qual === 'votacao' ? camara : cidades} caixa="-37 -32 74 80" className={className} />
}
