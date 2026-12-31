import type { ReactNode } from 'react'
import { Aviso, comAspas, Externo } from '@/componentes/basico'
import { esfera, poderes } from '@/lib/cargos'
import { data, hoje, num } from '@/lib/formato'
import { campo, idioma, t } from '@/lib/idioma'
import type { InfoCasa, OndeVer as Onde, Perfil } from '@/lib/tipos'
import type { MandatoT } from '@/lib/trajetoria'
import { mesAno } from './Outros'
import { Dobra } from './Trajetoria'

const LAI = 'https://www.planalto.gov.br/ccivil_03/_ato2011-2014/2011/lei/l12527.htm'
const boa = (u?: string) => (u && /^https?:\/\/[^\s"'<>]+$/i.test(u) ? u : '')
type L = { url: string; nome: ReactNode; desc?: string }
type Nota = [string, string | undefined]
/** O texto só existe em português: em inglês, avisa o leitor de tela. */
const Pt = ({ pt, en }: { pt: string; en?: string }) => (idioma.en && en ? comAspas(en) : <span lang={idioma.en ? 'pt-BR' : undefined}>{pt}</span>)

const nomeCasa = (p: Perfil) =>
  campo(p.infoCasa?.casa, p.infoCasa?.casa_en) ||
  (p.uf === 'DF' ? t('Câmara Legislativa do Distrito Federal', 'Legislative Chamber of the Federal District') : t('Assembleia Legislativa', 'state legislature'))

function notas(i: InfoCasa | undefined, re: RegExp): Nota[] {
  const en = i?.notas_en?.length === i?.notas?.length ? i?.notas_en : undefined
  return (i?.notas ?? []).flatMap((n, k): Nota[] => (re.test(n) ? [[n, en?.[k]]] : []))
}

function propostasDaCamara(c: NonNullable<Onde['camara']>) {
  if (boa(c.propostas)) return c.propostas!
  return c.sistema === 'sapl' && boa(c.api) ? c.api!.replace(/\/api\/?$/, '') + '/materia/pesquisar-materia' : ''
}

const Links = ({ l }: { l: L[] }) =>
  l.length ? (
    <ul className="mt-3 max-w-2xl divide-y border-y">
      {l.map((x, i) => (
        <li key={i} className="py-2.5">
          <Externo href={x.url} className="font-medium">{x.nome}</Externo>
          {x.desc && <span className="block text-sm text-muted-foreground">{x.desc}</span>}
        </li>
      ))}
    </ul>
  ) : null

const PedirInformacao = () => (
  <Dobra titulo={t('Como pedir uma informação que não está na internet?', 'How to ask for information that is not online?')}>
    <p>
      {comAspas(t(
        'Pela Lei de Acesso à Informação, qualquer pessoa pode pedir informações a um órgão público, como uma Câmara, uma Assembleia, uma prefeitura ou um governo, sem precisar dizer por quê. O pedido é de graça, e a resposta tem que sair em até 20 dias (que podem virar 30, se o órgão explicar o motivo). Procure “Acesso à Informação” ou “e-SIC” no site oficial do órgão.',
        'Under the Access to Information Law, anyone can ask public bodies (such as city councils, state legislatures, city governments and state governments) for information, without having to say why. The request is free, and the answer must come within 20 days (which can become 30 if the body explains why). Look for “Acesso à Informação” or “e-SIC” on the body’s official website.',
      ))}{' '}
      <Externo href={LAI}>{t('Lei nº 12.527/2011', 'Law No. 12,527/2011')}</Externo>
    </p>
  </Dobra>
)

export const temOndeVer = (p: Perfil) =>
  (/^(dest|ver)$/.test(p.tipo) && !p.propostas) || (/^(gov|pref)$/.test(p.tipo) && (!p.propostas || (p.executivo?.leisSancionadas == null && p.executivo?.vetos == null)))
/** O que o site não tem desta pessoa, por quê, e em que endereço oficial procurar. */
export function OndeVer({ p }: { p: Perfil }) {
  if (!temOndeVer(p)) return null
  const k = p.tipo
  const ex = p.executivo
  const semProp = !p.propostas
  const semExec = ex?.leisSancionadas == null && ex?.vetos == null
  const i = p.infoCasa
  const cam = p.onde?.camara ?? {}
  const pre = p.onde?.prefeitura ?? {}
  const prop = propostasDaCamara(cam)
  const sic = boa(i?.sic) || boa(cam.sic)
  const pedir = t('Pedir a informação pela Lei de Acesso à Informação', 'Ask for the information under the Access to Information Law')
  const siteDa = t('Site oficial da ', 'Official website of the ') + nomeCasa(p)
  const l: L[] = []
  let ns: Nota[] = []
  let txt: string
  if (k === 'dest') {
    const df = p.uf === 'DF'
    txt = t(`As propostas de cada deputado ${df ? 'distrital' : 'estadual'} não estão neste site.`, `Each ${df ? 'district' : 'state'} deputy’s bills are not on this site.`)
    ns = notas(i, /propost|proposi/i)
    if (!ns.length) txt += t(' Não achamos essas informações publicadas num formato que o site consiga ler sozinho.', ' We could not find this information published in a format this site can read on its own.')
    if (boa(i?.site)) l.push({ url: i!.site!, nome: siteDa, desc: t('Lá dá para procurar as propostas de cada deputado.', 'You can look up each deputy’s bills there.') })
    if (sic) l.push({ url: sic, nome: pedir, desc: t('Canal oficial da ', 'Official channel of the ') + nomeCasa(p) + '.' })
  } else if (k === 'ver') {
    txt = t('As propostas de cada vereador não estão neste site.', 'Each city councilor’s bills are not on this site.')
    ns = notas(i, /propost|proposi/i)
    if (cam.propostasOnline === false) {
      txt += t(' Não achamos as propostas dos vereadores publicadas no site oficial da Câmara Municipal.', ' We did not find the councilors’ bills published on the City Council’s official website.')
      if (cam.motivo) ns.push([cam.motivo, cam.motivo_en])
    }
    if (prop && cam.propostasOnline !== false) l.push({ url: prop, nome: t('Propostas no sistema oficial da Câmara Municipal', 'Bills on the City Council’s official system'), desc: t('A Câmara mostra lá as propostas de cada vereador.', 'The City Council shows each councilor’s bills there.') })
    if (boa(i?.site) || boa(cam.site)) l.push({ url: boa(i?.site) || cam.site!, nome: t('Site oficial da Câmara Municipal', 'Official website of the City Council') })
    if (sic) l.push({ url: sic, nome: pedir, desc: t('Canal oficial da Câmara Municipal.', 'The City Council’s official channel.') })
  } else {
    const gov = k === 'gov'
    const c = poderes(p)
    txt =
      semProp && semExec
        ? t(`As leis que ${c.chefe} assinou, os vetos e os projetos que mandou para ${c.casa} não estão neste site.`, `The laws ${c.chefe} signed, the vetoes and the bills sent to ${c.casa} are not on this site.`)
        : semExec
          ? t(`As leis que ${c.chefe} assinou e os vetos não estão neste site.`, `The laws ${c.chefe} signed and the vetoes are not on this site.`)
          : t(`Os projetos que ${c.chefe} mandou para ${c.casa} não estão neste site.`, `The bills ${c.chefe} sent to ${c.casa} are not on this site.`)
    if (!gov) ns = notas(i, /prefeit|executivo/i)
    const dio = pre.diarioOficial ?? p.diarioOficial
    // onde o robô procurou as leis da prefeitura e por que a contagem não é segura
    const lf = !gov && semExec && pre.leis?.motivo ? pre.leis : undefined
    if (lf && boa(lf.url))
      l.push({
        url: lf.url!,
        desc: campo(lf.motivo, lf.motivo_en),
        nome: lf.nome ? <Pt pt={lf.nome} /> : lf.tipo === 'legislacao' ? t('Página de leis do site oficial da prefeitura', 'Laws page of the city government’s official website') : t('Diário Oficial', 'Official Gazette'),
      })
    else if (lf) ns.push([lf.motivo!, lf.motivo_en])
    if (semExec && dio?.url && boa(dio.url) && !(boa(lf?.url) && lf!.tipo === 'diario'))
      l.push({
        url: dio.url,
        nome: dio.nome ? <Pt pt={dio.nome} /> : t('Diário Oficial', 'Official Gazette'),
        desc: gov
          ? t('É onde saem as leis, os vetos e os decretos do governo do estado.', 'Where the state government’s laws, vetoes and decrees are published.')
          : t('É onde saem as leis, os vetos e os decretos da prefeitura.', 'Where the city government’s laws, vetoes and decrees are published.'),
      })
    if (gov && boa(i?.site)) l.push({ url: i!.site!, nome: siteDa, desc: t('Os projetos do governo e as leis do estado passam por lá.', 'The government’s bills and the state’s laws go through there.') })
    if (!gov) {
      if (prop) l.push({ url: prop, nome: t('Projetos no sistema oficial da Câmara Municipal', 'Bills on the City Council’s official system'), desc: t('Os projetos que a prefeitura manda passam pela Câmara.', 'The bills the city government sends go through the City Council.') })
      if (boa(pre.transparencia)) l.push({ url: pre.transparencia!, nome: t('Portal da Transparência da prefeitura', 'City government’s transparency portal'), desc: t('Mostra quanto a prefeitura recebe e gasta.', 'Shows how much the city government receives and spends.') })
      if (boa(pre.site)) l.push({ url: pre.site!, nome: t('Site oficial da prefeitura', 'Official website of the city government') })
      if (boa(pre.sic)) l.push({ url: pre.sic!, nome: pedir, desc: t('Canal oficial da prefeitura.', 'The city government’s official channel.') })
    }
  }
  const conferido = cam.conferido || pre.conferido
  return (
    <div className="max-w-3xl">
      <p className="max-w-prose">{txt}</p>
      {!!ns.length && (
        <ul className="mt-2 max-w-prose list-disc space-y-1 pl-5 text-muted-foreground">
          {ns.map(([a, b]) => <li key={a}><Pt pt={a} en={b} /></li>)}
        </ul>
      )}
      <Links l={l} />
      {!!l.length && conferido && <p className="mt-2 text-sm text-muted-foreground">{t('Endereços oficiais conferidos em', 'Official addresses checked on')} {data(conferido)}.</p>}
      <PedirInformacao />
    </div>
  )
}

/** Num mandato que já acabou: por que o site não tem a informação, e onde ela está. */
export function SemDados({ v, md, oque }: { v: Perfil; md: MandatoT; oque: 'propostas' | 'leis' | 'votacoes' | 'gastos' }) {
  const m = md.m
  const c = md.c
  const i = v.infoCasa
  const cam = v.onde?.camara ?? {}
  const pre = v.onde?.prefeitura ?? {}
  const vice = /^(vp|vgov|vpref)$/.test(c)
  const l: L[] = []
  if (m) {
    if (oque === 'propostas' && v.antigo?.lista) l.push({ url: v.antigo.lista, nome: m.casa === 'camara' ? t('Propostas na busca oficial da Câmara', 'Bills on the Chamber’s official search') : t('Propostas no site do Senado', 'Bills on the Senate website') })
    l.push(
      m.casa === 'camara'
        ? { url: 'https://www.camara.leg.br/deputados/' + m.id, nome: t('Página na Câmara dos Deputados', 'Page at the Chamber of Deputies') }
        : { url: 'https://www25.senado.leg.br/web/senadores/senador/-/perfil/' + m.id, nome: t('Página no Senado Federal', 'Page at the Federal Senate') },
    )
  } else if (!(vice && oque === 'propostas')) {
    const e = esfera(c)
    if (e === 'estado' && boa(i?.site)) l.push({ url: i!.site!, nome: t('Site oficial da ', 'Official website of the ') + nomeCasa(v) })
    if (e === 'cidade') {
      const prop = propostasDaCamara(cam)
      if (prop && cam.propostasOnline !== false && oque !== 'gastos') l.push({ url: prop, nome: t('Propostas no sistema oficial da Câmara Municipal', 'Bills on the City Council’s official system') })
      if (boa(i?.site) || boa(cam.site)) l.push({ url: boa(i?.site) || cam.site!, nome: t('Site oficial da Câmara Municipal', 'Official website of the City Council') })
      if (c === 'pref' && boa(pre.site)) l.push({ url: pre.site!, nome: t('Site oficial da prefeitura', 'Official website of the city government') })
    }
    if (c === 'pres' && oque === 'leis') {
      l.push({ url: 'https://www4.planalto.gov.br/legislacao/portal-legis/legislacao-1/leis-ordinarias', nome: t('Leis federais, por ano (Palácio do Planalto)', 'Federal laws, by year (Presidential Palace)') })
      l.push({ url: 'https://www.congressonacional.leg.br/materias/vetos', nome: t('Vetos presidenciais (Congresso Nacional)', 'Presidential vetoes (National Congress)') })
    }
    if (c === 'pres' && oque === 'propostas') l.push({ url: 'https://dadosabertos.camara.leg.br/swagger/api.html#staticfile', nome: t('Dados abertos da Câmara: proposições de cada ano', 'Chamber of Deputies open data: bills of each year') })
  }
  const z = m?.fez
  const leis = z?.lei ?? 0
  const casas = c === 'ver' ? t('Câmaras Municipais', 'city council') : t('Assembleias Legislativas', 'state legislature')
  let txt: string
  if (oque === 'propostas') {
    if (vice) txt = t('Quem é vice não apresenta projetos como titular: substitui o titular quando ele viaja ou se afasta, e assume o cargo se ele sair de vez.', 'A vice does not file bills as the office holder: they stand in when the office holder travels or steps away, and take over if they leave for good.')
    else if (m && z && !z.prop) txt = t(`Não apresentou propostas ${m.casa === 'camara' ? 'na Câmara' : 'no Senado'} neste mandato, segundo os dados abertos.`, `Did not file any bills ${m.casa === 'camara' ? 'in the Chamber of Deputies' : 'in the Senate'} in this term, according to the open data.`)
    else if (m) txt = t(`A lista das propostas deste mandato não está neste site.${z ? ` Pelos dados abertos, foram ${num(z.prop ?? 0)} (${num(leis)} ${leis === 1 ? 'virou lei' : 'viraram lei'}).` : ''}`, `The list of bills from this term is not on this site.${z ? ` According to the open data, there were ${num(z.prop ?? 0)} (${num(leis)} became law).` : ''}`)
    else if (c === 'pres') txt = t('O site reúne as propostas que o presidente manda ao Congresso só no mandato de hoje. As deste mandato não estão aqui.', 'This site gathers the bills the President sends to Congress only for the current term. Those from this term are not here.')
    else if (c === 'gov') txt = t('O site não reúne as propostas que o governo do estado mandou à Assembleia neste mandato.', 'This site does not gather the bills the state government sent to the legislature in this term.')
    else if (c === 'pref') txt = t('O site não reúne as propostas que a prefeitura mandou à Câmara Municipal neste mandato.', 'This site does not gather the bills the city government sent to the city council in this term.')
    else txt = t(`O site só tem as propostas das ${casas} no mandato de hoje. As deste mandato ficam no site oficial da Casa.`, `This site only has ${casas} bills for the current term. Those from this term are on the legislature’s official website.`)
  } else if (oque === 'leis')
    txt =
      c === 'pres'
        ? t('O site conta as leis sancionadas e os vetos só do mandato de hoje. Os deste mandato estão nos sites oficiais abaixo.', 'This site counts the laws signed and the vetoes only for the current term. Those from this term are on the official websites below.')
        : t('O site conta as leis sancionadas e os vetos só do mandato de hoje, e só onde o governo publica de um jeito que dá para ler.', 'This site counts the laws signed and the vetoes only for the current term, and only where the government publishes them in a readable way.')
  else if (oque === 'votacoes') {
    // a legislatura de hoje: começa em 1º de fevereiro, de 4 em 4 anos
    const ano = Number(hoje().slice(0, 4)) - (hoje().slice(5) < '02-01' ? 1 : 0)
    const desde = mesAno(`${2023 + 4 * Math.floor((ano - 2023) / 4)}-02`)
    txt = m
      ? t(`O site guarda as votações só de quem está no cargo hoje, desde ${desde}. As deste mandato estão no site oficial.`, `This site only keeps the votes of those in office today, since ${desde}. Those from this term are on the official website.`)
      : t(`O site só tem as votações das ${casas} no mandato de hoje, e só onde a Casa publica o voto de cada um.`, `This site only has ${casas} votes for the current term, and only where the legislature publishes each member’s vote.`)
  } else txt = t('O site mostra os gastos só de quem está no cargo hoje. Os deste mandato estão com a Casa.', 'This site only shows the spending of those in office today. Spending from this term is kept by the legislature.')
  return (
    <Aviso className="max-w-3xl">
      <p>{txt}</p>
      <Links l={l} />
    </Aviso>
  )
}
