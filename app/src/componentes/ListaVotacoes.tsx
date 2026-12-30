import { useState } from 'react'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import { t } from '@/lib/idioma'
import type { Casa } from '@/lib/votos'
import { Carregando, Falhou, Fonte, Mais } from './basico'
import { LinhaVotacao, useRecentes } from './Votacoes'

export function ListaVotacoes({ passo }: { passo: number }) {
  const { lista, erro, fontes } = useRecentes()
  const [casa, setCasa] = useState<Casa | ''>('')
  const [n, setN] = useState(passo)
  if (erro) return <Falhou erro={erro} />
  if (!lista) return <Carregando />
  const l = casa ? lista.filter((v) => v.casa === casa) : lista
  return (
    <div>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <ToggleGroup type="single" variant="outline" spacing={0} value={casa || 'todas'} onValueChange={(v) => { if (v) { setCasa(v === 'todas' ? '' : (v as Casa)); setN(passo) } }} aria-label={t('Qual casa', 'Which house')}>
          <ToggleGroupItem value="todas" className="px-3!">{t('As duas', 'Both')}</ToggleGroupItem>
          <ToggleGroupItem value="camara" className="px-3!">{t('Câmara', 'Chamber')}</ToggleGroupItem>
          <ToggleGroupItem value="senado" className="px-3!">{t('Senado', 'Senate')}</ToggleGroupItem>
        </ToggleGroup>
        <p className="max-w-prose text-sm text-muted-foreground">{t('Votar Sim não é bom e votar Não não é ruim: depende do que estava em votação. E não votar tem muitos motivos: a pessoa pode estar em missão oficial, de licença, presidindo a sessão ou ausente.', 'Voting Yes is not good and voting No is not bad: it depends on what was being voted on. And there are many reasons for not voting: the person may be on an official mission, on leave, presiding over the session or absent.')}</p>
      </div>
      <ul className="mt-3 divide-y border-y">
        {l.slice(0, n).map((v) => <LinhaVotacao key={v.casa + v.chave} v={v} />)}
      </ul>
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <Mais resta={l.length - n} passo={passo} mais={() => setN(n + passo)} />
        <Fonte de={fontes} />
      </div>
    </div>
  )
}
