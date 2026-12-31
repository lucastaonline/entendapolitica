import { useMemo, useState } from 'react'
import { ArrowRight } from 'lucide-react'
import { cn } from 'cn'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import { Carregando, comAspas, Falhou, Fonte, Ir, Mais } from '@/componentes/basico'
import { botaoGrande, Dobra, fraseTela, SaberMais } from '@/componentes/Dobra'
import { ListaVotacoes } from '@/componentes/ListaVotacoes'
import { Folha, h2de3, Palco } from '@/componentes/Palco'
import { citavel, LinkVotacao, Numero, useRecentes, type Recente } from '@/componentes/Votacoes'
import { useDados } from '@/lib/dados'
import { data, dataLonga, num } from '@/lib/formato'
import { fraseLista, fraseVoto, trecho } from '@/lib/fraseVoto'
import { t } from '@/lib/idioma'
import type { Votacao } from '@/lib/tipos'
import { url } from '@/lib/urls'
import { fontesNominal, partesPlacar, TOTAL, type Casa } from '@/lib/votos'
import { DesenhoOuLista, Iso, useModo } from './pecas'
import { alturaTorre, lado, Pilhas, torre } from './Pilhas'
import { CaminhoLei } from './Votacao4'

const PASSO = 6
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
  const f = v && (dado ? fraseVoto(dado, v.casa, v.qual) : { ...fraseLista(v, v.casa, v.qual), precisava: undefined })
  return (
    <>
      <Palco className="pt-4 pb-7 md:pt-5">
        <h2 className="font-bold text-palco-suave">{t('A votação mais nova', 'The newest vote')}{v && <span className="font-normal"> · {dataLonga(v.data)}</span>}</h2>
        {!v || !f ? <div className="h-[34rem] md:h-80" /> : (
          <div className="mt-1 grid items-center gap-x-10 gap-y-5 md:grid-cols-[minmax(0,1fr)_auto]">
            <div>
              <p className={fraseTela}>{f.oque}</p>
              <p className="mt-2 max-w-2xl leading-snug"><span lang="pt-BR">“{trecho(dado ? citavel(v, dado) : v.descricao)}”</span> <span className="block text-sm text-palco-suave">{t('Trecho do texto oficial', 'From the official text (in Portuguese)')} · <Numero q={v.qual} casa={v.casa} /></span></p>
              <p className="mt-4 text-xl leading-tight font-extrabold md:text-2xl">{comAspas(f.deu)}</p>
              {f.precisava && <p className="mt-1 text-lg font-semibold">{f.precisava}</p>}
              {f.nota && <p className="mt-1 text-sm text-palco-suave">{f.nota}</p>}
            </div>
            <Pilhas partes={partesPlacar(v.placar)} total={TOTAL[v.casa]} minimo={min} largura="w-20 md:w-24" className="flex-nowrap md:col-start-2 md:row-span-2 md:row-start-1" />
            <p className="self-start">
              <LinkVotacao casa={v.casa} chave={v.chave} className={cn(botaoGrande, 'inline-flex items-center justify-center rounded-2xl max-sm:w-full')}>{t('Ver quem votou o quê', 'See who voted for what')} <ArrowRight aria-hidden="true" className="size-6" strokeWidth={2.6} /></LinkVotacao>
            </p>
          </div>
        )}
      </Palco>
      <Folha>
        <div className="mb-3 flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
          <h2 className={h2de3}>{modo === 'lista' ? t('As últimas votações', 'The latest votes') : t('As votações antes dessa', 'The votes before that one')}</h2>
          <DesenhoOuLista modo={modo} muda={muda} />
        </div>
        {modo === 'lista' ? <ListaVotacoes passo={8} /> : !lista ? <Carregando /> : (
          <>
            <ToggleGroup type="single" variant="outline" spacing={0} value={casa || 'todas'} onValueChange={(x) => { if (x) { setCasa(x === 'todas' ? '' : (x as Casa)); setN(PASSO) } }} aria-label={t('Qual casa', 'Which house')} className="pointer-coarse:[&>button]:h-11">
              <ToggleGroupItem value="todas" className="px-3!">{t('As duas', 'Both')}</ToggleGroupItem>
              <ToggleGroupItem value="camara" className="px-3!">{t('Câmara', 'Chamber')}</ToggleGroupItem>
              <ToggleGroupItem value="senado" className="px-3!">{t('Senado', 'Senate')}</ToggleGroupItem>
            </ToggleGroup>
            <ul className="mt-2 grid gap-x-10 md:grid-cols-2">
              {l.slice(0, n).map((x) => <Cartao key={x.casa + x.chave} v={x} />)}
            </ul>
            <div className="mt-4"><Mais resta={l.length - n} passo={PASSO} mais={() => setN(n + PASSO)} /></div>
          </>
        )}
        <p className="mt-4"><Ir para={url.votacoes} className="inline-flex min-h-11 items-center gap-1.5 rounded-sm text-lg font-bold underline underline-offset-3 outline-none focus-visible:ring-3 focus-visible:ring-ring/60">{t('Todas as votações, com busca e filtros', 'All the votes, with search and filters')} <ArrowRight aria-hidden="true" className="size-5" /></Ir></p>
        <SaberMais>
          {v?.qual.sigla && (
            <Dobra titulo={t('Por onde passa a proposta mais nova?', 'Where does the newest proposal go?')} dica={t('O caminho até virar lei, casa por casa.', 'The path to becoming law, house by house.')}>
              <CaminhoLei sigla={v.qual.sigla} url={v.qual.cita ? dado?.proposta?.url : v.qual.url} casa={v.casa} id={idDe(v)} />
            </Dobra>
          )}
          <Dobra titulo={t('Como ler estas votações?', 'How to read these votes')} dica={t('O que o “Sim”, o “Não” e a placa amarela querem dizer.', 'What “Yes”, “No” and the yellow plate mean.')}>
            <div className="max-w-prose space-y-3">
              <p>{t('Votar Sim não é bom e votar Não não é ruim: depende do que estava em votação. E não votar tem muitos motivos: a pessoa pode estar em missão oficial, de licença, presidindo a sessão ou ausente.', 'Voting Yes is not good and voting No is not bad: it depends on what was being voted on. And there are many reasons for not voting: the person may be on an official mission, on leave, presiding over the session or absent.')}</p>
              <p>{t('Cada cubo é um voto. A placa amarela marca quantos “Sim” eram precisos, quando o número é fixo.', 'Each cube is one vote. The yellow plate marks how many “Yes” were needed, when the number is fixed.')}</p>
            </div>
          </Dobra>
          <Dobra titulo={t('Por que algumas votações não aparecem?', 'Why are some votes missing?')}>
            <div className="max-w-prose space-y-3">
              <p>{t('Aqui só entram as votações em que ficou registrado o voto de cada um.', 'Only votes where each person’s choice was recorded are here.')}</p>
              <p>{t('Na votação simbólica, o voto de cada um não é registrado. Na secreta, só se sabe o total.', 'In a voice vote, each person’s choice is not recorded. In a secret ballot, only the total is known.')}</p>
              <Fonte de={fontesNominal} />
            </div>
          </Dobra>
        </SaberMais>
        <Fonte de={fontes} className="mt-4 block" />
      </Folha>
    </>
  )
}

/** Uma votação pequena: as torres do Sim e do Não na mesma escala das outras da mesma Casa. */
function Cartao({ v }: { v: Recente }) {
  const d = useVotacao(v)
  const f = fraseLista(v, v.casa, v.qual)
  const a = lado(TOTAL[v.casa])
  const min = d?.quorum?.minimoSim
  const teto = alturaTorre(TOTAL[v.casa] * 0.92, a)
  const [sim, nao] = [v.placar.Sim ?? 0, v.placar.Não ?? 0]
  const svgs = useMemo(() => [torre([{ cat: 'Sim', n: sim }], a, min), torre([{ cat: 'Não', n: nao }], a)], [sim, nao, a, min])
  return (
    <li className="bloco relative flex items-end gap-4 border-b py-4 hover:bg-muted/50">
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
        <p className="text-sm text-muted-foreground">{data(v.data)} · <Numero q={v.qual} casa={v.casa} /></p>
        <LinkVotacao casa={v.casa} chave={v.chave} className="linha-inteira text-lg leading-snug font-bold text-balance">{f.oque}</LinkVotacao>
        <p className="mt-0.5 font-semibold">{comAspas(f.deu)}{f.nota && <span className="block text-sm font-normal text-muted-foreground">{f.nota}</span>}</p>
        <p lang="pt-BR" className="mt-0.5 line-clamp-3 text-[0.9375rem] leading-snug text-muted-foreground">{d ? `“${trecho(citavel(v, d))}”` : '…'}</p>
      </div>
    </li>
  )
}
