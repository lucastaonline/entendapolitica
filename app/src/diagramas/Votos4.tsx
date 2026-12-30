import { useMemo, useState } from 'react'
import { ArrowRight } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import { Carregando, Falhou, Fonte, Ir, Mais } from '@/componentes/basico'
import { ListaVotacoes } from '@/componentes/ListaVotacoes'
import { Folha, h2de3, Palco } from '@/componentes/Palco'
import { LinkVotacao, useRecentes, type Recente } from '@/componentes/Votacoes'
import { useDados } from '@/lib/dados'
import { corta, data, dataLonga, num } from '@/lib/formato'
import { t } from '@/lib/idioma'
import type { Votacao } from '@/lib/tipos'
import { url } from '@/lib/urls'
import { casaCurta, casaNome, fontesNominal, partesPlacar, resultado, TOTAL, type Casa } from '@/lib/votos'
import { DesenhoOuLista, Explica, Iso, useModo } from './pecas'
import { alturaTorre, lado, legendaMinimo, Pilhas, torre } from './Pilhas'
import { CaminhoLei } from './Votacao4'

const PASSO = 9
const idDe = (v: Recente) => v.chave.split(':').pop()!
const useVotacao = (v?: Recente) => useDados<Votacao>(v && `votacoes/${v.casa}/${idDe(v)}.json`).dado

/** "O que votaram por último?": a votação mais nova contada em cubos, o caminho dela e, embaixo, as outras do mesmo jeito. */
export default function Votos4() {
  const { lista, erro, fontes } = useRecentes()
  const [modo, muda] = useModo()
  const [casa, setCasa] = useState<Casa | ''>('')
  const [n, setN] = useState(PASSO)
  const v = lista?.[0]
  const dado = useVotacao(v)
  if (erro) return <Folha><Falhou erro={erro} /></Folha>
  const l = (lista ?? []).slice(1).filter((x) => !casa || x.casa === casa)
  const min = dado?.quorum?.minimoSim
  return (
    <>
      <Palco className="pt-3 pb-6 md:pt-4">
        <h2 className="text-lg font-extrabold md:text-xl">{t('O que votaram por último?', 'What did they vote on last?')}</h2>
        {!v ? <div className="h-[34rem]" /> : (
          <>
            <div className="mt-1 grid items-center gap-x-10 gap-y-3 md:grid-cols-[auto_minmax(0,1fr)]">
              <Pilhas partes={partesPlacar(v.placar)} total={TOTAL[v.casa]} minimo={min} largura="w-20 md:w-24" className="flex-nowrap" />
              <div>
                <p className="text-sm text-palco-suave">{casaNome(v.casa)}, {dataLonga(v.data)}</p>
                <p className="mt-0.5 text-2xl leading-tight font-extrabold"><span lang="pt-BR">{v.proposta}</span>: {resultado(v.resultado, v.descricao).txt.toLowerCase()}</p>
                <p lang="pt-BR" className="mt-1 max-w-2xl leading-snug">{corta(dado?.proposta?.ementa || v.descricao, 170)}</p>
                <p className="mt-2 text-sm text-palco-suave">{t('Cada cubo é um voto.', 'Each cube is one vote.')} {min && legendaMinimo(min)}</p>
                <Button asChild size="lg" className="mt-3 h-11 bg-destaque text-destaque-texto hover:bg-destaque/85 letrona:h-auto letrona:min-h-11 letrona:shrink letrona:py-2 letrona:whitespace-normal">
                  <LinkVotacao casa={v.casa} chave={v.chave}>{t('Ver como cada um votou', 'See how each one voted')} <ArrowRight aria-hidden="true" /></LinkVotacao>
                </Button>
              </div>
            </div>
            <div className="mt-5 border-t border-white/15 pt-4 [--suave-aqui:var(--palco-suave)]">
              <h2 className="text-lg font-extrabold">{t('Por onde ela passa?', 'Where does it go?')}</h2>
              <CaminhoLei sigla={v.proposta} url={dado?.proposta?.url} casa={v.casa} id={idDe(v)} noPalco />
            </div>
          </>
        )}
      </Palco>
      <Folha>
        <div className="mb-3 flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
          <h2 className={h2de3}>{modo === 'lista' ? t('As últimas votações', 'The latest votes') : t('As votações antes dessa', 'The votes before that one')}</h2>
          <DesenhoOuLista modo={modo} muda={muda} />
        </div>
        {modo === 'lista' ? <ListaVotacoes passo={8} /> : !lista ? <Carregando /> : (
          <>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
              <ToggleGroup type="single" variant="outline" spacing={0} value={casa || 'todas'} onValueChange={(x) => { if (x) { setCasa(x === 'todas' ? '' : (x as Casa)); setN(PASSO) } }} aria-label={t('Qual casa', 'Which house')} className="pointer-coarse:[&>button]:h-11">
                <ToggleGroupItem value="todas" className="px-3!">{t('As duas', 'Both')}</ToggleGroupItem>
                <ToggleGroupItem value="camara" className="px-3!">{t('Câmara', 'Chamber')}</ToggleGroupItem>
                <ToggleGroupItem value="senado" className="px-3!">{t('Senado', 'Senate')}</ToggleGroupItem>
              </ToggleGroup>
              <p className="text-sm text-muted-foreground">{t('A placa amarela marca quantos “Sim” eram precisos, quando o número é fixo.', 'The yellow plate marks how many “Yes” were needed, when the number is fixed.')}</p>
            </div>
            <ul className="mt-2 grid gap-x-10 md:grid-cols-2 lg:grid-cols-3">
              {l.slice(0, n).map((x) => <Cartao key={x.casa + x.chave} v={x} />)}
            </ul>
            <div className="mt-4"><Mais resta={l.length - n} passo={PASSO} mais={() => setN(n + PASSO)} /></div>
          </>
        )}
        <div className="mt-5 max-w-prose space-y-1 text-sm text-muted-foreground">
          <p><Ir para={url.votacoes} className="inline-flex min-h-11 items-center gap-1.5 rounded-sm text-base font-bold text-foreground underline underline-offset-3 outline-none focus-visible:ring-3 focus-visible:ring-ring/60">{t('Todas as votações, com busca e filtros', 'All the votes, with search and filters')} <ArrowRight aria-hidden="true" className="size-4" /></Ir></p>
          {modo !== 'lista' && <p>{t('Votar Sim não é bom e votar Não não é ruim: depende do que estava em votação.', 'Voting Yes is not good and voting No is not bad: it depends on what was being voted on.')}</p>}
          <Explica
            titulo={t('Por que algumas votações não aparecem?', 'Why are some votes missing?')}
            fontes={fontesNominal}
            gatilho={<button type="button" className="block min-h-11 rounded-sm font-medium text-foreground underline decoration-current/40 underline-offset-3 outline-none hover:decoration-current focus-visible:ring-3 focus-visible:ring-ring/60">{t('Por que algumas votações não aparecem?', 'Why are some votes missing?')}</button>}
          >
            <p>{t('Aqui só entram as votações em que ficou registrado o voto de cada um.', 'Only votes where each person’s choice was recorded are here.')}</p>
            <p>{t('Na votação simbólica, o voto de cada um não é registrado. Na secreta, só se sabe o total.', 'In a voice vote, each person’s choice is not recorded. In a secret ballot, only the total is known.')}</p>
          </Explica>
          {modo !== 'lista' && <Fonte de={fontes} />}
        </div>
      </Folha>
    </>
  )
}

/** Uma votação pequena: as torres do Sim e do Não na mesma escala das outras da mesma Casa. */
function Cartao({ v }: { v: Recente }) {
  const d = useVotacao(v)
  const a = lado(TOTAL[v.casa])
  const min = d?.quorum?.minimoSim
  const teto = alturaTorre(TOTAL[v.casa] * 0.92, a)
  const [sim, nao] = [v.placar.Sim ?? 0, v.placar.Não ?? 0]
  const svgs = useMemo(() => [torre([{ cat: 'Sim', n: sim }], a, min), torre([{ cat: 'Não', n: nao }], a)], [sim, nao, a, min])
  return (
    <li className="bloco relative flex items-end gap-3 border-b py-4 hover:bg-muted/50">
      <span aria-hidden="true" className="flex w-26 shrink-0 gap-1">
        {svgs.map((s, i) => (
          <span key={i} className="flex-1 text-center">
            <Iso svg={s} caixa={`-32 ${-teto - 3} 64 ${teto + 38}`} className="bloco-peca" />
            <b className="block text-sm leading-tight tabular-nums">{num(i ? nao : sim)}</b>
            <span className="block text-[0.8125rem] leading-tight text-muted-foreground">{i ? t('Não', 'No') : t('Sim', 'Yes')}</span>
          </span>
        ))}
      </span>
      <div className="min-w-0 flex-1 self-center">
        <p className="text-sm text-muted-foreground">{casaCurta(v.casa)} · {data(v.data)}</p>
        <LinkVotacao casa={v.casa} chave={v.chave} className="linha-inteira font-bold">
          <span lang="pt-BR">{v.proposta ?? t('Votação', 'Vote')}</span>: {resultado(v.resultado, v.descricao).txt.toLowerCase()}
          <span className="sr-only">, {num(sim)} {t('Sim', 'Yes')}, {num(nao)} {t('Não', 'No')}</span>
        </LinkVotacao>
        <p lang="pt-BR" className="mt-0.5 line-clamp-4 text-sm leading-snug text-muted-foreground">{d ? corta(d.proposta?.ementa || v.descricao, 150) : '…'}</p>
      </div>
    </li>
  )
}
