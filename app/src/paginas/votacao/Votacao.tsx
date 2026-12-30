import { useState } from 'react'
import { useSearchParams } from 'react-router'
import { Ficha, SemVotacao } from '@/componentes/votacao/Ficha'
import { useCabeca } from '@/lib/cabeca'
import { data } from '@/lib/formato'
import { idioma, t } from '@/lib/idioma'
import type { Votacao as TVotacao } from '@/lib/tipos'
import { useTrilha } from '@/lib/trilha'
import { url } from '@/lib/urls'
import { nomeDaVotacao, qualProposta } from '@/lib/votada'
import { casaCurta, type Casa } from '@/lib/votos'
import { cabeca } from './cabeca'

/** votacao.html?casa=&id=: a mesma votação da janela, com endereço próprio (links antigos e compartilhados). */
export default function Votacao() {
  const [q] = useSearchParams()
  const casa = q.get('casa') as Casa
  const id = q.get('id') ?? ''
  const vale = /^(camara|senado)$/.test(casa ?? '') && /^[\w-]+$/.test(id)
  const [d, setD] = useState<TVotacao | null>(null)
  const sobre = d && (nomeDaVotacao(qualProposta(d), d.categoria) ?? t('Votação no Plenário', 'Vote in the full house'))
  const senado = casa === 'senado'
  useCabeca(
    d ? t(`Votação ${sobre} (${data(d.data)}, ${casaCurta(casa)})`, `Vote on ${sobre} (${data(d.data)}, ${casaCurta(casa)})`) : cabeca.titulo[+idioma.en],
    d ? t(`Como votou cada ${senado ? 'senador' : 'deputado'} na votação de ${data(d.data)} sobre ${sobre}: o resultado, os partidos e as orientações. Tudo com fonte.`, `How each ${senado ? 'senator' : 'deputy'} voted on ${data(d.data)} on ${sobre}: the result, the parties and the orientations. Everything with sources.`) : cabeca.descricao[+idioma.en],
    vale ? `/votacao.html?casa=${casa}&id=${id}` : null,
  )
  useTrilha([{ nome: t('Brasil', 'Brazil'), para: url.brasil(), porta: 'brasil' }, { nome: t('Todas as votações', 'All the votes'), para: url.votacoes, porta: 'brasil' }], sobre || t('Votação', 'Vote'))
  return (
    <div className="mx-auto max-w-4xl overflow-x-clip">
      <div className="[&>div>header]:pt-5">
        {vale ? <Ficha key={casa + id} casa={casa} id={id} Titulo="h1" pagina abre={setD} /> : (
          <div className="p-5 sm:p-8">
            <h1 className="mb-4 text-2xl font-extrabold">{t('Faltou dizer qual votação', 'Which vote? The address is incomplete')}</h1>
            <SemVotacao />
          </div>
        )}
      </div>
    </div>
  )
}
