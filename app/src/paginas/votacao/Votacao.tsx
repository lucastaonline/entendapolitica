import { useCallback, useState } from 'react'
import { useSearchParams } from 'react-router'
import { ArrowLeft } from 'lucide-react'
import { Ir } from '@/componentes/basico'
import { Ficha, SemVotacao, tituloVotacao } from '@/componentes/votacao/Ficha'
import { t } from '@/lib/idioma'
import type { Votacao as TVotacao } from '@/lib/tipos'
import { url, useTitulo } from '@/lib/urls'
import type { Casa } from '@/lib/votos'

/** votacao.html?casa=&id=: a mesma votação da janela, com endereço próprio (links antigos e compartilhados). */
export default function Votacao() {
  const [q] = useSearchParams()
  const casa = q.get('casa') as Casa
  const id = q.get('id') ?? ''
  const vale = /^(camara|senado)$/.test(casa ?? '') && /^[\w-]+$/.test(id)
  const [titulo, setTitulo] = useState('')
  const abre = useCallback((d: TVotacao) => setTitulo(tituloVotacao(d, casa)), [casa])
  useTitulo(vale ? titulo || t('Votação', 'Vote') : t('Votação não encontrada', 'Vote not found'))
  return (
    <div className="mx-auto max-w-4xl overflow-x-clip">
      <p className="px-5 pt-3 sm:px-8">
        <Ir para={url.votacoes} className="-ml-2 inline-flex min-h-11 items-center gap-1.5 rounded-md px-2 text-sm font-medium underline decoration-current/40 underline-offset-3 outline-none hover:decoration-current focus-visible:ring-3 focus-visible:ring-ring/60">
          <ArrowLeft aria-hidden="true" className="size-4" />{t('Todas as votações', 'All the votes')}
        </Ir>
      </p>
      <div className="[&>div>header]:pt-2">
        {vale ? <Ficha key={casa + id} casa={casa} id={id} Titulo="h1" pagina abre={abre} /> : (
          <div className="p-5 sm:p-8">
            <h1 className="mb-4 text-2xl font-extrabold">{t('Faltou dizer qual votação', 'Which vote? The address is incomplete')}</h1>
            <SemVotacao />
          </div>
        )}
      </div>
    </div>
  )
}
