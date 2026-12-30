import { Fragment } from 'react'
import { Elo, Externo, Fonte } from '@/componentes/basico'
import { idioma } from '@/lib/idioma'
import { Texto } from '../entenda/Texto'
import type { Bloco, Par } from './tipos'

export const nosso = (p: Par) => p[idioma.en ? 1 : 0]

/** Texto com links no meio: [[endereço|texto]]. */
export const Rico = ({ de }: { de: Par }) => (
  <>
    {nosso(de).split(/(\[\[.+?\]\])/g).filter(Boolean).map((p, i) => {
      if (!p.startsWith('[[')) return <Texto key={i} de={p} />
      const [href, txt] = p.slice(2, -2).split('|')
      if (href[0] === '#') return <a key={i} href={href} className="font-semibold underline underline-offset-4"><Texto de={txt} /></a>
      return /^https:/.test(href) ? <Externo key={i} href={href}><Texto de={txt} /></Externo> : <Elo key={i} para={'/' + href}><Texto de={txt} /></Elo>
    })}
  </>
)

export const Blocos = ({ de }: { de: Bloco[] }) => (
  <>
    {de.map((b, i) => (
      <Fragment key={i}>
        {Array.isArray(b) ? <p><Rico de={b} /></p>
          : 'lista' in b ? <ul className="list-disc space-y-1 pl-5 marker:text-muted-foreground">{b.lista.map((l) => <li key={l[0]}><Rico de={l} /></li>)}</ul>
            : 'h3' in b ? <h3 className="pt-2 font-extrabold">{nosso(b.h3)}</h3>
              : <p><Fonte de={b.fontes.map((f) => ({ ...f, titulo: nosso(f.titulo) }))} /></p>}
      </Fragment>
    ))}
  </>
)
