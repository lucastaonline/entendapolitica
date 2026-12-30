import { Component, lazy, Suspense, use, useEffect, type ReactNode } from 'react'
import { useLocation, useSearchParams } from 'react-router'
import { Carregando, Falhou } from '@/componentes/basico'
import { Moldura } from '@/componentes/Moldura'
import { Rolagem } from '@/componentes/Rolagem'
import { TrocaLayout } from '@/componentes/TrocaLayout'
import { inglesDe, ProvedorContexto, useSite } from '@/lib/contexto'
import { carregaIngles } from '@/lib/idioma'
import { Rotas } from './rotas'

const Janelas = lazy(() => import('@/componentes/Janelas'))
const nada = Promise.resolve()
let ingles: Promise<void> | null = null

export function App() {
  return (
    <ProvedorContexto>
      <PorIdioma />
      <Rolagem />
    </ProvedorContexto>
  )
}

/** Trocar o idioma remonta a árvore: assim t() pode ser uma função comum, sem contexto em todo lugar. */
function PorIdioma() {
  const { en } = useSite()
  return (
    <Suspense>
      <Site key={en ? 'en' : 'pt'} />
    </Suspense>
  )
}

/** Se uma parte quebrar, a página avisa e o menu continua funcionando, em vez de ficar tudo em branco. */
class Amparo extends Component<{ lugar: string; children: ReactNode }, { erro?: Error }> {
  state: { erro?: Error } = {}
  static getDerivedStateFromError(erro: Error) {
    return { erro }
  }
  componentDidUpdate(antes: { lugar: string }) {
    if (this.state.erro && antes.lugar !== this.props.lugar) this.setState({ erro: undefined })
  }
  render() {
    return this.state.erro ? <div className="mx-auto max-w-6xl px-4 pt-8 md:px-6"><Falhou erro={this.state.erro} /></div> : this.props.children
  }
}

function Site() {
  const [q] = useSearchParams()
  use(inglesDe(q) ? (ingles ??= carregaIngles()) : nada)
  const { pathname, search } = useLocation()
  const ver = q.has('ver')
  useEffect(() => {
    // a gaveta e a janela só começam a ser baixadas quando a pessoa mexe na página, antes do primeiro clique
    const sinais = ['pointermove', 'pointerdown', 'keydown', 'scroll'] as const
    const busca = () => {
      sinais.forEach((s) => removeEventListener(s, busca))
      void import('@/componentes/Janelas')
    }
    sinais.forEach((s) => addEventListener(s, busca, { passive: true }))
    return () => sinais.forEach((s) => removeEventListener(s, busca))
  }, [])
  return (
    <>
      <Moldura>
        <Suspense key={pathname} fallback={<Carregando className="mx-auto min-h-screen w-full max-w-6xl p-4 pt-10" />}>
          <Amparo lugar={pathname + search}><Rotas /></Amparo>
        </Suspense>
      </Moldura>
      <Amparo lugar={pathname + search}><Suspense><JanelasQuandoPrecisa ver={ver} /></Suspense></Amparo>
      <TrocaLayout />
    </>
  )
}
let jaAbriu = false
function JanelasQuandoPrecisa({ ver }: { ver: boolean }) {
  jaAbriu ||= ver
  return jaAbriu ? <Janelas /> : null
}
