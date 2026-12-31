import { useState } from 'react'
import { Navigate, useLocation, useSearchParams } from 'react-router'
import { cn } from 'cn'
import { Button } from '@/components/ui/button'
import { Externo, Fonte, Ir } from '@/componentes/basico'
import { ArrowRight } from 'lucide-react'
import { Dobra, botaoGrande, fraseGrande, SaberMais } from '@/componentes/Dobra'
import { Fatos } from '@/componentes/Gaveta'
import { Folha, Palco } from '@/componentes/Palco'
import { constituicao } from '@/diagramas/pecas'
import { useDados } from '@/lib/dados'
import { trabalho } from '@/lib/cargos'
import { fatos } from '@/lib/fatos'
import { data, dataLonga, dinheiro, doEstado, noEstado, nomeUf, num, partido } from '@/lib/formato'
import { t } from '@/lib/idioma'
import { url, useMonta, useRolaAte } from '@/lib/urls'
import type { Fonte as TFonte, Perfil } from '@/lib/tipos'
import type { Achado } from '@/lib/gente'
import { useHistoria } from '@/lib/trajetoria'
import { Completo, Esperando, Mandatos, SemNome, Vendo } from './Pessoa'
import { ListaFontes, Topo } from './Topo'
import { useDaPessoa } from './cabecalho'
import { Trajetoria } from './Trajetoria'

type Ficha = {
  id: string; link?: string; tipo: string; cargo: string; uf: string; nome: string; nomeCivil?: string; genero?: 'M' | 'F'; partido?: string; foto?: string; turno?: number; votos?: number; votosDaChapa?: boolean
  situacao: string; situacao_en?: string; posse: string; fim: string; nascimento?: string; ufNascimento?: string; escolaridade?: string; ocupacao?: string; tse: string
  chapa?: { id: string; nome: string; link?: string }; suplentes?: Ficha[]; bens?: { total: number; itens?: [number | string, number][] }; federacao?: { nome: string; sigla?: string | null; partidos?: string[] }
}
type Grupo = { presidente?: Ficha; vice?: Ficha; governador?: Ficha }
type Eleitos = {
  presidencia?: Grupo; governo?: Grupo; senado?: { eleitos: Ficha[] }; camara?: { membros: Ficha[] }; assembleia?: { membros: Ficha[] }; turnos?: Record<string, string>; tiposBem?: Record<string, [string, string?]>
  fontes: { resultados?: TFonte; candidaturas?: TFonte; bens?: TFonte; posse?: TFonte[] }; atualizado: string
}
const CARGO_EN: Record<string, string> = { pres: 'President', vp: 'Vice President', gov: 'governor', vgov: 'vice governor', sen: 'senator', supl1: '1st alternate senator', supl2: '2nd alternate senator', dep: 'federal deputy', dest: 'state deputy', dist: 'district deputy' }
const cargoEn = (x: Ficha) => CARGO_EN[x.tipo === 'dest' && x.uf === 'DF' ? 'dist' : x.tipo] ?? ''
const minus = (s: string) => s.charAt(0).toLowerCase() + s.slice(1)
const fichas = (d: Eleitos) => [
  ...[d.presidencia, d.governo].flatMap((g) => [g?.presidente, g?.vice, g?.governador]), ...(d.senado?.eleitos ?? []).flatMap((s) => [s, ...(s.suplentes ?? [])]), ...(d.camara?.membros ?? []), ...(d.assembleia?.membros ?? []),
].filter((x): x is Ficha => !!x)
const LIMITE = 12

/** Quem foi eleito em 2026 e ainda não tem cargo. Depois da posse, a pessoa passa a ter o perfil do cargo.
 *  `de`: quem já tem um cargo hoje e escolheu, no perfil, o mandato que vai começar. */
export default function Eleito26({ id, de }: { id: string; de?: Perfil }) {
  const { h, erro: erroH } = useHistoria(de ?? (id.startsWith('e26-') ? { id } : null))
  const prox = h?.futuro
  const uf = de ? prox && (/^v?p(res)?$/.test(prox.c) ? 'BR' : prox.uf) : /^e26-([A-Z]{2})-\d+$/.exec(id)?.[1]
  const { dado: d, erro } = useDados<Eleitos>(uf && `eleitos/${uf}.json`)
  const monta = useMonta()
  const [todos, setTodos] = useState(false)
  const [q] = useSearchParams()
  const alvo = useLocation().hash.slice(1)
  const l = d ? fichas(d) : []
  const x = l.find((y) => (de ? y.link === id && !/^supl/.test(y.tipo) : y.id === id))
  useRolaAte(x && /^(fontes|trajetoria|historico)$/.test(alvo) ? alvo.replace('historico', 'trajetoria') : undefined)
  useDaPessoa(x ? { id: de?.id ?? id, tipo: x.tipo, nome: x.nome, cargo: x.cargo, uf: x.uf, genero: x.genero } : null)
  if (!x && !erro && !d && uf) return <Esperando />
  if (!x || !d)
    return (
      <>
        <SemNome erro={new Error('404')} />
        <Palco className="pt-2 pb-6"><h1 className="mx-auto max-w-3xl text-3xl font-extrabold">{t('Esta página não está mais aqui', 'This page is no longer here')}</h1></Palco>
        <div className="mx-auto max-w-3xl px-4 pt-6 md:px-6">
          <p className="max-w-prose">{t('Ela mostrava alguém eleito em 2026, antes da posse. Depois da posse, cada pessoa eleita aparece na lista de quem está no cargo. Procure pelo nome:', 'It showed someone elected in 2026, before they took office. After taking office, each person appears on the list of people in office. Search by name:')}</p>
          <p className="mt-6 flex flex-wrap gap-2">
            <Button asChild><Ir para={url.brasil() + '#procurar'}>{t('Procurar um político', 'Search for a politician')}</Ir></Button>
            <Button asChild variant="outline"><Ir para={url.estado()}>{t('Ver meu estado', 'See the states')}</Ir></Button>
          </p>
        </div>
      </>
    )
  // quem já tem cargo hoje tem um perfil só: o de hoje
  if (!de && x.link && x.link !== id) return <Navigate replace to={monta(url.pessoa(x.link))} />

  const f = x.genero === 'F'
  const supl = /^supl[12]$/.test(x.tipo)
  const titular = x.chapa && (l.find((y) => y.id === x.chapa!.id) ?? x.chapa)
  const fTse = (oque: string, quando?: string): TFonte => ({ veiculo: 'TSE', titulo: `DivulgaCandContas: ${oque} ${x.nome} (2026)`, url: x.tse, data: quando ?? d.atualizado })
  const fCand = fTse('candidatura de', d.fontes.candidaturas?.data)
  const fBens = fTse('bens declarados por', d.fontes.bens?.data)
  const eleito = t(`Eleit${f ? 'a' : 'o'} ${minus(x.cargo)} em 2026`, `Elected ${cargoEn(x)} in 2026`)
  const p = {
    id, tipo: supl ? 'supl' : x.tipo, uf: x.uf, nome: x.nome, nomeCivil: x.nomeCivil, genero: x.genero, partido: x.partido, foto: de?.foto ?? x.foto, cargo: x.cargo, nascimento: x.nascimento ?? de?.nascimento,
    naturalidade: x.ufNascimento ? nomeUf(x.ufNascimento) : de?.naturalidade, escolaridade: x.escolaridade, escolaridadeFonte: fCand, ocupacao: x.ocupacao ? { txt: x.ocupacao, ano: 2026, fonte: fCand } : undefined,
    eleicao: { ano: 2026, cargo: x.cargo, votos: x.votos, situacao: x.situacao + (x.votosDaChapa ? ' (votos da chapa)' : ''), situacao_en: (x.situacao_en ?? '') + (x.votosDaChapa ? ' (votes for the whole ticket)' : ''), fonte: d.fontes.resultados ?? fCand },
    bens: x.bens ? { ano: 2026, total: x.bens.total, fonte: fBens } : null,
  } as Perfil
  // um cargo que a pessoa já teve antes
  if (!de && q.get('mandato')) return <Completo base={p} a={{} as Achado} />
  const dia = d.turnos?.[String(x.turno)]
  const br = x.uf === 'BR'
  const pelo = br ? t('pelo Brasil', 'for Brazil') : t(doEstado(x.uf).replace(/^do /, 'pelo ').replace(/^da /, 'pela ').replace(/^de /, 'por '), `for ${x.uf === 'DF' ? 'the ' : ''}${nomeUf(x.uf)}`)
  const onde = br ? t('no Brasil', 'in Brazil') : noEstado(x.uf)
  const txt = supl
    ? t(`${x.nome} foi eleit${f ? 'a' : 'o'} ${minus(x.cargo)}${titular ? `, na chapa de ${titular.nome}` : ''}${dia ? `, em ${dataLonga(dia)}` : ''}. O suplente não toma posse junto com o senador: assume a vaga se o senador sair (para ser ministro, por exemplo) ou se a vaga ficar aberta. Até lá, não tem cargo.`,
      `${x.nome} was elected ${cargoEn(x)}${titular ? `, on ${titular.nome}’s ticket` : ''}${dia ? `, on ${dataLonga(dia)}` : ''}. An alternate does not take office with the senator: ${f ? 'she' : 'he'} takes the seat if the senator leaves (to become a minister, for example) or if the seat becomes vacant. Until then, ${f ? 'she' : 'he'} holds no office.`)
    : t(`${x.nome} foi eleit${f ? 'a' : 'o'} ${minus(x.cargo)} ${pelo}${dia ? ` em ${dataLonga(dia)}${x.turno === 2 ? ' (2º turno)' : ''}` : ''} e toma posse em ${dataLonga(x.posse)}, para o mandato de ${x.posse.slice(0, 4)} a ${x.fim.slice(0, 4)}. ${de ? 'Este mandato ainda não começou: não há propostas, votos nem gastos dele para mostrar.' : `Até a posse, ${f ? 'ela' : 'ele'} não tem o cargo: esta página mostra o que ${f ? 'ela' : 'ele'} declarou ao TSE quando se candidatou. Na posse, ${f ? 'ela' : 'ele'} passa a aparecer na lista de quem está no cargo.`}`,
      `${x.nome} was elected ${cargoEn(x)} ${pelo}${dia ? ` on ${dataLonga(dia)}${x.turno === 2 ? ' (runoff)' : ''}` : ''} and takes office on ${dataLonga(x.posse)}, for the ${x.posse.slice(0, 4)}–${x.fim.slice(0, 4)} term. ${de ? 'This term has not started yet: it has no bills, votes or expenses to show.' : `Until then, ${f ? 'she' : 'he'} does not hold the office: this page shows what ${f ? 'she' : 'he'} declared to the TSE when running. Once in office, ${f ? 'she' : 'he'} will appear on the list of people in office.`}`)
  const lead = supl
    ? t(`Foi eleit${f ? 'a' : 'o'} ${minus(x.cargo)} em 2026. Só assume se a vaga do senador ficar aberta.`, `Elected ${cargoEn(x)} in 2026. ${f ? 'She' : 'He'} only takes the seat if it becomes vacant.`)
    : t(`Foi eleit${f ? 'a' : 'o'} ${minus(x.cargo)} ${pelo} em 2026. Toma posse em ${dataLonga(x.posse)}.`, `Elected ${cargoEn(x)} ${pelo} in 2026. Takes office on ${dataLonga(x.posse)}.`)
  const trab = !supl && trabalho(p)
  const itens = x.bens?.itens ?? []
  const fed = x.federacao
  const elo = 'font-semibold underline underline-offset-3'
  return (
    <>
      <Topo p={p} tempo={false} sub={[partido(x.partido), br ? '' : nomeUf(x.uf)].filter(Boolean).join(' · ')} chips={[eleito, supl ? titular && t(`Na chapa de ${titular.nome}`, `On ${titular.nome}’s ticket`) : t(`Toma posse em ${dataLonga(x.posse)}`, `Takes office on ${dataLonga(x.posse)}`)]}>{h && <Mandatos h={h} md={de && prox} p={p} />}</Topo>
      {de && prox && h && <Vendo md={prox} h={h} g={x.genero} />}
      <Folha className="text-[0.9375rem]">
        <p className={cn(fraseGrande, 'max-w-4xl')}>{lead}</p>
        {trab && <p className="mt-3 max-w-prose text-lg leading-snug font-semibold">{trab}</p>}
        <Button asChild className={cn(botaoGrande, 'mt-6 max-sm:w-full')}><Ir para={(br ? url.brasil() + '?' : url.estado(x.uf) + '&') + 'mandato=2027'}>{t(`Ver todos que assumem ${onde}`, `See everyone taking office ${onde}`)}<ArrowRight aria-hidden="true" className="size-6" strokeWidth={2.6} /></Ir></Button>
        <SaberMais>
          <Dobra titulo={supl ? t('Quando um suplente assume?', 'When does an alternate take the seat?') : t('Como foi a eleição?', 'How did the election go?')} dica={supl ? t('A regra, a chapa e a candidatura.', 'The rule, the ticket and the candidacy.') : t('Quando foi, por quanto tempo vale e o que muda na posse.', 'When it was, how long the term is and what changes when they take office.')}>
            <div className="space-y-3">
              <p className="max-w-prose">{txt}</p>
              <Fonte de={supl ? constituicao('arts. 46, § 3º, e 56, § 1º', 'suplentes', 'alternates') : constituicao('arts. 27, 28, 44, 46 e 82', 'mandatos e posse', 'terms and taking office')} />
              {fed && (
                <p className="mt-3 max-w-prose">
                  <b>{t('Federação:', 'Federation:')}</b> <span lang="pt-BR">{fed.nome}{fed.sigla && ` (${fed.sigla})`}{!!fed.partidos?.length && ` – ${fed.partidos.slice(0, -1).join(', ')}${fed.partidos.length > 1 ? t(' e ', ' and ') : ''}${fed.partidos.at(-1)}`}</span>. {t('Uma federação junta partidos que atuam como se fossem um só, por pelo menos 4 anos.', 'A federation brings parties together to act as if they were one, for at least 4 years.')}{' '}
                  <Fonte de={{ veiculo: 'Planalto', titulo: t('Lei nº 9.096/1995 (Lei dos Partidos Políticos), art. 11-A', 'Law No. 9,096/1995 (Political Parties Law), art. 11-A (in Portuguese)'), url: 'https://www.planalto.gov.br/ccivil_03/leis/l9096.htm', data: '2021-09-29' }} />
                </p>
              )}
              {titular && <p>{supl ? t('Senador da chapa:', 'Senator on the ticket:') : t('Na chapa de', 'On the ticket of')} <Ir para={url.pessoa(titular.link || titular.id)} className={elo}><span lang="pt-BR">{titular.nome}</span></Ir></p>}
              {!!x.suplentes?.length && (
                <p>{t('Suplentes (assumem se a vaga ficar aberta):', 'Alternates (they take the seat if it becomes vacant):')}{' '}
                  {x.suplentes.map((s, k) => <span key={s.id}>{k > 0 && '; '}{s.tipo === 'supl1' ? t('1º', '1st') : t('2º', '2nd')} <Ir para={url.pessoa(s.link || s.id)} className={elo}><span lang="pt-BR">{s.nome}</span></Ir> ({partido(s.partido)})</span>)}
                </p>
              )}
              <p><Externo href={x.tse}>{t('Ver a candidatura no site do TSE (DivulgaCandContas)', 'See the candidacy on the TSE website (DivulgaCandContas)')}</Externo></p>
            </div>
          </Dobra>
          <Dobra titulo={t('Quem é', 'Who they are')} dica={t('Idade, estudos, profissão e votos.', 'Age, education, occupation and votes.')}>
            <Fatos lista={fatos(p)} className="max-w-3xl" />
          </Dobra>
          {(!de || x.bens) && (
            <Dobra titulo={t('O que declarou ter', 'What they declared to own')} dica={t('Os bens que a própria pessoa informou ao TSE.', 'The assets the person reported to the TSE.')}>
              <div className="max-w-3xl">
                {itens.length ? (
                  <>
                    <p>{t(`${itens.length === 1 ? '1 bem' : `${num(itens.length)} bens`}, que somam ${dinheiro(x.bens!.total)}, em ordem de declaração:`, `${itens.length === 1 ? '1 asset' : `${num(itens.length)} assets`}, adding up to ${dinheiro(x.bens!.total)}, in the order they were declared:`)}</p>
                    <ul className="mt-2 divide-y">
                      {(todos ? itens : itens.slice(0, LIMITE)).map(([tipo, v], k) => {
                        const nome = d.tiposBem?.[tipo] ?? ['Outros bens', 'Other assets']
                        return <li key={k} className="flex justify-between gap-4 py-2"><span>{t(nome[0], nome[1] ?? nome[0])}</span><b className="shrink-0 tabular-nums">{dinheiro(v)}</b></li>
                      })}
                    </ul>
                    {!todos && itens.length > LIMITE && <Button variant="outline" className="mt-3" onClick={() => setTodos(true)}>{t(`Mostrar os outros ${num(itens.length - LIMITE)}`, `Show the other ${num(itens.length - LIMITE)}`)}</Button>}
                  </>
                ) : <p>{t('A lista de bens desta candidatura no TSE está vazia.', 'The list of assets for this candidacy at the TSE is empty.')}</p>}
                <p className="mt-3 max-w-prose text-sm text-muted-foreground">{t('Valores que a própria pessoa declarou ao se candidatar. É uma lista de bens: não mostra dívidas nem renda. A descrição de cada bem (como o endereço de um imóvel) fica na página da candidatura, no site do TSE.', 'Amounts the person declared when running for office. It is a list of assets: it does not show debts or income. The description of each asset (such as a property’s address) is on the candidacy page, on the TSE website.')}</p>
                <Fonte de={fBens} className="mt-1 block" />
              </div>
            </Dobra>
          )}
          <Dobra id="trajetoria" aberta={alvo === 'historico'} titulo={t('A história na política', 'Political history')} dica={t('As eleições e os cargos, do mais novo para o mais antigo.', 'Elections and offices, from newest to oldest.')}>
            <Trajetoria p={p} h={h} erro={erroH} sel={prox} para={(y) => monta(url.pessoa(id) + (y.hoje ? '' : '&mandato=' + encodeURIComponent(y.id)))} />
          </Dobra>
          <Dobra id="fontes" titulo={t('Todas as fontes desta página', 'All the sources on this page')} dica={t('De onde vem cada informação.', 'Where each piece of information comes from.')}>
            <ListaFontes l={[fCand, d.fontes.resultados, d.fontes.candidaturas, fBens, ...(d.fontes.posse ?? [])].filter((s): s is TFonte => !!s)} />
            <p className="mt-3 text-sm text-muted-foreground">{t('Dados de', 'Data from')} {data(d.atualizado)}. {t('Foto:', 'Photo:')} TSE (DivulgaCandContas)</p>
          </Dobra>
        </SaberMais>
      </Folha>
    </>
  )
}
