import { norm, num } from './formato'
import { t } from './idioma'
import { tipoLocal } from './tipoProposta'
import type { Placar, Votacao, VotacaoLocal, VotacaoResumo } from './tipos'
import { qualProposta, type Qual } from './votada'
import type { Casa } from './votos'

/**
 * As frases do alto da janela de uma votação: moldes fixos, preenchidos só com campos dos dados oficiais
 * (sigla, categoria, descricao, resultado, placar, quorum). Nada é deduzido: o que o registro não diz fica de fora,
 * e o que não dá para reconhecer aparece com as palavras da própria Casa.
 */
export type Frase = {
  /** O que foi votado. */ oque: string
  /** O que deu, com os números. */ deu: string
  /** Quantos votos eram precisos, só quando o dado traz o mínimo. */ precisava?: string
  /** O que evita uma leitura errada. */ nota?: string
  /** A descrição oficial aparece aberta: a frase sozinha não basta. */ mostra?: boolean
}

type G = 'm' | 'f' | 'mp' | 'fp'
type Obj = { pt: string; en: string; g: G; /** o nome completo, quando é o texto inteiro que está em votação */ ptTodo?: string; enTodo?: string }

const particip = (raiz: string, g: G) => raiz + { m: 'o', f: 'a', mp: 'os', fp: 'as' }[g]

function objeto(sigla: string | undefined, casa: Casa): Obj | null {
  const da = casa === 'camara' ? 'à Câmara' : 'ao Senado'
  const the = casa === 'camara' ? 'the Chamber' : 'the Senate'
  switch (/^[A-Z]+/.exec((sigla ?? '').toUpperCase())?.[0]) {
    case 'PEC': return { pt: 'uma mudança na Constituição', en: 'a proposed change to the Constitution', g: 'f' }
    case 'PL': case 'PLS': case 'PLC': return { pt: 'um projeto de lei', en: 'a bill', g: 'm' }
    case 'PLP': return { pt: 'um projeto de lei', en: 'a bill', g: 'm', ptTodo: 'um projeto de lei que precisa de mais votos', enTodo: 'a bill that needs more votes' }
    case 'MPV': case 'MP': return { pt: 'uma medida provisória do presidente', en: 'a provisional measure from the President', g: 'f' }
    case 'PDL': case 'PDC': return { pt: 'uma decisão que cabe só ao Congresso', en: 'a decision that only Congress can make', g: 'f' }
    case 'PRC': case 'PRS': return { pt: `uma decisão que cabe só ${da}`, en: `a decision that only ${the} can make`, g: 'f' }
    case 'MSC': return { pt: 'uma mensagem do presidente ao Congresso', en: 'a message from the President to Congress', g: 'f' }
  }
  return null
}

const votos = (n: number) => (n === 1 ? t('1 voto', '1 vote') : t(`${num(n)} votos`, `${num(n)} votes`))
const favor = (p: Placar) => t(`${votos(p.Sim ?? 0)} a favor e ${num(p['Não'] ?? 0)} contra`, `${votos(p.Sim ?? 0)} in favor and ${num(p['Não'] ?? 0)} against`)
const simNao = (p: Placar) => t(`${votos(p.Sim ?? 0)} “Sim” e ${num(p['Não'] ?? 0)} “Não”`, `${num(p.Sim ?? 0)} “Yes” and ${num(p['Não'] ?? 0)} “No” votes`)
const raizDe = (r?: string | null) => (/^aprovad/i.test(r ?? '') ? 'aprovad' : /^(rejeitad|reprovad)/i.test(r ?? '') ? 'rejeitad' : null)
const NAO_DIZ = () => t('Os dados oficiais não dizem de quantos votos “Sim” esta votação precisava.', 'The official data does not say how many “Yes” votes this one needed.')
const NAO_DIZ_CASA = () => t('A Casa não diz de quantos votos “Sim” esta votação precisava.', 'The house does not say how many “Yes” votes this one needed.')
const eng = (raiz: string) => (raiz === 'aprovad' ? 'approved' : 'rejected')

/** "primeiro turno", "(2º Turno)", "Votação em 1º turno": só vale para mudança na Constituição. */
export function turno(desc: string): 1 | 2 | null {
  const m = /(primeir|segund|\b[12])[oº°]?\s*turno/i.exec(desc)
  return m ? (/^(primeir|1)/i.test(m[1]) ? 1 : 2) : null
}

/** Uma votação da Câmara dos Deputados ou do Senado. `q`: de qual proposta ela é (o número da página pode não ser o do registro). */
export function fraseVoto(d: Votacao, casa: Casa, q: Qual = qualProposta(d)): Frase {
  const f = monta(d, casa, q.tipo)
  return q.mostra ? { ...f, mostra: true } : f
}
function monta(d: Votacao, casa: Casa, sigla?: string): Frase {
  const quem = casa === 'camara' ? t('A Câmara', 'The Chamber of Deputies') : t('O Senado', 'The Senate')
  const o = objeto(sigla, casa)
  const x = d.descricao
  const n = norm(x)
  const raiz = raizDe(d.resultado)
  const p = d.placar
  const min = d.quorum?.minimoSim
  /** Aprovado com menos "Sim" que "Não", ou o contrário, sem que o dado explique o porquê. */
  const naoFecha = !min && !!raiz && (raiz === 'aprovad') !== (p.Sim ?? 0) > (p['Não'] ?? 0)
  const semMinimo = naoFecha ? NAO_DIZ() : undefined
  const generica = (): Frase => ({
    oque: o ? t(`${quem} fez uma votação ligada a ${o.pt}.`, `${quem} held a vote related to ${o.en}.`) : t(`${quem} fez uma votação.`, `${quem} held a vote.`),
    deu: raiz ? t(`Resultado oficial: ${d.resultado!.toLowerCase()}, com ${simNao(p)}.`, `Official result: ${eng(raiz)}, with ${simNao(p)}.`) : t(`Foram ${simNao(p)}.`, `There were ${simNao(p)}.`),
    nota: semMinimo, mostra: true,
  })

  if (d.categoria === 'principal' && o && raiz) {
    const deOutra = casa === 'camara' ? /substitutivo do senado/.test(n) : /substitutivo da camara/.test(n)
    const nova = /substitutiv|subemenda|emenda aglutinativa|projeto de lei de conversao|\bplv\b/.test(n)
    let pt = o.ptTodo ?? o.pt
    let en = o.enTodo ?? o.en
    let g = o.g
    if (/redacao final/.test(n)) [pt, en, g] = [`o texto final de ${o.pt}`, `the final wording of ${o.en}`, 'm']
    else if (deOutra) [pt, en, g] = casa === 'camara' ? [`a versão do Senado para ${o.pt}`, `the Senate’s version of ${o.en}`, 'f'] : [`a versão da Câmara para ${o.pt}`, `the Chamber’s version of ${o.en}`, 'f']
    else if (nova) [pt, en, g] = [`uma nova versão de ${o.pt}`, `a new version of ${o.en}`, 'f']
    // com destaques, alguns pedaços ficam para votar à parte
    if (/ressalvad|com excecao d/.test(n)) [pt, en, g] = [`o texto principal ${pt.startsWith('a versão') ? 'd' + pt : 'de ' + pt}`, `the main text of ${en}`, 'm']
    const tur = /^PEC/i.test(sigla ?? '') ? turno(x) : null
    const onde = tur && t(` na ${tur}ª das duas votações ${casa === 'camara' ? 'da Câmara' : 'do Senado'}`, ` in the ${tur === 1 ? 'first' : 'second'} of the ${casa === 'camara' ? 'Chamber’s' : 'Senate’s'} two votes`)
    return {
      oque: t(`${quem} votou ${pt}.`, `${quem} voted on ${en}.`),
      deu: t(`Foi ${particip(raiz, g)}${onde ?? ''}: ${favor(p)}.`, `It was ${eng(raiz)}${onde ?? ''}: ${favor(p)}.`),
      precisava: min ? t(`Precisava de ${num(min)} a favor.`, `It needed ${num(min)} in favor.`) : undefined,
      nota: semMinimo,
    }
  }

  const precisava = min ? t(`Precisava de ${num(min)} votos “Sim”.`, `It needed ${num(min)} “Yes” votes.`) : undefined

  if (d.categoria === 'mudanca') {
    const alvoDe = o ? t(o.pt.replace('uma mudança', 'uma proposta de mudança'), o.en) : t('uma proposta', 'a proposal')
    if (/^(mantid|suprimid)[oa] o texto/.test(n)) {
      const ficou = n.startsWith('mantid')
      return {
        oque: t(`${quem} votou se um pedaço de ${alvoDe} continuava no texto.`, `${quem} voted on whether a piece of ${alvoDe} stayed in the text.`),
        deu: ficou ? t(`O pedaço ficou: ${simNao(p)}.`, `The piece stayed: ${simNao(p)}.`) : t(`O pedaço saiu: ${simNao(p)}.`, `The piece was taken out: ${simNao(p)}.`),
        precisava,
        nota: ficou !== (p.Sim ?? 0) > (p['Não'] ?? 0) && !min ? NAO_DIZ() : undefined,
      }
    }
    // o que vem logo no começo da descrição é o que foi votado; o resto diz de onde veio
    const alvo = n.replace(/^\(?votacao( nominal)? /, '').replace(/^(aprovad|rejeitad)[oa]s?,? (parcialmente )?/, '')
    if (!raiz) return generica()
    if (/^(a|as|o|da|das|do)? ?(sub)?emendas?\b/.test(alvo)) {
      const varias = /^(a|as|da|das)? ?(sub)?emendas\b/.test(alvo)
      const senado = casa === 'camara' && /emendas? (de n\S* [\d, e]+ )?(n\S* \d+,? )?do senado/.test(alvo)
      const de = senado ? t(' do Senado', ' from the Senate') : ''
      return {
        oque: varias
          ? t(`${quem} votou emendas${de}: alterações no texto de ${alvoDe}.`, `${quem} voted on amendments${de}: changes to the text of ${alvoDe}.`)
          : t(`${quem} votou uma emenda${de}: uma alteração no texto de ${alvoDe}.`, `${quem} voted on an amendment${de}: a change to the text of ${alvoDe}.`),
        deu: varias ? t(`As emendas foram ${particip(raiz, 'fp')}: ${simNao(p)}.`, `The amendments were ${eng(raiz)}: ${simNao(p)}.`) : t(`A emenda foi ${particip(raiz, 'f')}: ${simNao(p)}.`, `The amendment was ${eng(raiz)}: ${simNao(p)}.`),
        precisava, nota: semMinimo,
      }
    }
    if (/^(o|a|os|as|do|da|dos|das)? ?(art\b|artigo|§|paragrafo|express|dispositivo|capitulo|inciso|parte\b)/.test(alvo)) {
      const varios = /^(os|as|dos|das) /.test(alvo)
      const deEmenda = /\bemendas?\b/.test(alvo.replace(/emenda (a|à) constituicao/g, '')) && !/substitutiv/.test(alvo)
      const de = deEmenda ? t('uma emenda (uma alteração no texto)', 'an amendment (a change to the text)') : alvoDe
      return {
        oque: varios ? t(`${quem} votou, em separado, pedaços de ${de}.`, `${quem} voted separately on pieces of ${de}.`) : t(`${quem} votou, em separado, um pedaço de ${de}.`, `${quem} voted separately on a piece of ${de}.`),
        deu: varios ? t(`Os pedaços foram ${particip(raiz, 'mp')}: ${simNao(p)}.`, `The pieces were ${eng(raiz)}: ${simNao(p)}.`) : t(`O pedaço foi ${particip(raiz, 'm')}: ${simNao(p)}.`, `The piece was ${eng(raiz)}: ${simNao(p)}.`),
        precisava, nota: semMinimo,
      }
    }
    if (/^o? ?destaque/.test(alvo))
      return {
        oque: t(`${quem} votou um destaque: um pedido para votar à parte um pedaço de ${alvoDe}.`, `${quem} voted on a “destaque”: a request to vote separately on a piece of ${alvoDe}.`),
        deu: t(`O destaque foi ${particip(raiz, 'm')}: ${simNao(p)}.`, `The request was ${eng(raiz)}: ${simNao(p)}.`), precisava, nota: semMinimo, mostra: true,
      }
    return generica()
  }

  if (d.categoria === 'procedimento' && raiz) {
    const alvo = o ? { pt: o.pt, en: o.en } : { pt: 'uma proposta', en: 'a proposal' }
    const pedido = (pt: string, en: string, mostra?: boolean): Frase => ({
      oque: t(`${quem} votou ${pt}.`, `${quem} voted on ${en}.`),
      deu: t(`O pedido foi ${particip(raiz, 'm')}: ${simNao(p)}.`, `The request was ${eng(raiz)}: ${simNao(p)}.`), precisava,
      nota: [t('O “Sim” era para o pedido, não para a proposta.', 'A “Yes” was for the request, not for the proposal.'), semMinimo].filter(Boolean).join(' '), mostra,
    })
    if (/\brecurso\b/.test(n))
      return {
        oque: t(`${quem} votou um recurso ligado a ${alvo.pt}: um pedido para rever uma decisão.`, `${quem} voted on an appeal related to ${alvo.en}: a request to review a decision.`),
        deu: t(`O recurso foi ${particip(raiz, 'm')}: ${simNao(p)}.`, `The appeal was ${eng(raiz)}: ${simNao(p)}.`), precisava,
        nota: [t('O “Sim” era para o recurso, não para a proposta.', 'A “Yes” was for the appeal, not for the proposal.'), semMinimo].filter(Boolean).join(' '), mostra: true,
      }
    if (/urgencia/.test(n)) return pedido(`um pedido de urgência: votar mais depressa ${alvo.pt}`, `an urgency request: to vote sooner on ${alvo.en}`)
    if (/preferencia/.test(n)) return pedido(`um pedido de preferência: votar um texto antes do outro, em ${alvo.pt}`, `a request for priority: to vote on one text before another, in ${alvo.en}`, true)
    if (/interst[ií]cio/.test(n)) return pedido(`um pedido para não esperar o prazo entre uma votação e outra de ${alvo.pt}`, `a request to skip the waiting time between votes on ${alvo.en}`)
    if (/calendario especial/.test(n)) return pedido(`um pedido de calendário especial: prazos próprios para votar ${alvo.pt}`, `a request for a special calendar: specific deadlines to vote on ${alvo.en}`)
    if (/encerramento da discussao/.test(n)) return pedido(`um pedido para encerrar o debate sobre ${alvo.pt}`, `a request to end the debate on ${alvo.en}`)
    if (/adiamento da votacao/.test(n)) return pedido(`um pedido para adiar a votação de ${alvo.pt}`, `a request to postpone the vote on ${alvo.en}`)
    // aqui o próprio pedido é a proposta: o texto dele diz o que foi pedido
    if (/^(REQ|RQ[SN])\b/.test(sigla ?? ''))
      return { oque: t(`${quem} votou um requerimento: um pedido feito à própria Casa.`, `${quem} voted on a “requerimento”: a request made to the house itself.`), deu: t(`O pedido foi ${particip(raiz, 'm')}: ${simNao(p)}.`, `The request was ${eng(raiz)}: ${simNao(p)}.`), precisava, nota: semMinimo }
    if (/^(aprovad|rejeitad)o,? o requerimento( n\S* [\d/ de]+)?\s*[.;]/.test(n)) {
      const f = pedido(`um pedido (requerimento) ligado a ${alvo.pt}`, `a request related to ${alvo.en}`)
      return { ...f, nota: t('O registro oficial não diz qual era o pedido. ', 'The official record does not say what the request was. ') + f.nota }
    }
    if (/requerimento|\brqs\b/.test(n)) return pedido(`um pedido (requerimento) ligado a ${alvo.pt}`, `a request related to ${alvo.en}`, true)
  }
  return generica()
}

/** A mesma frase, para as listas: elas não trazem o mínimo de votos, então só avisam quando o placar parece contradizer o resultado. */
export function fraseLista(v: VotacaoResumo, casa: Casa, q: Qual = qualProposta(v)): { oque: string; deu: string; nota?: string } {
  const f = fraseVoto({ ...v, proposta: null } as unknown as Votacao, casa, q)
  return { oque: f.oque, deu: f.deu, nota: naLista(f) }
}
/** Sem o mínimo, a lista não explica: manda abrir. */
export const naLista = (f: Frase) => (f.nota?.includes(NAO_DIZ()) || f.nota?.includes(NAO_DIZ_CASA()) ? t('O placar sozinho não explica este resultado.', 'The score alone does not explain this result.') : undefined)

/** O que a Casa anotou no registro vem colado ao assunto: aqui os dois se separam. */
export function semObs(desc: string): { texto: string; obs?: string } {
  const i = desc.search(/\s*\(Observação do registro/)
  if (i < 0) return { texto: desc.trim() }
  return { texto: desc.slice(0, i).trim(), obs: desc.slice(i).replace(/^\s*\([^:]*:\s*/, '').replace(/\)\s*$/, '').trim() || undefined }
}

const TIPOS_LOCAIS: [RegExp, G][] = [[/^(uma|a) /, 'f'], [/^um /, 'm']]
/** Palavras que não mudam o resultado: quantos concordaram, quem não vota, qual das votações era. Sobrou outra coisa, valem as palavras da Casa. */
const ENFEITE = [
  /\([ao]\)/g, /\bo? ?presidente (nao vota|nao tem direito a voto|vota)\b/g, /\bconf(orme)?\.? (o )?art\.? \d+ (do )?(ri|regimento interno)\b/g, /\bregimental\b/g,
  /\b(1|2|3)[ªºao°]? (e (ultima|unica) )?(votacao|discussao|turno|deliberacao)( e votacao| de (discussao e )?votacao)?/g, /\b(primeir|segund|terceir|unic)[oa] (votacao|discussao|turno)( e votacao| de (discussao e )?votacao)?/g, /\bturno unico\b/g,
  /\bun[aim]+n?[aim]+[dt]ade\b/g, /\bun\w{3,8}dade\b/g, /\b(quorum qualificado|maioria|simples|absoluta|qualificada|2\/3|dois tercos|vereadores|membros da camara|presentes|votantes|votos|todos|votacao|materia|proposicao)\b/g,
  /\b(por|pel[oa]s?|a|o|os|as|em|na|no|de|do|da|dos|das|e)\b/g, /[\s.,;:!()–-]+/g,
]
const soResultado = (r: string) => {
  if (/\d\S* e (em )?\d/.test(r)) return null
  const m = r.match(/(aprovad|rejeitad|reprovad)[oa]/g)
  return m?.length === 1 && !ENFEITE.reduce((x, e) => x.replace(e, ' '), r.replace(m[0], ' ')).trim() ? raizDe(m[0]) : null
}
/** Votou-se outra coisa, e não o texto da proposta: parecer, urgência, emenda… */
const OUTRA_COISA = /emenda|substitutiv|destaque|parecer|urgencia|redacao final|requerimento|\bveto|preferencia|adia|retirad|\bvista\b|inclusao/
const COMECA_OUTRA = /^\W*((a|ao|o|as|aos) )?(sub)?(emendas?|substitutivo|destaque|parecer|(pedido|regime) de (urgencia|vista)|urgencia|requerimento|redacao final|veto)\b/
const OBS_OUTRA = /(aprovad|rejeitad|votac|votad|deliberac|pedido)\S* [^.]{0,30}(urgencia|\bvista\b|requerimento|emenda|adiamento|parecer|veto)/

/** Uma votação da Assembleia ou da Câmara Municipal. O registro delas é curto: na dúvida, valem as palavras da Casa. */
export function fraseLocal(v: VotacaoLocal, placar: Placar, nivel: 'estadual' | 'municipal', casa: { nome: string; en: string }): Frase {
  const quem = t(casa.nome, casa.en)
  const { texto, obs } = semObs(v.descricao || '')
  const desc = v.ementa || texto
  const sigla = v.proposta ?? undefined
  const tipo = tipoLocal(sigla, desc, nivel, true)
  const nome = tipo?.nome
  // o nome vem no idioma da tela; o gênero só interessa ao português
  let g = TIPOS_LOCAIS.find(([r]) => r.test(nome ?? ''))?.[1] ?? 'm'
  const semLei = (s: string) => norm(s).replace(/emenda (a|à|da) (lei organica|constituicao)|emenda constitucional/g, '')
  const res = norm(v.resultado).trim()
  const cauda = semLei((sigla ?? '').replace(/^\s*[\p{L}.*]+\s*(n\S*\s*)?[\d./-]*/u, ''))
  const ehPedaco = /emenda|amendment|redação|final wording|veto|requerimento|request/.test(nome ?? '')
  const ehVeto = /veto/.test(nome ?? '')
  const outra = OUTRA_COISA.test(cauda) || (!ehVeto && OUTRA_COISA.test(semLei(res))) || (!ehPedaco && COMECA_OUTRA.test(semLei(texto))) || (!ehVeto && !!obs && OBS_OUTRA.test(norm(obs).replace(/em regime de urgencia/g, '')))
  const publicado = v.resultado ? t(`Resultado publicado pela Casa: “${v.resultado.trim()}”, com ${simNao(placar)}.`, `Result published by the house (in Portuguese): “${v.resultado.trim()}”, with ${simNao(placar)}.`) : t(`Foram ${simNao(placar)}. A Casa não informa o resultado.`, `There were ${simNao(placar)}. The house does not report the result.`)
  if (!nome || outra)
    return { oque: nome ? t(`${quem} fez uma votação ligada a ${nome}.`, `${quem} held a vote related to ${nome}.`) : t(`${quem} fez uma votação.`, `${quem} held a vote.`), deu: publicado, mostra: true }
  if (ehVeto) {
    const oque = nivel === 'estadual' ? t(`${quem} votou um veto do governador: um “não” a um projeto.`, `${quem} voted on a veto by the governor: a “no” to a bill.`) : t(`${quem} votou um veto do prefeito: um “não” a um projeto.`, `${quem} voted on a veto by the mayor: a “no” to a bill.`)
    const nota = t('Em um veto, o “Sim” pode ser para manter ou para derrubar: muda de Casa para Casa.', 'On a veto, a “Yes” can mean keeping it or overturning it: this changes from house to house.')
    if (/^(veto )?(total |parcial )?mantid[oa]( o)?( veto)?\.?$/.test(res)) return { oque, deu: t(`O veto foi mantido: ${simNao(placar)}.`, `The veto was kept: ${simNao(placar)}.`), nota, mostra: true }
    if (/^(veto (total |parcial )?(rejeitado|derrubado)|(rejeitado|derrubado) o veto)\.?$/.test(res)) return { oque, deu: t(`O veto foi derrubado: ${simNao(placar)}.`, `The veto was overridden: ${simNao(placar)}.`), nota, mostra: true }
    return { oque, deu: publicado, nota, mostra: true }
  }
  let oque = t(`${quem} votou ${nome}.`, `${quem} voted on ${nome}.`)
  if (/requerimento|request/.test(nome)) oque = t(`${quem} votou um pedido (requerimento).`, `${quem} voted on a request.`)
  else if (/emenda|amendment/.test(nome)) oque = t(`${quem} votou uma emenda: uma alteração no texto de um projeto.`, `${quem} voted on an amendment: a change to the text of a bill.`)
  else if (/redação|final wording/.test(nome)) [oque, g] = [t(`${quem} votou o texto final de um projeto (a “redação final”).`, `${quem} voted on the final wording of a bill.`), 'm']
  const raiz = soResultado(res)
  if (!raiz) return { oque, deu: publicado, mostra: true }
  const vez = /(1|2|3|primeir|segund|terceir|unic)\S* (?:e (?:ultima|unica) )?(votacao|discussao|turno|deliberacao)/.exec(res) ?? (/turno unico/.test(res) ? ['', 'unic', 'turno'] : null)
  const ordem = vez && (/ e unica /.test(res) ? ['única', 'only'] : { 1: ['1ª', 'first'], 2: ['2ª', 'second'], 3: ['3ª', 'third'], primeir: ['1ª', 'first'], segund: ['2ª', 'second'], terceir: ['3ª', 'third'], unic: ['única', 'only'] }[vez[1]])
  const naVez = ordem ? t(` na ${ordem[0]} votação`, ` in the ${ordem[1]} vote`) : ''
  const contra = (raiz === 'aprovad') !== (placar.Sim ?? 0) > (placar['Não'] ?? 0)
  return {
    oque, deu: t(`Foi ${particip(raiz, g)}${naVez}: ${simNao(placar)}.`, `It was ${eng(raiz)}${naVez}: ${simNao(placar)}.`),
    nota: contra ? NAO_DIZ_CASA() : undefined,
  }
}

/** O fim da frase oficial repete o placar, que já está grande na tela ("… Sim: 400; Não: 13; Total: 414."). O texto inteiro fica em "Ver o texto oficial". */
export const semPlacar = (txt: string) => txt.replace(/([.!]) +Sim: ?\d+[;,][^.]*\d\.?\s*$/i, '$1')

/**
 * Um trecho do texto oficial, palavra por palavra: o começo costuma listar só números de artigos ("Altera os arts. 37, 40…"),
 * então, quando há um "para…" ou "a fim de…" depois disso, o trecho começa ali. Cortes levam reticências.
 */
export function trecho(txt: string, max = 130): string {
  // "NOVA EMENTA:" é como a Câmara marca o texto que passou a valer
  let x = semPlacar(txt.trim().replace(/\s+/g, ' ')).replace(/^.*NOVA EMENTA:\s*/, '')
  if (x.length <= max) return x
  let antes = ''
  if (/^(altera|acrescenta|acresce|da nova redacao|modifica|inclui|insere|revoga|dispoe sobre a alteracao)/.test(norm(x))) {
    const m = /[ ,](para (?!os |as |o |a |fins)\p{L}+[aeio]r\b|a fim de )/u.exec(x)
    if (m && x.length - m.index > 30) [antes, x] = ['… ', x.slice(m.index + 1)]
  }
  if (x.length <= max) return antes + x
  const corte = x.slice(0, max)
  let fim = 0
  for (const m of corte.matchAll(/; |(?<!\barts?|\binc|\bnº)[\p{L}\d)”"]\.(?= )/gu)) fim = m.index + (m[0][0] === ';' ? 0 : m[0].length)
  if (fim > 50) return antes + corte.slice(0, fim) + (corte[fim - 1] === '.' ? '' : '…')
  // não termina em "… e", "… do art.", "… e dá outras"
  const solta = /[ ,;:(-]+(?:e|ou|d[aeo]s?|a|à|o|as|às|os|n[ao]s?|ao|aos|art\.?|arts\.?|inciso|nº|que|para|com|em|sem|por|sobre|dá|outras|se|um|uma|entre|(?:[IVX]+(?= do| da|$)))$|[,;:(-]+$/i
  let y = corte.slice(0, corte.lastIndexOf(' '))
  while (solta.test(y)) y = y.replace(solta, '')
  return antes + y + '…'
}

/** Como a Casa se chama na frase. Algumas Câmaras Municipais se chamam Câmara de Vereadores. */
export function nomeCurto(casa: string, cidade: boolean, uf?: string) {
  if (!cidade) return uf === 'DF' ? { nome: 'A Câmara Legislativa', en: 'The Legislative Chamber' } : { nome: 'A Assembleia', en: 'The State Assembly' }
  return { nome: /de vereadores/i.test(casa) ? 'A Câmara de Vereadores' : 'A Câmara Municipal', en: 'The City Council' }
}
