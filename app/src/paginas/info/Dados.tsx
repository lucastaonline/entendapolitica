import { useState } from 'react'
import { caixaAberta, calendarios, chaves, cofre, degraus, lacre, mapaDobrado, noticia, tresPoderes, urna } from '@/diagramas/entenda/pecasEntenda'
import { camara, prefeitura } from '@/diagramas/modelosCidade'
import { cadeira, casaCamara, casaSenado, constituicaoLivro, folhaLei, palacioEstado, palacioPlanalto, sabatina, stf, votantes } from '@/diagramas/modelosPoderes'
import { painelVotos } from '@/diagramas/modelosVotos'
import { Passo, Passos } from '@/diagramas/Passos'
import { Fonte } from '@/componentes/basico'
import { useDados } from '@/lib/dados'
import { listaFontes } from '@/lib/gente'
import { useCabecaFixa } from '@/lib/cabeca'
import { t } from '@/lib/idioma'
import { cabeca } from './cabecaDados'
import type { Fonte as TipoFonte } from '@/lib/tipos'
import { url, useDesce } from '@/lib/urls'
import { ampulheta, assinouJunto, duasJuntas, levouEmbora, listaDeApoio, outraEtapa, programa, quemEscreveu, retrato, semClasse, siteEPessoa } from './desenhos'
import { pagina } from './textoDados'
import { Abre, ComDesenho, Desenho, Fim, Folha, NestaPagina, Parte, Topo } from './partes'
import { Blocos, nosso, Rico } from './Rico'
import type { Secao } from './tipos'

const LUGARES = [casaCamara, casaSenado, palacioPlanalto, urna, camara, folhaLei, mapaDobrado, constituicaoLivro, noticia, retrato, stf]
const SITUACOES: Record<string, () => string> = { lei: folhaLei, aprovada: outraEtapa, andando: sabatina, junta: duasJuntas, arquivada: caixaAberta, rejeitada: painelVotos, parada: ampulheta, retirada: levouEmbora, outra: semClasse }
const LIMITES = [painelVotos, cofre, camara, palacioEstado, prefeitura, calendarios, votantes, retrato, degraus, stf, lacre, () => cadeira()]

export default function Dados() {
  useCabecaFixa(cabeca, url.dados)
  useDesce(true)
  const [fontes, situacao, autor, limites, atualizacao, publicos] = pagina.secoes
  return (
    <>
      <Topo p={pagina} resumo={false}>
        <Passos className="[&_.bg-border]:bg-white/30 md:max-w-4xl md:grid-cols-3">
          <Passo H="h2" desenho={tresPoderes} titulo={t('Os órgãos oficiais publicam', 'Official bodies publish')}><Rico de={['Quase tudo aqui vem de **órgãos oficiais**, em **dados abertos**: arquivos que o governo publica para qualquer pessoa usar.', 'Almost everything here comes from **official bodies**, as **open data**: files that the government publishes for anyone to use.']} /></Passo>
          <Passo H="h2" desenho={programa} titulo={t('Um programa busca', 'A program fetches')}>{t('Ele lê esses arquivos sozinho, todo dia de manhã, e guarda o que mudou.', 'It reads these files by itself, every morning, and keeps what changed.')}</Passo>
          <Passo H="h2" desenho={siteEPessoa} titulo={t('Você vê aqui, com a fonte', 'You see it here, with the source')}>{t('O que não vem pronto foi pesquisado à mão, sempre com fonte.', 'What does not come ready-made was researched by hand, always with a source.')}</Passo>
        </Passos>
        <NestaPagina l={pagina.secoes.slice(0, 5)} />
      </Topo>
      <Folha>
        <Parte s={fontes}>
          <Experimente />
          <ul className="mt-4 grid border-b lg:grid-cols-2 lg:gap-x-10">{fontes.itens!.map((i, n) => <ComDesenho key={n} i={i} de={LUGARES[n]} />)}</ul>
        </Parte>
        <Parte s={situacao}><Situacoes s={situacao} /></Parte>
        <Parte s={autor}>
          <ul className="mt-4 grid gap-x-10 border-b lg:grid-cols-3">{autor.itens!.map((i, n) => <ComDesenho key={n} i={i} de={[quemEscreveu, assinouJunto, listaDeApoio][n]} />)}</ul>
        </Parte>
        <Parte s={limites}>
          <ul className="mt-4 divide-y border-y">
            {limites.itens!.map((i, n) => (
              <li key={n}>
                <Abre titulo={<><Desenho de={LIMITES[n]} className="w-14" /><h3 className="flex-1 text-lg leading-tight font-extrabold">{nosso(i.titulo!)}</h3></>}>
                  <div className="max-w-3xl space-y-3 pt-1 pb-5 md:pl-[4.25rem]"><Blocos de={i.corpo} /></div>
                </Abre>
              </li>
            ))}
          </ul>
        </Parte>
        <Parte s={atualizacao}>
          <ul className="mt-4 grid gap-x-10 border-b md:grid-cols-2">{atualizacao.itens!.map((i, n) => <li key={n} className="border-t py-3"><Blocos de={i.corpo} /></li>)}</ul>
        </Parte>
        <div className="mt-12 grid grid-cols-[4.5rem_1fr] gap-x-4 sm:grid-cols-[6rem_1fr]"><Desenho de={chaves} /><Parte s={publicos} /></div>
        <Fim outra={url.imparcialidade} nome={t('Ver as nossas regras', 'See our rules')} />
      </Folha>
    </>
  )
}

/** Uma lista de fontes de verdade, para quem quer ver como funciona. */
function Experimente() {
  const [quer, setQuer] = useState(false)
  const cam = useDados<{ fontes?: TipoFonte[]; atualizado?: string }>(quer ? 'camara.json' : null)
  const sen = useDados<{ fontes?: TipoFonte[] }>(quer ? 'senado.json' : null)
  return (
    <p className="mt-2 flex min-h-11 flex-wrap items-center gap-x-2">
      {t('Experimente com a lista de deputados e senadores:', 'Try it with the list of deputies and senators:')}
      {cam.dado && sen.dado ? <Fonte de={[...listaFontes(cam.dado.fontes), ...listaFontes(sen.dado.fontes)]} atualizado={cam.dado.atualizado} className="text-sm" />
        : cam.erro || sen.erro ? <span role="status">{t('Não deu para carregar agora.', 'Could not load it now.')}</span>
          : <button type="button" onClick={() => setQuer(true)} className="min-h-11 rounded-sm font-bold underline underline-offset-4 outline-none focus-visible:ring-3 focus-visible:ring-ring/60">{t('mostrar as fontes', 'show the sources')}</button>}
    </p>
  )
}

function Situacoes({ s }: { s: Secao }) {
  return (
    <table className="mt-4 block w-full border-b md:table">
      <thead className="sr-only md:not-sr-only">
        <tr className="text-left text-sm text-muted-foreground"><th scope="col" className="pb-2 font-medium md:w-[34%]">{t('Situação no site', 'Status on the site')}</th><th scope="col" className="pb-2 font-medium">{t('O que quer dizer', 'What it means')}</th><th scope="col" className="pb-2 font-medium md:w-[28%]">{t('Exemplo do texto oficial', 'Example of the official text (in Portuguese)')}</th></tr>
      </thead>
      <tbody className="block md:table-row-group">
        {s.situacoes!.map((x) => (
          <tr key={x.chave} className="grid grid-cols-[4rem_1fr] gap-x-4 border-t py-3 md:table-row md:py-0">
            <th scope="row" className="contents text-left align-middle md:table-cell md:py-2 md:pr-4">
              <span className="contents items-center gap-3 md:flex"><Desenho de={SITUACOES[x.chave]} className="row-span-3 w-16 shrink-0" /><span className="font-extrabold">{nosso(x.nome)}</span></span>
            </th>
            <td className="col-start-2 block md:table-cell md:py-2 md:pr-4"><Rico de={x.sentido} /></td>
            <td className="col-start-2 block text-sm text-muted-foreground md:table-cell md:py-2"><Rico de={x.exemplo} /></td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}
