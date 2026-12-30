import type { ReactNode } from 'react'
import { ArrowRight } from 'lucide-react'
import { cn } from 'cn'
import { Button } from '@/components/ui/button'
import { SheetTitle } from '@/components/ui/sheet'
import { useSite } from '@/lib/contexto'
import { comoEntrou, fatos, numeros, type Fato } from '@/lib/fatos'
import { dataLonga, idade, nomeUf, num, partido } from '@/lib/formato'
import { cargo, campo, frase, t } from '@/lib/idioma'
import { listaFontes, texto2026, useAchado, type Achado } from '@/lib/gente'
import type { Gente, MinistroStf } from '@/lib/tipos'
import { noSiteAtual, url } from '@/lib/urls'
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

/** Indicação, aprovação e saída de cada ministro do STF. */
export function fatosStf(m: MinistroStf): Fato[] {
  const l: Fato[] = []
  const i = m.indicacao
  if (i) l.push({ nome: t('Quem indicou', 'Nominated by'), valor: i.presidente, nota: dataLonga(i.data), fontes: i.fontes })
  const posse = typeof m.posse === 'string' ? m.posse : m.posse?.data
  if (posse) l.push({ nome: t('No STF desde', 'On the court since'), valor: dataLonga(posse) })
  if (m.aposentadoria) l.push({ nome: t('Pode ficar até', 'May stay until'), valor: dataLonga(m.aposentadoria.data), nota: t(`quando faz ${m.aposentadoria.idade} anos`, `when turning ${m.aposentadoria.idade}`), fontes: m.aposentadoria.fontes })
  const anos = idade(m.nascimento)
  if (anos) l.push({ nome: t('Idade', 'Age'), valor: t(`${anos} anos`, `${anos} years old`) })
  if (m.naturalidade) l.push({ nome: t('Nasceu em', 'Born in'), valor: m.naturalidade })
  return l
}

export function fatosEstado(a: Achado, p: Gente): Fato[] {
  const l: Fato[] = []
  const x = p as NonNullable<NonNullable<Achado['estado']>['governador']>
  if (x.desde) l.push({ nome: t('No cargo desde', 'In office since'), valor: dataLonga(x.desde), nota: campo(x.comoAssumiu, x.comoAssumiu_en) })
  else if (x.comoAssumiu) l.push({ nome: t('Como assumiu', 'How they took office'), valor: campo(x.comoAssumiu, x.comoAssumiu_en) })
  const ano = a.estado?.deputadosEstaduais?.eleicao
  if (x.votos != null && ano)
    l.push({
      nome: t(`Eleição de ${ano}`, `${ano} election`), valor: x.votos === 1 ? t('1 voto', '1 vote') : t(`${num(x.votos)} votos`, `${num(x.votos)} votes`), nota: comoEntrou(x.situacao2022, undefined, x.genero === 'F'),
      fontes: [{ veiculo: 'TSE', titulo: t(`Dados Abertos: resultados de ${ano}`, `Open Data: ${ano} results`), url: `https://dadosabertos.tse.jus.br/dataset/resultados-${ano}` }],
    })
  const anos = idade(x.nascimento)
  if (anos) l.push({ nome: t('Idade', 'Age'), valor: t(`${anos} anos`, `${anos} years old`) })
  if (x.nomeCivil && x.nomeCivil !== x.nome) l.push({ nome: t('Nome completo', 'Full name'), valor: x.nomeCivil })
  return l
}

export function fatosCidade(a: Achado, p: Gente): Fato[] {
  const l: Fato[] = []
  const pref = a.cidade?.prefeito?.id === p.id ? a.cidade?.prefeito : a.cidade?.vice?.id === p.id ? a.cidade?.vice : null
  if (p.desde) l.push({ nome: t('No cargo desde', 'In office since'), valor: dataLonga(p.desde), nota: campo(pref?.comoAssumiu, pref?.comoAssumiu_en) })
  else if (pref?.comoAssumiu) l.push({ nome: t('Como assumiu', 'How they took office'), valor: campo(pref.comoAssumiu, pref.comoAssumiu_en) })
  if (p.votos != null)
    l.push({ nome: t('Eleição de 2024', '2024 election'), valor: t(`${num(p.votos)} votos`, `${num(p.votos)} votes`), nota: [frase('situacao', p.situacao), pref && pref === a.cidade?.vice ? t('votos da chapa', 'votes for the ticket') : ''].filter(Boolean).join(' · ') })
  if (p.nomeCivil && p.nomeCivil !== p.nome) l.push({ nome: t('Nome completo', 'Full name'), valor: p.nomeCivil })
  return l
}

const Botoes = ({ children }: { children: ReactNode }) => <div className="mt-6 flex flex-wrap gap-2 [&>*]:max-sm:w-full">{children}</div>

export function Gaveta({ id }: { id: string }) {
  const { layout, en } = useSite()
  const a = useAchado(id)
  const p = a.gente
  if (!p)
    return (
      <div className="p-6">
        <SheetTitle className="mb-6 pr-12 text-lg">{a.erro ? t('Pessoa não encontrada', 'Person not found') : t('Carregando', 'Loading')}</SheetTitle>
        {a.erro ? <Falhou erro={a.erro} /> : <Carregando linhas={5} />}
      </div>
    )
  const perfil = a.perfil
  const lista: Fato[] = perfil ? fatos(perfil, false) : a.tipo === 'stf' ? fatosStf(p as MinistroStf) : a.tipo === 'cidade' ? fatosCidade(a, p) : a.tipo === 'estado' ? fatosEstado(a, p) : p.desde ? [{ nome: t('No cargo desde', 'In office since'), valor: dataLonga(p.desde) }] : []
  const m = a.ministerio
  const nums = perfil ? numeros(perfil) : []
  const linha = [m ? t('Comanda este ministério', 'Heads this ministry') : cargo(p.cargo), partido(p.partido), a.cidade ? `${a.cidade.nome} (${a.cidade.uf})` : nomeUf(p.uf)].filter(Boolean).join(' · ')
  const e26 = p.eleicao2026 && texto2026(p.eleicao2026, p.genero)
  const fontes = perfil
    ? [...listaFontes((perfil as { fontes?: Gente['fontes'] }).fontes)]
    : [...listaFontes(p.fontes), ...(a.tipo === 'cidade' ? listaFontes(a.cidade?.vereadores.fonte) : a.tipo === 'estado' && !p.fontes ? listaFontes(a.estado?.deputadosEstaduais?.fonte) : [])]
  return (
    <>
      <div className={cn(layout === 3 ? 'flex items-center gap-4 bg-palco py-6 pr-15 pl-6 text-palco-texto' : layout === 2 ? 'grid justify-items-center bg-palco px-6 pt-10 pb-6 text-center text-palco-texto' : 'flex items-center gap-5 px-6 pt-8 pr-16')}>
        {!m && <Foto p={p} className={layout === 2 ? 'size-44 rounded-[2rem] bg-palco-2 text-palco-texto' : layout === 3 ? 'size-28 rounded-xl bg-palco-2 text-palco-texto' : 'size-24 rounded-xl'} />}
        <div className="min-w-0">
          <SheetTitle lang="pt-BR" className={cn('leading-tight text-balance text-inherit', layout === 2 ? 'mt-4 text-2xl font-extrabold' : layout === 3 ? 'text-2xl font-extrabold' : 'text-xl font-semibold')}>{p.nome || t('Cargo vago', 'Vacant')}</SheetTitle>
          <p className={cn('mt-1', layout !== 1 ? 'text-palco-suave' : 'text-muted-foreground')}>{m && <span className="block">{campo(m.ministerio, m.ministerio_en)}</span>}{linha}</p>
        </div>
      </div>
      <div className="px-6 pt-5 pb-10">
        {nums.length > 0 && (
          <ul className={cn('mb-4 grid gap-2', nums.length === 1 ? 'grid-cols-1' : 'grid-cols-2')}>
            {nums.map((x) => (
              <li key={x.nome} className={cn('px-4 py-3', layout === 2 ? 'rounded-2xl bg-secondary' : 'rounded-lg bg-muted')}>
                <span className={cn('block text-xl leading-tight tabular-nums', layout !== 1 ? 'font-extrabold' : 'font-semibold')}>{x.valor}</span>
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
        <Fatos lista={lista} />
        {e26 && <p className="border-t py-2.5"><span lang={en && !p.eleicao2026?.txt_en ? 'pt-BR' : undefined}>{e26}</span> <Fonte de={p.eleicao2026?.fonte} className="block" /></p>}
        {a.tipo === 'busca' && <p>{t('A página desta pessoa ainda está no site atual.', 'This person’s page is still on the current site.')}</p>}
        <Botoes>
          {perfil && <Button asChild><Ir para={url.pessoa(p.id!)}>{t('Ver o perfil completo', 'See the full profile')} <ArrowRight aria-hidden="true" /></Ir></Button>}
          {a.cidade && <Button asChild variant="outline"><Ir para={url.cidade(a.cidade.ibge)}>{t(`Ver a cidade: ${a.cidade.nome}`, `See the city: ${a.cidade.nome}`)}</Ir></Button>}
          {!perfil && <Button asChild variant="outline"><a href={noSiteAtual(url.pessoa(p.id!), en)} target="_blank" rel="noopener noreferrer">{t('Ver no site atual', 'See on the current site')}<span className="sr-only"> {t('(abre em outra aba)', '(opens in a new tab)')}</span></a></Button>}
        </Botoes>
        {(perfil?.links?.oficial || p.url) && <p className="mt-4 text-sm"><Externo href={(perfil?.links?.oficial || p.url)!}>{t('Página oficial', 'Official page')}</Externo></p>}
        <Fonte de={fontes} atualizado={perfil?.atualizado ?? a.cidade?.atualizado ?? a.estado?.atualizado} className="mt-3 block" />
      </div>
    </>
  )
}
