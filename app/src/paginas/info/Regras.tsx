import { Ban } from 'lucide-react'
import { balanca, caixaAberta, megafone, noticia } from '@/diagramas/entenda/pecasEntenda'
import { constituicaoLivro, folhaLei } from '@/diagramas/modelosPoderes'
import { Externo } from '@/componentes/basico'
import { formularios } from '@/lib/avisos'
import { useCabecaFixa } from '@/lib/cabeca'
import { t } from '@/lib/idioma'
import { cabeca } from './cabecaRegras'
import { url, useDesce } from '@/lib/urls'
import { alfabeto, mesmaCor, numeroExplicado, quemEscreveu, regua } from './desenhos'
import { Dobra, fraseTela, SaberMais } from '@/componentes/Dobra'
import { Abre, ComDesenho, Desenho, Fim, Folha, Guardada, Parte, Topo } from './partes'
import { pagina } from './textoRegras'
import { Blocos, nosso, Rico } from './Rico'
import type { Bloco, Secao } from './tipos'

const DESENHOS = [regua, noticia, alfabeto, mesmaCor, balanca, quemEscreveu, numeroExplicado, megafone]
const TEXTO_OFICIAL = [folhaLei, caixaAberta, constituicaoLivro]
/** "Onde ver: …" fica guardado até a pessoa pedir. */
const ondeVer = (l: Bloco[]) => l.findIndex((b) => Array.isArray(b) && b[0].startsWith('**Onde ver'))
const semRotulo = (b: Bloco): Bloco => {
  if (!Array.isArray(b)) return b
  const [pt, en] = b.map((x) => x.replace(/^\*\*[^*]+:\*\*\s*/, ''))
  return [pt && pt[0].toUpperCase() + pt.slice(1), en && en[0].toUpperCase() + en.slice(1)]
}

export default function Regras() {
  useCabecaFixa(cabeca, url.imparcialidade)
  useDesce(true)
  const [promessa, regras, naoFaz, texto, avisar] = pagina.secoes
  return (
    <>
      <Topo p={pagina} />
      <Folha>
        <section id={promessa.id} className="scroll-mt-4">
          <h2 className="font-bold text-muted-foreground">{nosso(promessa.titulo)}</h2>
          <div className={fraseTela + ' mt-1 max-w-4xl [&_strong]:font-extrabold'}><Blocos de={promessa.resto!.slice(0, 1)} /></div>
        </section>
        <Parte s={regras}>
          <ul className="mt-4 divide-y border-y">
            {regras.itens!.map((i, n) => {
              const o = ondeVer(i.corpo)
              const corte = o < 0 ? i.corpo.length : o
              return (
                <li key={n}>
                  <Abre titulo={<><Desenho de={DESENHOS[n]} className="w-16" /><h3 className="flex-1 text-lg leading-tight font-extrabold">{nosso(i.titulo!)}</h3></>}>
                  <div className="max-w-3xl space-y-3 pt-1 pb-5 text-base md:pl-19">
                  <Blocos de={i.corpo.slice(0, corte)} />
                  {o >= 0 && <Abre titulo={t('Onde ver', 'Where to see it')}><div className="space-y-2 pb-1 text-[0.9375rem]"><Blocos de={[semRotulo(i.corpo[o]), ...i.corpo.slice(o + 1)].filter((b) => !Array.isArray(b) || b[0])} /></div></Abre>}
                  </div>
                  </Abre>
                </li>
              )
            })}
          </ul>
        </Parte>
        <SaberMais>
        <Dobra titulo={t('Ser imparcial é deixar todo mundo empatado?', 'Does being impartial mean everyone comes out even?')} dica={t('Não. É usar a mesma régua para todos.', 'No. It means using the same ruler for everyone.')}><div className="max-w-3xl text-base"><Blocos de={promessa.resto!.slice(1)} /></div></Dobra>
        <Guardada s={naoFaz}>
          <ul className="mt-4 grid gap-x-10 md:grid-cols-2">
            {naoFaz.itens!.flatMap((i) => i.corpo).flatMap((b) => ('lista' in b ? b.lista : Array.isArray(b) ? [b] : [])).map((b) => (
              <li key={b[0]} className="flex gap-3 border-t py-3"><Ban aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-muted-foreground" /><p className="min-w-0"><Rico de={b} /></p></li>
            ))}
          </ul>
        </Guardada>
        <Guardada s={texto}>
          <ul className="mt-4 grid gap-x-10 border-b lg:grid-cols-3">{texto.itens!.map((i, n) => <ComDesenho key={n} i={i} de={TEXTO_OFICIAL[n]} />)}</ul>
        </Guardada>
        </SaberMais>
        <Avisar s={avisar} />
        <Fim outra={url.dados} nome={t('Ver de onde vêm os dados', 'See where the data comes from')} />
      </Folha>
    </>
  )
}

function Avisar({ s }: { s: Secao }) {
  const [vem, depois] = s.resto!
  const { erros, respostas } = formularios
  const botao = 'inline-flex min-h-11 items-center rounded-lg bg-primary px-4 py-2 font-bold text-primary-foreground'
  return (
    <Parte s={{ ...s, resto: undefined }}>
      {erros ? (
        <p className="mt-4 flex flex-wrap gap-3">
          <Externo href={erros} className={botao}>{t('Avisar um erro', 'Report a mistake')}</Externo>
          {respostas && <Externo href={respostas} className="inline-flex min-h-11 items-center">{t('Ver o que as pessoas já avisaram', 'See what people have already reported')}</Externo>}
        </p>
      ) : <p className="mt-4 max-w-3xl rounded-lg border-l-4 border-destaque bg-muted px-4 py-3"><Rico de={vem as [string, string]} /></p>}
      <div className="mt-4"><Blocos de={[depois]} /></div>
      <ol className="mt-2 grid gap-4 md:grid-cols-3">
        {s.itens!.map((i, n) => <li key={n} className="flex gap-3 border-t pt-3"><span aria-hidden="true" className="flex size-8 shrink-0 items-center justify-center rounded-full bg-palco font-extrabold text-palco-texto">{n + 1}</span><div className="min-w-0"><Blocos de={i.corpo} /></div></li>)}
      </ol>
    </Parte>
  )
}
