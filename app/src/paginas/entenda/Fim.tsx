import { useState, type ReactNode } from 'react'
import { ArrowRight, Map as MapaIcone, RotateCcw } from 'lucide-react'
import { Ir, NoSiteAtual, SeloSiteAtual } from '@/componentes/basico'
import { Palco } from '@/componentes/Palco'
import { Button } from '@/components/ui/button'
import { roda } from '@/diagramas/entenda/pecasEntenda'
import { C, caixa, laje, type Cor } from '@/diagramas/iso'
import { congresso, palacioEstado } from '@/diagramas/modelosPoderes'
import { Iso } from '@/diagramas/pecas'
import { t } from '@/lib/idioma'
import { paradas, temAvancado, trilhaDe } from './conteudo'
import type { Estado } from './Parte'
import { proximaDe } from './progresso'
import { Texto } from './Texto'

const VERDE: Cor = ['#8cc98a', '#4f9a57', '#38773f']
const bandeira = () => caixa(8, 8, 0, 24, 24, 8, VERDE) + caixa(12, 12, 8, 16, 16, 6, VERDE) + caixa(19, 19, 14, 2, 2, 36, C.branco) + '<path d="M1.500-28l19 5-19 7.500z" fill="#ffd84d"/>'

export function Fim({ e, feitos, aoSimples, aoAvancado }: { e: Estado; feitos: Record<string, boolean>; aoSimples(): void; aoAvancado(): void }) {
  const { parte: p, avancado, total } = e
  const prox = proximaDe(p.parte, feitos)
  const nomeProx = paradas().find((x) => x.n === prox)?.nome
  const av = p.avancado
  const claro = 'h-auto max-w-full shrink pointer-coarse:h-auto min-h-12 border-white/40 bg-transparent px-4 py-2 text-base font-bold whitespace-normal text-palco-texto hover:bg-palco-2 hover:text-palco-texto dark:border-white/40 dark:bg-transparent dark:hover:bg-palco-2'
  return (
    <>
      <Palco className="grid items-center gap-8 pt-10 md:grid-cols-[auto_1fr] md:gap-14">
        <Iso svg={laje() + bandeira()} caixa="-37 -34 74 82" className="mx-auto w-40 md:w-60" />
        <div>
          <h2 id={`titulo-${total}`} className="text-3xl leading-tight font-extrabold tracking-tight text-balance md:text-4xl">{avancado ? t('Parte avançada concluída!', 'Advanced part completed!') : t('Parada concluída!', 'Stop completed!')}</h2>
          <p className="mt-2 text-xl">{avancado ? t('Você foi a fundo em: ', 'You dug into: ') : t('Você aprendeu: ', 'You learned: ')}<b>{avancado ? <Texto de={av?.nome} /> : p.nome}</b></p>
          {e.acertos > 0 && <p className="mt-1 text-palco-suave">{e.perguntas === 1 ? t('Você acertou a pergunta de primeira.', 'You got the question right on the first try.') : t(`Você acertou ${e.acertos} de ${e.perguntas} perguntas de primeira.`, `You got ${e.acertos} of ${e.perguntas} questions right on the first try.`)}</p>}
          <div className="mt-6 flex flex-wrap gap-3">
            {prox && <Button asChild className="h-auto max-w-full shrink pointer-coarse:h-auto min-h-12 bg-destaque px-5 py-2 text-base font-extrabold whitespace-normal text-destaque-texto hover:bg-destaque/90"><Ir para={`entenda.html#parte-${prox}`}>{t('Próxima parada: ', 'Next stop: ')}{nomeProx}<ArrowRight aria-hidden="true" /></Ir></Button>}
            {avancado && <Button variant="outline" className={claro} onClick={aoSimples}>{t('Voltar ao caminho simples', 'Back to the simple path')}</Button>}
            <Button asChild variant="outline" className={claro}><Ir para="entenda.html"><MapaIcone aria-hidden="true" />{t('Voltar ao mapa', 'Back to the map')}</Ir></Button>
            <Button variant="outline" className={claro} onClick={() => e.vai(1)}><RotateCcw aria-hidden="true" />{avancado ? t('Ver a parte avançada de novo', 'See the advanced part again') : t('Ver esta parada de novo', 'See this stop again')}</Button>
          </div>
          {!avancado && av && temAvancado(p) && (
            <div className="mt-8 max-w-2xl border-t border-white/20 pt-5">
              {av.convite && <p className="text-lg leading-snug"><Texto de={av.convite} /></p>}
              <Button variant="outline" className={`mt-3 ${claro}`} onClick={aoAvancado}>
                <span><Texto de={av.botao || t('Quer ir a fundo na parte técnica?', 'Want to dig into the technical details?')} /> {t(`(${trilhaDe(p, true).passos.length} páginas)`, `(${trilhaDe(p, true).passos.length} pages)`)}</span><ArrowRight aria-hidden="true" />
              </Button>
            </div>
          )}
        </div>
      </Palco>
      {!prox && <Portas />}
    </>
  )
}

/** Quem terminou as dez paradas ganha para onde ir. */
export function Portas() {
  const [copiou, setCopiou] = useState(false)
  const manda = async () => {
    const url = `${location.origin}/entenda.html`
    try {
      if (typeof navigator.share === 'function') await navigator.share({ title: 'Entenda Política', url })
      else {
        await navigator.clipboard.writeText(url)
        setCopiou(true)
      }
    } catch {
      /* a pessoa desistiu de compartilhar */
    }
  }
  const porta = 'group flex h-full w-full items-center gap-4 rounded-2xl border bg-card p-4 text-left outline-none hover:border-[#e0a800] focus-visible:ring-3 focus-visible:ring-ring/60'
  const dentro = (d: () => string, titulo: string, txt: string, selo?: ReactNode) => (
    <>
      <Iso svg={laje() + d()} caixa="-37 -44 74 92" className="w-24 shrink-0" />
      <span className="min-w-0 flex-1"><b className="block text-lg leading-tight font-extrabold group-hover:underline">{titulo}</b><span className="mt-1 block leading-snug text-muted-foreground">{txt}</span>{selo}</span>
    </>
  )
  return (
    <div className="mx-auto max-w-6xl px-4 pt-10 md:px-6">
      <h2 className="text-3xl leading-tight font-extrabold tracking-tight text-balance">{t('Você completou o Mapa da Política!', 'You completed the Politics Map!')}</h2>
      <p className="mt-2 max-w-prose text-lg">{t('Agora você sabe como a política do Brasil funciona: os Poderes, os cargos, as leis, as eleições e a urna eletrônica.', 'Now you know how politics works in Brazil: the branches of government, the offices, the laws, the elections and the electronic voting machine.')}</p>
      <p className="mt-5 text-xl font-extrabold">{t('E agora, o que você quer fazer?', 'What would you like to do next?')}</p>
      <ul className="mt-3 grid grid-cols-1 gap-4 md:grid-cols-3">
        <li><Ir para="brasil.html" className={porta}>{dentro(congresso, t('Ver quem está no poder no Brasil', 'See who is in power in Brazil'), t('Presidente, ministros, senadores e deputados federais, com o que cada um propôs.', 'The President, ministers, senators and federal deputies, with what each one proposed.'))}</Ir></li>
        <li><NoSiteAtual caminho="/estado.html" selo={false} className={porta}>{dentro(palacioEstado, t('Ver a política do meu estado', 'See the politics of my state'), t('Governador, deputados estaduais e, na sua cidade, prefeito e vereadores.', 'The governor, state deputies and, in your city, the mayor and city councilors.'), <SeloSiteAtual />)}</NoSiteAtual></li>
        <li><button type="button" onClick={() => void manda()} className={porta}>{dentro(roda, copiou ? t('Endereço copiado!', 'Address copied!') : t('Compartilhar o site', 'Share the site'), t('Ajude mais gente a entender a política também.', 'Help more people understand politics too.'))}</button></li>
      </ul>
      <p role="status" className="sr-only">{copiou && t('Endereço copiado', 'Address copied')}</p>
    </div>
  )
}
