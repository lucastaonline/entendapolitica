import { lazy, Suspense, useState } from 'react'
import { cn } from 'cn'
import { X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Dialog, DialogClose, DialogContent, DialogTitle } from '@/components/ui/dialog'
import { Sheet, SheetClose, SheetContent, SheetTitle } from '@/components/ui/sheet'
import { t } from '@/lib/idioma'
import { devolveFoco, useVer } from '@/lib/urls'
import type { Casa } from '@/lib/votos'
import { Carregando } from './basico'
import { Ouvir } from './Ouvir'

// cada janela baixa só o que mostra: quem abre uma votação não precisa da gaveta das pessoas
const carregaGaveta = () => import('./Gaveta')
const carregaVotacao = () => import('./ModalVotacao')
const Gaveta = lazy(() => carregaGaveta().then((m) => ({ default: m.Gaveta })))
const ModalVotacao = lazy(() => carregaVotacao().then((m) => ({ default: m.ModalVotacao })))
const GavetaVaga = lazy(() => import('./GavetaVaga'))
const GavetaMinisterio = lazy(() => import('./GavetaMinisterio'))
const Local = lazy(() => import('./votacao/Local'))
/** Quando a pessoa começa a mexer na página: adianta as duas mais usadas, para o primeiro toque ser imediato. */
export const adianta = () => void Promise.all([carregaGaveta(), carregaVotacao()]).catch(() => {})

const Fechar = () => (
  <Button variant="secondary" size="icon" className="absolute top-3 right-3 z-20 rounded-full shadow-sm" aria-label={t('Fechar', 'Close')}><X aria-hidden="true" /></Button>
)

const OuvirAqui = ({ lado }: { lado?: boolean }) => <Ouvir className={cn('absolute top-15 right-3 z-20 rounded-full bg-secondary text-secondary-foreground shadow-sm hover:bg-secondary/80', lado && 'sm:top-3 sm:right-15')} />

/** Tudo o que ?ver= abre: pessoa na gaveta do lado, votação na janela do meio. Só uma de cada vez. */
export default function Janelas() {
  const { ver, fecha } = useVer()
  const eVoto = !!ver && /^(vot|vl):/.test(ver)
  // o conteúdo continua na tela enquanto a janela fecha
  const [pessoa, setPessoa] = useState('')
  const [voto, setVoto] = useState('')
  if (ver && !eVoto && ver !== pessoa) setPessoa(ver)
  if (ver && eVoto && ver !== voto) setVoto(ver)
  const [, casa, id] = voto.split(':')
  return (
    <>
      <Sheet open={!!ver && !eVoto} onOpenChange={(v) => !v && fecha()}>
        <SheetContent showCloseButton={false} aria-describedby={undefined} onCloseAutoFocus={devolveFoco} className="gap-0 overflow-y-auto text-[0.9375rem] data-[side=right]:w-full data-[side=right]:sm:max-w-md">
          <SheetClose asChild><Fechar /></SheetClose>
          <OuvirAqui />
          <Suspense fallback={<div className="p-6"><SheetTitle className="mb-6 pr-12 text-lg">{t('Carregando', 'Loading')}</SheetTitle><Carregando /></div>}>
            {/^vaga-\d+$/.test(pessoa) ? <GavetaVaga n={+pessoa.slice(5)} /> : /^minh:/.test(pessoa) ? <GavetaMinisterio ver={pessoa} /> : pessoa && <Gaveta key={pessoa} id={pessoa} />}
          </Suspense>
        </SheetContent>
      </Sheet>
      <Dialog open={eVoto} onOpenChange={(v) => !v && fecha()}>
        <DialogContent showCloseButton={false} aria-describedby={undefined} onCloseAutoFocus={devolveFoco} className="block h-dvh max-w-none overflow-y-auto rounded-none p-0 text-[0.9375rem] sm:h-auto sm:max-h-[90dvh] sm:max-w-3xl sm:rounded-2xl">
          <DialogClose asChild><Fechar /></DialogClose>
          <OuvirAqui lado />
          <Suspense fallback={<div className="p-6"><DialogTitle className="mb-6 pr-12 text-lg">{t('Carregando a votação', 'Loading the vote')}</DialogTitle><Carregando /></div>}>
            {voto && (voto.startsWith('vl:') ? <Local key={voto} id={voto.slice(3)} /> : <ModalVotacao key={voto} casa={casa as Casa} id={id} />)}
          </Suspense>
        </DialogContent>
      </Dialog>
    </>
  )
}
