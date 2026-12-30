import { useDeferredValue, useMemo, useState } from 'react'
import { useNavigate } from 'react-router'
import { Map, MapPin } from 'lucide-react'
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from '@/components/ui/command'
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog'
import { useSite } from '@/lib/contexto'
import { acha } from '@/lib/acha'
import { useDados } from '@/lib/dados'
import { nomeUf, norm, partido, UFS } from '@/lib/formato'
import { campo, t } from '@/lib/idioma'
import { noSiteAtual, url, useMonta, useVer } from '@/lib/urls'
import { destinos } from './Moldura'
import { SeloSiteAtual } from './basico'

type Linha = [string, string, string, string, string, string | null, string?]
type Cid = [string | number, string, string]

const estados = Object.keys(UFS).map((x) => ({ x, n: norm(`${UFS[x]} ${x}`) }))

export default function Busca({ aberta, troca }: { aberta: boolean; troca(v: boolean): void }) {
  const { en } = useSite()
  const [q, setQ] = useState('')
  const lenta = useDeferredValue(q)
  const { dado: gente } = useDados<Linha[]>('busca.json')
  const { dado: cidades } = useDados<Cid[]>('cidades.json')
  const g = useMemo(() => gente?.map((x) => ({ x, n: norm(x[1] + ' ' + (x[5] ?? '')) })) ?? [], [gente])
  const c = useMemo(() => cidades?.map((x) => ({ x, n: norm(x[1]) })) ?? [], [cidades])
  const pessoas = useMemo(() => acha(g, lenta, 14), [g, lenta])
  const lugares = useMemo(() => acha(c, lenta, 5), [c, lenta])
  const ufs = useMemo(() => acha(estados, lenta, 3), [lenta])
  const { abre } = useVer()
  const navega = useNavigate()
  const monta = useMonta()
  const escolhe = (f: () => void) => () => {
    troca(false)
    setQ('')
    f()
  }
  return (
    <Dialog open={aberta} onOpenChange={troca}>
      <DialogContent showCloseButton={false} aria-describedby={undefined} className="top-3 translate-y-0 gap-0 overflow-hidden p-0 sm:top-[12vh] sm:max-w-xl">
        <DialogTitle className="sr-only">{t('Procurar no site', 'Search the site')}</DialogTitle>
        <DialogDescription className="sr-only">{t('Escreva um nome e escolha com as setas do teclado.', 'Type a name and choose with the arrow keys.')}</DialogDescription>
        <Command shouldFilter={false} className="[&_[data-slot=input-group]]:h-12!">
          <CommandInput value={q} onValueChange={setQ} placeholder={t('Nome de uma pessoa ou de uma cidade', 'Name of a person or a city')} aria-label={t('Nome de uma pessoa ou de uma cidade', 'Name of a person or a city')} className="text-base!" />
          <CommandList className="max-h-[min(60vh,26rem)] p-1">
            {q.trim() && gente && cidades && <CommandEmpty>{t('Nada encontrado com esse nome.', 'Nothing found with that name.')}</CommandEmpty>}
            {q.trim() && !(gente && cidades) && <p role="status" className="p-4 text-sm text-muted-foreground">{t('Carregando nomes', 'Loading names')}</p>}
            {!q.trim() && (
              <CommandGroup heading={t('Ir para', 'Go to')}>
                {destinos().map((d) => (
                  <CommandItem key={d.para} value={d.para} className="py-2.5" onSelect={escolhe(() => (d.pronto ? navega(monta(d.para)) : window.open(noSiteAtual(d.para, en), '_blank', 'noopener')))}>
                    <d.Icone aria-hidden="true" /> {d.nome} {!d.pronto && <SeloSiteAtual />}
                  </CommandItem>
                ))}
              </CommandGroup>
            )}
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
              </CommandGroup>
            )}
          </CommandList>
        </Command>
      </DialogContent>
    </Dialog>
  )
}
