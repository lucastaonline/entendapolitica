import { lazy, Suspense, useEffect } from 'react'
import { useLocation } from 'react-router'
import { Carregando } from '@/componentes/basico'
import { useSite } from '@/lib/contexto'
import { carregaParte, leEndereco } from './conteudo'
import { Mapinha } from './Mapinha'

const Parte = lazy(() => import('./Parte'))

/** entenda.html é o mapa; entenda.html#parte-3-4 é o passo 4 da parada 3. */
export default function Entenda() {
  const { hash, search } = useLocation()
  const { en } = useSite()
  const e = leEndereco(hash)
  const existe = !!e && e.n >= 1 && e.n <= 10
  const teste = new URLSearchParams(search).get('teste') === '1'
  const n = existe ? e.n : 0
  // o conteúdo desce junto com o código da parada; se falhar, quem avisa é a própria Parte
  useEffect(() => { if (n) carregaParte(n, en, teste).catch(() => {}) }, [n, en, teste])
  if (!existe) return <Mapinha naoAchou={hash.startsWith('#parte-')} />
  return (
    <Suspense fallback={<div className="mx-auto min-h-screen max-w-6xl px-4 py-10"><Carregando /></div>}>
      <Parte key={`${e.n}${e.avancado}${en}${teste}`} lugar={e} teste={teste} />
    </Suspense>
  )
}