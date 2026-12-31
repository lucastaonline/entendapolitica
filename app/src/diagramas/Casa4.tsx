import { useMemo, useState } from 'react'
import { cn } from 'cn'
import { useSearchParams } from 'react-router'
import { Map as Mapinha, UsersRound, Vote } from 'lucide-react'
import { Carregando, Falhou, Fonte } from '@/componentes/basico'
import { fraseTela, Toque } from '@/componentes/Dobra'
import { useFiltro } from '@/componentes/Filtro'
import { Folha, h2de3, Palco } from '@/componentes/Palco'
import { Contagem2027, JaTomaram, junta } from '@/componentes/Termo'
import { TabelaPessoas } from '@/componentes/Tabela'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import { useDados } from '@/lib/dados'
import { nomeUf, num, partido } from '@/lib/formato'
import { rotulo, type Brasil } from '@/lib/gente'
import { t } from '@/lib/idioma'
import type { Fonte as TipoFonte } from '@/lib/tipos'
import { useTrocaParams } from '@/lib/urls'
import { fontesQuorum, TOTAL, type Casa } from '@/lib/votos'
import { lc78, Origem } from '@/paginas/brasil/Brasil'
import type { Arranjo, Mapa } from './arranjos'
import { constituicao } from './pecas'
import { Plenario4 } from './Plenario4'

type Botao = { id: Arranjo; curto: string; longo: string; Icone: typeof Vote }

/** Layout 4: as mesmas pessoas em três desenhos, cada um responde a uma pergunta. A tabela, com a busca, vem logo embaixo. */
export default function Casa4({ casa, d, hoje }: { casa: Casa; d: Brasil; hoje: string }) {
  const l = d[casa]
  const f = useFiltro(l.lista)
  const [q] = useSearchParams()
  const troca = useTrocaParams()
  const sen = casa === 'senado'
  const pede = q.get('por')
  const arranjo: Arranjo = pede === 'estado' ? 'estado' : pede === 'votos' && !d.passado ? 'votos' : 'partido'
  const malha = useDados<Mapa & { fonte: TipoFonte }>(arranjo === 'estado' ? 'mapa-brasil.json' : null).dado
  const [lei, setLei] = useState<Lei>('comum')
  const acesos = useMemo(() => (f.ativo ? new Set(f.achadas) : null), [f.ativo, f.achadas])
  if (l.erro) return <Folha><Falhou erro={l.erro} /></Folha>
  if (d.eleitos && !l.lista) return <Folha><JaTomaram hoje={hoje} /></Folha>

  const total = TOTAL[casa]
  const meta = { n: lei === 'pec' ? Math.ceil((total * 3) / 5) : Math.floor(total / 2) + 1, soPresentes: lei === 'comum' }
  const plural = sen ? t('senadores', 'senators') : t('deputados', 'deputies')
  const gente = (n: number) => `${num(n)} ${n === 1 ? (sen ? t('senador', 'senator') : t('deputado', 'deputy')) : plural}`
  const titulo = sen ? t('Senadores', 'Senators') : t('Deputados federais', 'Federal deputies')
  const vagas = l.lista ? Math.max(0, (l.total ?? 0) - l.lista.length) : 0
  const frase = {
    partido: t('Cada peça é uma pessoa. Os partidos vão de A a Z: o lugar não quer dizer nada.', 'Each piece is a person. Parties go from A to Z: the position means nothing.'),
    estado: (sen ? t('Cada cubo é uma pessoa. Todo estado tem 3 senadores.', 'Each cube is a person. Every state has 3 senators.') : t('Cada cubo é uma pessoa. Quanto mais gente mora no estado, mais deputados ele tem.', 'Each cube is a person. The more people live in a state, the more deputies it has.')) + (vagas ? ' ' + t(`Cadeiras vazias, fora do mapa: ${vagas}.`, `Vacant seats, not on the map: ${vagas}.`) : ''),
    votos: t('Cada cubo é uma cadeira. A linha mostra até onde os votos precisam chegar.', 'Each cube is a seat. The line shows how far the votes must go.'),
  }[arranjo]
  const fontes = arranjo !== 'estado' ? null : [
    ...(sen
      ? [constituicao('art. 46', '3 senadores por estado e pelo DF, com mandato de 8 anos', '3 senators per state and the Federal District, with 8-year terms')]
      : [constituicao('art. 45', 'a Câmara e o número de deputados por estado', 'the Chamber and the number of deputies per state'), lc78()]),
    ...(malha ? [malha.fonte] : []),
  ]
  const legenda = <><p>{frase}</p>{fontes && <Fonte de={fontes} className="mt-1 block" />}</>
  const botoes: Botao[] = [
    { id: 'partido', curto: t('Partido', 'Party'), longo: t('De que partido?', 'From which party?'), Icone: UsersRound },
    { id: 'estado', curto: t('Estado', 'State'), longo: t('De que estado?', 'From which state?'), Icone: Mapinha },
    ...(d.passado ? [] : [{ id: 'votos' as const, curto: t('Votos', 'Votes'), longo: t('Quantos votos precisa?', 'How many votes needed?'), Icone: Vote }]),
  ]
  return (
    <>
      <Palco className="pt-3 pb-3 md:pt-4 md:pb-5">
        <h2 className={cn(fraseTela, 'max-w-4xl')}>{oQueFazem(sen, d, l.lista?.length)} <Fonte de={trabalhoCongresso()} className="text-base font-normal tracking-normal text-palco-suave" /></h2>
        <Toque className={cn('mt-3 mb-4', arranjo === 'votos' && 'hidden')}>{t('Toque no desenho para ver quem é.', 'Tap the drawing to see who it is.')}</Toque>
        <div className="grid items-start gap-x-8 gap-y-2 lg:grid-cols-[15rem_minmax(0,1fr)]">
          <div>
            <ToggleGroup type="single" spacing={1} value={arranjo} onValueChange={(v) => v && troca({ por: v === 'partido' ? '' : v })} aria-label={t('O que o desenho mostra', 'What the diagram shows')} className="w-full lg:flex-col lg:items-stretch">
              {botoes.map(({ id, curto, longo, Icone }) => (
                <ToggleGroupItem key={id} value={id} aria-label={longo} className="h-11 flex-1 letrona:h-auto letrona:min-h-11 letrona:max-[359px]:flex-auto justify-center gap-2 rounded-lg bg-palco-2 px-2 text-[0.9375rem] font-bold text-palco-texto hover:bg-assento-2/70 hover:text-palco-texto focus-visible:ring-destaque data-[state=on]:bg-destaque data-[state=on]:text-destaque-texto lg:flex-none lg:justify-start lg:px-3">
                  <Icone aria-hidden="true" className="size-5 letrona:max-sm:hidden" /><span className="lg:hidden">{curto}</span><span className="max-lg:hidden">{longo}</span>
                </ToggleGroupItem>
              ))}
            </ToggleGroup>
            <div className="mt-3 text-[0.9375rem] leading-snug text-palco-suave max-lg:hidden">{legenda}</div>
          </div>
          <div className="min-w-0">
            {arranjo === 'votos' && <EscolheLei lei={lei} muda={setLei} />}
            {!l.lista ? <div className="h-72" /> : (
              <Plenario4
                key={casa + d.termo?.id}
                pessoas={l.lista} vagas={vagas} acesos={acesos} arranjo={arranjo} malha={malha}
                rostos={sen && l.lista.some((p) => p.foto)} dentro={sen ? 0.44 : 0.4}
                uf={f.uf} partidoAtivo={f.partido} escolhe={f.escolhe} rotulo={titulo} gente={gente} meta={meta}
                centro={(acesos && [f.partido && partido(f.partido), f.uf && nomeUf(f.uf)].filter(Boolean).join(' · ')) || plural}
              />
            )}
            {arranjo === 'votos' && <Regra casa={casa} lei={lei} n={meta.n} total={total} plural={plural} />}
            {arranjo !== 'votos' && <div className="mt-1.5 text-sm leading-snug text-palco-suave lg:hidden">{legenda}</div>}
          </div>
        </div>
      </Palco>
      <Folha className="pt-4 md:pt-5">
        <Contagem2027 c={l} />
        {d.eleitos && <QuemEntra casa={casa} d={d} />}
        <h2 className={cn(h2de3, 'mb-3')}>{t('Procure pelo nome', 'Search by name')}</h2>
        {l.lista ? <TabelaPessoas f={f} titulo={titulo} buscaRotulo={sen ? t('Nome do senador', 'Senator’s name') : t('Nome do deputado', 'Deputy’s name')} /> : <Carregando />}
        <Origem d={d} de={casa} />
      </Folha>
    </>
  )
}

/** "513 deputados federais fazem as leis do país…": o número é o da lista que está na tela. */
function oQueFazem(sen: boolean, d: Brasil, n?: number) {
  const q = n ? num(n) + ' ' : ''
  const de = d.termo ? rotulo(d.termo) : ''
  const [pt, en] = sen ? ['senadores', 'senators'] : ['deputados federais', 'federal deputies']
  if (d.quando === 'passado') return sen
    ? t(`De ${de}, ${q}${pt} representavam os estados, faziam as leis do país e fiscalizavam o governo.`, `In ${de}, ${q}${en} represented the states, made the country’s laws and oversaw the government.`)
    : t(`De ${de}, ${q}${pt} faziam as leis do país e fiscalizavam o governo.`, `In ${de}, ${q}${en} made the country’s laws and oversaw the government.`)
  if (d.quando === 'futuro') return sen
    ? t(`A partir de fevereiro de 2027, ${q}${pt} vão representar os estados, fazer as leis do país e fiscalizar o governo.`, `From February 2027, ${q}${en} will represent the states, make the country’s laws and oversee the government.`)
    : t(`A partir de fevereiro de 2027, ${q}${pt} vão fazer as leis do país e fiscalizar o governo.`, `From February 2027, ${q}${en} will make the country’s laws and oversee the government.`)
  return sen
    ? t(`${q || 'Os '}${pt} representam os estados, fazem as leis do país e fiscalizam o governo.`, `${q || 'The '}${en} represent the states, make the country’s laws and oversee the government.`)
    : t(`${q || 'Os '}${pt} fazem as leis do país e fiscalizam o governo.`, `${q || 'The '}${en} make the country’s laws and oversee the government.`)
}
const trabalhoCongresso = () => [constituicao('art. 48', 'o Congresso faz as leis do país', 'Congress makes the country’s laws'), constituicao('art. 49, X', 'cada Casa fiscaliza o governo', 'each house oversees the government')]

type Lei = 'comum' | 'complementar' | 'pec'
function EscolheLei({ lei, muda }: { lei: Lei; muda(l: Lei): void }) {
  const l: [Lei, string][] = [['comum', t('Lei comum', 'Ordinary law')], ['complementar', t('Lei complementar', 'Complementary law')], ['pec', t('Mudar a Constituição', 'Change the Constitution')]]
  return (
    <ToggleGroup type="single" spacing={1} value={lei} onValueChange={(v) => v && muda(v as Lei)} aria-label={t('O que se quer aprovar', 'What is to be approved')} className="mx-auto mb-2 w-full max-w-2xl rounded-none border-b border-white/15 lg:pt-1">
      {l.map(([id, nome]) => (
        <ToggleGroupItem key={id} value={id} className="relative h-12 flex-1 shrink letrona:h-auto letrona:min-h-12 letrona:flex-auto letrona:px-3 rounded-none rounded-t-md bg-transparent px-1 text-sm leading-tight font-bold whitespace-normal text-palco-suave after:absolute after:inset-x-2 after:-bottom-px after:h-[3px] after:rounded-t-full hover:bg-palco-2 hover:text-palco-texto focus-visible:ring-destaque data-[state=on]:bg-transparent data-[state=on]:text-palco-texto data-[state=on]:after:bg-destaque sm:text-base">{nome}</ToggleGroupItem>
      ))}
    </ToggleGroup>
  )
}
function Regra({ casa, lei, n, total, plural }: { casa: Casa; lei: Lei; n: number; total: number; plural: string }) {
  const [a, b] = lei === 'comum'
    ? [t(`Pelo menos ${n} presentes`, `At least ${n} present`), t('Entre quem está lá, ganha o lado com mais votos.', 'Among those present, the side with more votes wins.')]
    : lei === 'complementar'
      ? [t(`${n} votos “Sim”`, `${n} “Yes” votes`), t(`Mais da metade de todos os ${total} ${plural}, mesmo que alguém falte.`, `More than half of all ${total} ${plural}, even if some are absent.`)]
      : [t(`${n} votos “Sim”`, `${n} “Yes” votes`), t(`Três de cada cinco ${plural}. E tem que passar duas vezes na Câmara e duas no Senado.`, `Three out of every five ${plural}. And it must pass twice in the Chamber and twice in the Senate.`)]
  return (
    <div aria-live="polite" className="mx-auto mt-3 max-w-2xl text-center">
      <p className="text-2xl leading-tight font-extrabold">{a}</p>
      <p className="mt-0.5 text-palco-suave">{b}</p>
      <Fonte de={fontesQuorum(casa)[lei]} className="mt-1 block" />
    </div>
  )
}

/** Próximo mandato: quem entra, quem continua e o que acontece com a vaga de quem foi eleito para outro cargo. */
function QuemEntra({ casa, d }: { casa: Casa; d: Brasil }) {
  const s = d.eleitos!.senado
  const ne = s?.eleitos.length ?? 0, nc = s?.continuam.length ?? 0
  const saem = (s?.continuam ?? []).filter((m) => m.eleito2026 && m.assume)
  const nomes = junta(saem.map((m) => m.nome))
  return (
    <div className="mb-6 max-w-3xl space-y-2 text-[0.9375rem]">
      {casa === 'senado' ? (
        <>
          <p>{t(`Em 2026 foram eleitos ${ne} senadores (2 por estado e 2 pelo Distrito Federal), para 8 anos. Os outros ${nc}, eleitos em 2022, continuam até 2031.`, `In 2026, ${ne} senators were elected (2 per state and 2 for the Federal District), for 8-year terms. The other ${nc}, elected in 2022, stay until 2031.`)}</p>
          {saem.length > 0 && (
            <p>
              {saem.length === 1
                ? t(`${nomes} foi eleito para outro cargo em 2026: na posse, deixa o Senado, e quem assume é o 1º suplente da chapa`, `${nomes} was elected to another office in 2026: on taking it, leaves the Senate, and the seat goes to the 1st alternate on the ticket`)
                : t(`${nomes} foram eleitos para outro cargo em 2026: na posse, deixam o Senado, e quem assume é o 1º suplente da chapa`, `${nomes} were elected to another office in 2026: on taking it, they leave the Senate, and the seat goes to the 1st alternate on the ticket`)}
              {t(' (Constituição, art. 56).', ' (Constitution, art. 56).')}
            </p>
          )}
        </>
      ) : <p>{t('Quem for eleito e virar ministro ou secretário deixa a vaga para um suplente (Constituição, art. 56).', 'Anyone elected who becomes a minister or a state secretary leaves the seat to an alternate (Constitution, art. 56).')}</p>}
    </div>
  )
}
