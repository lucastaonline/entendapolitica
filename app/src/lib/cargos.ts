import { constituicao } from '@/diagramas/pecas'
import { t, idioma } from './idioma'
import type { Perfil } from './tipos'

/** O jeito certo de falar de cada cargo. Os textos são os do site atual (js/pessoa.js). */
export type Esfera = 'pais' | 'estado' | 'cidade'
export const esfera = (tipo: string): Esfera => (/^v?gov$|^d(est|dist)$/.test(tipo) ? 'estado' : /^v?pref$|^ver$/.test(tipo) ? 'cidade' : 'pais')
const chave = (p: Perfil) => (p.tipo === 'dest' && p.uf === 'DF' ? 'dist' : p.tipo)
export const ele = (g?: string) => (idioma.en ? (g === 'F' ? 'she' : g === 'M' ? 'he' : 'they') : g === 'F' ? 'ela' : 'ele')
export const Ele = (g?: string) => ele(g).replace(/^./, (c) => c.toUpperCase())

const QUEM: Record<string, [string, string, string]> = {
  dep: ['um deputado federal', 'uma deputada federal', 'a federal deputy'], sen: ['um senador', 'uma senadora', 'a senator'],
  pres: ['o presidente da República', 'a presidente da República', 'the President'], vp: ['o vice-presidente', 'a vice-presidente', 'the Vice President'],
  gov: ['um governador', 'uma governadora', 'a governor'], vgov: ['um vice-governador', 'uma vice-governadora', 'a vice governor'],
  dest: ['um deputado estadual', 'uma deputada estadual', 'a state deputy'], dist: ['um deputado distrital', 'uma deputada distrital', 'a district deputy'],
  pref: ['um prefeito', 'uma prefeita', 'a mayor'], vpref: ['um vice-prefeito', 'uma vice-prefeita', 'a vice mayor'],
  ver: ['um vereador', 'uma vereadora', 'a city councilor'], min: ['um ministro', 'uma ministra', 'a minister'], stf: ['um ministro do STF', 'uma ministra do STF', 'a Supreme Court justice'],
}
const OQUE: Record<string, [string, string]> = {
  dep: ['Deputados federais fazem leis para o país todo, votam o orçamento e fiscalizam o governo federal. Cada estado elege um número de deputados de acordo com a sua população.', 'Federal deputies make laws for the whole country, vote on the federal budget and oversee the federal government. Each state elects a number of deputies according to its population.'],
  sen: ['Senadores representam o seu estado. Eles fazem e revisam leis, aprovam algumas autoridades (como ministros do Supremo) e fiscalizam o governo federal.', 'Senators represent their state. They make and review laws, approve some authorities (such as Supreme Court justices) and oversee the federal government.'],
  pres: ['O presidente governa o país: comanda os ministérios, propõe leis e medidas provisórias, sanciona ou veta as leis aprovadas pelo Congresso e representa o Brasil no exterior.', 'The President governs the country: leads the ministries, proposes laws and provisional measures, signs or vetoes the laws passed by Congress and represents Brazil abroad.'],
  vp: ['O vice-presidente substitui o presidente quando ele viaja ou fica impedido, e assume o cargo se o presidente sair de vez.', 'The Vice President stands in for the President during trips or when the President cannot serve, and takes over if the President leaves office for good.'],
  gov: ['O governador comanda o estado: cuida da polícia, das escolas de ensino médio, dos hospitais estaduais e das estradas estaduais, entre outras coisas.', 'The governor runs the state: the state police, high schools, state hospitals and state roads, among other things.'],
  vgov: ['O vice-governador substitui o governador quando ele viaja ou fica impedido, e assume o cargo se o governador sair de vez.', 'The vice governor stands in for the governor during trips or when the governor cannot serve, and takes over if the governor leaves office for good.'],
  dest: ['Deputados estaduais fazem as leis do estado, votam o orçamento do estado e fiscalizam o governador.', 'State deputies (Brazil’s state legislators) make the state’s laws, vote on the state budget and oversee the governor.'],
  dist: ['Deputados distritais fazem as leis do Distrito Federal, votam o orçamento e fiscalizam o governador.', 'District deputies make the laws of the Federal District, vote on its budget and oversee the governor.'],
  pref: ['O prefeito comanda a cidade: cuida de creches e escolas, postos de saúde, coleta de lixo, ruas e ônibus da cidade, entre outras coisas.', 'The mayor runs the city: daycare centers and schools, health clinics, garbage collection, streets and city buses, among other things.'],
  vpref: ['O vice-prefeito substitui o prefeito quando ele viaja ou fica impedido, e assume o cargo se o prefeito sair de vez.', 'The vice mayor stands in for the mayor during trips or when the mayor cannot serve, and takes over if the mayor leaves office for good.'],
  ver: ['Vereadores fazem as leis da cidade, votam o orçamento da prefeitura e fiscalizam o prefeito.', 'City councilors make the city’s laws, vote on the city budget and oversee the mayor.'],
  min: ['Ministros são escolhidos pelo presidente para cuidar de uma área do governo federal. Eles não são eleitos.', 'Ministers are chosen by the President to take care of one area of the federal government. They are not elected.'],
}
/** A mesma coisa que `OQUE`, numa frase só: o trabalho do cargo. */
const TRABALHO: Record<string, [string, string]> = {
  dep: ['fazer leis para o país todo e fiscalizar o governo federal', 'to make laws for the whole country and oversee the federal government'],
  sen: ['representar o seu estado, fazer leis para o país todo e fiscalizar o governo federal', 'to represent their state, make laws for the whole country and oversee the federal government'],
  pres: ['governar o país e dizer “sim” ou “não” às leis que o Congresso aprova', 'to govern the country and say “yes” or “no” to the laws Congress passes'],
  vp: ['ficar no lugar do presidente quando ele não pode', 'to stand in for the President when needed'],
  gov: ['cuidar do estado: polícia, escolas de ensino médio, hospitais e estradas estaduais', 'to run the state: its police, high schools, hospitals and roads'],
  vgov: ['ficar no lugar do governador quando ele não pode', 'to stand in for the governor when needed'],
  dest: ['fazer as leis do estado e fiscalizar o governador', 'to make the state’s laws and oversee the governor'],
  dist: ['fazer as leis do Distrito Federal e fiscalizar o governador', 'to make the laws of the Federal District and oversee the governor'],
  pref: ['cuidar da cidade: escolas, postos de saúde, lixo, ruas e ônibus', 'to run the city: schools, health clinics, garbage collection, streets and buses'],
  vpref: ['ficar no lugar do prefeito quando ele não pode', 'to stand in for the mayor when needed'],
  ver: ['fazer as leis da cidade e fiscalizar o prefeito', 'to make the city’s laws and oversee the mayor'],
  min: ['cuidar de uma área do governo federal', 'to take care of one area of the federal government'],
}
/** "O trabalho de um deputado federal é fazer leis…": fala do cargo, e não da pessoa. Vale também para quem está fora do cargo ou já saiu dele. */
export function trabalho(p: Perfil): string | undefined {
  const k = chave(p)
  if (!TRABALHO[k]) return undefined
  const q = QUEM[k]
  const quem = (p.genero === 'F' ? q[1] : q[0]).replace(/^o /, 'do ').replace(/^a /, 'da ').replace(/^um/, 'de um')
  return t(`O trabalho ${quem} é ${TRABALHO[k][0]}.`, `${q[2][0].toUpperCase() + q[2].slice(1)}’s job is ${TRABALHO[k][1]}.`)
}
export function oQueFazCargo(p: Perfil): { pergunta: string; txt: string } | undefined {
  const k = chave(p)
  const q = QUEM[k]
  if (!OQUE[k]) return undefined
  return { pergunta: t(`O que faz ${p.genero === 'F' ? q[1] : q[0]}?`, `What does ${q[2]} do?`), txt: t(...OQUE[k]) }
}

/** Quem aprova as leis e quem assina, na esfera da pessoa. `da`: "da Assembleia"; `chefe`: "o governador". */
export function poderes(p: Perfil) {
  const e = esfera(p.tipo)
  const df = p.uf === 'DF'
  const f = p.genero === 'F' && /^(pres|gov|pref)$/.test(p.tipo)
  if (e === 'estado')
    return {
      e, casa: df ? t('a Câmara Legislativa', 'the Legislative Chamber') : t('a Assembleia Legislativa', 'the state legislature'), curta: df ? t('Câmara Legislativa', 'Legislative Chamber') : t('Assembleia', 'Legislature'),
      chefe: f ? t('a governadora', 'the governor') : t('o governador', 'the governor'),
      regra: df ? t('na Lei Orgânica do Distrito Federal', 'the Federal District’s organic law') : t('na Constituição do estado', 'the state constitution'),
      base: df ? constituicao('art. 32', 'o Distrito Federal tem a sua Lei Orgânica e a Câmara Legislativa', 'the Federal District has its own organic law and Legislative Chamber') : constituicao('art. 25', 'cada estado tem a sua Constituição, que segue os princípios da Constituição do país', 'each state has its own constitution, following the principles of the national one'),
      regimento: df ? constituicao('art. 32, § 3º', 'a Câmara Legislativa faz as suas regras internas', 'the Legislative Chamber sets its internal rules') : constituicao('art. 27, § 3º', 'cada Assembleia faz as suas regras internas', 'each legislature sets its internal rules'),
      membros: df ? t('os deputados distritais', 'district deputies') : t('os deputados estaduais', 'state deputies'),
    }
  if (e === 'cidade')
    return {
      e, casa: t('a Câmara Municipal', 'the city council'), curta: t('Câmara Municipal', 'City council'), chefe: f ? t('a prefeita', 'the mayor') : t('o prefeito', 'the mayor'),
      regra: t('na Lei Orgânica do município', 'the city’s organic law'),
      base: constituicao('art. 29', 'cada município tem a sua Lei Orgânica, aprovada pela Câmara Municipal', 'each city has its own organic law, passed by the city council'),
      regimento: constituicao('art. 29, XI', 'a Lei Orgânica organiza como a Câmara faz leis e fiscaliza', 'the organic law organizes how the council makes laws and oversees'), membros: t('os vereadores', 'city councilors'),
    }
  return {
    e, casa: t('o Congresso', 'Congress'), curta: t('Congresso', 'Congress'), chefe: f ? t('a presidente', 'the President') : t('o presidente', 'the President'), regra: t('na Constituição', 'the Constitution'),
    base: constituicao('art. 66', 'sanção e veto dos projetos de lei', 'signing and vetoing bills'), regimento: constituicao('art. 58', 'as comissões do Congresso', 'the committees of Congress'), membros: t('os parlamentares', 'members'),
  }
}
export const Mai = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)

/** O que acontece entre uma pilha de propostas e a outra. */
export function passosDaLei(p: Perfil) {
  const c = poderes(p)
  if (c.e === 'pais')
    return [
      { verbo: t('são estudadas', 'are studied'), titulo: t('Comissões estudam', 'Committees study'), txt: t('Grupos menores de deputados ou senadores leem e discutem cada proposta.', 'Smaller groups of deputies or senators read and discuss each proposal.'), f: c.regimento },
      { verbo: t('são votadas', 'are voted on'), titulo: t('As duas casas votam', 'Both houses vote'), txt: t('O que a Câmara aprova o Senado revisa, e o contrário também.', 'What the Chamber approves, the Senate reviews, and the other way around.'), f: constituicao('art. 65', 'uma casa revisa o projeto aprovado na outra', 'one house reviews what the other approved') },
      { verbo: t('são assinadas', 'are signed'), titulo: t('O presidente assina ou veta', 'The president signs or vetoes'), txt: t('Isso vale para projetos de lei. O Congresso pode derrubar o veto.', 'This applies to bills. Congress can override the veto.'), f: c.base },
    ]
  return [
    { verbo: t('são discutidas', 'are discussed'), titulo: t('A Casa discute', 'The house discusses'), txt: t(`Antes da votação, ${c.membros} leem e discutem a proposta, do jeito que as regras da Casa mandam.`, `Before the vote, ${c.membros} read and discuss the proposal, following the house rules.`), f: c.regimento },
    { verbo: t('são votadas', 'are voted on'), titulo: t(`${Mai(c.casa)} vota`, `${Mai(c.casa)} votes`), txt: t('Aqui existe uma Casa só: se ela aprovar, não precisa passar por outra.', 'There is only one house here: if it approves, no other house has to.'), f: c.e === 'estado' && p.uf !== 'DF' ? constituicao('art. 27', 'a Assembleia Legislativa', 'the state legislature') : c.base },
    { verbo: t('são assinadas', 'are signed'), titulo: t(`${Mai(c.chefe)} assina ou veta`, `${Mai(c.chefe)} signs or vetoes`), txt: t(`Isso vale para projetos de lei. ${Mai(c.casa)} pode derrubar o veto. A regra está ${c.regra}.`, `This applies to bills. ${Mai(c.casa)} can override the veto. The rule is in ${c.regra}.`), f: c.base },
  ]
}
