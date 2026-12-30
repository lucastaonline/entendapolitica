import { useState } from 'react'
import { Check, Copy } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { endereco, texto } from '@/lib/compartilha'
import { t } from '@/lib/idioma'
import { Externo } from './basico'

export default function JanelaCompartilhar({ aberta, troca, origem, caminho }: { aberta: boolean; troca(v: boolean): void; origem: string; caminho?: string }) {
  const [copiou, setCopiou] = useState<boolean>()
  const e = encodeURIComponent
  const txt = texto(caminho)
  const canais = [
    ['WhatsApp', `https://wa.me/?text=${e(`${txt} ${endereco('whatsapp', origem, caminho)}`)}`],
    ['Telegram', `https://t.me/share/url?url=${e(endereco('telegram', origem, caminho))}&text=${e(txt)}`],
    ['Facebook', `https://www.facebook.com/sharer/sharer.php?u=${e(endereco('facebook', origem, caminho))}`],
  ]
  const copia = async () => {
    try {
      await navigator.clipboard.writeText(endereco('link', origem, caminho))
      setCopiou(true)
    } catch {
      setCopiou(false)
    }
  }
  return (
    <Dialog open={aberta} onOpenChange={troca}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="text-xl font-extrabold">{caminho === '/' ? t('Compartilhar o site', 'Share the site') : t('Compartilhar esta página', 'Share this page')}</DialogTitle>
          <DialogDescription className="text-base">{txt.replace(/:$/, '')}</DialogDescription>
        </DialogHeader>
        <ul className="divide-y border-y">
          {canais.map(([nome, href]) => <li key={nome}><Externo href={href} className="flex min-h-12 items-center text-base font-bold">{nome}</Externo></li>)}
        </ul>
        <Button className="h-12 text-base font-bold" onClick={() => void copia()}>{copiou ? <Check aria-hidden="true" /> : <Copy aria-hidden="true" />}{copiou ? t('Endereço copiado', 'Link copied') : t('Copiar o endereço', 'Copy the link')}</Button>
        <p role="status" className={copiou === false ? 'text-sm' : 'sr-only'}>
          {copiou && t('Endereço copiado', 'Link copied')}
          {copiou === false && <>{t('Não deu para copiar. Selecione e copie:', 'Could not copy it. Select and copy:')} <span className="block break-all select-all font-semibold">{endereco('link', origem, caminho)}</span></>}
        </p>
      </DialogContent>
    </Dialog>
  )
}
