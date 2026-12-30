import type { ReactNode } from 'react'
import { ArrowRight } from 'lucide-react'
import { cn } from 'cn'
import { Button } from '@/components/ui/button'
import { SheetTitle } from '@/components/ui/sheet'
import { useSite } from '@/lib/contexto'
import { fatos, fatosStf, numeros, type Fato } from '@/lib/fatos'
import { nomeUf, partido } from '@/lib/formato'
import { cargo, campo, t } from '@/lib/idioma'
import { listaFontes, texto2026 } from '@/lib/gente'
import { usePessoa } from '@/lib/pessoa'
import type { Gente, MinistroStf, Perfil } from '@/lib/tipos'
import { url } from '@/lib/urls'
import { Aviso, Carregando, Externo, Falhou, Fonte, Foto, Ir } from './basico'

export const Fatos = ({ lista, className }: { lista: Fato[]; className?: string }) => (
  <dl className={cn('divide-y', className)}>
    {lista.map((x) => (
      <div key={x.nome} className="grid grid-cols-[8.5rem_1fr] gap-x-4 py-2.5">
        <dt className="text-muted-foreground">{x.nome}</dt>
        <dd>
          <span lang="pt-BR" className="font-medium">{x.valor}</span>
          {x.nota && <span className="block text-sm text-muted-foreground">{x.nota}</span>}
          <Fonte de={x.fontes} className="block" />
        </dd>
      </div>
    ))}
  </dl>
)

const Botoes = ({ children }: { children: ReactNode }) => <div className="mt-6 flex flex-wrap gap-2 [&>*]:max-sm:w-full">{children}</div>

export function Gaveta({ id }: { id: string }) {
  const { en } = useSite()
  const { a, p: perfil, vazio, erro } = usePessoa(id)
  const p = a.gente
  if (!p)
    return (
      <div className="p-6">
        <SheetTitle className="mb-6 pr-12 text-lg">{erro ? t('Pessoa não encontrada', 'Person not found') : t('Carregando', 'Loading')}</SheetTitle>
        {erro ? <Falhou erro={erro} /> : <Carregando linhas={5} />}
      </div>
    )
  const lista: Fato[] = a.tipo === 'stf' ? fatosStf(p as MinistroStf) : fatos(perfil ?? (p as Perfil), false)
  const m = a.ministerio
  const nums = perfil ? numeros(perfil) : []
  const linha = [m ? t('Comanda este ministério', 'Heads this ministry') : cargo(p.cargo), partido(p.partido), a.cidade ? `${a.cidade.nome} (${a.cidade.uf})` : nomeUf(p.uf)].filter(Boolean).join(' · ')
  const e26 = p.eleicao2026 && texto2026(p.eleicao2026, p.genero)
  const mandato = (perfil ?? (p as Perfil)).mandato as { obs?: string; obs_en?: string } | undefined
  const fontes = [...listaFontes((perfil as Gente | undefined)?.fontes ?? p.fontes), ...(p.fontes || !perfil ? [] : listaFontes(perfil.fonte))]
  return (
    <>
      <div className={'flex items-center gap-4 bg-palco py-6 pr-15 pl-6 text-palco-texto'}>
        {!m && <Foto p={p} className="size-28 rounded-xl bg-palco-2 text-palco-texto" />}
        <div className="min-w-0">
          <SheetTitle lang="pt-BR" className="text-2xl leading-tight font-extrabold text-balance text-inherit">{p.nome || t('Cargo vago', 'Vacant')}</SheetTitle>
          <p className="mt-1 text-palco-suave">{m && <span className="block">{campo(m.ministerio, m.ministerio_en)}</span>}{linha}</p>
        </div>
      </div>
      <div className="px-6 pt-5 pb-10">
        {nums.length > 0 && (
          <ul className={cn('mb-4 grid gap-2', nums.length === 1 ? 'grid-cols-1' : 'grid-cols-2')}>
            {nums.map((x) => (
              <li key={x.nome} className="rounded-lg bg-muted px-4 py-3">
                <span className="block text-xl leading-tight font-extrabold tabular-nums">{x.valor}</span>
                <span className="text-sm text-muted-foreground">{x.nome}</span>
              </li>
            ))}
          </ul>
        )}
        {m && (
          <Aviso className="mb-4" titulo={t('O que este ministério faz', 'What this ministry does')}>
            <p>{campo(m.oQueFaz, m.oQueFaz_en)}</p>
            {m.nota && <p className="mt-2">{campo(m.nota, m.nota_en)}</p>}
          </Aviso>
        )}
        {mandato?.obs && <Aviso className="mb-4"><p>{campo(mandato.obs, mandato.obs_en)}</p></Aviso>}
        <Fatos lista={lista} />
        {e26 && <p className="border-t py-2.5"><span lang={en && !p.eleicao2026?.txt_en ? 'pt-BR' : undefined}>{e26}</span> <Fonte de={p.eleicao2026?.fonte} className="block" /></p>}
        {vazio && <p>{vazio.txt} <Fonte de={vazio.fontes} className="block" /></p>}
        <Botoes>
          {!vazio && p.id && <Button asChild><Ir para={url.pessoa(p.id)}>{t('Ver o perfil completo', 'See the full profile')} <ArrowRight aria-hidden="true" /></Ir></Button>}
          {a.cidade && <Button asChild variant="outline"><Ir para={url.cidade(a.cidade.ibge)}>{t(`Ver a cidade: ${a.cidade.nome}`, `See the city: ${a.cidade.nome}`)}</Ir></Button>}
        </Botoes>
        {(perfil?.links?.oficial || p.url) && <p className="mt-4 text-sm"><Externo href={(perfil?.links?.oficial || p.url)!}>{t('Página oficial', 'Official page')}</Externo></p>}
        <Fonte de={fontes} atualizado={perfil?.atualizado ?? a.cidade?.atualizado ?? a.estado?.atualizado} className="mt-3 block" />
      </div>
    </>
  )
}
