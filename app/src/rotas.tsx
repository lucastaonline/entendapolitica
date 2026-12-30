import { lazy } from 'react'
import { Route, Routes } from 'react-router'

const Inicio = lazy(() => import('./paginas/inicio/Inicio'))
const Brasil = lazy(() => import('./paginas/brasil/Brasil'))
const Estado = lazy(() => import('./paginas/estado/Estado'))
const Cidade = lazy(() => import('./paginas/cidade/Cidade'))
const Pessoa = lazy(() => import('./paginas/pessoa/Pessoa'))
const Entenda = lazy(() => import('./paginas/entenda/Entenda'))
const Votacao = lazy(() => import('./paginas/votacao/Votacao'))
const Votacoes = lazy(() => import('./paginas/votacoes/Votacoes'))
const Dados = lazy(() => import('./paginas/info/Dados'))
const Regras = lazy(() => import('./paginas/info/Regras'))
const NaoAchou = lazy(() => import('./paginas/info/NaoAchou'))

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
      <Route path="/votacao.html" element={<Votacao />} />
      <Route path="/votacoes.html" element={<Votacoes />} />
      <Route path="/entenda.html" element={<Entenda />} />
      <Route path="/dados.html" element={<Dados />} />
      <Route path="/imparcialidade.html" element={<Regras />} />
      <Route path="*" element={<NaoAchou />} />
    </Routes>
  )
}
