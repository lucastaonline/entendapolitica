import { useState } from 'react'
import { X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Dialog, DialogClose, DialogContent } from '@/components/ui/dialog'
import { Sheet, SheetClose, SheetContent } from '@/components/ui/sheet'
import { t } from '@/lib/idioma'
import { devolveFoco, useVer } from '@/lib/urls'
import type { Casa } from '@/lib/votos'
import { Gaveta } from './Gaveta'
import { ModalVotacao } from './ModalVotacao'

const Fechar = () => (
  <Button variant="secondary" size="icon" className="absolute top-3 right-3 z-20 rounded-full shadow-sm" aria-label={t('Fechar', 'Close')}><X aria-hidden="true" /></Button>
)

/** Tudo o que ?ver= abre: pessoa na gaveta do lado, votação na janela do meio. Só uma de cada vez. */
export default function Janelas() {
  const { ver, fecha } = useVer()
  const eVoto = !!ver?.startsWith('vot:')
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
          {pessoa && <Gaveta key={pessoa} id={pessoa} />}
        </SheetContent>
      </Sheet>
      <Dialog open={eVoto} onOpenChange={(v) => !v && fecha()}>
        <DialogContent showCloseButton={false} aria-describedby={undefined} onCloseAutoFocus={devolveFoco} className="block h-dvh max-w-none overflow-y-auto rounded-none p-0 text-[0.9375rem] sm:h-auto sm:max-h-[90dvh] sm:max-w-3xl sm:rounded-2xl">
          <DialogClose asChild><Fechar /></DialogClose>
          {voto && <ModalVotacao key={voto} casa={casa as Casa} id={id} />}
        </DialogContent>
      </Dialog>
    </>
  )
}
