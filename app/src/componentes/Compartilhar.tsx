import { lazy, Suspense, useState, type ComponentProps, type ReactNode } from 'react'
import { Share2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { endereco, texto } from '@/lib/compartilha'
import { conta } from '@/lib/conta'
import { t } from '@/lib/idioma'

const Janela = lazy(() => import('./JanelaCompartilhar'))

/** No celular abre o "compartilhar" do aparelho; no computador, uma janela com os caminhos mais usados. "caminho" troca esta página por outra ("/" = o site). */
export function useCompartilha(origem: string, caminho?: string) {
  const [aberta, setAberta] = useState<boolean>()
  const manda = async () => {
    conta('compartilhar_abriu', { origem })
    if (matchMedia('(pointer: coarse)').matches && typeof navigator.share === 'function') {
      try {
        await navigator.share({ title: document.title, text: texto(caminho), url: endereco('aparelho', origem, caminho) })
        return
      } catch (e) {
        if ((e as Error).name === 'AbortError') return
      }
    }
    setAberta(true)
  }
  const janela = aberta !== undefined && <Suspense><Janela aberta={aberta} troca={setAberta} origem={origem} caminho={caminho} /></Suspense>
  return [() => void manda(), janela] as const
}

export function Compartilhar({ origem, caminho, antes, children, ...p }: { origem: string; caminho?: string; antes?(): void; children?: ReactNode } & ComponentProps<typeof Button>) {
  const [manda, janela] = useCompartilha(origem, caminho)
  return (
    <>
      <Button {...p} onClick={manda}><Share2 aria-hidden="true" />{children ?? t('Compartilhar esta página', 'Share this page')}</Button>
      {janela}
    </>
  )
}
