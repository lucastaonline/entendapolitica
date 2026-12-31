import { useDeferredValue, useMemo, useState } from 'react'
import { useNavigate } from 'react-router'
import { ArrowRight, Map, MapPin, Vote } from 'lucide-react'
import { Command, CommandGroup, CommandInput, CommandItem, CommandList } from '@/components/ui/command'
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog'
import { acha, achaTodos } from '@/lib/acha'
import { useDados } from '@/lib/dados'
import { nomeUf, norm, num, partido, UFS } from '@/lib/formato'
import { campo, t } from '@/lib/idioma'
import { url, useMonta, useVer } from '@/lib/urls'
import { partesDoSite } from './partesDoSite'

type Linha = [string, string, string, string, string, string | null, string?]
type Cid = [string | number, string, string]

const estados = Object.keys(UFS).map((x) => ({ x, n: norm(UFS[x]), r: norm(x) }))
const CABEM = 14
/** Dois nomes iguais: primeiro quem tem cargo no país, depois no estado, depois na cidade. */
const alcance = (x: Linha) => (x[3] === 'BR' ? 0 : x[5] ? 2 : 1)

export default function Busca({ aberta, troca, inicial }: { aberta: boolean; troca(v: boolean): void; inicial?: string }) {
  // o texto fica: quem reabre a busca continua de onde parou
  const [q, setQ] = useState(inicial ?? '')
  const lenta = useDeferredValue(q)
  const { dado: gente } = useDados<Linha[]>('busca.json')
  const { dado: cidades } = useDados<Cid[]>('cidades.json')
  const g = useMemo(() => gente?.map((x) => ({ x, n: norm(x[1]), r: norm([x[2], x[6], x[3], UFS[x[3]], x[4], x[5]].filter(Boolean).join(' ')) })).sort((a, b) => alcance(a.x) - alcance(b.x)) ?? [], [gente])
  const c = useMemo(() => cidades?.map((x) => ({ x, n: norm(x[1]), r: norm(`${x[2]} ${UFS[x[2]]}`) })) ?? [], [cidades])
  const todas = useMemo(() => achaTodos(g, lenta), [g, lenta])
  const pessoas = todas.slice(0, CABEM)
  const mais = todas.length - pessoas.length
  const partes = useMemo(() => {
    const l = partesDoSite()
    return lenta.trim() ? acha(l.map((x) => ({ x, n: norm(x[1]), r: x[2] })), lenta, 4) : l.slice(0, 9)
  }, [lenta])
  const lugares = useMemo(() => acha(c, lenta, 5), [c, lenta])
  const ufs = useMemo(() => acha(estados, lenta, 3), [lenta])
  // a lista chega depois da letra digitada (e dos nomes, na primeira vez): a primeira linha é marcada de novo a cada lista, para o Enter funcionar
  const vazia = !lenta.trim()
  const ordem = [ufs.map((x) => 'e' + x), lugares.map((x) => 'c' + x[0]), partes.map((x) => 's' + x[0]), pessoas.map((x) => x[0])]
  // as votações não entram nesta lista: quem escreve um número de proposta, ou um assunto, segue para a página delas
  const nada = !vazia && !!gente && !!cidades && !ordem.flat().length
  const nasVotacoes = nada || /\d/.test(lenta)
  const primeira = (vazia ? ordem[2] : ordem.flat())[0] ?? (nasVotacoes ? 'votacoes' : '')
  const [marcada, setMarcada] = useState({ de: '', v: '' })
  const lista = `${lenta}|${!!gente}|${!!cidades}`
  if (marcada.de !== lista) setMarcada({ de: lista, v: primeira })
  const { abre } = useVer()
  const navega = useNavigate()
  const monta = useMonta()
  const escolhe = (f: () => void) => () => {
    troca(false)
    f()
  }
  const doSite = partes.length > 0 && (
    <CommandGroup heading={q.trim() ? t('Partes do site', 'Parts of the site') : t('Ir para', 'Go to')}>
      {partes.map(([para, nome]) => (
        <CommandItem key={para} value={'s' + para} className="py-2.5" onSelect={escolhe(() => navega(monta(para), { state: { topo: true } }))}>
          <ArrowRight aria-hidden="true" /> {nome}
        </CommandItem>
      ))}
    </CommandGroup>
  )
  return (
    <Dialog open={aberta} onOpenChange={troca}>
      <DialogContent showCloseButton={false} aria-describedby={undefined} className="top-3 translate-y-0 gap-0 overflow-hidden p-0 sm:top-[12vh] sm:max-w-xl">
        <DialogTitle className="sr-only">{t('Procurar no site', 'Search the site')}</DialogTitle>
        <DialogDescription className="sr-only">{t('Escreva um nome e escolha com as setas do teclado.', 'Type a name and choose with the arrow keys.')}</DialogDescription>
        <Command shouldFilter={false} value={marcada.v} onValueChange={(v) => v && setMarcada({ de: lista, v })} className="[&_[data-slot=input-group]]:h-12!">
          <CommandInput value={q} onFocus={(e) => e.target.select()} onValueChange={setQ} placeholder={t('Nome de uma pessoa ou de uma cidade', 'Name of a person or a city')} aria-label={t('Nome de uma pessoa ou de uma cidade', 'Name of a person or a city')} className="text-base!" />
          <CommandList className="max-h-[min(60vh,26rem)] p-1">
            {nada && <p role="status" className="px-3 pt-4 pb-2 text-sm">{t(`Nenhuma pessoa ou cidade com “${lenta.trim()}”. Confira se está escrito certo.`, `No person or city matches “${lenta.trim()}”. Check the spelling.`)}</p>}
            {q.trim() && !(gente && cidades) && <p role="status" className="p-4 text-sm text-muted-foreground">{t('Carregando nomes', 'Loading names')}</p>}
            {!q.trim() && doSite}
            {ufs.length > 0 && (
              <CommandGroup heading={t('Estados', 'States')}>
                {ufs.map((x) => (
                  <CommandItem key={x} value={'e' + x} className="py-2.5" onSelect={escolhe(() => navega(monta(url.estado(x))))}>
                    <Map aria-hidden="true" />
                    <span className="font-medium">{nomeUf(x)}</span>
                  </CommandItem>
                ))}
              </CommandGroup>
            )}
            {lugares.length > 0 && (
              <CommandGroup heading={t('Cidades', 'Cities')}>
                {lugares.map((x) => (
                  <CommandItem key={x[0]} value={'c' + x[0]} className="py-2.5" onSelect={escolhe(() => navega(monta(url.cidade(String(x[0])))))}>
                    <MapPin aria-hidden="true" />
                    <span className="min-w-0 truncate"><span lang="pt-BR" className="font-medium">{x[1]}</span> <span className="text-muted-foreground">{nomeUf(x[2])}</span></span>
                  </CommandItem>
                ))}
              </CommandGroup>
            )}
            {q.trim() && doSite}
            {pessoas.length > 0 && (
              <CommandGroup heading={t('Pessoas', 'People')}>
                {pessoas.map((x) => (
                  <CommandItem key={x[0]} value={x[0]} className="py-2.5" onSelect={escolhe(() => abre(x[0]))}>
                    <span className="min-w-0 flex-1 truncate">
                      <span lang="pt-BR" className="font-medium">{x[1]}</span>{' '}
                      <span className="text-muted-foreground">{[campo(x[2], x[6]), x[5] ? `${x[5]} (${x[3]})` : x[3], partido(x[4])].filter(Boolean).join(' · ')}</span>
                    </span>
                  </CommandItem>
                ))}
                {mais > 0 && <p className="px-2 py-2.5 text-sm text-muted-foreground">{t(`E mais ${num(mais)} ${mais === 1 ? 'pessoa' : 'pessoas'}. Digite mais letras para achar mais rápido.`, `And ${num(mais)} more ${mais === 1 ? 'person' : 'people'}. Type more letters to narrow it down.`)}</p>}
              </CommandGroup>
            )}
            {nasVotacoes && (
              <CommandGroup heading={t('Votações', 'Votes')}>
                <CommandItem value="votacoes" className="py-2.5" onSelect={escolhe(() => navega(monta(`${url.votacoes}?q=${encodeURIComponent(lenta.trim())}#todas`)))}>
                  <Vote aria-hidden="true" />
                  <span className="min-w-0 break-words">{t('Procurar', 'Search the votes for')} <span className="font-medium">“{lenta.trim()}”</span> {t('nas votações', '')}</span>
                </CommandItem>
              </CommandGroup>
            )}
          </CommandList>
        </Command>
      </DialogContent>
    </Dialog>
  )
}
