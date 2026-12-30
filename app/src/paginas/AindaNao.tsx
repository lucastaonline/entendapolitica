import { useLocation } from 'react-router'
import { Button } from '@/components/ui/button'
import { Ir, NoSiteAtual } from '@/componentes/basico'
import { t } from '@/lib/idioma'
import { url, useTitulo } from '@/lib/urls'

export default function AindaNao() {
  const { pathname, search } = useLocation()
  useTitulo(t('Ainda no site atual', 'Still on the current site'))
  const q = new URLSearchParams(search)
  q.delete('layout')
  return (
    <div className="mx-auto max-w-2xl px-4 py-16 md:px-6">
      <h1 className="text-3xl font-semibold tracking-tight">{t('Esta página ainda não veio para o protótipo', 'This page is not in the prototype yet')}</h1>
      <p className="mt-3 text-lg text-muted-foreground">{t('Ela continua funcionando no site atual, no mesmo endereço.', 'It still works on the current site, at the same address.')}</p>
      <div className="mt-6 flex flex-wrap gap-2">
        <Button asChild size="lg"><NoSiteAtual caminho={pathname + (q.size ? '?' + q : '')}>{t('Abrir no site atual', 'Open on the current site')}</NoSiteAtual></Button>
        <Button asChild size="lg" variant="outline"><Ir para={url.inicio}>{t('Voltar ao início', 'Back to home')}</Ir></Button>
      </div>
    </div>
  )
}
