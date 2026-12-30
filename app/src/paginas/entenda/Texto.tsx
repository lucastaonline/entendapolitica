import { Fragment, type ReactNode } from 'react'

const palavra = (s: string, k: string): ReactNode[] =>
  s.split(/(\{\{.+?\}\})/g).filter(Boolean).map((p, i) => (p.startsWith('{{') ? <span key={k + i} lang="pt-BR">{p.slice(2, -2)}</span> : <Fragment key={k + i}>{p}</Fragment>))
/** O texto das aulas: **negrito** e {{palavra em português}}. */
export function Texto({ de }: { de?: string }) {
  if (!de) return null
  return (
    <>
      {de.split(/(\*\*.+?\*\*)/g).filter(Boolean).map((p, i) => (p.startsWith('**') ? <b key={i} className="font-extrabold">{palavra(p.slice(2, -2), 'b')}</b> : <Fragment key={i}>{palavra(p, 't')}</Fragment>))}
    </>
  )
}