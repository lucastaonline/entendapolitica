import { lazy } from 'react'
import { Navigate, Route, Routes, useParams, useSearchParams } from 'react-router'
import { url } from '@/lib/urls'

const Inicio = lazy(() => import('./paginas/inicio/Inicio'))
const Brasil = lazy(() => import('./paginas/brasil/Brasil'))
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
function Atalho({ para }: { para: (id: string) => string }) {
  const { id = '' } = useParams()
  const [q] = useSearchParams()
  const [pathname, busca] = para(id).split('?')
  const nova = new URLSearchParams(q)
  new URLSearchParams(busca).forEach((v, k) => nova.set(k, v))
  return <Navigate replace to={{ pathname, search: '?' + nova }} />
}

/** Os endereços são os do site atual, que já estão indexados e compartilhados. Os curtos só apontam para eles. */
export function Rotas() {
  return (
    <Routes>
      <Route path="/" element={<Inicio />} />
      <Route path="/index.html" element={<Atalho para={() => '/'} />} />
      <Route path="/brasil.html" element={<Brasil />} />
      <Route path="/brasil" element={<Atalho para={() => url.brasil()} />} />
      <Route path="/cidade.html" element={<Cidade />} />
      <Route path="/cidade/:id" element={<Atalho para={url.cidade} />} />
      <Route path="/pessoa.html" element={<Pessoa />} />
      <Route path="/pessoa/:id" element={<Atalho para={url.pessoa} />} />
      <Route path="/votacao.html" element={<AbreVotacao />} />
      <Route path="/entenda.html" element={<Entenda />} />
      <Route path="/entenda" element={<Atalho para={() => url.entenda} />} />
      <Route path="*" element={<AindaNao />} />
    </Routes>
  )
}
