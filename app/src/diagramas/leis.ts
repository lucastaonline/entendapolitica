import { t } from '@/lib/idioma'
import type { Fonte } from '@/lib/tipos'

export const lei = (veiculo: string, url: string, titulo: string): Fonte => ({ veiculo, url, titulo })
export const lei6766 = () => lei('Lei 6.766', 'https://www.planalto.gov.br/ccivil_03/leis/l6766.htm', t('Lei nº 6.766/1979, art. 22 (ruas e praças passam a ser do município)', 'Law No. 6,766/1979, art. 22 (streets and squares become property of the municipality)'))
export const lei11445 = () => lei('Lei 11.445', 'https://www.planalto.gov.br/ccivil_03/_ato2007-2010/2007/lei/l11445.htm', t('Lei nº 11.445/2007 (saneamento básico), arts. 3º e 8º', 'Law No. 11,445/2007 (basic sanitation), arts. 3 and 8'))
export const leiDasEleicoes = () => lei('Lei 9.504', 'https://www.planalto.gov.br/ccivil_03/leis/l9504.htm', t('Lei nº 9.504/1997 (Lei das Eleições), art. 3º, § 1º (o vice é eleito junto com o prefeito)', 'Law No. 9,504/1997 (Elections Law), art. 3, § 1 (the vice mayor is elected together with the mayor)'))
export const leiDeAcesso = () => lei('Lei 12.527', 'https://www.planalto.gov.br/ccivil_03/_ato2011-2014/2011/lei/l12527.htm', t('Lei nº 12.527/2011 (Lei de Acesso à Informação), art. 10', 'Law No. 12,527/2011 (Access to Information Law), art. 10'))
