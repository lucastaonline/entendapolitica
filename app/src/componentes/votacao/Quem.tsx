import { useDeferredValue, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { useSearchParams } from 'react-router'
import { X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { NativeSelect, NativeSelectOption } from '@/components/ui/native-select'
import { Foto, LinkPessoa, Mais } from '@/componentes/basico'
import { CampoTexto } from '@/componentes/Filtro'
import { nomeUf, norm, num, partido } from '@/lib/formato'
import { t } from '@/lib/idioma'
import type { Gente } from '@/lib/tipos'
import { useTrocaParams } from '@/lib/urls'
import { CATS, COR, nomeVoto, type Cat } from '@/lib/votos'

/** Uma pessoa e o voto dela. `longo`: o motivo de quem não votou Sim nem Não. */
export type Eleitor = Gente & { voto: Cat; curto?: string; longo?: string; fora?: boolean }
export const corDe = (p: Gente) => COR[(p as Eleitor).voto]
/** Nas páginas de hoje o partido vazio é "Sem partido". */
export const nomePartido = (s?: string | null) => partido(s) || t('Sem partido', 'No party')
const PASSO = 60

export type FiltroQuem = ReturnType<typeof useQuem>
/** Filtros de "Quem votou o quê", no endereço: ?quem-voto=Sim&quem-partido=PT&quem-uf=BA&quem-nome=ana (os mesmos do site atual). */
export function useQuem() {
  const [p] = useSearchParams()
  const troca = useTrocaParams()
  const [nome, setNome] = useState(p.get('quem-nome') ?? '')
  const espera = useRef<ReturnType<typeof setTimeout>>(undefined)
  useEffect(() => () => clearTimeout(espera.current), [])
  const v = p.get('quem-voto')
  return {
    voto: (CATS.find((c) => c === v) ?? '') as Cat | '',
    partido: p.get('quem-partido') ?? '',
    uf: p.get('quem-uf') ?? '',
    nome,
    setNome(x: string) {
      setNome(x)
      clearTimeout(espera.current)
      // escrever no endereço a cada letra seria demais (e o navegador limita)
      const ver = p.get('ver')
      espera.current = setTimeout(() => {
        if (new URLSearchParams(location.search).get('ver') === ver) troca({ 'quem-nome': x.trim() })
      }, 250)
    },
    escolhe(x: { voto?: Cat | ''; partido?: string; uf?: string }) {
      troca(Object.fromEntries(Object.entries(x).map(([k, y]) => ['quem-' + k, y])))
    },
    limpa() {
      clearTimeout(espera.current)
      setNome('')
      troca({ 'quem-voto': '', 'quem-partido': '', 'quem-uf': '', 'quem-nome': '' })
    },
  }
}

const conta = (l: Eleitor[], de: (p: Eleitor) => string) => {
  const m = new Map<string, number>()
  for (const p of l) m.set(de(p), (m.get(de(p)) ?? 0) + 1)
  return m
}
/** Quem votou o quê: rosto, nome, partido, estado e o voto (ou o motivo de não ter votado). */
export function Quem({ gente, f, intro, comUf }: { gente: Eleitor[]; f: FiltroQuem; intro: ReactNode; comUf?: boolean }) {
  const [n, setN] = useState(PASSO)
  const nome = useDeferredValue(f.nome)
  const { votos, partidos, ufs } = useMemo(() => {
    const v = conta(gente, (p) => p.voto)
    return {
      votos: CATS.filter((c) => v.get(c)).map((c) => ({ c, n: v.get(c)! })),
      partidos: [...conta(gente, (p) => p.partido ?? '')].sort((a, b) => norm(nomePartido(a[0])).localeCompare(norm(nomePartido(b[0])))),
      ufs: comUf ? [...conta(gente, (p) => p.uf ?? '')].filter(([u]) => u).sort((a, b) => norm(nomeUf(a[0])).localeCompare(norm(nomeUf(b[0])))) : [],
    }
  }, [gente, comUf])
  const achadas = useMemo(() => {
    const ps = norm(nome).split(/\s+/).filter(Boolean)
    return gente.filter((p) => (!f.voto || p.voto === f.voto) && (!f.partido || norm(p.partido) === norm(f.partido)) && (!f.uf || p.uf === f.uf) && ps.every((k) => norm(p.nome).includes(k)))
  }, [gente, nome, f.voto, f.partido, f.uf])
  const chave = [f.voto, f.partido, f.uf, nome].join('|')
  const [antes, setAntes] = useState(chave)
  if (chave !== antes) {
    setAntes(chave)
    setN(PASSO)
  }
  const ativo = !!(f.voto || f.partido || f.uf || nome.trim())
  const mostra = Math.min(n, achadas.length)
  const temFora = gente.some((p) => p.fora)
  const temUf = ufs.length > 1
  return (
    <div className="pt-3 text-[0.9375rem]">
      <p className="mb-3 max-w-prose text-sm text-muted-foreground">
        {intro}{temFora && ` ${t('Quem não está em exercício hoje não tem página aqui.', 'Those not serving today have no page here.')}`}
      </p>
      <div className={'grid grid-cols-2 gap-2 *:min-w-0 [&_select]:w-full ' + (temUf ? 'sm:grid-cols-4' : 'sm:grid-cols-3')}>
        <CampoTexto className="max-sm:col-span-2" valor={f.nome} muda={f.setNome} rotulo={t('Procurar pelo nome', 'Search by name')} />
        <NativeSelect className="w-full" aria-label={t('Voto', 'Vote')} value={f.voto} onChange={(e) => f.escolhe({ voto: e.target.value as Cat | '' })}>
          <NativeSelectOption value="">{t('Todos os votos', 'All votes')} ({num(gente.length)})</NativeSelectOption>
          {votos.map((x) => <NativeSelectOption key={x.c} value={x.c}>{nomeVoto(x.c)} ({num(x.n)})</NativeSelectOption>)}
        </NativeSelect>
        <NativeSelect className="w-full" aria-label={t('Partido', 'Party')} value={partidos.find(([s]) => norm(s) === norm(f.partido))?.[0] ?? ''} onChange={(e) => f.escolhe({ partido: e.target.value })}>
          <NativeSelectOption value="">{t('Todos os partidos', 'All parties')}</NativeSelectOption>
          {partidos.filter(([s]) => s).map(([s, k]) => <NativeSelectOption key={s} value={s}>{nomePartido(s)} ({num(k)})</NativeSelectOption>)}
        </NativeSelect>
        {temUf && (
          <NativeSelect className="w-full max-sm:col-span-2" aria-label={t('Estado', 'State')} value={f.uf} onChange={(e) => f.escolhe({ uf: e.target.value })}>
            <NativeSelectOption value="">{t('Todos os estados', 'All states')}</NativeSelectOption>
            {ufs.map(([u, k]) => <NativeSelectOption key={u} value={u}>{nomeUf(u)} ({num(k)})</NativeSelectOption>)}
          </NativeSelect>
        )}
      </div>
      <div className="flex min-h-11 flex-wrap items-center gap-x-2 text-sm text-muted-foreground">
        <p role="status">
          {!achadas.length
            ? t('Ninguém encontrado com esses filtros.', 'No one found with these filters.')
            : ativo
              ? t(`Mostrando ${num(mostra)} de ${num(achadas.length)} ${achadas.length === 1 ? 'encontrado' : 'encontrados'} (de ${num(gente.length)}), em ordem alfabética.`, `Showing ${num(mostra)} of ${num(achadas.length)} found (out of ${num(gente.length)}), in alphabetical order.`)
              : t(`Mostrando ${num(mostra)} de ${num(gente.length)}, em ordem alfabética.`, `Showing ${num(mostra)} of ${num(gente.length)}, in alphabetical order.`)}
        </p>
        {ativo && <Button variant="ghost" size="sm" onClick={f.limpa}><X aria-hidden="true" />{t('Limpar', 'Clear')}</Button>}
      </div>
      <ul className="grid gap-x-8 sm:grid-cols-2">
        {achadas.slice(0, n).map((p, i) => (
          <li key={(p.id ?? '') + i} className="relative flex items-center gap-3 border-b py-2 hover:bg-muted/60">
            <Foto p={p} className="size-10 rounded-full" />
            <div className="min-w-0 flex-1 leading-snug">
              <LinkPessoa p={p} className="linha-inteira font-medium" />
              <p className="text-sm text-muted-foreground">{[nomePartido(p.partido), comUf && nomeUf(p.uf)].filter(Boolean).join(' · ')}</p>
              {p.longo && <p className="text-sm text-muted-foreground">{p.longo}</p>}
            </div>
            <span className="flex shrink-0 items-center gap-1.5 text-sm font-medium"><span aria-hidden="true" className="size-2.5 rounded-full" style={{ background: COR[p.voto] }} />{p.voto === 'Outro' && p.curto ? p.curto : nomeVoto(p.voto)}</span>
          </li>
        ))}
      </ul>
      <div className="mt-4"><Mais resta={achadas.length - n} passo={PASSO} mais={() => setN(n + PASSO)} todos={() => setN(1e4)} /></div>
    </div>
  )
}