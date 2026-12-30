import { useMemo } from 'react'
import { useDados } from './dados'
import { data, dataLonga, UFS } from './formato'
import { cargoDeputado, cargoEstadual, cargoGovernador, cargoSenador, doMandato, listaFontes, type EleitoBr, type HistBr, type Lado } from './gente'
import { cargoEn, chefeEleito, deEleito, fonteMandatos, senadores2027, votosTxt, type Chefe } from './eleitos'
import { campo, frase, t } from './idioma'
import type { EleitosUf, Estado, Fonte, Gente, GenteEstado, ListaCasa, Termo } from './tipos'

export { cargoEn, deEleito, fonteMandatos, type Chefe }

type HistUf = {
  mandatos: Record<string, {
    eleicao: number; governador?: EleitoBr | null; vice?: EleitoBr | null; avisoVice?: string; avisoVice_en?: string; suplementar?: string[]
    deputados: { total: number; cadeiras?: number; membros: EleitoBr[]; fonte?: Fonte; aviso?: string; aviso_en?: string }
  }>
}
type Suplementar = { uf: string; txt: string; txt_en?: string }

export type Casa = Lado & { vazio?: string }
export type LugarEstado = {
  uf: string; termo?: Termo; termos: Termo[]; quando: 'agora' | 'passado' | 'futuro'; erro?: Error; carregando: boolean; acabou: boolean
  hoje?: Estado; eleitos?: EleitosUf; chefes: Chefe[]; senado: Casa; camara: Casa; estadual: Casa
}
export const DF = 'DF'
const NADA: Casa = { fontes: [] }

function chefeHoje(p: GenteEstado | null | undefined, vice: boolean): Chefe {
  const nota = campo(p?.nota, p?.nota_en)
  return {
    p: p?.nome ? { ...p, cargo: cargoGovernador(p.genero, vice), nota: undefined } : undefined, vice, vago: !!p?.vago, cargo: cargoGovernador(p?.genero ?? (vice && p?.vago ? undefined : 'M'), vice),
    detalhe: p?.desde ? t(`no cargo desde ${dataLonga(p.desde)}`, `in office since ${dataLonga(p.desde)}`) : p?.votos != null && !vice ? votosTxt(p.votos) : frase('situacao', p?.situacao),
    notas: [campo(p?.comoAssumiu, p?.comoAssumiu_en), nota, campo(p?.txt, p?.txt_en)].filter(Boolean), fontes: listaFontes(p?.fontes),
  }
}
const chefeAntes = (p: EleitoBr | null | undefined, vice: boolean, notas: string[]): Chefe => ({
  p: p ? { nome: p.nome, nomeCivil: p.nomeCivil, partido: p.partido, genero: p.genero, cargo: cargoGovernador(p.genero, vice) } : undefined, vice, vago: false,
  cargo: cargoGovernador(p?.genero ?? 'M', vice), detalhe: campo(p?.situacao, p?.situacao_en), notas, fontes: listaFontes(p?.fontes),
})
const suplementarTxt = (datas: string[]) =>
  datas.map((d) => t(`Houve eleição suplementar para governador em ${data(d)}: quem foi eleito nela não aparece aqui.`, `There was a special election for governor on ${data(d)}: whoever was elected in it is not shown here.`)).join(' ')

/** O estado hoje, noutro mandato (quem foi eleito, segundo o TSE) ou no próximo (eleitos em 2026): sempre no mesmo formato. */
export function useEstado(uf: string, mandato: string): LugarEstado {
  const { dado: indice, erro: e0 } = useDados<{ estados: Termo[]; brasil: Termo[] }>('historico/indice.json')
  // a última posse de cada mandato é a do Congresso e das Assembleias
  const termos = useMemo(() => (indice?.estados ?? []).map((x) => ({ ...x, congresso: indice?.brasil.find((y) => y.id === x.id)?.congresso })), [indice])
  const { termo, quando: q } = doMandato(termos, mandato)
  const est = useDados<Estado>(`estados/${uf}.json`)
  const temHoje = q === 'agora' && !!indice
  const sen = useDados<ListaCasa>(temHoje ? 'senado.json' : null)
  const cam = useDados<ListaCasa>(temHoje ? 'camara.json' : null)
  const el = useDados<EleitosUf>(q === 'passado' ? null : `eleitos/${uf}.json`)
  const hu = useDados<HistUf>(q === 'passado' ? `historico/estados/${uf}.json` : null)
  const hb = useDados<HistBr & { senado: { suplementar?: Suplementar[] } }>(q === 'passado' ? `historico/brasil/${termo!.id}.json` : null)
  // o arquivo de quem foi eleito some do site depois das posses: isso não é um erro
  const base = { uf, termo, termos, quando: q, hoje: est.dado, eleitos: el.dado, acabou: q === 'futuro' && el.erro?.message === '404' }

  if (q === 'passado') {
    const m = hu.dado?.mandatos[termo!.id]
    const erro = e0 ?? est.erro ?? hu.erro ?? hb.erro ?? (hu.dado && !m ? new Error('404') : undefined)
    if (!m || !hb.dado) return { ...base, erro, carregando: true, chefes: [], senado: NADA, camara: NADA, estadual: NADA }
    const b = hb.dado
    const eleitoEm = (x: EleitoBr) => (x.eleito ? t(`Eleit${x.genero === 'F' ? 'a' : 'o'} em ${x.eleito}`, `Elected in ${x.eleito}`) : undefined)
    const doUf = (x: EleitoBr) => x.uf === uf
    return {
      ...base, erro, carregando: false,
      chefes: [chefeAntes(m.governador, false, m.suplementar ? [suplementarTxt(m.suplementar)] : []), chefeAntes(m.vice, true, m.vice ? [] : [campo(m.avisoVice, m.avisoVice_en)].filter(Boolean))],
      senado: {
        lista: b.senado.membros.filter(doUf).map((x) => ({ ...x, cargo: cargoSenador(x.genero), nota: eleitoEm(x) })), fontes: listaFontes(b.senado.fontes),
        aviso: [campo(b.senado.aviso, b.senado.aviso_en), ...(b.senado.suplementar ?? []).filter((x) => x.uf === uf).map((x) => campo(x.txt, x.txt_en))].filter(Boolean).join(' '),
      },
      camara: { lista: b.camara.membros.filter(doUf).map((x) => ({ ...x, cargo: cargoDeputado(x.genero) })), fontes: listaFontes(b.camara.fonte), aviso: campo(b.camara.aviso, b.camara.aviso_en) },
      estadual: {
        lista: m.deputados.membros.map((x) => ({ ...x, cargo: cargoEstadual(uf, x.genero) })), total: m.deputados.cadeiras ?? m.deputados.total, fontes: listaFontes(m.deputados.fonte), aviso: campo(m.deputados.aviso, m.deputados.aviso_en),
      },
    }
  }
  if (q === 'futuro') {
    const d = el.dado
    if (!d) return { ...base, erro: e0 ?? est.erro ?? el.erro, carregando: true, chefes: [], senado: NADA, camara: NADA, estadual: NADA }
    const fontes = [d.fontes.candidaturas, d.fontes.resultados, ...(d.fontes.posse ?? []), fonteMandatos()].filter((x): x is Fonte => !!x)
    return {
      ...base, erro: e0 ?? est.erro, carregando: false,
      chefes: d.governo ? [chefeEleito(d.governo.governador, false), chefeEleito(d.governo.vice, true)].map((x) => ({ ...x, fontes })) : [],
      senado: { fontes, atualizado: d.atualizado, conta: d.contas?.senado, posse: d.senado?.posse, lista: d.senado && senadores2027(d.senado) },
      camara: { fontes, atualizado: d.atualizado, conta: d.contas?.camara, posse: d.camara?.posse, total: d.camara?.vagas, lista: d.camara?.membros.map((x) => deEleito(x, cargoDeputado(x.genero))) },
      estadual: {
        fontes: d.assembleia?.fontePosse ? [...fontes, d.assembleia.fontePosse] : fontes, atualizado: d.atualizado, conta: d.contas?.assembleia, posse: d.assembleia?.posse, total: d.assembleia?.vagas,
        lista: d.assembleia?.membros.map((x) => deEleito(x, cargoEstadual(uf, x.genero))),
      },
    }
  }
  const e = est.dado
  const v = e?.deputadosEstaduais
  const doUf = (x: Gente) => x.uf === uf
  return {
    ...base, erro: e0 ?? est.erro, carregando: !e || !termo,
    chefes: e ? [chefeHoje(e.governador, false), chefeHoje(e.vice, true)] : [],
    senado: {
      erro: sen.erro, fontes: listaFontes(sen.dado?.fonte), atualizado: sen.dado?.atualizado,
      lista: sen.dado?.membros.filter(doUf).map((x) => {
        const fim = (x as Gente & { fimMandato?: string }).fimMandato
        return { ...x, cargo: cargoSenador(x.genero), nota: fim ? t(`Mandato até ${fim.slice(0, 4)}`, `Term until ${fim.slice(0, 4)}`) : undefined }
      }),
    },
    camara: { erro: cam.erro, fontes: listaFontes(cam.dado?.fonte), atualizado: cam.dado?.atualizado, lista: cam.dado?.membros.filter(doUf).map((x) => ({ ...x, cargo: cargoDeputado(x.genero) })) },
    estadual: {
      fontes: listaFontes(v?.fonte), atualizado: (v?.oficial && v.infoCasa?.conferido) || e?.atualizado, aviso: campo(v?.aviso, v?.aviso_en), total: v?.total,
      lista: v?.membros.map((x) => ({ ...x, cargo: cargoEstadual(uf, x.genero), nota: x.exercicio && campo(x.exercicio, x.exercicio_en) })),
    },
  }
}

/** Quantos deputados o estado tem (Constituição, art. 27, e Lei Complementar 78). */
const FEDERAIS: Record<string, number> = { SP: 70, MG: 53, RJ: 46, BA: 39, RS: 31, PR: 30, PE: 25, CE: 22, MA: 18, GO: 17, PA: 17, SC: 16, PB: 12, ES: 10, PI: 10, AL: 9 }
export const vagasFederais = (uf: string) => FEDERAIS[uf] ?? 8
export const vagasEstaduais = (uf: string) => {
  const n = vagasFederais(uf)
  return n <= 12 ? 3 * n : 36 + (n - 12)
}
/** Os outros textos precisam de "do estado" ou "do Distrito Federal". */
export const lugarTxt = (uf: string) => (uf === DF ? { o: t('o Distrito Federal', 'the Federal District'), do: t('do Distrito Federal', 'of the Federal District') } : { o: t('o estado', 'the state'), do: t('do estado', 'of the state') })
export const eDF = (uf: string) => uf === DF
export const estaduais = (uf: string) => (uf === DF ? t('deputados distritais', 'district deputies') : t('deputados estaduais', 'state deputies'))
export const estadualUm = (uf: string) => (uf === DF ? t('deputado distrital', 'district deputy') : t('deputado estadual', 'state deputy'))
export const nomeCasa = (uf: string) => (uf === DF ? t('Câmara Legislativa', 'Legislative Chamber') : t('Assembleia', 'Assembly'))

export const REGIOES: { id: string; nome(): string; ufs: string[] }[] = [
  { id: 'n', nome: () => t('Norte', 'North'), ufs: ['AC', 'AP', 'AM', 'PA', 'RO', 'RR', 'TO'] },
  { id: 'ne', nome: () => t('Nordeste', 'Northeast'), ufs: ['AL', 'BA', 'CE', 'MA', 'PB', 'PE', 'PI', 'RN', 'SE'] },
  { id: 'co', nome: () => t('Centro-Oeste', 'Central-West'), ufs: ['DF', 'GO', 'MT', 'MS'] },
  { id: 'se', nome: () => t('Sudeste', 'Southeast'), ufs: ['ES', 'MG', 'RJ', 'SP'] },
  { id: 's', nome: () => t('Sul', 'South'), ufs: ['PR', 'RS', 'SC'] },
]
export const ufValida = (uf: string | null) => (uf && UFS[uf.toUpperCase()] ? uf.toUpperCase() : '')
