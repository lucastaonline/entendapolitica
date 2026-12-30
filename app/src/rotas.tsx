import { lazy } from 'react'
import { Navigate, Route, Routes, useSearchParams } from 'react-router'

const Inicio = lazy(() => import('./paginas/inicio/Inicio'))
const Brasil = lazy(() => import('./paginas/brasil/Brasil'))
const Estado = lazy(() => import('./paginas/estado/Estado'))
const Cidade = lazy(() => import('./paginas/cidade/Cidade'))
const Pessoa = lazy(() => import('./paginas/pessoa/Pessoa'))
const Entenda = lazy(() => import('./paginas/entenda/Entenda'))
const AindaNao = lazy(() => import('./paginas/AindaNao'))

/** votacao.html?casa=&id= continua valendo: abre a mesma votação por cima da página do Brasil. */
function AbreVotacao() {
  const [q] = useSearchParams()
  const nova = new URLSearchParams(q)
  const casa = q.get('casa')
  const id = q.get('id')
  nova.delete('casa')
  nova.delete('id')
  if (casa && id) nova.set('ver', `vot:${casa}:${id}`)
  return <Navigate replace to={{ pathname: '/brasil.html', search: '?' + nova, hash: '#votacoes' }} />
}
/** Os endereços são os do site atual, que já estão indexados e compartilhados. */
export function Rotas() {
  return (
    <Routes>
      <Route path="/" element={<Inicio />} />
      <Route path="/index.html" element={<Inicio />} />
      <Route path="/brasil.html" element={<Brasil />} />
      <Route path="/estado.html" element={<Estado />} />
      <Route path="/cidade.html" element={<Cidade />} />
      <Route path="/pessoa.html" element={<Pessoa />} />
      <Route path="/votacao.html" element={<AbreVotacao />} />
      <Route path="/entenda.html" element={<Entenda />} />
      <Route path="/entenda" element={<Atalho para={() => url.entenda} />} />
      <Route path="*" element={<AindaNao />} />
    </Routes>
  )
}
