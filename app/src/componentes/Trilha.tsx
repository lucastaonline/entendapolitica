import { useEffect, useState } from 'react'
import { useLocation, useNavigate } from 'react-router'
import { ArrowLeft, ChevronRight } from 'lucide-react'
import { cn } from 'cn'
import { t } from '@/lib/idioma'
import { useTrilhaAtual } from '@/lib/trilha'
import { Ir } from './basico'
import { passosAteALista } from './Rolagem'

const link = 'flex min-h-11 items-center rounded-sm outline-none hover:underline focus-visible:ring-3 focus-visible:ring-destaque'
/**
 * Você está aqui: Bahia › Salvador › pessoa. No perfil, também a volta para a lista de onde a pessoa veio.
 * No computador fica ao lado do nome do site; no celular, numa linha própria (só quando há para onde subir).
 */
export function Trilha({ className }: { className?: string }) {
  const { l, atual } = useTrilhaAtual()
  const loc = useLocation()
  const navega = useNavigate()
  const [volta, setVolta] = useState(0)
  useEffect(() => setVolta(loc.pathname === '/pessoa.html' ? passosAteALista() : 0), [loc])
  if (!l.length && !volta) return null
  return (
    <div className={cn('flex min-w-0 items-center gap-x-3 text-[0.9375rem]', className)}>
      {volta < 0 && (
        <button type="button" onClick={() => void navega(volta)} aria-label={t('Voltar para a lista', 'Back to the list')} className={cn(link, 'shrink-0 gap-1 font-bold')}>
          <ArrowLeft aria-hidden="true" className="size-4" />{t('Voltar', 'Back')}
        </button>
      )}
      {l.length > 0 && (
        <nav aria-label={t('Você está aqui', 'You are here')} className="min-w-0">
          <ol className="flex min-w-0 items-center gap-x-1 whitespace-nowrap text-palco-suave">
            {l.map((x, i) => (
              <li key={x.para} className={cn('flex items-center gap-x-1', i === l.length - 1 ? 'min-w-0' : 'shrink-0')}>
                <ChevronRight aria-hidden="true" className={cn('size-4 shrink-0', !i && 'max-lg:hidden')} />
                <Ir para={x.para} className={cn(link, 'min-w-0')}><span className="truncate">{x.nome}</span></Ir>
              </li>
            ))}
            <li className="flex min-w-0 items-center gap-x-1 max-lg:sr-only">
              <ChevronRight aria-hidden="true" className="size-4 shrink-0" />
              <span aria-current="page" className="truncate font-bold text-palco-texto">{atual}</span>
            </li>
          </ol>
        </nav>
      )}
    </div>
  )
}
